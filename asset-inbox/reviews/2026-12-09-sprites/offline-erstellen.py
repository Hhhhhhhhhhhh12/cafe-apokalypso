from pathlib import Path
import base64,json
root=Path(__file__).parent;data=json.loads((root/'daten.json').read_text());paths={'raum.png','jana-groessenvergleich.png'}|{p['src'] for p in data['props']}
for c in data['cast']:paths.update(c['images'].values());paths.add(c['reference'])
assets={p:'data:image/png;base64,'+base64.b64encode((root/p).read_bytes()).decode() for p in sorted(paths)}
js=(root/'review.js').read_text().replace("const data=await fetch('daten.json').then(r=>r.json());",'const data='+json.dumps(data,ensure_ascii=False)+';')
js=js.replace('im.src=src;', 'im.src=embeddedAssets[src]||src;').replace('im.src=c.images.vorne;', 'im.src=embeddedAssets[c.images.vorne]||c.images.vorne;')
js='const embeddedAssets='+json.dumps(assets)+';\n'+js
html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="review.css">','<style>'+(root/'review.css').read_text()+'</style>')
html=html.replace('src="jana-groessenvergleich.png"','src="'+assets['jana-groessenvergleich.png']+'"').replace('<script src="review.js"></script>','<script>'+js+'</script>')
(root/'abnahme-offline.html').write_text(html)
print('Offline-Abnahme erstellt:',round((root/'abnahme-offline.html').stat().st_size/1024/1024,1),'MB; alle sichtbaren Grafiken eingebettet.')
