#!/usr/bin/env python3
"""TN_ExeIcon on a real Windows program: gives a copy of python.exe the TITSI icon,
checks Windows reads the new icon from it, checks it still runs, then undoes it.
Off Windows it skips."""
import ctypes
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TOOL = os.path.join(HERE, "..", "mods", "TITS-Mods", "TN_ExeIcon_v3.1.py")


def main():
    if os.name != "nt":
        print("SKIP: needs Windows")
        return 0
    from ctypes import wintypes
    work = tempfile.mkdtemp(prefix="titsi-icon-")
    try:
        game = os.path.join(work, "Trials in Tainted Space")
        os.makedirs(game)
        exe = os.path.join(game, "Trials in Tainted Space.exe")
        shutil.copyfile(sys.executable, exe)
        original = open(exe, "rb").read()

        result = subprocess.run([sys.executable, TOOL, game], capture_output=True, text=True)
        print(result.stdout + result.stderr)
        assert result.returncode == 0, "tool failed"
        assert os.path.isfile(exe + ".titsi-original"), "no untouched copy kept"
        assert open(exe, "rb").read() != original, "exe unchanged"

        # Windows itself reads the new 256 px icon.
        extract = ctypes.windll.user32.PrivateExtractIconsW
        extract.argtypes = [wintypes.LPCWSTR, ctypes.c_int, ctypes.c_int, ctypes.c_int,
                            ctypes.POINTER(wintypes.HICON), ctypes.POINTER(wintypes.UINT),
                            wintypes.UINT, wintypes.UINT]
        icon = wintypes.HICON()
        ident = wintypes.UINT()
        got = extract(exe, 0, 256, 256, ctypes.byref(icon), ctypes.byref(ident), 1, 0)
        assert got == 1 and icon.value, "Windows couldn't read the new icon"
        ctypes.windll.user32.DestroyIcon(icon)
        count = ctypes.windll.shell32.ExtractIconExW(exe, -1, None, None, 0)
        assert count >= 1, "Windows sees no icon group"

        # The changed program still starts and runs.
        env = dict(os.environ)
        env["PATH"] = os.path.dirname(sys.executable) + os.pathsep + env.get("PATH", "")
        env["PYTHONHOME"] = sys.base_prefix
        run = subprocess.run([exe, "-c", "print('titsi ok')"], capture_output=True, text=True, env=env)
        print(run.stdout + run.stderr)
        assert run.returncode == 0 and "titsi ok" in run.stdout, "changed exe doesn't run"

        # Running it again builds from the untouched copy, so nothing grows.
        changed = open(exe, "rb").read()
        assert subprocess.run([sys.executable, TOOL, exe]).returncode == 0
        assert open(exe, "rb").read() == changed, "second run gave a different exe"

        assert subprocess.run([sys.executable, TOOL, game, "--undo"]).returncode == 0
        assert open(exe, "rb").read() == original, "undo didn't restore the exe"
        assert not os.path.exists(exe + ".titsi-original")
        print("ALL PASSED")
        return 0
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
