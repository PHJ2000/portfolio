"""Build an offline, deterministic bundle with the same allow-list used in preview."""

import json
import subprocess
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
entry = (
    'import {files} from "./_studio/preview.mjs"; console.log(JSON.stringify(files))'
)
names = json.loads(
    subprocess.check_output(
        ["node", "--input-type=module", "-e", entry, "package"], cwd=root
    )
)
dest = root / ".work/PHJ2000-portfolio.zip"
dest.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(dest, "w") as archive:
    for name in sorted(names):
        info = zipfile.ZipInfo(name, (2026, 12, 12, 0, 0, 0))
        info.external_attr = 0o100644 << 16
        archive.writestr(info, (root / name).read_bytes(), zipfile.ZIP_DEFLATED)
print(dest.name, dest.stat().st_size)
