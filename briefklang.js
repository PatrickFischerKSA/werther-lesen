// Ein einziger Spieler bleibt beim Umblättern im Leseraum erhalten.
function Briefklang(raum,zeigen,quelle){
 const band=document.createElement('div')
 band.className='briefklang'
 band.innerHTML=`<button type="button" class="beginn">▶ Hörbuch</button>
 <audio hidden controls preload="none" aria-label="Briefstimmen"></audio>
 <label><input type="checkbox" checked> Folgen</label>
 <a href="lesung/hofraetin_S_briefstimmen.mp3" download="Briefstimmen.mp3">MP3 ↓</a>
 <small role="status"></small>`
 raum.append(band)
 const [start,ton,folgen,link,status]=band.children
 const zeiten=briefzeiten.flatMap((reihe,i)=>reihe.map(([k,t])=>({n:i+1,k,t})))
 let seite=1,absatz=0,aktiv=false,licht,auto=false
 if(quelle)link.remove()
 else{
  const sichern=document.createElement("button")
  sichern.textContent="Mit Ton sichern ↓"
  band.insertBefore(sichern,status)
  sichern.onclick=async()=>{
   sichern.disabled=true
   status.textContent="Lesedatei wird vorbereitet …"
   try{
    const [seite,datei]=await Promise.all([fetch("briefblatt.html"),fetch(link.href)])
    if(!seite.ok||!datei.ok)throw Error()
    const [a,b]=(await seite.text()).split("<!--"+"LESUNG-->"),mp3=await datei.blob()
    if(!b||mp3.size!==73929646)throw Error()
    const teile=[a]
    for(let i=0;i<mp3.size;i+=786432){
     const stueck=await new Promise((ok,fail)=>{
      const r=new FileReader()
      r.onload=()=>ok(r.result.split(",")[1]);r.onerror=fail
      r.readAsDataURL(mp3.slice(i,i+786432))
     })
     teile.push(new Blob([stueck]))
    }
    const ziel=document.createElement("a")
    ziel.href=URL.createObjectURL(new Blob([...teile,b],{type:"text/html;charset=utf-8"}))
    ziel.download="Briefstimmen.html";ziel.textContent="Lesedatei speichern ↓"
    sichern.replaceWith(ziel);status.textContent="";ziel.click()
   }catch{status.textContent="Bitte erneut mit Internetverbindung versuchen.";sichern.disabled=false}
  }
 }
 function blatt(n,k){
  seite=n
  absatz=k??0
  if(!auto&&aktiv){
   ton.currentTime=ziel()
   markieren()
  }
 }
 function ziel(){
  const reihe=briefzeiten[seite-1]
  return (reihe.find(([k])=>k>=absatz)||reihe.at(-1))[1]
 }
 function markieren(){
  if(!aktiv||ton.seeking)return
  const t=ton.currentTime
  const i=zeiten.findLastIndex(z=>z.t<=t)
  const z=zeiten[i]
  if(!z){licht?.classList.remove('vorgelesen');return}
  if(z.n!==seite){
   auto=true
   try{zeigen(z.n)}finally{auto=false}
  }
  const el=raum.querySelector('#abs'+z.k)
  if(!el)return
  if(licht!==el){
   licht?.classList.remove('vorgelesen')
   licht=el
   el.classList.add('vorgelesen')
  }
  if(!folgen.firstElementChild.checked)return
  const r=el.getBoundingClientRect(),oben=raum.querySelector('.lesekopf').getBoundingClientRect().bottom+10
  const h=band.getBoundingClientRect().top-oben-10
  const anteil=(t-z.t)/((zeiten[i+1]?.t??ton.duration)-z.t)
  const y=r.top+Math.max(0,r.height-h*.6)*anteil
  if(y<oben||y+Math.min(h*.6,r.height)>oben+h)
   raum.scrollTop+=y-oben-h*.16
 }
 function spielen(){
  if(!aktiv){
   aktiv=true
   ton.hidden=false
   start.hidden=true
   if(!ton.hasAttribute('src'))ton.src=quelle?quelle():'lesung/hofraetin_S_briefstimmen.mp3'
   ton.currentTime=ziel()
  }
  ton.play().catch(()=>{status.textContent='Bitte am Abspielknopf starten.'})
 }
 function ende(){
  ton.pause()
  aktiv=false
  licht?.classList.remove('vorgelesen')
  licht=null
  start.hidden=true
  ton.hidden=true
  status.textContent=''
 }
 start.onclick=spielen
 ton.onseeked=ton.ontimeupdate=ton.onplaying=markieren
 ton.onplay=()=>status.textContent=''
 ton.onerror=()=>{status.textContent='Die Aufnahme konnte nicht geladen werden.'}
 folgen.onchange=markieren
 raum.addEventListener('close',ende)
 return {blatt(n,k){start.hidden=aktiv;blatt(n,k)},spielen,ende}
}
