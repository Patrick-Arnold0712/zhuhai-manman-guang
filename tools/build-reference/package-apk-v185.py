from pathlib import Path
import sys,zipfile
root=Path(__file__).resolve().parent/'apk-build-v185'
if sys.argv[1]=='classes':
 with zipfile.ZipFile(root/'classes.jar','w',zipfile.ZIP_DEFLATED) as z:
  for p in (root/'classes').rglob('*.class'):z.write(p,p.relative_to(root/'classes').as_posix())
elif sys.argv[1]=='dex':
 with zipfile.ZipFile(root/'unsigned.apk','a',zipfile.ZIP_DEFLATED) as z:
  for p in (root/'dex').glob('*.dex'):z.write(p,p.name)
else:raise ValueError('Expected classes or dex')
