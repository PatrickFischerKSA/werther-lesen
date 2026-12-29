const tour=ui('tour'), probeFilm=ui('beispiel')
const tourKey='werther-anleitung-3'
const titel=['Ein Brief für dich','Musik und Filmszenen','Wilhelm schreibt','Eckermanns KI','Gerät wechseln','Spielstand tilgen und wieder laden','Wer erzählt die Geschichte?','Dein Buch als PDF']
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
const resetProbe=[0,1,2].map(i=>tour.querySelector('[data-resetprobe="'+i+'"]'))
function resetHilfe(wahl){
 resetProbe.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===wahl)))
 ui('abschriftProbe').hidden=wahl!==2
 ui('vorResetLernen').hidden=wahl!==0
 ui('nachResetLernen').hidden=wahl!==1
}
resetProbe.forEach((el,i)=>el.onclick=()=>resetHilfe(i))
ui('nachResetZeigen').onclick=()=>{
 resetHilfe(1)
 resetProbe[1].focus({preventScroll:true})
 tour.scrollTop=0
}
// Nur die erfundene Briefmappe lebt in diesem abgeschlossenen Beispiel.
function neueBriefmappe(){
 const blatt=ui('mappenBlatt'),wahl=ui('mappenWahl')
 const entwurf='«Mein lieber Werther, die Bücher behalte ich vorerst bei mir …»'
 const code='PROBE–Linde–1771'
 let mappe={blatt:3,siegel:2,entwurf},abschrift,ablage='',notiz='',eingabe=''
 function zeige(titel,text,aktionen,fokus=true){
  blatt.innerHTML=`<strong>${titel}</strong><div>${text}</div>`
  wahl.replaceChildren()
  for(const [name,weiter,hinweis] of aktionen){
   const knopf=document.createElement('button')
   knopf.type='button'
   knopf.textContent=name
   if(!wahl.childElementCount)knopf.className='primary'
   if(hinweis){
    const rat=document.createElement('small')
    rat.id='mappenRat'+wahl.childElementCount
    rat.textContent=hinweis
    knopf.setAttribute('aria-describedby',rat.id)
    wahl.append(rat)
   }
   knopf.onclick=weiter
   wahl.append(knopf)
  }
  if(fokus){
   blatt.focus({preventScroll:true})
   ui('abschriftProbe').scrollIntoView({block:'nearest'})
  }
 }
 function beginn(fokus){
  zeige('Blatt 3 · Zwei Antworten versiegelt',`Dein dritter Brief ist noch ein Entwurf. Du möchtest die Mappe auf diesem Gerät leeren. Wie bewahrst du deine Arbeit? <em>${mappe.entwurf}</em>`,
   [['Tilgen',()=>zeige('Was möchtest du tilgen?','Wähle den Neubeginn. Noch ist kein Blatt verloren.',[['Gesamtes Spiel neu beginnen',sichern]])]],fokus)
 }
 function sichern(){
  zeige('Erst die Abschrift sichern','Du hast den dritten Brief noch nirgends sonst aufbewahrt. Misslingt das Sichern im Spiel, brich das Tilgen ab.',
   [['Jetzt online speichern',()=>{abschrift={...mappe};kopieren()}],['Ohne Speichern weiter',()=>zeige('Halt, Wilhelm!','Ohne Abschrift verlörest du den Entwurf. Ein alter Code allein bewahrt keine neuen Zeilen.',[['Zurück zum Sichern',sichern]])]])
 }
 function kopieren(){
  zeige('Spielstand online gesichert',`Dein persönlicher Code für diese Probe <em>${code}</em>`,[['Code kopieren',()=>{
   ablage=code
   zeige('Kopiert · Doch wo bewahrst du ihn auf?','Die Zwischenablage kann beim nächsten Kopieren überschrieben werden. Lege im Spiel eine private Notiz ausserhalb des Spiels an.',
    [['In die private Notiz einfügen',()=>{notiz=ablage;aufbewahren()}]])
  }]])
 }
 function aufbewahren(){
  zeige('Private Notiz · gespeichert',`Prüfe, ob der ganze Code in der Notiz steht. <em>${notiz}</em><label><input type="checkbox"> Ich habe meinen Code sicher aufbewahrt.</label>`,
   [['Weiter zum Tilgen',()=>zeige('Letzte Rückfrage','Nur die Mappe auf diesem Gerät wird geleert. Die gesicherte Abschrift bleibt erhalten.',
    [['Ja, hier alles tilgen',tilgen],['Abbrechen',aufbewahren]])]])
  const weiter=wahl.firstElementChild
  weiter.disabled=true
  blatt.querySelector('input').onchange=e=>weiter.disabled=!e.target.checked
 }
 function tilgen(){
  mappe=null
  ablage=''
  zeige('Die Mappe ist leer · 0 Siegel','Die Anleitung erscheint erneut. Schliesse sie in dieser Probe und öffne dann den Spielstand.',
   [['Überspringen',()=>zeige('Blatt 1 · Neubeginn','Dein Entwurf liegt in der gesicherten Abschrift. Wo holst du ihn zurück?', [['Spielstand',laden]])]])
 }
 function laden(){
  zeige('Private Notiz',`Hier steht noch dein ursprünglicher Code. <em>${notiz}</em>`,[['Code kopieren',()=>{
   ablage=notiz
   zeige('Mit vorhandenem Code laden','Füge den vollständigen Code aus der Notiz ein.',[['Code einfügen',()=>{
    eingabe=ablage
    zeige('Mit vorhandenem Code laden',`<em>${eingabe}</em>`,[['Spielstand abrufen',abrufen]])
   }]])
  }]])
 }
 function abrufen(){
  if(eingabe!==code)return laden()
  zeige('Weiter bei Blatt '+abschrift.blatt+'?',`Die Abschrift enthält ${abschrift.siegel} versiegelte Antworten. Stimmt das mit deiner Erinnerung überein? Beim Laden gehen neuere Zeilen auf diesem Gerät verloren.`,
   [['Lokalen Stand ersetzen',()=>{
    mappe={...abschrift}
    const {vorhanden,name}=spielZiel()
    const rat=vorhanden?'Dein neuester Spielstand liegt auf diesem Gerät? Schreib hier weiter.':'Du spielst zum ersten Mal? Lies Werthers ersten Brief.'
    zeige('Blatt '+mappe.blatt+' · '+mappe.siegel+' Siegel wieder da',`<em>${mappe.entwurf}</em>Die Probe ist vollendet. Der Übungscode gilt nur hier.`,
     [[name,insSpiel,rat],
      ['Mit persönlichem Code laden',mitCodeLaden,'Gerät gewechselt oder Spielstand getilgt? Lade deine zuletzt gesicherte Abschrift.'],
      ['Noch einmal üben',()=>{neueBriefmappe();blatt.focus()}]])
   }],['Zurück zur Notiz',laden]])
 }
 beginn(false)
}
const uebungen=new Map([['#probeschreibstube',2],['#briefmappe',5]])
function anleitung(start=0){
 if(!film.paused)film.pause()
 blatt=9
 ui('mitgehen').checked=true
 ui('probe').textContent=''
 tour.querySelectorAll('[data-tone]').forEach(b=>b.setAttribute('aria-pressed','false'))
 tour.querySelector('input[value="-1"]').checked=true
 starteSchreibprobe()
 ui('probeWahl').selectedIndex=0
 ui('probeStatus').textContent=''
 leseProbe(-1)
 geraet(0)
 neueBriefmappe()
 resetHilfe(2)
 tour.querySelectorAll('details').forEach(el=>el.open=false)
 probeSetzen()
 tour.showModal()
 tourSeite(start)
}
function tourSeite(i){
 probeFilm.pause()
 schritt=i
 tour.classList.toggle('probeEnde',i===2&&!ui('probeFertig').hidden)
 tour.querySelectorAll('section').forEach((el,j)=>el.hidden=j!==i)
 ui('tourStep').selectedIndex=i
 ui('tourTitle').textContent=titel[i]
 ui('zurueck').hidden=i===0
 ui('weiter').textContent=i===titel.length-1?'Zum Brief →':i===2?'Weiter zur KI →':'Weiter →'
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
 if(uebungen.has(location.hash))history.replaceState(history.state,'',location.pathname+location.search)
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
const probeBrief=briefe[0],probeAbsatz=probeBrief[2][0]
const probeZitat=saetze(probeAbsatz).find(s=>s.includes('Empfindungen genährt'))
const probeIdeen=[
 ['Lies «genährt» einmal als Bild. Was braucht Nahrung, um zu wachsen? Welche Rolle gibt sich Werther damit?',
 'Wenn du ihre Empfindungen genährt hast, mein Freund, so muss doch zuvor ein Keim dagewesen sein.',
 'Ich spreche von einem Keim, weil Werther Leonores Empfindungen verstärkt haben könnte, ohne sie selbst zu wecken.'],
 ['Erst erklärt sich Werther für unschuldig. Gleich darauf fragt er, was er selbst «genährt» hat. Wo würdest du einhaken?',
 'Du sprichst dich von aller Schuld frei – wer aber hat Leonores Hoffnung genährt?',
 'Mit «genährt» deutet Werther an, dass seine Aufmerksamkeit Leonores Hoffnung wachsen liess.'],
 ['Werther verrät dir wenig über Leonores Sicht. Was würdest du ihn über ihre letzte Begegnung fragen?',
 'Woran, lieber Freund, hast du bemerkt, dass du ihre Empfindungen genährt hast?',
 'Ich frage, woran er es bemerkt hat, weil wir Leonores Empfindungen nur aus seiner Erzählung kennen.']
]
ui('probeQuelle').textContent='«'+probeZitat+'»'
const satzLeeren=federRat(ui('probeSatz'),()=>[
 ['Was wächst, wenn man es nährt? Finde ein Bild für Leonores Empfindungen und sprich Werther mit «du» an.',
 'Halte ihm seine beiden Aussagen vor. «Du nennst dich unschuldig – wer aber …?» Wo passt «genährt» hinein?',
 'Was hat Leonore getan oder gesagt? Frage Werther, woran er ihre Empfindungen erkannt hat.'][ui('probeArt').selectedIndex],
 wortlaut(probeZitat,satzRat(probeZitat,ui('probeSatz').value,probeBrief).rat)||'Lies deinen Satz laut. Hört Werther darin, was du selbst denkst?',
 'Was würdest du Leonore erzählen, wenn sie dich nach Werthers Anteil an ihrer Hoffnung fragte?'])
const grundLeeren=federRat(ui('probeGrund'),()=>deutungsTipps(probeZitat,ui('probeBezug').textContent,ui('probeGrund').value,probeAbsatz,ui('probeBriefText').textContent,probeBrief))
function probeHinweis(){
 satzLeeren()
 const [tipp,satz,grund]=probeIdeen[ui('probeArt').selectedIndex]
 ui('probeTipp').textContent=tipp
 ui('probeMuster').textContent='«'+satz+'»'
 ui('probeGrundHilfe').textContent=grund
}
const bogenSeiten=tour.querySelectorAll('[data-bogen]')
const bogenTitel=['1 · Eine Stelle finden','2 · Eckermann fragen','3 · Am Wortlaut entlang','4 · Dein Brief','5 · Vor dem Siegel','6 · Probe abgeschlossen']
function spielZiel(){
 const stand=JSON.parse(localStorage.getItem(key)||'null')
 const vorhanden=stand&&(stand.index>0||stand.titel||stand.preface||
  Object.values(stand.letters).some(brief=>Object.keys(brief).length))
 return {vorhanden,name:vorhanden?'Spiel fortsetzen · Blatt '+(stand.index+1)+' →':'Spiel beginnen · Blatt 1 →'}
}
function spielEinstieg(){
 const {vorhanden,name}=spielZiel()
 ui('probeSpielHilfe').textContent=vorhanden?'Hier zuletzt gespielt? Mach in diesem Browser weiter.':'Zum ersten Mal hier? Beginne mit Werthers erstem Brief.'
 ui('probeSpiel').textContent=name
}
function insSpiel(){
 beenden()
 // Inzwischen kann in einem anderen Tab weitergeschrieben worden sein.
 if(localStorage.getItem(key)!==JSON.stringify(state))return location.reload()
 ui('seiten').scrollTop=0
}
function mitCodeLaden(){
 beenden()
 Speicher.oeffnen()
 ui('eingabe')?.focus()
}
ui('probeSpiel').onclick=insSpiel
ui('probeLaden').onclick=mitCodeLaden
function zeigeBogen(i,fokus=true){
 satzLeeren();grundLeeren()
 if(i===5)spielEinstieg()
 bogenSeiten.forEach((el,j)=>el.hidden=i!==j)
 ui('probePhase').textContent=bogenTitel[i]
 ui('probeQuelle').hidden=![1,2,4].includes(i)
 ui('probeFertig').classList.toggle('frisch',i===5)
 tour.classList.toggle('probeEnde',i===5)
 if(fokus){
  ui('probePhase').focus({preventScroll:true})
  if(i>=2&&i<5&&tour.clientHeight<800)ui('probePhase').scrollIntoView({block:'start'})
  else tour.scrollTop=0
 }
}
function probeAusklappen(knopf,feld,offen){
 ui(feld).hidden=!offen
 ui(knopf).setAttribute('aria-expanded',String(offen))
}
function starteSchreibprobe(){
 zeigeBogen(0,false)
 probeAusklappen('probeAuswahl','probeStellen',false)
 probeAusklappen('probeVorbild','probeBeispiel',false)
 ui('probeArt').selectedIndex=0
 ui('probeSatz').value='Leonore und die Schuld beschäftigen mich.'
 ui('probeGrund').value=''
 for(const id of ['probeSuche','probeBefund','probeErgebnis','probeBezug','probeBriefText'])ui(id).textContent=''
 ui('probeDeutung').querySelector('details').open=false
 probeHinweis()
}
ui('probeAuswahl').onclick=()=>{
 probeAusklappen('probeAuswahl','probeStellen',ui('probeStellen').hidden)
 if(!ui('probeStellen').hidden)ui('probeAuswahl').scrollIntoView({block:'start'})
}
tour.querySelectorAll('[data-absatz]').forEach(btn=>{
 const nr=Number(btn.dataset.absatz)
 const s=saetze(probeBrief[2][nr])
 const auszug=nr===0?probeZitat:nr===1?s[0]:s[1]
 btn.textContent='Absatz '+(nr+1)+' · «'+auszug+'»'
 btn.onclick=()=>{
  if(!nr)return zeigeBogen(1)
  ui('probeSuche').textContent=(nr===1?'Hier bittet er Wilhelm um einen Gefallen.':'Hier erzählt er von der Einsamkeit.')+' In welcher Frage zweifelt Werther an seiner Unschuld?'
  ui('probeSuche').scrollIntoView({block:'nearest'})
 }
})
ui('probeNeu').onclick=()=>{starteSchreibprobe();zeigeBogen(0)}
ui('rat').onclick=()=>zeigeBogen(2)
ui('probeArt').onchange=probeHinweis
ui('probeVorbild').onclick=()=>probeAusklappen('probeVorbild','probeBeispiel',ui('probeBeispiel').hidden)
ui('probeEinsetzen').onclick=()=>{
 satzLeeren()
 ui('probeSatz').value=probeIdeen[ui('probeArt').selectedIndex][1]
 ui('probeBefund').textContent=''
 probeAusklappen('probeVorbild','probeBeispiel',false)
 ui('probeSatz').scrollIntoView({block:'center'})
}
ui('probeSatz').oninput=()=>ui('probeBefund').textContent=''
ui('probePruefen').onclick=()=>{
 const s=ui('probeSatz').value.trim()
 const {rat}=satzRat(probeZitat,s,probeBrief)
 const fehler=saetze(s).length!==1||woerter(s).length<5?'Versuche es mit einem einzigen Satz von mindestens fünf Wörtern.':rat
 if(fehler){
  ui('probeBefund').textContent=fehler
  return ui('probeBefund').scrollIntoView({block:'center'})
 }
 const brief='Mein lieber Werther!\n'+s+' Ach, wie gern hörte ich auch Leonore selbst, ehe ich über deine Schuld urteile! Was mag sie wohl bei deinem plötzlichen Abschied empfunden haben?\nDein Wilhelm'
 if(woerter(brief).length>100){
  ui('probeBefund').textContent='Kürze deinen Satz. Der ganze Brief darf höchstens 100 Wörter haben.'
  ui('probeBefund').scrollIntoView({block:'center'})
  return
 }
 ui('probeBriefText').textContent=brief
 ui('probeBezug').textContent=s
 ui('probeErgebnis').textContent=''
 zeigeBogen(3)
}
ui('probeFeilen').onclick=ui('probeNochRat').onclick=()=>zeigeBogen(2)
ui('probeWachs').onclick=()=>zeigeBogen(4)
ui('probeGrund').oninput=()=>ui('probeErgebnis').textContent=''
ui('probeGrundSetzen').onclick=()=>{
 grundLeeren()
 ui('probeGrund').value=ui('probeGrundHilfe').textContent
 ui('probeErgebnis').textContent=''
 ui('probeDeutung').querySelector('details').open=false
 ui('probeGrund').scrollIntoView({block:'center'})
}
ui('probeSiegel').onclick=()=>{
 const fehler=lesartFehler(probeZitat,ui('probeBezug').textContent,ui('probeGrund').value.trim(),probeAbsatz,ui('probeBriefText').textContent,probeBrief)
 if(!fehler.length)return zeigeBogen(5)
 ui('probeErgebnis').textContent=fehler[0]
 ui('probeErgebnis').scrollIntoView({block:'center'})
}
const muster='Mein lieber Werther, wie gern gönne ich dir die Freiheit! Doch wer liest der armen Leonore deinen Jubel vor? Dein Wilhelm'
function probeSetzen(){
 const w=ui('probeWahl').selectedIndex
 ui('probeDruck').textContent=auszug(muster,w)||'Dieses Blatt fehlt in der Ausgabe.'
 ui('wirkung').textContent=['Wilhelm freut sich mit Werther und widerspricht ihm zugleich.','Nun scheint Wilhelm vorbehaltlos einverstanden. Wer spricht noch für Leonore?','Wilhelm schweigt für deine Leser. Hat er wirklich nie geantwortet?'][w]
}
ui('probeWahl').onchange=probeSetzen
ui('musterPdf').onclick=()=>pdfSpeichern({titel:'Wilhelms Briefe · Probeausgabe',vorwort:'Ich lege euch hier vor, was ich aus der Mappe auswählte. Ob Wilhelm seinem Freunde stets beipflichtete, mögt ihr selbst entscheiden.',briefe:ui('probeWahl').selectedIndex===2?[]:[{kopf:'4. Mai 1771',text:ui('probeDruck').textContent}]},'probeStatus','Probeausgabe.pdf')
function oeffneUebung(){
 const ziel=uebungen.get(location.hash)
 if(ziel===undefined)return false
 if(!tour.open)anleitung(ziel)
 else{
  if(ziel===5){neueBriefmappe();resetHilfe(2)}
  tourSeite(ziel)
 }
 return true
}
window.addEventListener('hashchange',oeffneUebung)
if(!oeffneUebung()&&!localStorage.getItem(tourKey))anleitung()
