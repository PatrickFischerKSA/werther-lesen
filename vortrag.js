// Lokale Lesung. Nur installierte Stimmen und vom Benutzer gewählte Dateien.
function Lesestimme(texte,wechsel,blaettern){
 const el=id=>document.getElementById(id), leiste=el('vortrag'),seite=el('seiten')
 const synth=window.speechSynthesis,wahl=el('stimmwahl'),knopf=el('sprich'),ton=el('lokalton')
 const meldung=el('stimmstand'),folgen=el('stimmfolge')
 let stellen=[],index=0,blatt=-1,nr=0,lauf=false,rest=0,ansage,quelle='',beginn=0,ende=1,korrektur=0
 const gewichte=texte.map(b=>b[2].join(' ').length)
 const summe=i=>gewichte.slice(0,i).reduce((a,b)=>a+b,0)
 function weiter(){
  if(!blaettern||!el('fortlaufend').checked||blatt+1>=texte.length)return false
  if(quelle&&ende>=1)return false
  blaettern(blatt+1,true)
  if(!quelle)sprechen()
  return true
 }
 function stimmen(){
  const alt=wahl.value
  wahl.replaceChildren()
  for(const s of synth?.getVoices()||[]){
   if(/^de([-_]|$)/i.test(s.lang)&&s.localService)wahl.add(new Option(s.name+' · '+s.lang,s.voiceURI))
  }
  if(!wahl.length)wahl.add(new Option('Deutsche Stimme fehlt',''))
  else if([...wahl.options].some(o=>o.value===alt))wahl.value=alt
  if(!leiste.hidden&&!quelle&&!lauf)stand()
 }
 function stand(){
  knopf.textContent=lauf?'Ⅱ Pause':index>=stellen.length?'↻ Nochmals':'▶ Lesen'
  knopf.disabled=!!quelle||!wahl.value
  meldung.textContent=quelle?'Tondatei · Leselicht nach Dauer geschätzt':!wahl.value?
   'Installiere eine deutsche Stimme auf dem Gerät oder wähle eine Tondatei.':
   'Gerätestimme · Stelle '+Math.min(index+1,stellen.length)+' von '+stellen.length
 }
 function licht(i,anteil=0){
  if(i!==index)stellen[index]?.span.classList.remove('beleuchtet')
  index=i
  const span=stellen[i]?.span
  if(!span)return
  span.classList.add('beleuchtet')
  if(!folgen.checked)return
  const r=span.getBoundingClientRect(),h=seite.clientHeight,zeilen=span.getClientRects()
  const z=r.height<h-20?r:zeilen[Math.floor(anteil*(zeilen.length-1))]
  if(z&&(z.top<6||z.bottom>h-8))seite.scrollTop+=z.top-Math.max(6,(h-z.height)*.35)
 }
 function halt(){
  nr++
  if(ansage){ansage=null;synth.cancel()}
  lauf=false
  stand()
 }
 function sprechen(){
  const stimme=synth?.getVoices().find(x=>x.localService&&x.voiceURI===wahl.value)
  if(!stimme||quelle)return
  if(index>=stellen.length){index=rest=0}
  const s=stellen[index],start=rest,token=++nr
  const u=new SpeechSynthesisUtterance(s.text.slice(start))
  u.voice=stimme
  u.lang=stimme.lang
  u.rate=Number(el('sprechtempo').value)
  ansage=u
  lauf=true
  licht(index)
  stand()
  u.onboundary=e=>{
   if(token!==nr||e.name!=='word')return
   rest=start+e.charIndex
   licht(index,Math.min(1,rest/s.text.length))
  }
  u.onerror=()=>{
   if(token!==nr)return
   ansage=null
   lauf=false
   stand()
   meldung.textContent='Die Stimme konnte nicht lesen. Wähle eine andere Stimme oder eine Datei.'
  }
  u.onend=()=>{
   if(token!==nr)return
   ansage=null
   rest=0
   licht(index+1)
   if(index<stellen.length)sprechen()
   else if(!weiter()){lauf=false;stand();meldung.textContent='Ende dieses Blatts'}
  }
  synth.speak(u)
 }
 function dateiZu(){
  ton.pause()
  if(quelle){
   URL.revokeObjectURL(quelle)
   quelle=''
   ton.removeAttribute('src')
   ton.load()
  }
  el('dateiton').hidden=true
  el('stimmton').hidden=false
  el('tondatei').value=''
 }
 function zu(){
  if(leiste.hidden)return
  halt()
  dateiZu()
  leiste.hidden=true
  for(const p of document.querySelectorAll('#letter p'))p.textContent=p.textContent
  el('klang').hidden=false
  el('stimme').setAttribute('aria-expanded','false')
  stellen=[]
 }
 function auf(){
  wechsel()
  leiste.hidden=false
  el('klang').hidden=true
  el('stimme').setAttribute('aria-expanded','true')
  stellen=[]
  index=rest=korrektur=0
  let laenge=0
  for(const p of document.querySelectorAll('#letter p')){
   const text=p.textContent
   p.replaceChildren()
   // Kurze Sinneinheiten vermeiden lange Sprechaufträge unter Windows.
   let pos=0
   while(pos<text.length){
    let bis=text.length
    if(bis-pos>145){
     const a=text.slice(pos+44,pos+145)
     const grenze=a.search(/[.!?;:][»“”]?\s/)
     const schnitt=grenze>=0?a.indexOf(' ',grenze):Math.max(a.lastIndexOf(', '),a.lastIndexOf(' – '))
     bis=pos+45+(schnitt>=0?schnitt:Math.max(0,a.lastIndexOf(' ')))
    }
    const span=document.createElement('span')
    span.textContent=text.slice(pos,bis)
    p.append(span)
    if(span.textContent.trim())stellen.push({span,text:span.textContent,ab:laenge})
    laenge+=bis-pos
    pos=bis
   }
  }
  for(const s of stellen)s.ab/=laenge
  stimmen()
  stand()
 }
 function tonlicht(){
  if(!quelle||!Number.isFinite(ton.duration)||!ton.duration)return
  const fort=(ton.currentTime/ton.duration-beginn)/(ende-beginn)+korrektur
  const i=Math.max(0,stellen.findLastIndex(s=>s.ab<=fort))
  const anfang=stellen[i].ab
  licht(i,Math.min(1,Math.max(0,(fort-anfang)/((stellen[i+1]?.ab??1)-anfang))))
  if(ton.currentTime>=ton.duration*ende&&!ton.paused){
   if(weiter())return
   ton.pause()
   meldung.textContent='Ende dieses Blatts'
  }
 }
 function springe(delta){
  const i=Math.min(stellen.length-1,Math.max(0,index+delta))
  if(quelle){
   if(ton.duration)korrektur=stellen[i].ab-(ton.currentTime/ton.duration-beginn)/(ende-beginn)
   licht(i)
   return
  }
  const weiter=lauf
  halt()
  rest=0
  licht(i)
  if(weiter)sprechen()
  else stand()
 }
 function bereich(fortlaufend=false){
  const umfang=el('umfangTon').value
  const von=umfang==='gesamt'?0:umfang==='buch'?(blatt<39?0:39):blatt
  const bis=umfang==='gesamt'?texte.length:umfang==='buch'?(blatt<39?39:texte.length):blatt+1
  const dauer=summe(bis)-summe(von)
  beginn=(summe(blatt)-summe(von))/dauer
  ende=(summe(blatt+1)-summe(von))/dauer
  korrektur=0
  if(fortlaufend!==true&&Number.isFinite(ton.duration))ton.currentTime=beginn*ton.duration
  stand()
  tonlicht()
 }
 el('tondatei').onchange=e=>{
  const datei=e.target.files[0]
  if(!datei)return
  halt()
  dateiZu()
  quelle=URL.createObjectURL(datei)
  el('stimmton').hidden=true
  el('dateiton').hidden=false
  ton.src=quelle
  stand()
 }
 ton.onloadedmetadata=bereich
 ton.ontimeupdate=tonlicht
 ton.onplay=()=>{if(ton.currentTime>=ton.duration*ende||ton.currentTime<ton.duration*beginn)ton.currentTime=ton.duration*beginn}
 ton.onerror=()=>{if(quelle)meldung.textContent='Dieses Tonformat kann der Browser nicht lesen. Versuche eine MP3-Datei.'}
 el('umfangTon').onchange=bereich
 el('zurStimme').onclick=()=>{dateiZu();rest=0;stand()}
 el('stimme').onclick=()=>leiste.hidden?auf():zu()
 el('stimmeZu').onclick=zu
 el('stimmeVor').onclick=()=>springe(1)
 el('stimmeZurueck').onclick=()=>springe(-1)
 folgen.onchange=()=>licht(index)
 knopf.onclick=()=>lauf?halt():sprechen()
 wahl.onchange=el('sprechtempo').onchange=()=>{if(lauf){halt();sprechen()}}
 synth?.addEventListener('voiceschanged',stimmen)
 stimmen()
 function blattwechsel(i,automatisch=false){
  const umfang=el('umfangTon').value
  const behalten=quelle&&(umfang==='gesamt'||(umfang==='buch'&&(blatt<39)===(i<39)))
  blatt=i
  if(leiste.hidden)return
  if(!automatisch&&!behalten)return zu()
  if(!automatisch)ton.pause()
  auf()
  if(quelle)bereich(automatisch)
 }
 return {zu,blatt:blattwechsel}
}
