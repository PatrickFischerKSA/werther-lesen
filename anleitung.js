const tour=ui('tour'), probeFilm=ui('beispiel')
const tourKey='werther-anleitung-1'
const titel=['Ein Brief für dich','Musik und Filmszenen','Deine Antwort an Werther']
let schritt=0,blatt=9,probenZiel
function anleitung(){
 if(!film.paused)film.pause()
 blatt=9
 ui('mitgehen').checked=true
 ui('probe').textContent=''
 tour.querySelectorAll('[data-tone]').forEach(b=>b.setAttribute('aria-pressed','false'))
 tour.querySelector('input[value="-1"]').checked=true
 tour.showModal()
 tourSeite(0)
}
function tourSeite(i){
 probeFilm.pause()
 schritt=i
 tour.querySelectorAll('section').forEach((el,j)=>el.hidden=j!==i)
 ui('tourStep').textContent='Anleitung · '+(i+1)+' / 3'
 ui('tourTitle').textContent=titel[i]
 ui('zurueck').hidden=i===0
 ui('weiter').textContent=i===2?'Zum Brief →':'Weiter →'
 if(i===1)beispielText()
 ui('tourTitle').focus({preventScroll:true})
 tour.scrollTop=0
}
function beispielText(){
 const [t,akt]=szenen[partitur[blatt]]
 ui('stelle').textContent=date(blatt)+' · '+akt+' · '+zeit(t)
 ui('blaettern').textContent=blatt===9?'Nächster Brief →':'← Voriger Brief'
 ui('ergebnis').textContent=ui('mitgehen').checked?'Starte die Filmprobe und blättere weiter.':'Der Film bleibt beim Blättern an seiner laufenden Stelle.'
}
function vorfuehren(){
 ui('demoStart').hidden=true
 ui('vorfuehren').hidden=false
 probeFilm.hidden=false
 probenZiel=szenen[partitur[blatt]][0]
 ui('ergebnis').textContent='Die Szene lädt …'
 if(!probeFilm.src||probeFilm.error)probeFilm.src=aufnahmen[1]
 if(probeFilm.readyState>=1)probeFilm.currentTime=probenZiel
 probeFilm.play().catch(e=>{
  if(e.name!=='AbortError')ui('ergebnis').textContent='Tippe auf Wiedergabe im Filmfenster. Du kannst auch ohne Film weitermachen.'
 })
}
probeFilm.onloadedmetadata=()=>{probeFilm.currentTime=probenZiel}
probeFilm.onplaying=()=>{ui('ergebnis').textContent=ui('mitgehen').checked?'Die Szene zum ausgewählten Brief läuft.':'Die Oper läuft ohne Sprünge weiter.'}
probeFilm.onerror=()=>{ui('ergebnis').textContent='Die Filmprobe braucht eine Internetverbindung. Du kannst ohne Film weitermachen.'}
ui('demoStart').onclick=ui('vorfuehren').onclick=vorfuehren
ui('blaettern').onclick=()=>{
 blatt=blatt===9?10:9
 beispielText()
 if(ui('mitgehen').checked&&probeFilm.src)vorfuehren()
}
ui('mitgehen').onchange=()=>{
 beispielText()
 if(ui('mitgehen').checked&&probeFilm.src)vorfuehren()
}
tour.querySelectorAll('[data-tone]').forEach(btn=>btn.onclick=()=>{
 tour.querySelectorAll('[data-tone]').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 ui('probe').textContent=btn.dataset.tone==='2'?'«Mein lieber Werther, wie wohl tut mir dein erster froher Satz!»':'«Du froh, mein Freund? Und wie mag der armen Leonore zumute sein?»'
})
function beenden(){
 probeFilm.pause()
 ui('demoStart').hidden=false
 ui('vorfuehren').hidden=true
 probeFilm.hidden=true
 probeFilm.removeAttribute('src')
 probeFilm.load()
 localStorage.setItem(tourKey,'gelesen')
 tour.close()
}
ui('skip').onclick=beenden
tour.oncancel=e=>{e.preventDefault();beenden()}
ui('zurueck').onclick=()=>tourSeite(schritt-1)
ui('weiter').onclick=()=>{
 if(schritt<2)return tourSeite(schritt+1)
 const musikIndex=Number(tour.querySelector('input[name=beginn]:checked').value)
 beenden()
 if(musikIndex>=0){
  if(musikIndex===1)folge.checked=true
  musikWahl(musikIndex)
  if(musikIndex===0)studioAuf(false)
  else klein(true)
 }
}
if(!localStorage.getItem(tourKey))anleitung()
