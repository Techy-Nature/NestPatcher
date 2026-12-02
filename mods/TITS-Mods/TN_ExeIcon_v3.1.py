#!/usr/bin/env python3
# TN_ExeIcon (Modv3.1) - gives the Windows TiTS game .exe the TITSI icon: the picture
# in File Explorer, on shortcuts you make from it, in the taskbar and on the game
# window. Part of TITSI (TITS Improvements).
#
# The icon lives inside the .exe file, not in the game's JavaScript, so NestPatcher
# can't change it. This tool keeps an untouched copy of the .exe next to it (the same
# name plus ".titsi-original"), builds the icon change from that copy every time, and
# writes the new .exe. Nothing else in the .exe changes, and --undo puts the untouched
# copy back.
#
# Use (on Windows, with the game closed, from your NestPatcher folder):
#     py mods\TN_ExeIcon_v3.1.py "C:\path\to\Trials in Tainted Space"
#     py mods\TN_ExeIcon_v3.1.py "C:\path\to\Trials in Tainted Space" --undo
# You can give the game folder or the .exe itself. --ico picks another .ico file
# (default: TITSI-icon\titsi.ico next to this file). --dry-run changes nothing.
# Windows keeps old icons in a cache, so a shortcut can show the old picture until
# you sign out and back in.
#
# Pure Python 3, nothing to install. Works on Linux and Mac too (for a Windows copy).
# Icon picture by Nest. Written by Claude at TechyNest's behest.

import argparse
import os
import shutil
import struct
import sys

BACKUP_SUFFIX = ".titsi-original"
RT_ICON = 3
RT_GROUP_ICON = 14
NEW_SECTION = b".titsi\0\0"
SKIP_EXES = ("uninstall", "unins0", "elevate", "crashpad", "squirrel", "update.exe", "notification_helper")


class ExeError(Exception):
    pass


def align(value, step):
    return (value + step - 1) // step * step


# ---------------------------------------------------------------------------
# The .ico file
# ---------------------------------------------------------------------------

def read_ico(data):
    """[(width, height, colors, planes, bits, image bytes)] from an .ico file."""
    if len(data) < 6:
        raise ExeError("the .ico file is empty")
    reserved, kind, count = struct.unpack_from("<HHH", data, 0)
    if reserved != 0 or kind != 1 or count == 0:
        raise ExeError("that isn't an .ico file")
    images = []
    for number in range(count):
        width, height, colors, _, planes, bits, size, offset = struct.unpack_from("<BBBBHHII", data, 6 + 16 * number)
        image = data[offset:offset + size]
        if len(image) != size:
            raise ExeError("the .ico file is cut short")
        images.append((width, height, colors, planes or 1, bits or 32, image))
    return images


# ---------------------------------------------------------------------------
# The .exe (PE) file and its resources
# ---------------------------------------------------------------------------

class Pe:
    def __init__(self, data):
        self.data = data
        if data[:2] != b"MZ":
            raise ExeError("not a Windows program (.exe)")
        self.pe = struct.unpack_from("<I", data, 0x3C)[0]
        if data[self.pe:self.pe + 4] != b"PE\0\0":
            raise ExeError("not a Windows program (.exe)")
        self.coff = self.pe + 4
        self.section_count = struct.unpack_from("<H", data, self.coff + 2)[0]
        optional_size = struct.unpack_from("<H", data, self.coff + 16)[0]
        self.optional = self.coff + 20
        magic = struct.unpack_from("<H", data, self.optional)[0]
        if magic not in (0x10B, 0x20B):
            raise ExeError("unknown kind of .exe")
        self.pe32_plus = magic == 0x20B
        self.section_align, self.file_align = struct.unpack_from("<II", data, self.optional + 32)
        self.size_of_headers = struct.unpack_from("<I", data, self.optional + 60)[0]
        self.checksum_at = self.optional + 64
        self.directories = self.optional + (112 if self.pe32_plus else 96)
        self.directory_count = struct.unpack_from("<I", data, self.directories - 4)[0]
        self.table = self.optional + optional_size
        self.sections = []
        for number in range(self.section_count):
            at = self.table + 40 * number
            vsize, vaddr, rawsize, rawptr = struct.unpack_from("<IIII", data, at + 8)
            self.sections.append((data[at:at + 8], vsize, vaddr, rawsize, rawptr))

    def directory(self, index):
        if index >= self.directory_count:
            return 0, 0
        return struct.unpack_from("<II", self.data, self.directories + 8 * index)

    def offset(self, rva):
        for _, vsize, vaddr, rawsize, rawptr in self.sections:
            if vaddr <= rva < vaddr + max(vsize, rawsize):
                return rva - vaddr + rawptr
        raise ExeError("resource address outside the file")


def read_tree(pe):
    """The resource tree as nested dicts: {"info": header, "entries": [(key, child)]},
    with leaves {"data": bytes, "codepage": n}. Keys are numbers or names."""
    rva, size = pe.directory(2)
    if not rva:
        return {"info": (0, 0, 0, 0), "entries": []}
    base = pe.offset(rva)
    data = pe.data
    seen = set()

    def name_at(offset):
        length = struct.unpack_from("<H", data, base + offset)[0]
        return data[base + offset + 2:base + offset + 2 + 2 * length].decode("utf-16-le")

    def directory(offset, depth):
        if offset in seen or depth > 3:
            raise ExeError("the .exe's resources loop back on themselves")
        seen.add(offset)
        chars, stamp, major, minor, named, ids = struct.unpack_from("<IIHHHH", data, base + offset)
        node = {"info": (chars, stamp, major, minor), "entries": []}
        for number in range(named + ids):
            name, target = struct.unpack_from("<II", data, base + offset + 16 + 8 * number)
            key = name_at(name & 0x7FFFFFFF) if name & 0x80000000 else name & 0xFFFF
            if target & 0x80000000:
                child = directory(target & 0x7FFFFFFF, depth + 1)
            else:
                data_rva, data_size, codepage, _ = struct.unpack_from("<IIII", data, base + target)
                start = pe.offset(data_rva)
                child = {"data": bytes(data[start:start + data_size]), "codepage": codepage}
                if len(child["data"]) != data_size:
                    raise ExeError("a resource runs past the end of the .exe")
            node["entries"].append((key, child))
        return node

    return directory(0, 0)


def build_tree(root, section_rva):
    """Lay a resource tree out as the bytes of a .rsrc section placed at section_rva."""
    directories, names, leaves = [], [], []

    def order(entries):
        named = sorted([e for e in entries if isinstance(e[0], str)], key=lambda e: e[0].upper())
        numbered = sorted([e for e in entries if not isinstance(e[0], str)], key=lambda e: e[0])
        return named + numbered

    queue = [root]
    while queue:  # breadth first, like the Windows tools do
        node = queue.pop(0)
        directories.append(node)
        node["sorted"] = order(node["entries"])
        for key, child in node["sorted"]:
            if isinstance(key, str) and key not in names:
                names.append(key)
            if "entries" in child:
                queue.append(child)
            else:
                leaves.append(child)

    at = 0
    for node in directories:
        node["at"] = at
        at += 16 + 8 * len(node["sorted"])
    name_at = {}
    for name in names:
        name_at[name] = at
        at += 2 + 2 * len(name)
    at = align(at, 4)
    for leaf in leaves:
        leaf["at"] = at
        at += 16
    for leaf in leaves:
        at = align(at, 8)
        leaf["data_at"] = at
        at += len(leaf["data"])
    out = bytearray(align(at, 8))
    for node in directories:
        chars, stamp, major, minor = node["info"]
        named = sum(1 for key, _ in node["sorted"] if isinstance(key, str))
        struct.pack_into("<IIHHHH", out, node["at"], chars, stamp, major, minor, named, len(node["sorted"]) - named)
        for number, (key, child) in enumerate(node["sorted"]):
            name = (0x80000000 | name_at[key]) if isinstance(key, str) else key
            target = (0x80000000 | child["at"]) if "entries" in child else child["at"]
            struct.pack_into("<II", out, node["at"] + 16 + 8 * number, name, target)
    for name, offset in name_at.items():
        struct.pack_into("<H", out, offset, len(name))
        raw = name.encode("utf-16-le")
        out[offset + 2:offset + 2 + len(raw)] = raw
    for leaf in leaves:
        struct.pack_into("<IIII", out, leaf["at"], section_rva + leaf["data_at"], len(leaf["data"]), leaf["codepage"], 0)
        out[leaf["data_at"]:leaf["data_at"] + len(leaf["data"])] = leaf["data"]
    for node in directories:
        node.pop("sorted", None)
        node.pop("at", None)
    for leaf in leaves:
        leaf.pop("at", None)
        leaf.pop("data_at", None)
    return bytes(out)


def child(node, key):
    for entry_key, entry in node["entries"]:
        if entry_key == key:
            return entry
    return None


def replace_icon(root, images):
    """Swap every icon in the tree for the new images. Returns the number of icon groups."""
    groups = child(root, RT_GROUP_ICON)
    icons = child(root, RT_ICON)
    language = 1033
    if groups and groups["entries"]:
        first = groups["entries"][0][1]
        if first.get("entries"):
            language = first["entries"][0][0]
    info = (icons or groups or root)["info"]
    new_icons = {"info": info, "entries": []}
    group = struct.pack("<HHH", 0, 1, len(images))
    for number, (width, height, colors, planes, bits, image) in enumerate(images, 1):
        new_icons["entries"].append((number, {"info": info, "entries": [(language, {"data": image, "codepage": 0})]}))
        group += struct.pack("<BBBBHHIH", width, height, colors, 0, planes, bits, len(image), number)
    root["entries"] = [(key, node) for key, node in root["entries"] if key != RT_ICON]
    root["entries"].append((RT_ICON, new_icons))
    if not groups or not groups["entries"]:
        groups = {"info": info, "entries": [(1, {"info": info, "entries": [(language, {"data": group, "codepage": 0})]})]}
        root["entries"] = [(key, node) for key, node in root["entries"] if key != RT_GROUP_ICON]
        root["entries"].append((RT_GROUP_ICON, groups))
        return 1
    for _, name_node in groups["entries"]:
        if "entries" not in name_node:
            continue
        for _, leaf in name_node["entries"]:
            if "data" in leaf:
                leaf["data"] = group
    return len(groups["entries"])


def pe_checksum(data, checksum_at):
    total = 0
    length = len(data)
    padded = data + b"\0" * (length % 2)
    words = struct.unpack("<%dH" % (len(padded) // 2), padded)
    skip = checksum_at // 2
    for index, word in enumerate(words):
        if index == skip or index == skip + 1:
            continue
        total += word
        total = (total & 0xFFFF) + (total >> 16)
    total = (total & 0xFFFF) + (total >> 16)
    return (total + length) & 0xFFFFFFFF


def with_new_icon(original, images, log=print):
    """The .exe bytes with its icon replaced. The resources move to a new last section;
    every byte of the old sections stays where it was."""
    pe = Pe(original)
    root = read_tree(pe)
    old_types = sorted(str(key) for key, _ in root["entries"])
    groups = replace_icon(root, images)

    header_end = pe.table + 40 * (pe.section_count + 1)
    first_raw = min([rawptr for *_, rawsize, rawptr in pe.sections if rawsize] or [pe.size_of_headers])
    if header_end > min(pe.size_of_headers, first_raw):
        raise ExeError("the .exe has no room for one more section header")
    last_end_rva = max(vaddr + max(vsize, rawsize) for _, vsize, vaddr, rawsize, _ in pe.sections)
    section_rva = align(last_end_rva, pe.section_align)
    body = build_tree(root, section_rva)

    out = bytearray(original)
    cert_offset, cert_size = pe.directory(4)
    if cert_size:
        if cert_offset + cert_size == len(out):
            del out[cert_offset:]
            log("  note: the .exe was signed; the signature no longer fits a changed .exe, so it was removed")
        else:
            raise ExeError("the .exe's signature isn't at its end; left as it is")
        struct.pack_into("<II", out, pe.directories + 8 * 4, 0, 0)
    raw_end = max([rawptr + rawsize for *_, rawsize, rawptr in pe.sections] + [len(out)])
    raw_at = align(raw_end, pe.file_align)
    raw_size = align(len(body), pe.file_align)
    out += b"\0" * (raw_at - len(out))
    out += body + b"\0" * (raw_size - len(body))

    header = NEW_SECTION + struct.pack("<IIII", len(body), section_rva, raw_size, raw_at) + b"\0" * 12
    header += struct.pack("<I", 0x40000040)  # initialised data, readable
    out[pe.table + 40 * pe.section_count:pe.table + 40 * pe.section_count + 40] = header
    struct.pack_into("<H", out, pe.coff + 2, pe.section_count + 1)
    initialised = struct.unpack_from("<I", out, pe.optional + 8)[0]
    struct.pack_into("<I", out, pe.optional + 8, (initialised + raw_size) & 0xFFFFFFFF)
    struct.pack_into("<I", out, pe.optional + 56, align(section_rva + len(body), pe.section_align))
    struct.pack_into("<II", out, pe.directories + 8 * 2, section_rva, len(body))
    struct.pack_into("<I", out, pe.checksum_at, 0)
    struct.pack_into("<I", out, pe.checksum_at, pe_checksum(bytes(out), pe.checksum_at))

    # Read it back: same resource types, and the new icons in place.
    check = Pe(bytes(out))
    again = read_tree(check)
    if sorted(str(key) for key, _ in again["entries"]) != sorted(set(old_types) | {str(RT_ICON), str(RT_GROUP_ICON)}):
        raise ExeError("the new .exe doesn't read back with the same resources")
    icons = [leaf["entries"][0][1]["data"] for _, leaf in child(again, RT_ICON)["entries"]]
    if icons != [image for *_, image in images]:
        raise ExeError("the new .exe doesn't read back with the new icon")
    for number, (name, vsize, vaddr, rawsize, rawptr) in enumerate(pe.sections):
        if check.sections[number] != (name, vsize, vaddr, rawsize, rawptr):
            raise ExeError("a section moved")
    return bytes(out), groups


# ---------------------------------------------------------------------------
# Finding the game
# ---------------------------------------------------------------------------

def find_exe(path):
    path = os.path.abspath(os.path.expanduser(path))
    if os.path.isfile(path):
        return path
    if not os.path.isdir(path):
        raise ExeError("can't find " + path)
    found = []
    for name in sorted(os.listdir(path)):
        low = name.lower()
        if low.endswith(".exe") and not any(word in low for word in SKIP_EXES):
            found.append(os.path.join(path, name))
    if not found:
        raise ExeError("no game .exe in " + path)
    tits = [exe for exe in found if "tainted" in os.path.basename(exe).lower() or "tits" in os.path.basename(exe).lower()]
    if len(tits) == 1:
        return tits[0]
    if len(found) == 1:
        return found[0]
    raise ExeError("more than one .exe in " + path + "; name the game's .exe itself")


def main(argv=None):
    here = os.path.dirname(os.path.abspath(__file__))
    parser = argparse.ArgumentParser(description="Give the Windows TiTS .exe the TITSI icon.")
    parser.add_argument("game", help="the game folder, or the game's .exe")
    parser.add_argument("--ico", default=os.path.join(here, "TITSI-icon", "titsi.ico"),
                        help="the icon to use (default: TITSI-icon/titsi.ico next to this file)")
    parser.add_argument("--undo", action="store_true", help="put the untouched .exe back")
    parser.add_argument("--dry-run", action="store_true", help="show what would change, write nothing")
    args = parser.parse_args(argv)

    try:
        exe = find_exe(args.game)
    except ExeError as exc:
        print("STOP: " + str(exc) + ".")
        return 1
    backup = exe + BACKUP_SUFFIX
    print("Game program: " + exe)

    if args.undo:
        if not os.path.isfile(backup):
            print("Nothing to undo: there's no " + os.path.basename(backup) + ".")
            return 0
        if args.dry_run:
            print("DRY RUN: would put back the untouched .exe.")
            return 0
        try:
            shutil.copyfile(backup, exe)
            os.remove(backup)
        except OSError as exc:
            print("STOP: " + str(exc) + ". Close the game and try again.")
            return 1
        print("Put back the game's own icon (the untouched .exe).")
        return 0

    source = backup if os.path.isfile(backup) else exe
    try:
        with open(args.ico, "rb") as handle:
            images = read_ico(handle.read())
        with open(source, "rb") as handle:
            original = handle.read()
        new, groups = with_new_icon(original, images)
    except (OSError, ExeError, struct.error, IndexError, ValueError, UnicodeDecodeError) as exc:
        print("STOP: " + str(exc) + ". Nothing was changed.")
        return 1
    sizes = ", ".join(str(width or 256) for width, *_ in images)
    print("Icon: " + os.path.basename(args.ico) + " (" + sizes + " px), in " + str(groups) + " icon group(s)")
    if args.dry_run:
        print("DRY RUN: nothing written.")
        return 0
    try:
        if not os.path.isfile(backup):
            shutil.copyfile(exe, backup)
            print("Kept the untouched .exe as " + os.path.basename(backup))
        temp = exe + ".titsi-new"
        with open(temp, "wb") as handle:
            handle.write(new)
        os.replace(temp, exe)
    except OSError as exc:
        print("STOP: " + str(exc) + ". Close the game and try again.")
        return 1
    print("Done. The game's .exe now has the TITSI icon. Undo with --undo.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
