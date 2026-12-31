// Die Aufnahme bleibt bei YouTube. Keine externe Verbindung vor dem Öffnen.
const Hoerbuch=(()=>{
 const dock=ui('lesung'),kasten=ui('aufnahme'),knopf=ui('vorlesen'),status=ui('lesestand')
 const folgen=ui('leseFolgen'),pause=ui('lesePause')
 let blattNr=-1,spuren,stellen=[],teil=0,aktiv=-1,versatz=0
 let pausiert=false,position=0,versuche=0,letzterFehler=-10,weiterTimer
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
  abgleichen()
  const [,dauer,start,ende]=spuren[teil]
  const sek=spieler?.getCurrentTime?.()
  if(Number.isFinite(sek)&&sek>=start){
   position=sek
   if(ende<dauer&&sek>=ende){
    abschliessen()
    spieler.pauseVideo()
    return
   }
  }
  const t=laufzeit()+versatz
  const i=Math.max(0,stellen.findLastIndex(s=>s.ab<=t))
  zeigen(i)
  // Im Querformat kann ein Satz höher als der sichtbare Buchausschnitt sein.
  if(!folgen.checked||!stellen[i])return
  const seite=ui('seiten'),h=seite.clientHeight,el=stellen[i].el
  if(el.getBoundingClientRect().height<=h-12)return
  const zeilen=el.getClientRects()
  const abschnittEnde=stellen[i+1]?.ab??spuren.reduce((z,x)=>z+x[3]-x[2],0)
  const zeile=zeilen[Math.max(0,Math.min(zeilen.length-1,Math.floor((t-stellen[i].ab)/(abschnittEnde-stellen[i].ab)*zeilen.length)))]
  if(zeile&&(zeile.bottom>h-5||zeile.top<0))seite.scrollTop+=zeile.top-h*.25
 }
 function ruecken(delta){
  const i=Math.max(0,Math.min(stellen.length-1,Math.max(0,aktiv)+delta))
  versatz=stellen[i].ab-laufzeit()
  zeigen(i,true)
 }
 function stoerung(code){
  // Nur einen vorübergehenden Wiedergabefehler erneut versuchen.
  // Ein blockiertes Video oder eine bewusste Pause bleibt unangetastet.
  if(code===5&&bereit&&!fertig&&!pausiert&&
     versuche<3&&position-letzterFehler>=5){
   versuche++
   letzterFehler=position
   // Zuerst die laufende Sitzung erhalten, danach den Player neu aufbauen.
   if(versuche===1){
    clearInterval(timer)
    status.textContent='Lesung wird fortgesetzt …'
    starten(Math.max(spuren[teil][2],position-0.5))
   }else oeffnen(true)
  }else fehler()
 }
 function fehler(){
  clearTimeout(weiterTimer)
  clearTimeout(warte)
  clearInterval(timer)
  status.textContent='Lesung unterbrochen. Versuche es hier erneut oder öffne YouTube.'
  ui('leseLink').href='https://www.youtube.com/watch?v='+spuren[teil][0]+'&t='+Math.floor(position)+'s'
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
 // Die Reihenfolge bleibt im selben YouTube-Player. Ein angeschnittenes
 // Schlussstück darf nicht über die Blattgrenze hinauslaufen.
 function starten(ab){
  const video=daten()
  if(spuren.length>1)spieler.loadPlaylist(spuren.map(s=>s[0]),teil,ab??video.startSeconds)
  else spieler.loadVideoById({...video,startSeconds:ab??video.startSeconds})
 }
 function abgleichen(){
  const index=spieler?.getPlaylistIndex?.()
  if(Number.isInteger(index)&&index>=0&&index<spuren.length&&index!==teil){
   teil=index
   versuche=0
   letzterFehler=-10
   position=spuren[teil][2]
   daten()
  }
 }
 function abschliessen(){
  clearTimeout(weiterTimer)
  clearInterval(timer)
  fertig=true
  zeigen(-1)
  status.textContent='Ende dieses Blatts'
  pause.textContent='↻ Nochmals'
 }
 function wechsel(e){
  if(e.target!==spieler||dock.hidden||!bereit)return
  clearInterval(timer)
  if(e.data===1){
   clearTimeout(weiterTimer)
   abgleichen()
   pausiert=false
   film.pause()
   if(fertig){fertig=false;versatz=0}
   status.textContent='Hans Sigl · Reclam Hörbücher'
   pause.textContent='Ⅱ Pause'
   timer=setInterval(licht,180)
   licht()
  }else if(e.data===0){
   if(teil+1<spuren.length){
    status.textContent='Nächster Teil …'
    const folge=teil+1
    // Nur einspringen, wenn die Liste nach dem Ende stehen geblieben ist.
    clearTimeout(weiterTimer)
    weiterTimer=setTimeout(()=>{
     if(spieler?.getPlayerState()===0&&spieler.getPlaylistIndex()===folge-1)
      spieler.playVideoAt(folge)
    },1800)
   }else abschliessen()
  }else if(!fertig&&(e.data===2||e.data===5)){
   pause.textContent='▶ Start'
   if(e.data===2)licht()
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
  clearTimeout(weiterTimer)
  clearTimeout(warte)
  clearInterval(timer)
  spieler?.destroy?.()
  spieler=null
  kasten.replaceChildren()
  bereit=fertig=false
  zeigen(-1)
 }
 async function oeffnen(fortsetzung=false){
  stoppen()
  const nr=folgeNr
  const filter=document.querySelector('#letter select')
  if(filter&&filter.selectedIndex){filter.selectedIndex=0;schicht(0)}
  film.pause()
  studioAuf(false)
  dock.hidden=false
  ui('klang').hidden=true
  knopf.setAttribute('aria-expanded','true')
  spuren=lesespuren[blattNr]
  pausiert=false
  if(!fortsetzung){
   teil=versatz=versuche=0
   letzterFehler=-10
   position=spuren[0][2]
  }
  vorbereiten()
  const erste=daten()
  erste.startSeconds=Math.max(erste.startSeconds,position-0.5)
  status.textContent=fortsetzung?'Lesung wird fortgesetzt …':'YouTube wird geladen …'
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
      starten(erste.startSeconds)
     },
     onStateChange:wechsel,
     onAutoplayBlocked:()=>{if(nr===folgeNr){status.textContent='Zum Hören auf Start tippen.';pause.textContent='▶ Start'}},
     onError:e=>{if(nr===folgeNr)stoerung(e.data)}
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
  if(!bereit){versuche=0;letzterFehler=-10;return oeffnen(true)}
  if(fertig){fertig=false;teil=versatz=versuche=0;letzterFehler=-10;position=spuren[0][2];starten()}
  else if(spieler.getPlayerState()===1){pausiert=true;spieler.pauseVideo()}
  else spieler.playVideo()
 }
 film.addEventListener('play',schliessen)
 function blatt(i){
  if(i!==blattNr){schliessen();blattNr=i}
  else if(!dock.hidden){vorbereiten();licht()}
 }
 return {blatt,schliessen}
})()
