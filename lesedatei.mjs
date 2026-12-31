// Mit node lesedatei.mjs aus Briefen und Vorlesefunktion eine einzelne Lesedatei bauen.
import {readFileSync,writeFileSync} from 'node:fs'
const datei=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const pult=datei('index.html').match(/<section id="vortrag"[\s\S]*?<\/section>/)[0]
const html=`<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Werthers Briefe · Lesedatei</title><style>
*{box-sizing:border-box}
body{margin:0;display:flex;flex-direction:column;height:100vh;height:100dvh;background:#fbf5e5;color:#1a332d}
#seiten{flex:1;min-height:0;overflow:auto}
main{width:min(92%,700px);margin:2em auto 5em}
nav{background:#153630;color:#ffedc9;display:flex;align-items:center;justify-content:center;padding:8px;gap:6px}
nav button,nav select{background:#153630;color:#ffedc9;font:17px Georgia;border:0;padding:8px;max-width:70%;cursor:pointer}
button:disabled{opacity:.5}
h1{font:normal clamp(32px,5vw,54px) Georgia;margin:12px 0}
b{font:600 13px system-ui;letter-spacing:2px;color:#973b20;text-transform:uppercase}
p{font:clamp(19px,2vw,23px)/1.66 Georgia,serif}
#letter p:first-child:first-letter{font-size:2em;color:#943d2a}
.beleuchtet{background:#ffdb74;color:#392514;box-shadow:0 2px #bb7b26}
#stimme{background:transparent;border:0;cursor:pointer}
summary,details{font:15px/1.5 system-ui;color:#634632;cursor:pointer}
${datei('vortrag.css')}
</style><div id="seiten"><nav><button id="vorher" aria-label="Vorheriges Blatt">←</button><select id="wahl" aria-label="Brief wählen"></select><button id="weiter" aria-label="Nächstes Blatt">→</button></nav>
<main><b id="buch"></b><h1 id="datum"></h1>
<button id="stimme" aria-expanded="false" aria-controls="vortrag">▶ Vorlesen</button> <label><input id="fortlaufend" type="checkbox" checked> Weiterblättern</label>
<details><summary>Über diese Lesedatei</summary>Johann Wolfgang Goethe · Die Leiden des jungen Werther. Beide Bücher mit dem Herausgeberbericht. Die Stimme des Geräts liest den Text. Wähle eine installierte deutsche Stimme oder öffne eine lokale Aufnahme. Das Leselicht bei eigenen Aufnahmen ist eine Schätzung nach Textlänge. Die Datei enthält weder eine Tonaufnahme noch Spielstände.</details>
<article id="letter"></article></main></div><div id="klang" hidden></div>${pult}
<script>
${datei('briefe.js')}
${datei('vortrag.js')}
const ui=id=>document.getElementById(id)
const vortrag=Lesestimme(briefe,()=>{},lesen)
const wahl=ui('wahl')
briefe.forEach((r,i)=>wahl.add(new Option((i+1)+' · '+r[1],i)))
function lesen(i,automatisch=false){
 wahl.selectedIndex=i
 ui('buch').textContent='Werthers Briefe · '+(i<39?'Erstes Buch':'Zweites Buch')
 ui('datum').textContent=briefe[i][1]
 ui('letter').replaceChildren(...briefe[i][2].map(t=>{const p=document.createElement('p');p.textContent=t;return p}))
 ui('seiten').scrollTop=0
 vortrag.blatt(i,automatisch)
 ui('vorher').disabled=i===0
 ui('weiter').disabled=i===briefe.length-1
}
wahl.onchange=()=>lesen(wahl.selectedIndex)
ui('vorher').onclick=()=>lesen(wahl.selectedIndex-1)
ui('weiter').onclick=()=>lesen(wahl.selectedIndex+1)
lesen(0)
</script></html>`
writeFileSync(new URL('werther-offline.html',import.meta.url),html)
