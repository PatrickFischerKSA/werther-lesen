const tour=ui('tour'), probeFilm=ui('beispiel')
const tourKey='werther-anleitung-3'
const titel=['Ein Brief für dich','Musik und Filmszenen','Wilhelm schreibt','Eckermanns KI','Gerät wechseln','Reset und Spielstand laden','Wer erzählt die Geschichte?','Dein Buch als PDF']
let schritt=0,blatt=9,probenZiel
titel.forEach((text,i)=>ui('tourStep').add(new Option((i+1)+' / '+titel.length+' · '+text,i)))
ui('tourStep').onchange=e=>tourSeite(e.target.selectedIndex)
const lesarten=tour.querySelectorAll('[data-lesart]')
function leseProbe(wahl){
 lesarten.forEach((el,i)=>el.setAttribute('aria-pressed',String(wahl===i)))
 ui('leseRat').textContent=[
 'Die Stichwörter stimmen. Aber was hat Werther getan? Probiere die zweite Antwort.',
 'Die Gegenfrage bringt Werthers eigenes Handeln ins Spiel. Der Gedankenstrich lässt Wilhelm kurz innehalten, bevor er widerspricht.'
 ][wahl]||''
}
lesarten.forEach((el,i)=>el.onclick=()=>leseProbe(i))
const geraete=tour.querySelectorAll('[data-geraet]')
const stationen=tour.querySelectorAll('[data-station]')
const wechselZiele=['Weiter zum iPad →','Weiter zum Handy →','Zurück zum Windows-PC →','Beispiel wiederholen ↺']
function zeigeStation(nr){
 stationen.forEach((el,i)=>el.hidden=i!==nr)
 ui('wechselWeiter').textContent=wechselZiele[nr]
 ui('wechselWeiter').onclick=()=>{
  const ziel=(nr+1)%stationen.length
  zeigeStation(ziel)
  stationen[ziel].scrollIntoView({block:'start'})
 }
}
function geraet(wahl){
 geraete.forEach((el,i)=>el.setAttribute('aria-pressed',String(wahl===i)))
 ui('sichernLernen').hidden=wahl!==0
 ui('ladenLernen').hidden=wahl!==1
 ui('wechselProbe').hidden=wahl!==2
 if(wahl===2)zeigeStation(0)
}
geraete.forEach((el,i)=>el.onclick=()=>geraet(i))
ui('geraeteWechsel').onclick=()=>{
 geraet(1)
 geraete[1].focus({preventScroll:true})
 tour.scrollTop=0
}
ui('wechselStart').onclick=()=>{
 geraet(2)
 geraete[2].focus({preventScroll:true})
 tour.scrollTop=0
}
const resetProbe=tour.querySelectorAll('[data-resetprobe]')
function resetHilfe(wahl){
 resetProbe.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===wahl)))
 ui('vorResetLernen').hidden=wahl!==0
 ui('nachResetLernen').hidden=wahl!==1
}
resetProbe.forEach((el,i)=>el.onclick=()=>resetHilfe(i))
ui('nachResetZeigen').onclick=()=>{
 resetHilfe(1)
 resetProbe[1].focus({preventScroll:true})
 tour.scrollTop=0
}
function anleitung(){
 if(!film.paused)film.pause()
 blatt=9
 ui('mitgehen').checked=true
 ui('probe').textContent=''
 tour.querySelectorAll('[data-tone]').forEach(b=>b.setAttribute('aria-pressed','false'))
 tour.querySelector('input[value="-1"]').checked=true
 ui('ratText').hidden=true
 ui('rat').setAttribute('aria-expanded','false')
 ui('probeWahl').selectedIndex=0
 ui('probeStatus').textContent=''
 leseProbe(-1)
 geraet(0)
 resetHilfe(0)
 tour.querySelectorAll('details').forEach(el=>el.open=false)
 probeSetzen()
 tour.showModal()
 tourSeite(0)
}
function tourSeite(i){
 probeFilm.pause()
 schritt=i
 tour.querySelectorAll('section').forEach((el,j)=>el.hidden=j!==i)
 ui('tourStep').selectedIndex=i
 ui('tourTitle').textContent=titel[i]
 ui('zurueck').hidden=i===0
 ui('weiter').textContent=i===titel.length-1?'Zum Brief →':'Weiter →'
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
 if(schritt<titel.length-1)return tourSeite(schritt+1)
 const musikIndex=Number(tour.querySelector('input[name=beginn]:checked').value)
 beenden()
 if(musikIndex>=0){
  if(musikIndex===1)folge.checked=true
  musikWahl(musikIndex)
  if(musikIndex===0)studioAuf(false)
  else klein(true)
 }
}
ui('rat').onclick=()=>{
 ui('ratText').hidden=!ui('ratText').hidden
 ui('rat').setAttribute('aria-expanded',String(!ui('ratText').hidden))
}
const muster='Mein lieber Werther, wie gern gönne ich dir die Freiheit! Doch wer liest der armen Leonore deinen Jubel vor? Dein Wilhelm'
function probeSetzen(){
 const w=ui('probeWahl').selectedIndex
 ui('probeDruck').textContent=auszug(muster,w)||'Dieses Blatt fehlt in der Ausgabe.'
 ui('wirkung').textContent=['Wilhelm freut sich mit Werther und widerspricht ihm zugleich.','Nun scheint Wilhelm vorbehaltlos einverstanden. Wer spricht noch für Leonore?','Wilhelm schweigt für deine Leser. Hat er wirklich nie geantwortet?'][w]
}
ui('probeWahl').onchange=probeSetzen
ui('musterPdf').onclick=()=>pdfSpeichern({titel:'Wilhelms Briefe · Probeausgabe',vorwort:'Ich lege euch hier vor, was ich aus der Mappe auswählte. Ob Wilhelm seinem Freunde stets beipflichtete, mögt ihr selbst entscheiden.',briefe:ui('probeWahl').selectedIndex===2?[]:[{kopf:'4. Mai 1771',text:ui('probeDruck').textContent}]},'probeStatus','Probeausgabe.pdf')
if(!localStorage.getItem(tourKey))anleitung()
