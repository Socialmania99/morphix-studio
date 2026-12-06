"""Package extension for private review, not public distribution."""
from pathlib import Path
import zipfile
root=Path(__file__).resolve().parents[1]; out=root/'dist';out.mkdir(exist_ok=True); target=out/'WebMorph-v0.1.0.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted((root/'extension').rglob('*')):
  if p.is_file() and '__pycache__' not in p.parts:
   z.write(p,Path('WebMorph')/p.relative_to(root/'extension'))
print(target)
