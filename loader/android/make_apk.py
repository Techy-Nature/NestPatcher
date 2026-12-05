#!/usr/bin/env python3
"""Put the NestPatcher mod loader into a TiTS Android APK and sign it.

    python3 make_apk.py TiTS-backer-0.9.169-android.apk --mods nestmods [--out TiTS-mods.apk]

What it does:
  * copies every file of the original APK unchanged (same bytes, same compression), except
    assets/www/index.html, which now starts the loader instead of the game;
  * adds assets/www/tn-loader/: the loader, the patch engine, and the mods from --mods
    (all .mod/.js files plus enabled.txt) so they are there on first start;
  * aligns uncompressed entries the way zipalign does, then signs the APK.

The app keeps its package name, so it replaces the official app: Android will only install it
after the official app is removed, and removing it deletes its saves. Export your saves first
(in the game: Data > Save to file), install this APK, then load them back.

Signing needs Java and one of:
  * apksigner on PATH (Android build-tools; Termux: pkg install apksigner), or
  * --uber-apk-signer path/to/uber-apk-signer.jar (github.com/patrickfav/uber-apk-signer).
The key is kept in --keystore (default ~/.nestpatcher/android.keystore, made on first use).
Keep it: an APK signed with another key can't be installed over this one. --no-sign writes an
aligned, unsigned APK for your own signing tool instead.
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import zipfile
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
LOADER = os.path.dirname(HERE)
WWW = "assets/www/"
LOADER_DIR = WWW + "tn-loader/"
SIGNATURE_FILES = re.compile(r"^META-INF/([^/]+\.(SF|RSA|DSA|EC)|MANIFEST\.MF)$", re.IGNORECASE)
KEY_ALIAS = "nestpatcher"
KEY_PASS = "nestpatcher"


def die(msg):
    print("STOP: " + msg, file=sys.stderr)
    sys.exit(1)


# ---------------------------------------------------------------------------------------------
# Zip writing with raw copies and zipalign-style alignment
# ---------------------------------------------------------------------------------------------
def dos_time(date_time):
    y, mo, d, h, mi, s = date_time
    return ((h << 11) | (mi << 5) | (s // 2)), (((max(y, 1980) - 1980) << 9) | (mo << 5) | d)


class ApkWriter:
    """Writes local headers, data and the central directory itself, so original entries keep
    their exact compressed bytes and uncompressed ones can be aligned (zipalign's 0xD935 extra)."""

    def __init__(self, fp):
        self.fp = fp
        self.central = []

    def _write(self, name, method, crc, csize, usize, data_chunks, date_time, flags, ext_attr, align):
        nb = name.encode("utf-8")
        flags = (flags & ~0x0008) | 0x0800          # sizes are in the local header; UTF-8 names
        offset = self.fp.tell()
        extra = b""
        if method == zipfile.ZIP_STORED and align:
            base = offset + 30 + len(nb) + 6
            pad = (-base) % align
            extra = struct.pack("<HHH", 0xD935, 2 + pad, align) + b"\0" * pad
        t, d = dos_time(date_time)
        self.fp.write(struct.pack("<IHHHHHIIIHH", 0x04034B50, 20, flags, method, t, d, crc, csize, usize,
                                  len(nb), len(extra)))
        self.fp.write(nb)
        self.fp.write(extra)
        for chunk in data_chunks:
            self.fp.write(chunk)
        self.central.append((nb, method, crc, csize, usize, t, d, flags, ext_attr, offset))

    def copy_raw(self, src_fp, info, align):
        """Copy an entry of the original APK without recompressing it."""
        src_fp.seek(info.header_offset)
        head = src_fp.read(30)
        if struct.unpack("<I", head[:4])[0] != 0x04034B50:
            die("bad zip entry " + info.filename)
        nlen, xlen = struct.unpack("<HH", head[26:30])
        src_fp.seek(info.header_offset + 30 + nlen + xlen)
        remaining = info.compress_size
        chunks = []
        while remaining:
            chunk = src_fp.read(min(remaining, 1 << 20))
            if not chunk:
                die("truncated zip entry " + info.filename)
            chunks.append(chunk)
            remaining -= len(chunk)
        self._write(info.filename, info.compress_type, info.CRC, info.compress_size, info.file_size, chunks,
                    info.date_time, info.flag_bits, info.external_attr, align)

    def add(self, name, data, date_time, compress=True, align=4):
        crc = zlib.crc32(data) & 0xFFFFFFFF
        if compress:
            co = zlib.compressobj(9, zlib.DEFLATED, -15)
            packed = co.compress(data) + co.flush()
            self._write(name, zipfile.ZIP_DEFLATED, crc, len(packed), len(data), [packed], date_time, 0,
                        0o644 << 16, align)
        else:
            self._write(name, zipfile.ZIP_STORED, crc, len(data), len(data), [data], date_time, 0, 0o644 << 16, align)

    def close(self):
        start = self.fp.tell()
        for nb, method, crc, csize, usize, t, d, flags, ext_attr, offset in self.central:
            self.fp.write(struct.pack("<IHHHHHHIIIHHHHHII", 0x02014B50, 0x0314, 20, flags, method, t, d, crc,
                                      csize, usize, len(nb), 0, 0, 0, 0, ext_attr, offset))
            self.fp.write(nb)
        size = self.fp.tell() - start
        n = len(self.central)
        if n > 0xFFFF or start > 0xFFFFFFFF:
            die("APK too large for a plain zip directory")
        self.fp.write(struct.pack("<IHHHHIIH", 0x06054B50, 0, 0, n, n, size, start, 0))


def alignment_for(name, method):
    if method != zipfile.ZIP_STORED:
        return 0
    return 4096 if name.endswith(".so") else 4


# ---------------------------------------------------------------------------------------------
# The game: which scripts index.html starts, and the new index.html
# ---------------------------------------------------------------------------------------------
SCRIPT_TAG = re.compile(r'<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*</script>', re.IGNORECASE)


def top_name(src):
    s = src[2:] if src.startswith("./") else src
    return s if "/" not in s and s.endswith(".js") else None


def rewrite_index(index, top_files):
    """Remove the game's own <script src> tags (the loader starts them later) and load the loader
    right after cordova.js. Returns (new index, the removed scripts' src values in order)."""
    removed = []

    def drop(m):
        name = top_name(m.group(1))
        if name and name != "cordova.js" and name in top_files:
            removed.append(m.group(1))
            return ""
        return m.group(0)

    new = SCRIPT_TAG.sub(drop, index)
    if not removed:
        die("index.html loads none of the game's scripts; is this a TiTS APK?")
    tags = "".join('<script src="tn-loader/%s"></script>' % n for n in ("ui.js", "engine.js", "android-loader.js"))
    m = re.search(r'<script\b[^>]*\bsrc="(?:\./)?cordova\.js"[^>]*>\s*</script>', new, re.IGNORECASE)
    if m:
        new = new[:m.end()] + tags + new[m.end():]
    else:
        new = new.replace("</head>", tags + "</head>", 1)
    return new, removed


# ---------------------------------------------------------------------------------------------
# Signing
# ---------------------------------------------------------------------------------------------
def ensure_keystore(path):
    if os.path.isfile(path):
        return
    keytool = shutil.which("keytool")
    if not keytool:
        die("keytool (Java) is needed to make a signing key. Termux: pkg install openjdk-17")
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    subprocess.run([keytool, "-genkeypair", "-keystore", path, "-storetype", "PKCS12", "-alias", KEY_ALIAS,
                    "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000", "-dname", "CN=NestPatcher",
                    "-storepass", KEY_PASS, "-keypass", KEY_PASS], check=True, stdout=subprocess.DEVNULL)
    print("Made a signing key: " + path + " (keep it; later builds must use the same key)")


def sign(unsigned, out, args):
    ensure_keystore(args.keystore)
    if args.uber_apk_signer:
        outdir = tempfile.mkdtemp(prefix="nest-sign-", dir=os.path.dirname(os.path.abspath(out)))
        try:
            subprocess.run(["java", "-jar", args.uber_apk_signer, "-a", unsigned, "-o", outdir,
                            "--ks", args.keystore, "--ksAlias", KEY_ALIAS, "--ksPass", KEY_PASS,
                            "--ksKeyPass", KEY_PASS, "--allowResign"], check=True)
            signed = [f for f in os.listdir(outdir) if f.endswith(".apk")]
            if len(signed) != 1:
                die("uber-apk-signer did not write one APK")
            shutil.move(os.path.join(outdir, signed[0]), out)
        finally:
            shutil.rmtree(outdir, ignore_errors=True)
        return
    apksigner = args.apksigner or shutil.which("apksigner")
    if not apksigner:
        die("No signing tool. Install apksigner (Android build-tools; Termux: pkg install apksigner), "
            "or pass --uber-apk-signer uber-apk-signer.jar, or use --no-sign.")
    cmd = [apksigner] if not apksigner.endswith(".jar") else ["java", "-jar", apksigner]
    subprocess.run(cmd + ["sign", "--ks", args.keystore, "--ks-key-alias", KEY_ALIAS, "--ks-pass", "pass:" + KEY_PASS,
                          "--key-pass", "pass:" + KEY_PASS, "--out", out, unsigned], check=True)
    subprocess.run(cmd + ["verify", out], check=True)


# ---------------------------------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("apk", help="the original TiTS Android APK")
    ap.add_argument("--mods", help="nestmods folder to bundle (its .mod/.js files and enabled.txt)")
    ap.add_argument("--out", help="output APK (default: <original>-mods.apk next to it)")
    ap.add_argument("--keystore", default=os.path.join(os.path.expanduser("~"), ".nestpatcher", "android.keystore"))
    ap.add_argument("--apksigner", help="apksigner program or apksigner.jar (default: apksigner on PATH)")
    ap.add_argument("--uber-apk-signer", help="sign with uber-apk-signer.jar instead of apksigner")
    ap.add_argument("--no-sign", action="store_true", help="write an aligned but unsigned APK")
    args = ap.parse_args()

    src = os.path.abspath(args.apk)
    out = os.path.abspath(args.out or re.sub(r"\.apk$", "", src, flags=re.IGNORECASE) + "-mods.apk")
    if out == src:
        die("--out must differ from the original APK")

    with zipfile.ZipFile(src) as zf:
        names = set(zf.namelist())
        if WWW + "index.html" not in names:
            die(src + " has no assets/www/index.html; is it the TiTS Android APK?")
        if any(n.startswith(LOADER_DIR) for n in names):
            die("this APK already has the loader; use the original APK from the TiTS download")
        index_bytes = zf.read(WWW + "index.html")
        index = index_bytes.decode("utf-8")
        if re.search(r'src="mods/(nest|kitty)/', index):
            die("this APK was already patched (index.html loads mods/nest); use the original APK")
        top_files = sorted(n[len(WWW):] for n in names
                           if n.startswith(WWW) and n.endswith(".js") and "/" not in n[len(WWW):])
        hashes = {n: hashlib.sha256(zf.read(WWW + n)).hexdigest()[:16] for n in top_files}
        hashes["index.html"] = hashlib.sha256(index_bytes).hexdigest()[:16]
        new_index, scripts = rewrite_index(index, set(top_files))
        stamp = zf.getinfo(WWW + "index.html").date_time

        added = {}                                   # name inside the APK -> bytes

        def add(name, data):
            added[LOADER_DIR + name] = data if isinstance(data, bytes) else data.encode("utf-8")

        for f in ("engine.js", "ui.js"):
            add(f, open(os.path.join(LOADER, f), "rb").read())
        for f in ("android-loader.js", "build-worker.js"):
            add(f, open(os.path.join(HERE, f), "rb").read())
        add("index.orig.html", index_bytes)
        add("game.json", json.dumps({"scripts": scripts, "files": top_files, "hashes": hashes,
                                     "apk": os.path.basename(src)}, indent=1))
        mod_files, has_enabled = [], False
        if args.mods:
            mods = os.path.abspath(args.mods)
            if not os.path.isdir(mods):
                die("--mods folder not found: " + mods)
            for n in sorted(os.listdir(mods)):
                p = os.path.join(mods, n)
                if not os.path.isfile(p) or n.startswith("._"):
                    continue
                if n.lower().endswith((".mod", ".js")):
                    mod_files.append(n)
                    add("mods/" + n, open(p, "rb").read())
                elif n.lower() == "enabled.txt":
                    has_enabled = True
                    add("mods/enabled.txt", open(p, "rb").read())
        add("mods/mods.json", json.dumps({"files": mod_files, "enabled": has_enabled}, indent=1))

        fd, unsigned = tempfile.mkstemp(prefix="nest-unsigned-", suffix=".apk", dir=os.path.dirname(out))
        os.close(fd)
        try:
            with open(src, "rb") as sfp, open(unsigned, "wb") as ofp:
                w = ApkWriter(ofp)
                for info in zf.infolist():
                    n = info.filename
                    if SIGNATURE_FILES.match(n):
                        continue
                    if n == WWW + "index.html":
                        w.add(n, new_index.encode("utf-8"), info.date_time, compress=True)
                        continue
                    w.copy_raw(sfp, info, alignment_for(n, info.compress_type))
                for n in sorted(added):
                    w.add(n, added[n], stamp, compress=True)
                w.close()
            with zipfile.ZipFile(unsigned) as check:          # read back: every entry intact
                bad = check.testzip()
                if bad:
                    die("the new APK failed its check at " + bad)
            if args.no_sign:
                shutil.move(unsigned, out)
                print("Wrote unsigned (aligned) APK: " + out)
            else:
                sign(unsigned, out, args)
                print("Wrote signed APK: " + out)
        finally:
            if os.path.exists(unsigned):
                os.remove(unsigned)
    print("  game scripts started by the loader: " + ", ".join(scripts))
    print("  bundled mods: %d files%s" % (len(mod_files), " + enabled.txt" if has_enabled else ""))
    print("Install: uninstall the official TiTS app first (export your saves!), then install this APK.")


if __name__ == "__main__":
    main()
