// Rainer, LibriVox. Zeitangaben beziehen sich auf die beiden Buchaufnahmen.
function Lesestimme(texte,wechsel,blaettern){
 const el=id=>document.getElementById(id),leiste=el('vortrag'),seite=el('seiten')
 const ton=el('lokalton'),meldung=el('stimmstand'),folgen=el('stimmfolge')
 const buch=i=>i<39?1:2
 const anfang=i=>lesezeiten[i][0][2]
 const eingebettet=el('ton1')!==null
 let blatt=-1,stellen=[],aktuell=-1,von=0,bis=0,quelle='',buchNr=0,timer,verschiebung=0
 const gewicht=[0]
 for(const b of texte)gewicht.push(gewicht.at(-1)+b[2].join(' ').length)
 function aufnahme(n){
  if(!eingebettet)return 'lesung/werther-'+n+'.mp3'
  const daten=el('ton'+n).textContent,teile=[]
  for(let i=0;i<daten.length;i+=65536){
   const s=atob(daten.slice(i,i+65536)),bytes=new Uint8Array(s.length)
   for(let j=0;j<s.length;j++)bytes[j]=s.charCodeAt(j)
   teile.push(bytes)
  }
  return URL.createObjectURL(new Blob(teile,{type:'audio/mpeg'}))
 }
 function freigeben(){
  ton.pause()
  if(ton.src.startsWith('blob:'))URL.revokeObjectURL(ton.src)
  ton.removeAttribute('src')
  ton.load()
  buchNr=0
  quelle=''
  el('tondatei').value=''
 }
 function text(){
  aktuell=-1
  verschiebung=0
  stellen=[]
  const zeiten=lesezeiten[blatt],absatz=document.querySelectorAll('#letter p')
  absatz.forEach(p=>p.replaceChildren())
  zeiten.forEach(([j,start,t],k)=>{
   const nachher=zeiten[k+1]
   const span=document.createElement('span')
   span.textContent=texte[blatt][2][j].slice(start,nachher?.[0]===j?nachher[1]:undefined)
   absatz[j].append(span)
   stellen.push({span,t})
  })
 }
 function licht(i,anteil=0,immer=false){
  if(i!==aktuell){
   stellen[aktuell]?.span.classList.remove('beleuchtet')
   aktuell=i
   stellen[i]?.span.classList.add('beleuchtet')
  }
  const span=stellen[i]?.span
  if(!span||(!folgen.checked&&!immer))return
  const r=span.getBoundingClientRect(),h=seite.clientHeight,zeilen=span.getClientRects()
  const z=r.height<h-20?r:zeilen[Math.floor(anteil*(zeilen.length-1))]
  if(z&&(immer||z.top<6||z.bottom>h-8))seite.scrollTop+=z.top-Math.max(6,(h-z.height)*.35)
 }
 function bereit(){
  meldung.textContent=quelle?'Eigene Aufnahme · Zeiten geschätzt':'Rainer · LibriVox · Blatt '+(blatt+1)+' von 95'
 }
 function zeitbereich(){
  von=anfang(blatt)
  bis=blatt===38||blatt===94?ton.duration:anfang(blatt+1)
  if(quelle){
   const umfang=el('umfangTon').value
   const a=umfang==='gesamt'?0:umfang==='buch'?(blatt<39?0:39):blatt
   const b=umfang==='gesamt'?texte.length:umfang==='buch'?(blatt<39?39:texte.length):blatt+1
   const sek=i=>ton.duration*(gewicht[i]-gewicht[a])/(gewicht[b]-gewicht[a])
   von=sek(blatt)
   bis=sek(blatt+1)
   const laenge=stellen.reduce((s,x)=>s+x.span.textContent.length,0)
   let pos=0
   for(const x of stellen){x.t=von+(bis-von)*pos/laenge;pos+=x.span.textContent.length}
  }
 }
 function nachfuehren(){
  if(leiste.hidden||!stellen.length||!Number.isFinite(ton.duration)||ton.seeking)return
  const t=ton.currentTime
  if(t>=bis-.02&&!ton.paused){
   if(weiter())return
   ton.pause()
   meldung.textContent='Ende dieses Blatts'
   return
  }
  const zeit=t+verschiebung
  const i=Math.max(0,stellen.findLastIndex(x=>x.t<=zeit))
  const ende=stellen[i+1]?.t??bis
  licht(i,Math.max(0,Math.min(1,(zeit-stellen[i].t)/Math.max(.01,ende-stellen[i].t))))
 }
 function weiter(){
  if(!blaettern||!el('fortlaufend').checked||blatt>=94||quelle&&bis>=ton.duration-.02)return false
  blaettern(blatt+1,true)
  return true
 }
 function spielen(){
  ton.play().catch(e=>{
   if(e.name!=='AbortError'&&!leiste.hidden)meldung.textContent='Bitte die Wiedergabe am Abspielknopf starten.'
  })
 }
 function positionieren(){
  if(leiste.hidden||!Number.isFinite(ton.duration))return
  zeitbereich()
  ton.currentTime=von
  bereit()
  licht(0)
 }
 function laden(){
  freigeben()
  buchNr=buch(blatt)
  el('umfangTon').hidden=el('zurLesung').hidden=true
  ton.src=aufnahme(buchNr)
  ton.load()
  spielen()
 }
 function auf(){
  wechsel()
  leiste.hidden=false
  el('klang').hidden=true
  el('stimme').setAttribute('aria-expanded','true')
  text()
  meldung.textContent='Lesung wird geladen …'
  laden()
 }
 function zu(){
  if(leiste.hidden)return
  leiste.hidden=true
  clearInterval(timer)
  freigeben()
  for(const p of document.querySelectorAll('#letter p'))p.textContent=p.textContent
  el('klang').hidden=false
  el('stimme').setAttribute('aria-expanded','false')
  stellen=[]
 }
 function blattwechsel(i,automatisch=false){
  const vorher=blatt
  blatt=i
  if(leiste.hidden)return
  const umfang=el('umfangTon').value
  if(!blaettern&&!automatisch)return zu()
  if(quelle&&(umfang==='blatt'||umfang==='buch'&&buch(vorher)!==buch(i)))return zu()
  text()
  bereit()
  if(!quelle&&buchNr!==buch(i))return laden()
  zeitbereich()
  if(!automatisch)ton.currentTime=von
  licht(0)
 }
 function springe(delta){
  if(!Number.isFinite(ton.duration))return
  const i=Math.min(stellen.length-1,Math.max(0,aktuell+delta))
  if(quelle)verschiebung=stellen[i].t-ton.currentTime
  else ton.currentTime=stellen[i].t
  licht(i,0,true)
 }
 ton.onloadedmetadata=positionieren
 ton.onplaying=()=>{
  bereit()
  clearInterval(timer)
  timer=setInterval(nachfuehren,150)
 }
 ton.onpause=()=>clearInterval(timer)
 ton.onplay=()=>{
  if(ton.currentTime>=bis-.02||ton.currentTime<von)ton.currentTime=von
 }
 ton.onseeked=()=>{
  if(leiste.hidden||!Number.isFinite(ton.duration))return
  if(!quelle&&blaettern&&(ton.currentTime<von-.05||ton.currentTime>=bis)){
   const i=lesezeiten.findLastIndex((row,j)=>buch(j)===buchNr&&row[0][2]<=ton.currentTime)
   if(i>=0&&i!==blatt)blaettern(i,true)
  }else if(ton.currentTime<von-.05||ton.currentTime>bis+.05)ton.currentTime=von
  nachfuehren()
 }
 ton.onended=()=>{if(!weiter())meldung.textContent='Ende der Lesung'}
 ton.onerror=()=>{if(!leiste.hidden&&ton.hasAttribute('src'))meldung.textContent='Tondatei nicht verfügbar. Bitte die Aufnahme erneut öffnen.'}
 el('tondatei').onchange=e=>{
  const datei=e.target.files[0]
  if(!datei)return
  freigeben()
  quelle=URL.createObjectURL(datei)
  el('umfangTon').hidden=el('zurLesung').hidden=false
  ton.src=quelle
  ton.load()
 }
 el('umfangTon').onchange=positionieren
 el('zurLesung').onclick=()=>{text();laden()}
 el('stimme').onclick=()=>leiste.hidden?auf():zu()
 el('stimmeZu').onclick=zu
 el('stimmeVor').onclick=()=>springe(1)
 el('stimmeZurueck').onclick=()=>springe(-1)
 folgen.onchange=nachfuehren
 return {zu,blatt:blattwechsel}
}
