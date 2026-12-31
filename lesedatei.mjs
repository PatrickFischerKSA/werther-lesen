// Mit node lesedatei.mjs aus Briefen und Vorlesefunktion eine einzelne Lesedatei bauen.
import {readFileSync,writeFileSync} from 'node:fs'
const datei=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const dateiSize=i=>readFileSync(new URL('lesung/werther-'+i+'.mp3',import.meta.url)).length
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
#speichern{font:16px Georgia;color:#8a301c;cursor:pointer;padding:8px 0;border:none;border-bottom:1px solid;background:none}#stimme{background:transparent;border:0;cursor:pointer}
summary,details{font:15px/1.5 system-ui;color:#634632;cursor:pointer}
${datei('vortrag.css')}
</style><div id="seiten"><nav><button id="vorher" aria-label="Vorheriges Blatt">←</button><select id="wahl" aria-label="Brief wählen"></select><button id="weiter" aria-label="Nächstes Blatt">→</button></nav>
<main><b id="buch"></b><h1 id="datum"></h1>
<button id="stimme" aria-expanded="false" aria-controls="vortrag">▶ Hörbuch · Rainer</button> <label><input id="fortlaufend" type="checkbox" checked> Weiterblättern</label>
<p id="mitnehmen"><button id="speichern">Mit Ton herunterladen · 178 MB ↓</button> <small id="meldung" role="status"></small></p>
<details><summary>Über diese Lesedatei</summary>Johann Wolfgang Goethe · Die Leiden des jungen Werther. Beide Bücher mit dem Herausgeberbericht. Gelesen von Rainer für <a href="https://librivox.org/die-leiden-des-jungen-werthers-by-johann-wolfgang-von-goethe/">LibriVox</a>. Die elf Abschnitte wurden zu zwei Büchern verbunden und Kapitelansagen gekürzt. Die goldenen Stellen folgen automatisch ermittelten Zeitmarken. Mit den Pfeilen unter der Tonspur kannst du eine Stelle wiederholen oder vorgehen. Die Lesedatei enthält keine Spielstände.</details>
<article id="letter"></article></main></div><div id="klang" hidden></div>${pult}
<!--AUFNAHMEN-->
<script>
${datei('briefe.js')}
${datei('lesezeiten.js')}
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
if(ui('ton1'))ui('mitnehmen').remove()
else ui('speichern').onclick=async()=>{
 const status=ui('meldung'),knopf=ui('speichern')
 knopf.disabled=true
 try{
  const [start,ende]=(await (await fetch('werther-offline.html')).text()).split('<!--'+'AUFNAHMEN-->')
  if(!ende)throw Error()
  const teile=[start]
  for(const i of [1,2]){
   status.textContent='Buch '+i+' von 2 wird geladen …'
   const r=await fetch('lesung/werther-'+i+'.mp3')
   if(!r.ok)throw Error()
   const blob=await r.blob()
   if(blob.size!==[0,${dateiSize(1)},${dateiSize(2)}][i])throw Error()
   teile.push('<script type="application/octet-stream" id="ton'+i+'">')
   for(let j=0;j<blob.size;j+=786432){
    const base64=await new Promise((ok,fail)=>{
     const reader=new FileReader()
     reader.onload=()=>ok(reader.result.split(',')[1])
     reader.onerror=fail
     reader.readAsDataURL(blob.slice(j,j+786432))
    })
    teile.push(new Blob([base64]))
   }
   teile.push('<'+'/script>')
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([...teile,ende],{type:'text/html;charset=utf-8'}))
  a.download='Werther-mit-Lesung.html'
  a.textContent='Lesedatei mit Ton jetzt speichern ↓'
  status.replaceChildren(a)
  knopf.remove()
  a.click()
 }catch{knopf.disabled=false;status.textContent='Download unvollständig. Bitte erneut versuchen.'}
}
</script></html>`
writeFileSync(new URL('werther-offline.html',import.meta.url),html)

if(process.argv[2]){
 const tone=[1,2].map(i=>'<script type="application/octet-stream" id="ton'+i+'">'+readFileSync(new URL('lesung/werther-'+i+'.mp3',import.meta.url)).toString('base64')+'</script>')
 writeFileSync(process.argv[2],html.replace('<!--AUFNAHMEN-->',tone.join('')))
}
