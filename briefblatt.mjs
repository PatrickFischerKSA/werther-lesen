import {readFileSync as read,writeFileSync as write} from 'node:fs'
const text=f=>read(f,'utf8')
const seiten=JSON.parse(text('nachlass.json')).pages.map(p=>p.text)
const html=`<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Briefstimmen · Lesedatei</title>
<style>
body{margin:0;background:#faf1dc;color:#193732}
#raum{height:100dvh;overflow:auto}
.lesekopf{position:sticky;top:0;text-align:center;background:#153630;padding:9px;z-index:2}
select{font:17px Georgia;max-width:94%;padding:5px;background:#153630;color:#ffedc9;border:none}
article{max-width:660px;margin:auto;padding:1em 6vw 160px;font:20px/1.6 Georgia,serif}
small{font:italic 17px Georgia;color:#8c381e}
h1,h2{font-weight:normal;line-height:1.15}
${text('briefklang.css')}
</style>
<div id="raum"><div class="lesekopf"><select aria-label="Blatt wählen" id="blatt"></select></div>
<article class="papier"><small>Teil III · Generierte Weiterdichtung</small><h1>Aus dem Nachlasse der Hofrätin S.</h1><div id="brief"></div></article></div>
<script type="application/octet-stream" id="mp3"><!--LESUNG--></script>
<script>
${text('briefzeiten.js')}
${text('briefklang.js')}
const seiten=${JSON.stringify(seiten).replaceAll('<','\\u003c')}
const auswahl=document.querySelector('#blatt')
seiten.forEach((s,i)=>auswahl.add(new Option((i+1)+' / 37 · '+s[0][1],i+1)))
function tondatei(){
 const daten=document.querySelector('#mp3').textContent,teile=[]
 for(let j=0;j<daten.length;j+=65536){
  const s=atob(daten.slice(j,j+65536)),a=new Uint8Array(s.length)
  for(let k=0;k<s.length;k++)a[k]=s.charCodeAt(k)
  teile.push(a)
 }
 return URL.createObjectURL(new Blob(teile,{type:'audio/mpeg'}))
}
const spieler=Briefklang(document.querySelector('#raum'),lesen,tondatei)
function lesen(n){
 auswahl.value=n
 document.querySelector('#brief').replaceChildren(...seiten[n-1].map(([stil,t],i)=>{
  const el=document.createElement(stil?'h2':'p')
  el.id='abs'+i;el.textContent=t;return el
 }))
 document.querySelector('#raum').scrollTop=0
 spieler.blatt(n)
}
auswahl.onchange=()=>lesen(+auswahl.value)
lesen(1)
</script></html>`
write('briefblatt.html',html)
if(process.argv[2])write(process.argv[2],html.replace('<!--LESUNG-->',read('lesung/hofraetin_S_briefstimmen.mp3').toString('base64')))
