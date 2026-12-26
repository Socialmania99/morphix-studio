"""Create the unpackable MV3 package from the current source tree."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
extension = root / "extension"
manifest = json.loads((extension / "manifest.json").read_text(encoding="utf-8"))
out = root / "dist" / f"Morphix-Studio-v{manifest['version']}.zip"
out.parent.mkdir(exist_ok=True)
with ZipFile(out, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
    for source in sorted(extension.rglob("*")):
        if source.is_file() and source.name not in {".DS_Store", "Thumbs.db"}:
            archive.write(source, source.relative_to(extension).as_posix())
with ZipFile(out) as archive:
    assert archive.testzip() is None and "manifest.json" in archive.namelist()
print(out.name)
