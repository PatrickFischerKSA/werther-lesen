// Die Aufnahme bleibt bei YouTube. Keine externe Verbindung vor dem Öffnen.
const Hoerbuch=(()=>{
 const dock=ui('lesung'),kasten=ui('aufnahme'),knopf=ui('vorlesen'),status=ui('lesestand')
 const folgen=ui('leseFolgen'),pause=ui('lesePause')
 let blattNr=-1,spuren,stellen=[],teil=0,aktiv=-1,versatz=0
 let spieler,timer,warte,api,fertig=false,bereit=false,folgeNr=0
 function schnitte(text){
  // An Satzzeichen, bei langen Sätzen auch an Wortgrenzen teilen.
  const parts=[]
  while(text.length>210){
   const grenze=text.slice(75,210)
   const punkt=grenze.search(/[.!?][»“”]?\s/)
   const ende=punkt>=0?grenze.indexOf(' ',punkt):Math.max(grenze.lastIndexOf(', '),grenze.lastIndexOf('; '))
   const pos=76+(ende>=0?ende:grenze.lastIndexOf(' '))
   parts.push(text.slice(0,pos))
   text=text.slice(pos)
  }
  if(text)parts.push(text)
  return parts
 }
 // Ein Blatt kann mehrere datierte Lesungen enthalten, z.B. den 10. und 12. Mai.
 // An jedem belegten Teilanfang beginnt die Zeitschätzung neu.
 function vorbereiten(){
  stellen=[]
  const absaetze=[...document.querySelectorAll('#letter p')]
  let zeit=0
  for(let a=0;a<spuren.length;){
   const [,,,,von,bis]=spuren[a],anfang=zeit
   do{
    const [, ,start,ende]=spuren[a++]
    zeit+=ende-start
   }while(a<spuren.length&&spuren[a][4]===von)
   const gruppe=[]
   let gewicht=0
   for(const p of absaetze.slice(von,bis||undefined)){
    const text=p.textContent
    p.replaceChildren()
    for(const stueck of schnitte(text)){
     const el=document.createElement('span')
     el.textContent=stueck
     p.append(el)
     gruppe.push({el,ab:gewicht})
     gewicht+=stueck.length+3*(stueck.match(/[.!?–:;]/g)||[]).length
    }
    gewicht+=5
   }
   for(const s of gruppe)stellen.push({el:s.el,ab:anfang+s.ab/gewicht*(zeit-anfang)})
  }
  aktiv=-1
 }
 function zeigen(i,immer=false){
  if(i===aktiv&&!immer)return
  stellen[aktiv]?.el.classList.remove('beleuchtet')
  aktiv=i
  const el=stellen[i]?.el
  if(!el)return
  el.classList.add('beleuchtet')
  if((folgen.checked||immer)&&el.getClientRects().length){
   const seite=ui('seiten'),r=el.getBoundingClientRect(),h=seite.clientHeight
   if(immer||r.top<0||r.bottom>h-12)seite.scrollBy({top:r.top-Math.max(8,(h-r.height)*.4),behavior:'instant'})
  }
 }
 function laufzeit(){
  const [,dauer,start]=spuren[teil]
  const sek=(spieler?.getCurrentTime?.()||0)*dauer/(spieler?.getDuration?.()||dauer)
  return spuren.slice(0,teil).reduce((z,x)=>z+x[3]-x[2],0)+Math.max(0,sek-start)
 }
 function licht(){
  const t=laufzeit()+versatz
  const i=Math.max(0,stellen.findLastIndex(s=>s.ab<=t))
  zeigen(i)
  // Im Querformat kann ein Satz höher als der sichtbare Buchausschnitt sein.
  if(!folgen.checked||!stellen[i])return
  const seite=ui('seiten'),h=seite.clientHeight,el=stellen[i].el
  if(el.getBoundingClientRect().height<=h-12)return
  const zeilen=el.getClientRects()
  const ende=stellen[i+1]?.ab??spuren.reduce((z,x)=>z+x[3]-x[2],0)
  const zeile=zeilen[Math.max(0,Math.min(zeilen.length-1,Math.floor((t-stellen[i].ab)/(ende-stellen[i].ab)*zeilen.length)))]
  if(zeile&&(zeile.bottom>h-5||zeile.top<0))seite.scrollTop+=zeile.top-h*.25
 }
 function ruecken(delta){
  const i=Math.max(0,Math.min(stellen.length-1,Math.max(0,aktiv)+delta))
  versatz=stellen[i].ab-laufzeit()
  zeigen(i,true)
 }
 function fehler(){
  clearTimeout(warte)
  clearInterval(timer)
  status.textContent='Wiedergabe nicht möglich. Öffne die Aufnahme auf YouTube.'
  pause.disabled=false
  pause.textContent='Erneut laden'
  bereit=false
 }
 function daten(){
  const [id,dauer,start,ende]=spuren[teil]
  ui('leseLink').href='https://www.youtube.com/watch?v='+id+'&t='+Math.floor(start)+'s'
  ui('lesetitel').textContent='Blatt '+(blattNr+1)+' · Teil '+(teil+1)+' von '+spuren.length
  return {videoId:id,startSeconds:start,...(ende<dauer?{endSeconds:ende}:{})}
 }
 function wechsel(e){
  if(e.target!==spieler||dock.hidden||!bereit)return
  clearInterval(timer)
  if(e.data===1){
   film.pause()
   if(fertig){fertig=false;versatz=0}
   status.textContent='Hans Sigl · Reclam Hörbücher'
   pause.textContent='Ⅱ Pause'
   licht()
   timer=setInterval(licht,180)
  }else if(e.data===0){
   if(teil+1<spuren.length){
    teil++
    status.textContent='Nächster Teil …'
    spieler.loadVideoById(daten())
   }else{
    fertig=true
    zeigen(-1)
    status.textContent='Ende dieses Blatts'
    pause.textContent='↻ Nochmals'
   }
  }else if(e.data===2||e.data===5){
   pause.textContent='▶ Start'
   if(!fertig&&e.data===2)licht()
  }
 }
 function laden(){
  if(window.YT?.Player)return Promise.resolve()
  if(!api)api=new Promise((ok,nein)=>{
   const script=document.createElement('script')
   window.onYouTubeIframeAPIReady=ok
   script.src='https://www.youtube.com/iframe_api'
   script.onerror=()=>{api=null;nein()}
   document.head.append(script)
  })
  return api
 }
 function stoppen(){
  folgeNr++
  clearTimeout(warte)
  clearInterval(timer)
  spieler?.destroy?.()
  spieler=null
  kasten.replaceChildren()
  bereit=fertig=false
  zeigen(-1)
 }
 async function oeffnen(){
  stoppen()
  const nr=folgeNr
  const filter=document.querySelector('#letter select')
  if(filter&&filter.selectedIndex){filter.selectedIndex=0;schicht(0)}
  film.pause()
  studioAuf(false)
  dock.hidden=false
  ui('klang').hidden=true
  knopf.setAttribute('aria-expanded','true')
  teil=versatz=0
  spuren=lesespuren[blattNr]
  vorbereiten()
  const erste=daten()
  status.textContent='YouTube wird geladen …'
  pause.disabled=true
  pause.textContent='▶ Start'
  warte=setTimeout(fehler,15000)
  try{
   await laden()
   if(nr!==folgeNr)return
   const platz=document.createElement('div')
   kasten.append(platz)
   spieler=new YT.Player(platz,{host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',videoId:erste.videoId,
    playerVars:{playsinline:1,origin:location.origin,rel:0,start:Math.floor(erste.startSeconds),...(erste.endSeconds?{end:Math.ceil(erste.endSeconds)}:{})},
    events:{
     onReady:e=>{
      if(nr!==folgeNr)return
      clearTimeout(warte)
      bereit=true
      pause.disabled=false
      status.textContent='YouTube · Warte auf den Beginn der Lesung …'
      e.target.loadVideoById(erste)
     },
     onStateChange:wechsel,
     onAutoplayBlocked:()=>{if(nr===folgeNr){status.textContent='Zum Hören auf Start tippen.';pause.textContent='▶ Start'}},
     onError:()=>{if(nr===folgeNr)fehler()}
    }})
  }catch{if(nr===folgeNr)fehler()}
 }
 function schliessen(){
  if(dock.hidden)return
  stoppen()
  dock.hidden=true
  ui('klang').hidden=false
  knopf.setAttribute('aria-expanded','false')
  document.querySelectorAll('#letter p').forEach(p=>{p.textContent=p.textContent})
 }
 knopf.onclick=()=>dock.hidden?oeffnen():schliessen()
 ui('leseZu').onclick=schliessen
 ui('leseVor').onclick=()=>ruecken(1)
 ui('leseZurueck').onclick=()=>ruecken(-1)
 folgen.onchange=()=>{if(folgen.checked)zeigen(aktiv,true)}
 pause.onclick=()=>{
  if(!bereit)return oeffnen()
  if(fertig){fertig=false;teil=versatz=0;spieler.loadVideoById(daten())}
  else if(spieler.getPlayerState()===1)spieler.pauseVideo()
  else spieler.playVideo()
 }
 film.addEventListener('play',schliessen)
 function blatt(i){
  if(i!==blattNr){schliessen();blattNr=i}
  else if(!dock.hidden){vorbereiten();licht()}
 }
 return {blatt,schliessen}
})()
