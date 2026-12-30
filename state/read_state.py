"""Read both Zikr files once, before Quickshell enables any writes."""
import json
import os
import stat
import sys


def read_file(path, limit):
    try:
        fd = os.open(path, os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW)
    except FileNotFoundError:
        return None

    with os.fdopen(fd, "rb", buffering=0) as source:
        info = os.fstat(fd)
        if not stat.S_ISREG(info.st_mode) or info.st_size > limit:
            raise ValueError("expected a regular file within the size limit")
        # Bound the read itself in case the file grows after fstat.
        data = source.read(info.st_size + 1)
        if len(data) != info.st_size:
            raise ValueError("file changed size during read")
        return data.decode("utf-8")


if __name__ == "__main__":
    try:
        progress = read_file(sys.argv[1], 256 * 1024)
        personal = read_file(sys.argv[2], 4 * 1024 * 1024)
    except (OSError, ValueError) as error:
        sys.exit(f"Zikr: cannot read saved data: {error}")

    # Only absent files produce null. Keep all JSON parsing in the plugin.
    sys.stdout.buffer.write(json.dumps([progress, personal], ensure_ascii=False).encode("utf-8"))
