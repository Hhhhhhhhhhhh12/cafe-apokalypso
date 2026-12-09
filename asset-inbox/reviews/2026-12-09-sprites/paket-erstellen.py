from pathlib import Path
import zipfile
root=Path(__file__).parent
with zipfile.ZipFile(root/'pixelorama-paket.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(root.glob('*/*.pxo')):z.write(p,str(p.relative_to(root)))
 for name in ['daten.json','animationsprofile.json','formatpruefung.json']:
  if (root/name).exists():z.write(root/name,name)
print('Pixelorama-Paket:',round((root/'pixelorama-paket.zip').stat().st_size/1024/1024,1),'MB')
