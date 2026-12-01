#!/usr/bin/env python3
# TN_AppName (Modv3.1) - renames the TiTS Android app: the name under its icon, in the
# app drawer, in recent apps and in the installer. Part of TITSI (TITS Improvements).
#
# The app name isn't in the game's JavaScript, so NestPatcher can't change it. It lives
# in the APK's AndroidManifest.xml and resources.arsc. This tool reads both from your
# untouched APK in original/, renames the app, and writes the two files into
# extracted/apk/. Step 9 of the Android build guide then puts them into the APK.
# It only changes the name. The package id stays the same, so the modded app still
# updates your earlier modded install and keeps its saves.
#
# Use (in Termux, from your TITS-Modding folder):
#     python mods/TN_AppName_v3.1.py               (names it TITSI)
#     python mods/TN_AppName_v3.1.py "Other name"  (any name you like)
#     python mods/TN_AppName_v3.1.py --undo        (back to the original files)
# Then pack with step 9 of BUILDING_TITS_ANDROID_MODDED (it adds resources.arsc and
# AndroidManifest.xml with "zip -0").
#
# Pure Python 3, nothing to install. It always starts from the APK in original/, so
# running it again (or with another name) is safe.
# Written by Claude at TechyNest's behest.

import argparse
import glob
import os
import struct
import sys
import zipfile

DEFAULT_NAME = "TITSI"

RES_STRING_POOL = 0x0001
RES_TABLE = 0x0002
RES_XML = 0x0003
RES_XML_START_ELEMENT = 0x0102
RES_XML_RESOURCE_MAP = 0x0180
RES_TABLE_PACKAGE = 0x0200
RES_TABLE_TYPE = 0x0201

TYPE_REFERENCE = 0x01
TYPE_STRING = 0x03
ATTR_LABEL = 0x01010001  # android:label

UTF8_FLAG = 0x100
SORTED_FLAG = 0x1
NO_ENTRY = 0xFFFFFFFF


class ApkError(Exception):
    pass


# ---------------------------------------------------------------------------
# String pools (the same layout in AndroidManifest.xml and resources.arsc)
# ---------------------------------------------------------------------------

def chunk_header(data, offset):
    if offset + 8 > len(data):
        raise ApkError("file ends inside a chunk header")
    kind, header_size, size = struct.unpack_from("<HHI", data, offset)
    if size < 8 or offset + size > len(data):
        raise ApkError("bad chunk size at " + str(offset))
    return kind, header_size, size


def utf8_length(data, pos):
    value = data[pos]
    if value & 0x80:
        return ((value & 0x7F) << 8) | data[pos + 1], pos + 2
    return value, pos + 1


def utf16_length(data, pos):
    value = struct.unpack_from("<H", data, pos)[0]
    if value & 0x8000:
        low = struct.unpack_from("<H", data, pos + 2)[0]
        return ((value & 0x7FFF) << 16) | low, pos + 4
    return value, pos + 2


class StringPool:
    """A ResStringPool chunk that can point any of its strings at new text."""

    def __init__(self, data, offset):
        kind, header_size, size = chunk_header(data, offset)
        if kind != RES_STRING_POOL:
            raise ApkError("expected a string pool at " + str(offset))
        (self.count, self.style_count, self.flags,
         self.strings_start, self.styles_start) = struct.unpack_from("<IIIII", data, offset + 8)
        self.offset, self.header_size, self.size = offset, header_size, size
        self.data = data[offset:offset + size]
        self.utf8 = bool(self.flags & UTF8_FLAG)
        index_at = header_size
        self.string_offsets = list(struct.unpack_from("<" + "I" * self.count, self.data, index_at))
        self.style_offsets = list(struct.unpack_from(
            "<" + "I" * self.style_count, self.data, index_at + 4 * self.count))
        strings_end = self.styles_start if self.style_count else size
        self.string_data = bytearray(self.data[self.strings_start:strings_end])
        self.style_data = self.data[self.styles_start:size] if self.style_count else b""
        self.changed = False

    def get(self, index):
        pos = self.string_offsets[index]
        data = self.string_data
        if self.utf8:
            _, pos = utf8_length(data, pos)
            length, pos = utf8_length(data, pos)
            return bytes(data[pos:pos + length]).decode("utf-8", errors="replace")
        length, pos = utf16_length(data, pos)
        return bytes(data[pos:pos + 2 * length]).decode("utf-16-le", errors="replace")

    def set(self, index, text):
        """Point string number `index` at new text. The old bytes stay unused, so every
        other string, and every place that refers to a string by number, is unchanged."""
        if self.utf8:
            raw = text.encode("utf-8")
            chars = len(text.encode("utf-16-le")) // 2
            if chars > 0x7FFF or len(raw) > 0x7FFF:
                raise ApkError("name is too long")
            encoded = b""
            for value in (chars, len(raw)):
                encoded += bytes([value]) if value < 0x80 else bytes([0x80 | (value >> 8), value & 0xFF])
            encoded += raw + b"\x00"
        else:
            raw = text.encode("utf-16-le")
            chars = len(raw) // 2
            if chars > 0x7FFF:
                raise ApkError("name is too long")
            encoded = struct.pack("<H", chars) + raw + b"\x00\x00"
        self.string_offsets[index] = len(self.string_data)
        self.string_data += encoded
        self.changed = True

    def build(self):
        string_data = bytes(self.string_data)
        string_data += b"\x00" * (-len(string_data) % 4)
        strings_start = self.header_size + 4 * (self.count + self.style_count)
        styles_start = strings_start + len(string_data) if self.style_count else 0
        size = strings_start + len(string_data) + len(self.style_data)
        # A changed string may no longer be in sorted order, so drop the "sorted" mark.
        flags = self.flags & ~SORTED_FLAG if self.changed else self.flags
        header = bytearray(self.data[:self.header_size])
        struct.pack_into("<HHI", header, 0, RES_STRING_POOL, self.header_size, size)
        struct.pack_into("<IIIII", header, 8, self.count, self.style_count, flags,
                         strings_start, styles_start)
        offsets = struct.pack("<" + "I" * self.count, *self.string_offsets)
        offsets += struct.pack("<" + "I" * self.style_count, *self.style_offsets)
        return bytes(header) + offsets + string_data + self.style_data


def replace_chunk(data, offset, old_size, new_chunk):
    """Swap a child chunk and grow the file's outer chunk to match."""
    out = bytearray(data[:offset] + new_chunk + data[offset + old_size:])
    struct.pack_into("<I", out, 4, len(out))
    return bytes(out)


# ---------------------------------------------------------------------------
# AndroidManifest.xml (binary XML): find every android:label
# ---------------------------------------------------------------------------

def manifest_labels(data):
    """Labels of <application>, <activity> and <activity-alias>, as
    (element, value_type, value, attribute_value_offset)."""
    kind, header_size, size = chunk_header(data, 0)
    if kind != RES_XML:
        raise ApkError("AndroidManifest.xml isn't a compiled Android manifest")
    pool = None
    resource_ids = []
    labels = []
    offset = header_size
    while offset < size:
        kind, chunk_header_size, chunk_size = chunk_header(data, offset)
        if kind == RES_STRING_POOL and pool is None:
            pool = StringPool(data, offset)
        elif kind == RES_XML_RESOURCE_MAP:
            count = (chunk_size - chunk_header_size) // 4
            resource_ids = list(struct.unpack_from("<" + "I" * count, data, offset + chunk_header_size))
        elif kind == RES_XML_START_ELEMENT and pool is not None:
            ext = offset + chunk_header_size
            name_index = struct.unpack_from("<I", data, ext + 4)[0]
            attr_start, attr_size, attr_count = struct.unpack_from("<HHH", data, ext + 8)
            element = pool.get(name_index) if name_index != NO_ENTRY else ""
            if element in ("application", "activity", "activity-alias"):
                for number in range(attr_count):
                    at = ext + attr_start + number * attr_size
                    attr_name = struct.unpack_from("<I", data, at + 4)[0]
                    is_label = (attr_name < len(resource_ids) and resource_ids[attr_name] == ATTR_LABEL)
                    if not is_label and not resource_ids and pool.get(attr_name) == "label":
                        is_label = True
                    if is_label:
                        value_type = data[at + 15]
                        value = struct.unpack_from("<I", data, at + 16)[0]
                        labels.append((element, value_type, value, at))
        offset += chunk_size
    if pool is None:
        raise ApkError("AndroidManifest.xml has no string pool")
    return pool, labels


# ---------------------------------------------------------------------------
# resources.arsc: find the string values of a resource id
# ---------------------------------------------------------------------------

def table_string_values(data, resource_id):
    """Every (pool index, config offset) holding a string value for resource_id,
    across all languages and screen sizes. Follows one level of reference."""
    kind, header_size, size = chunk_header(data, 0)
    if kind != RES_TABLE:
        raise ApkError("resources.arsc isn't a compiled resource table")
    package_id = resource_id >> 24
    type_id = (resource_id >> 16) & 0xFF
    entry_id = resource_id & 0xFFFF
    found = []
    offset = header_size
    while offset < size:
        kind, chunk_header_size, chunk_size = chunk_header(data, offset)
        if kind == RES_TABLE_PACKAGE and struct.unpack_from("<I", data, offset + 8)[0] == package_id:
            inner = offset + chunk_header_size
            end = offset + chunk_size
            while inner < end:
                ikind, iheader, isize = chunk_header(data, inner)
                if ikind == RES_TABLE_TYPE and data[inner + 8] == type_id:
                    value = type_entry_value(data, inner, iheader, entry_id)
                    if value is not None:
                        found.append(value)
                inner += isize
        offset += chunk_size
    results = []
    for value_type, value in found:
        if value_type == TYPE_STRING:
            results.append(value)
        elif value_type == TYPE_REFERENCE and value != resource_id:
            for other_type, other in [v for v in _follow(data, value)]:
                if other_type == TYPE_STRING:
                    results.append(other)
    return results


def _follow(data, resource_id):
    kind, header_size, size = chunk_header(data, 0)
    package_id = resource_id >> 24
    type_id = (resource_id >> 16) & 0xFF
    entry_id = resource_id & 0xFFFF
    offset = header_size
    while offset < size:
        kind, chunk_header_size, chunk_size = chunk_header(data, offset)
        if kind == RES_TABLE_PACKAGE and struct.unpack_from("<I", data, offset + 8)[0] == package_id:
            inner = offset + chunk_header_size
            while inner < offset + chunk_size:
                ikind, iheader, isize = chunk_header(data, inner)
                if ikind == RES_TABLE_TYPE and data[inner + 8] == type_id:
                    value = type_entry_value(data, inner, iheader, entry_id)
                    if value is not None:
                        yield value
                inner += isize
        offset += chunk_size


FLAG_SPARSE = 0x01
FLAG_OFFSET16 = 0x02
ENTRY_FLAG_COMPLEX = 0x0001
ENTRY_FLAG_COMPACT = 0x0008


def type_entry_value(data, offset, header_size, entry_id):
    """(value type, value) of one entry in a ResTable_type chunk, or None."""
    flags = data[offset + 9]
    entry_count, entries_start = struct.unpack_from("<II", data, offset + 12)
    index_at = offset + header_size
    entry_offset = None
    if flags & FLAG_SPARSE:
        for number in range(entry_count):
            idx, half = struct.unpack_from("<HH", data, index_at + 4 * number)
            if idx == entry_id:
                entry_offset = half * 4
                break
            if idx > entry_id:
                break
    elif entry_id < entry_count:
        if flags & FLAG_OFFSET16:
            half = struct.unpack_from("<H", data, index_at + 2 * entry_id)[0]
            entry_offset = None if half == 0xFFFF else half * 4
        else:
            value = struct.unpack_from("<I", data, index_at + 4 * entry_id)[0]
            entry_offset = None if value == NO_ENTRY else value
    if entry_offset is None:
        return None
    at = offset + entries_start + entry_offset
    entry_size, entry_flags = struct.unpack_from("<HH", data, at)
    if entry_flags & ENTRY_FLAG_COMPACT:
        # Compact entry: the key sits in the size field, the type in the flags' top byte.
        return entry_flags >> 8, struct.unpack_from("<I", data, at + 4)[0]
    if entry_flags & ENTRY_FLAG_COMPLEX:
        return None
    value_at = at + entry_size
    return data[value_at + 3], struct.unpack_from("<I", data, value_at + 4)[0]


def table_pool(data):
    kind, header_size, size = chunk_header(data, 0)
    if kind != RES_TABLE:
        raise ApkError("resources.arsc isn't a compiled resource table")
    return StringPool(data, header_size)


# ---------------------------------------------------------------------------
# The rename
# ---------------------------------------------------------------------------

def rename(manifest, table, new_name, log=print):
    """Return (manifest, table, old names) with every app/activity label renamed."""
    mpool, labels = manifest_labels(manifest)
    if not labels:
        raise ApkError("the manifest has no app name (android:label) to change")
    tpool = table_pool(table)
    old_names = []
    manifest_indexes, table_indexes = set(), set()
    for element, value_type, value, _ in labels:
        if value_type == TYPE_STRING:
            manifest_indexes.add(value)
        elif value_type == TYPE_REFERENCE:
            indexes = table_string_values(table, value)
            if not indexes:
                log("  note: the " + element + " label points at a resource with no plain text; left as it is")
            table_indexes.update(indexes)
    for index in sorted(manifest_indexes):
        old_names.append(mpool.get(index))
        mpool.set(index, new_name)
    for index in sorted(table_indexes):
        if index < tpool.count:
            old_names.append(tpool.get(index))
            tpool.set(index, new_name)
    if mpool.changed:
        manifest = replace_chunk(manifest, mpool.offset, mpool.size, mpool.build())
    if tpool.changed:
        table = replace_chunk(table, tpool.offset, tpool.size, tpool.build())
    if not old_names:
        raise ApkError("found the app's label but no text to change")
    return manifest, table, old_names


def app_names(manifest, table):
    """The current labels, for checking a result."""
    mpool, labels = manifest_labels(manifest)
    tpool = table_pool(table)
    names = []
    for element, value_type, value, _ in labels:
        if value_type == TYPE_STRING:
            names.append((element, mpool.get(value)))
        elif value_type == TYPE_REFERENCE:
            for index in table_string_values(table, value):
                names.append((element, tpool.get(index)))
    return names


def main(argv=None):
    here = os.path.dirname(os.path.abspath(__file__))
    parser = argparse.ArgumentParser(description="Rename the TiTS Android app (TITSI).")
    parser.add_argument("name", nargs="?", default=DEFAULT_NAME, help="new app name (default: TITSI)")
    parser.add_argument("--project", default=os.path.dirname(here),
                        help="your TITS-Modding folder (default: the folder above this file)")
    parser.add_argument("--apk", help="the untouched TiTS APK (default: the one in original/)")
    parser.add_argument("--undo", action="store_true", help="put the original files back in extracted/apk")
    parser.add_argument("--dry-run", action="store_true", help="show what would change, write nothing")
    args = parser.parse_args(argv)

    project = os.path.abspath(args.project)
    apk = args.apk
    if not apk:
        apks = sorted(glob.glob(os.path.join(project, "original", "*.apk")))
        if len(apks) != 1:
            print("STOP: put exactly one untouched TiTS APK in " + os.path.join(project, "original")
                  + " (found " + str(len(apks)) + "), or name it with --apk.")
            return 1
        apk = apks[0]
    target = os.path.join(project, "extracted", "apk")
    if not os.path.isdir(target):
        print("STOP: " + target + " doesn't exist. Unpack the APK first (step 3 of the build guide).")
        return 1
    name = args.name.strip()
    if not name:
        print("STOP: the name is empty.")
        return 1
    try:
        with zipfile.ZipFile(apk) as archive:
            manifest = archive.read("AndroidManifest.xml")
            table = archive.read("resources.arsc")
    except (OSError, KeyError, zipfile.BadZipFile) as exc:
        print("STOP: couldn't read " + apk + ": " + str(exc))
        return 1

    try:
        if args.undo:
            new_manifest, new_table, old = manifest, table, []
        else:
            new_manifest, new_table, old = rename(manifest, table, name)
            check = app_names(new_manifest, new_table)
            if not check or any(label != name for _, label in check):
                raise ApkError("the renamed files don't read back as " + repr(name))
    except (ApkError, struct.error, IndexError, ValueError) as exc:
        print("STOP: " + str(exc) + ". Nothing was changed.")
        return 1

    if args.undo:
        print("Putting back the original app name from " + os.path.basename(apk))
    else:
        print("App name: " + ", ".join(sorted(set(old))) + " -> " + name)
    if args.dry_run:
        print("DRY RUN: nothing written.")
        return 0
    for file_name, content in (("AndroidManifest.xml", new_manifest), ("resources.arsc", new_table)):
        with open(os.path.join(target, file_name), "wb") as handle:
            handle.write(content)
    print("Wrote AndroidManifest.xml and resources.arsc to " + target)
    print("Now pack the APK (step 9): it adds both files with zip -0.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
