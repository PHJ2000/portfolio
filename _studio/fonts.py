"""Use the upstream font from the release archive or its raw URL. All work is local."""

import sys
from base64 import b64encode
from hashlib import sha256
from io import BytesIO
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
source = (
    Path(sys.argv[1]) if len(sys.argv) > 1 else root / ".work/PretendardVariable.woff2"
)
if (
    sha256(source.read_bytes()).hexdigest()
    != "9599f12fd42fc0bce1cd50b47a0c022e108d7aa64dd0d1bb0ed44f3282d900b4"
):
    raise SystemExit("Use the original variable WOFF2 from the v1.3.9 release.")
chars = set(range(32, 127))
for pattern in ("*.html", "assets/*.js", "assets/*.css"):
    for f in root.glob(pattern):
        if f.name == "type.css":
            continue
        chars.update(map(ord, f.read_text(encoding="utf-8")))
font = TTFont(source, recalcTimestamp=False)
opts = subset.Options()
opts.name_IDs = ["*"]
opts.name_languages = ["*"]
sub = subset.Subsetter(options=opts)
sub.populate(unicodes=chars)
sub.subset(font)
if "DSIG" in font:
    del font["DSIG"]
names = font["name"]
# Keep attribution and OFL metadata. The typeface is modified and renamed.
for rec in names.names:
    if rec.nameID in {0, 7, 8, 9, 10, 11, 12, 13, 14}:
        continue
    label = (
        rec.toUnicode()
        .replace("Pretendard", "PHJ Type")
        .replace("프리텐다드", "PHJ Type")
    )
    if rec.nameID in (6, 25):
        label = label.replace(" ", "")
    rec.string = label.encode(rec.getEncoding())
font.flavor = "woff2"
buffer = BytesIO()
font.save(buffer)
dest = root / "assets/type.css"
dest.write_text(
    "/* PHJ Type · OFL 1.1 · see OFL.txt */\n"
    "@font-face{font-family:PHJ;font-weight:45 920;font-display:swap;"
    "src:url(data:font/woff2;base64,"
    + b64encode(buffer.getvalue()).decode("ascii")
    + ') format("woff2")}\n',
    encoding="utf-8",
)
print(len(font.getBestCmap()), "characters,", dest.stat().st_size, "bytes")
