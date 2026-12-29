const aufnahmen=[
 'https://www.dropbox.com/scl/fi/enn5vntlacs3vq0t90uhd/Haydn-Symphony-No.-49-in-F-minor-La-Passione-Il-Giardino-Armonico-Giovanni-Antonini.mp4?rlkey=mtq25a2y8lfmcmjtjjkobucd6&raw=1',
 'https://www.dropbox.com/scl/fi/1f0hfynfs45rys9l0k81t/Massenet-Werther-jonas-kaufmann.mp4?rlkey=s3aqzix8996sotufnyre624nw&raw=1'
]
const ui=id=>document.getElementById(id)
const film=ui('film'),wahl=ui('werk'),folge=ui('folge'),lokal=[]
let szene,werk=0,position=[0,0],ziel=0
function studioAuf(offen){
 klein(false)
 ui('studio').hidden=!offen
 ui('mini').hidden=!offen
 ui('studio').scrollTop=0
 ui('auf').setAttribute('aria-expanded',offen)
 ui('auf').textContent=offen?'Einklappen ↓':'Film & Ton ↑'
}
function zeit(sek){
 return new Date(sek*1000).toISOString().slice(11,19)
}
function zeige(){
 ui('akt').textContent=werk?'Werther · '+szene[1]:'Haydn · Sinfonie 49'
 ui('titelTon').textContent=werk?'Massenet · Werther':'Haydn · La Passione'
 ui('szene').textContent=werk?szene[2]:'Il Giardino Armonico unter Giovanni Antonini. Die Sinfonie läuft beim Blättern weiter.'
 ui('sprung').hidden=!werk
 ui('mehr').replaceChildren()
 if(werk){
  const extras={10:['N','T'],11:['L'],27:['G'],39:['D'],68:['P'],91:['P','W','U'],92:['I'],95:['I']}
  for(const id of extras[n+1]||[]){
   const [t,akt,text]=szenen[id]
   const button=document.createElement('button')
   button.textContent='Auch im Brief · '+akt+' · '+zeit(t)
   button.onclick=()=>{suche(t);starten();ui('szene').textContent=text}
   ui('mehr').append(button)
  }
 }
 ui('springen').textContent='Zur Szene · '+zeit(szene[0])
 ui('quelle').href=aufnahmen[werk].replace('raw=1','dl=0')
}
function suche(t){
 ziel=t
 if(film.readyState>=1) film.currentTime=t
}
function zuBrief(i){
 const vorher=szene
 szene=szenen[partitur[i]]
 zeige()
 if(werk&&folge.checked&&vorher!==szene)suche(szene[0])
}
function quelle(i){
 if(film.readyState)position[werk]=film.currentTime
 film.pause()
 werk=wahl.selectedIndex=i
 ui('hinweis').textContent=''
 film.src=lokal[i]||aufnahmen[i]
 ziel=i&&folge.checked?szene[0]:position[i]
 zeige()
}
function starten(){
 if(film.error)quelle(werk)
 film.play().catch(e=>{
  if(e.name!=='AbortError'&&!film.error) ui('hinweis').textContent='Bitte die Wiedergabe im Filmfenster starten.'
 })
}
function musikWahl(i){
 studioAuf(true)
 if(i!==werk||!film.src)quelle(i)
 starten()
}
ui('auf').onclick=()=>studioAuf(ui('studio').hidden)
ui('start').onclick=()=>{
 if(!film.src)quelle(werk)
 if(film.paused)starten()
 else film.pause()
}
wahl.onchange=()=>musikWahl(wahl.selectedIndex)
ui('pegel').oninput=e=>{film.volume=e.target.value/100;film.muted=false}
film.onvolumechange=()=>{
 ui('ton').textContent=film.muted||!film.volume?'Ton an':'Stumm'
 ui('pegel').value=Math.round(100*film.volume)
}
film.volume=.3
ui('ton').onclick=()=>{
 if(!film.volume){film.volume=.3;film.muted=false}
 else film.muted=!film.muted
}
film.loop=true
ui('repeat').onchange=e=>film.loop=e.target.checked
folge.onchange=()=>{if(folge.checked)suche(szene[0])}
ui('springen').onclick=()=>{zeige();suche(szene[0]);starten()}
film.onloadedmetadata=()=>{if(ziel>0)film.currentTime=ziel}
film.onplay=()=>ui('start').textContent='Ⅱ Pause'
film.onpause=()=>ui('start').textContent='▶ Musik'
film.onwaiting=()=>ui('hinweis').textContent='Aufnahme lädt …'
film.onplaying=()=>ui('hinweis').textContent=''
film.onerror=()=>{
 studioAuf(true)
 ui('start').textContent='▶ Musik'
 ui('hinweis').textContent='Die Aufnahme ist nicht erreichbar. Unter „Quelle“ kannst du dieselbe Datei vom Gerät öffnen.'
}
ui('datei').onchange=e=>{
 const file=e.target.files[0]
 if(!file)return
 if(lokal[werk])URL.revokeObjectURL(lokal[werk])
 lokal[werk]=URL.createObjectURL(file)
 e.target.value=''
 quelle(werk);starten()
}
ui('online').onclick=()=>{
 if(lokal[werk])URL.revokeObjectURL(lokal[werk])
 lokal[werk]=null
 quelle(werk);starten()
}
// Einstiegspunkte in der verlinkten Inszenierung, in Sekunden ab Dateibeginn.
const szenen={
 V:[240,'Vorspiel','Auftakt zum Vergleich · Leonore kommt auf der Bühne nicht vor. Welche Unruhe hörst du schon vor der ersten Begegnung?'],
 N:[1080,'I · Natur','Werther allein vor dem Haus. Wie viel von der Landschaft, die er beschreibt, siehst du auf der Bühne?'],
 K:[480,'I · Familie','Motivvergleich · Beim Amtmann proben die Kinder. Wie wird aus einzelnen Stimmen eine Familie?'],
 B:[1290,'I · Begegnung','Charlotte tritt zu den Kindern. Vergleiche Werthers Blick auf die Familie mit der Brotszene vom 16. Juni.'],
 T:[2400,'I · Heimweg','Nach dem Ball · Charlotte und Werther kommen zurück. Wo lässt die Inszenierung zwischen den beiden Abstand?'],
 M:[2580,'I · Erinnerung','Gespräch nach dem Ball · Wie prägt die Erinnerung an die Mutter Charlottes Rolle?'],
 L:[2730,'I · Nähe','Das nächtliche Duett gibt Charlotte eine eigene Stimme. Was hört Werther darin?'],
 A:[1920,'I · Albert','Albert kehrt zurück. Die Oper zeigt ihn schon am Abend des Balls. Wie verändert das den ersten Eindruck?'],
 R:[2880,'I · Versprechen','Am Ende des ersten Akts bleibt Werther zurück. Welche Zukunft hatte er sich gerade ausgemalt?'],
 D:[4800,'II · Trennung','Parallele zum Abschied · Auf der Bühne verlangt Charlotte Abstand. Wer entscheidet im Brief?'],
 H:[3600,'II · Aussenseiter','Motivvergleich · Die Oper überspringt die Zeit am Hof. Vergleiche Werthers Stellung am Rand der Festgesellschaft mit seiner Lage im Dienst.'],
 E:[3360,'II · Ehe','Charlotte und Albert sind verheiratet. Was zeigt die Bühne von ihrer Ehe, das Werther in seinem Brief nicht sieht?'],
 G:[3840,'II · Gespräch','Albert spricht mit Werther. Vergleiche die beiden Männer, ohne allein Werthers Urteil zu folgen.'],
 S:[5040,'II · Verzweiflung','Motivvergleich · Werther bleibt mit seiner Verzweiflung allein. Wo könnte Wilhelm in diesen Gedankengang eingreifen?'],
 P:[5880,'III · Die Briefe','Perspektivwechsel · Am Weihnachtsabend liest Charlotte Werthers Briefe. Wie klingt sein Text in ihrer Stimme?'],
 F:[6120,'III · Sophie','Sophie besucht ihre Schwester. Welches Gefühl bemerkt sie, das Charlotte verbergen möchte?'],
 W:[6780,'III · Wiedersehen','Werther ist zurück. Welche alten Gewohnheiten verbinden die beiden noch?'],
 O:[7110,'III · Ossian','Charlotte reicht Werther die Verse. In der Oper wird aus der gemeinsamen Lektüre ein Solo. Wem gelten seine Worte?'],
 U:[7350,'III · Bedrängnis','Nach der Lektüre · Wie zeigt Charlotte ihre Grenzen? Vergleiche ihr Verhalten mit dem Herausgeberbericht.'],
 Z:[7710,'III · Nachricht','Albert liest Werthers Nachricht. Beobachte, wie Charlotte auf die Bitte reagiert. Was bleibt unausgesprochen?'],
 I:[7925,'IV · Zwischenspiel','Das Orchester überbrückt den Weg zu Werther. Im Roman ordnet der Herausgeber die letzten Schriftstücke.'],
 X:[8330,'IV · Abschied','Anderer Schluss · Die Oper lässt Charlotte und Werther noch miteinander sprechen. Was verändert ihre Anwesenheit gegenüber Goethes Schlussbericht?']
}
// Jede Zeile entspricht zehn fortlaufenden Blättern, die letzte fünf.
const partitur=[
 'V N N K N V K B N B',
 'T N K M B L L M L L',
 'L T V L L T A R R G',
 'G K S L S A S D M R',
 'H H H P H H E H H H',
 'H N N H H N D E B G',
 'G S P T L N L O P S',
 'S P U S F S P S P O',
 'S S W P S G I U S W',
 'O Z I Z X'
].join(' ').split(' ')
function klein(an){
 ui('klang').classList.toggle('klein',an)
 ui('studio').scrollTop=0
 ui('mini').textContent=an?'Optionen':'Kleinbild'
}
ui('mini').onclick=()=>klein(!ui('klang').classList.contains('klein'))
