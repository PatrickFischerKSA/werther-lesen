'use strict'
const ui=id=>document.getElementById(id), $=q=>document.querySelector(q)
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='werther-post-1',tourKey='werther-anleitung-3'
const state=JSON.parse(localStorage.getItem(key)||'{"letters":{},"index":0}')
const done=()=>Object.values(state.letters).filter(x=>x.sent).length
const book=state.werkstatt??={chapter:0,leaves:{}}
const cap=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']
// Kapitelanfang, Bild, literarische und historische Fundstelle, Auftrag, Gegenprobe
const quests=[
 [2,'Die Uhr','Charlotte hält eine goldene Uhr ans Licht.',[2,2],[4,0],'Charlotte schreibt ins Tagebuch. Beim Brotschneiden steht für einen Augenblick der junge Werther vor ihr. Lass sie vom Brot zu einer Sorge um den Unterhalt der Familie gelangen.','Elisabeth liest das Blatt. Was macht sie aus der Erinnerung, wenn sie den Vater schonen will? Lass einen Satz der Mutter durchscheinen.'],
 [6,'Die untere Mühle','Eine Weberin vor dem Mühlrad.',[7,5],[7,1],'Schreibe als entlassener Schreiber eine Eingabe. Was könnte ein einziger Punkt am Wehrstreit ändern? Führe eine Erinnerung an die Verwundeten als Zeugnis an.','Schreibe als Zeugin, die den Schreiber gehört hat. Was hat sie gesehen, was nur von ihm übernommen?'],
 [8,'Die Ehrensache','Zwei Männer im Morgenlicht.',[8,5],[8,4],'Der Überbringer meldet den Ausgang des Duells in einem höflichen Brief. Lass die Angst durch eine einzige ungehörige Bemerkung dringen.','Eines der Kinder beschreibt die mit Nadeln befestigte Nachricht. Was versteht es unter Ehre? Spare den Schuss aus.'],
 [11,'Zwei Bücher','Zwei Menschen über den Rechnungen.',[11,1],[11,5],'Führe Charlottes Gegenbuch für eine Nacht. Stelle neben eine bezahlte Arbeit eine Stunde, die niemand bezahlt. Bleibe im Jahr 1803.','Elisabeth liest 1855 die Rechnung. Lass sie eine Zahl berichtigen und an der eigenen Rechnung zweifeln.'],
 [17,'Was unter dem Brief steht','Charlotte mit Feder und Brief.',[18,0],[18,7],'Charlotte schreibt an Goethe, was nach der letzten Seite geschah. Lass die Nachricht von der Krönung ihren Satz unterbrechen.','Schreibe denselben Morgen als private Notiz. Welche Zumutung an den Dichter wagt Charlotte nur hier?'],
 [20,'Das Ende des Reichs','Ein Mann prüft ein Schriftstück mit Siegel.',[21,2],[20,0],'Ein Kind fragt Sophie, warum Kartoffeln ins Brot kommen. Lass das Ende des Gerichts in Wetzlar am Tisch spürbar werden.','Ein früherer Prokurator erzählt dieselbe Stunde. Welche Frage des Kindes übergeht er?'],
 [22,'Des Knaben Lied','Eine rote Blume auf dem Stoff.',[23,0],[23,2],'Eine Person am Zugstuhl beschreibt die gestutzten Linden. Erzähle die Arbeit an der Blume so, dass eine zweite Hand darin sichtbar wird.','Charlotte schreibt an die Weberin. Lass sie einem früheren Urteil über die Bäume widersprechen.'],
 [24,'Die Heimkehr','Eine Mutter wartet am offenen Tor.',[24,2],[24,4],'Charlotte bittet den Pfarrer um eine Änderung der Totenliste. Was taugt das Schattenbild als Beweis?','Albert entwirft die gegenteilige Bitte. Lass dieselbe Unsicherheit in eine andere Entscheidung münden.'],
 [28,'Die Witwe','Charlotte im dunklen Schleier.',[27,5],[28,5],'Die Witwe findet 1832 ein Band in einem alten Homer. Erzähle, wie ihr beim Aufschlagen die politische Feier und eine private Nacht durcheinandergeraten.','Eine jüngere Hand verzeichnet beide Gegenstände im Nachlass. Welche Geschichte erfindet sie aus dem Farbfleck?'],
 [29,'Die Deutschen','Eine junge Frau liest einer älteren vor.',[30,0],[29,4],'Elisabeth schreibt nach der Lektüre des Dramas über den Preis eines Widerrufs. Was hätte ein Weber 1844 in den Büchern der Familie gesucht?','Ein Geschäftsmann antwortet ihr. Lass ihn mit einer Zahl etwas beweisen und mit einem Satz verraten, was die Zahl auslässt.'],
 [31,'März','Eine Menge am Wehr unter einer Fahne.',[32,4],[31,2],'Elisabeth schreibt im März 1848 an Johann. Verbinde den Puls am Krankenbett mit den Stimmen vor dem Haus. Wem hilft das Öffnen des Wehrs?','Schreibe die zweite Abschrift für eine Familie an der Mühle. Ändere eine Pause und zeige, wer den Preis zu zahlen hätte.'],
 [34,'Soll und Haben','Elisabeth ordnet Briefe neben einem Teller Kirschen.',[37,6],[37,2],'Elisabeth begründet, warum der Zettel mit den Kirschen obenauf liegen soll. Was wird dabei aus dem Ersatzland der Familie Kern?','Johann legt ein anderes Blatt zuoberst. Erzähle, wie dieselben Kirschen nun anders schmecken.']
]
const haende=[
 ['Charlotte','Elisabeth'],['Der Schreiber','Die Zeugin'],['Der Bote','Das Kind'],['Charlotte','Elisabeth'],
 ['An Goethe','Für mich'],['Das Kind','Der Prokurator'],['Am Webstuhl','Charlotte'],['Charlotte','Albert'],
 ['Die Witwe','Die Erben'],['Elisabeth','Der Kaufmann'],['An Johann','An die Müller'],['Elisabeth','Johann']
]
const feder=`<svg viewBox="0 0 55 60" width="34" height="37" fill="currentColor" aria-hidden="true"><path d="M3 58Q12 33 49 3 34 18 18 38L30 32 24 33Q45 29 51 1 31 5 22 16L19 24 19 19Q11 28 11 39L8 45Z"/><path d="M2 56Q20 52 32 54T53 52Q43 57 31 56T2 58"/></svg>`
const fragen=[
 ['Im Vorsaal waren es Geschwister, hier sind es Enkel. Welche Bewegung am Brot lässt die Jahre verschwinden?','Wer erscheint in der Rechnung bloss als Ausgabe? Gib diesem Menschen für einen Augenblick das Wort.'],
 ['Heinrich verliert seine Stelle. Wonach klingt die Bitte deines Schreibers, wenn man ihm eine andere Ursache unterstellt?','Wer hat die Verwundeten selbst gesehen? Lass die Zahl der Betten etwas anderes sagen als den Schlachtbericht.'],
 ['«Er lebt.» Wie lange hält die Erleichterung an, wenn man Werthers Ende kennt?','Wer fordert Genugtuung, wer muss die Forderung überbringen? Lass ihre Höflichkeit verschieden klingen.'],
 ['Welches Wort dürfte erst Elisabeth 1855 beim Lesen Freytags einfallen? Kann Charlotte 1803 dasselbe zeigen, ohne es zu nennen?','Ein Lohn für Säcke ist kein Lohn für Stunden. Welche Arbeit lässt sich aus den Zahlen gerade nicht ablesen?'],
 ['Werthers Herausgeber fürchtet um Lottes Leben. Wie knapp darf sie ihm selbst Auskunft geben?','War die Krönung schon gewiss, als die Nachricht aufbrach? Lass den Unterschied zwischen Ankündigung und Augenzeugnis hören.'],
 ['Sophie möchte durch Anschauung lehren. Wo belehrt das Kind mit seiner Frage die Lehrerin?','Was fehlt nach dem Ende des Gerichts auf dem Familientisch? Zeige die Folge, bevor die Figur den Grund nennt.'],
 ['Werther zürnt über die Nussbäume. Was sieht Charlotte in den gestutzten Linden, das ihm entging?','Wer hebt den Faden, wer beansprucht die Blume? Gib jeder Hand ein eigenes Zeitwort.'],
 ['Das Bild zeigt den Knaben. Wer erkennt in diesem Umriss noch den erwachsenen Friedrich?','Wessen Gewissheit wächst, wenn der Pfarrer einen Namen streicht? Bleibt die Nachricht dadurch wahr?'],
 ['Wem gehört welcher Homer? Lass die Hand am Gewicht des Bandes eine Erinnerung berichtigen.','Wie kommt Hambach in eine private Rechnung? Verfolge die Farbe des Bandes bis zum Schuldposten.'],
 ['Was kostet der Widerruf eine Figur vor den Augen der Mutter? Lass einen Satz an dieser Stelle stocken.','Wer könnte die Rechnung der Weber prüfen, wenn nur eine Seite Bücher führt?'],
 ['Wer zählt wessen Puls? Ein Wechsel des Fürworts kann die sorgende und die sterbende Hand vertauschen.','Was geschieht mit dem Mühlrad, wenn das Wehr geöffnet wird? Wem hilft dieselbe Bewegung?'],
 ['Werther liest eine Bitte an Albert für einen Augenblick als seine eigene. Wem gehört das «Du» in deiner Fassung?','Wie viele Stunden Sonne hat das Ersatzland? Welchen Eindruck gäbe ein Brief, der allein den Sommer schildert?']
]
let pages,appendix,paths,i=book.chapter||0,record,trial=0,reading=1,serial=0
const entry=()=>book.leaves[i]??={found:[false,false],draft:['',''],why:'',pick:0}
const sealed=()=>Object.values(book.leaves).filter(x=>x.seal).length
const words=t=>t.match(/\p{L}+/gu)||[]
const count=t=>words(t).length
const attrs=j=>'--x:'+((j%4)*100/3)+'%;--y:'+(Math.floor(j/4)*50)+'%'
function save(){
 try{
  localStorage.setItem(key,JSON.stringify(state))
  ui('sicherung').textContent='Auf diesem Gerät bewahrt. Vor dem Gerätewechsel unter «Spielstand» sichern und «Gespeichert» abwarten.'
 }catch{ui('sicherung').textContent='Speichern auf diesem Gerät fehlgeschlagen. Sichere dein Heft als PDF.'}
}
function modal(html){
 ui('inside').innerHTML=html
 const d=$('dialog')
 if(!d.open)d.showModal()
 d.scrollTop=0
}
function resetDialog(){modal('<h2>Spielstand tilgen</h2><p>Zum Tilgen der gesamten Arbeit einschliesslich der Briefstimmen wähle im Hauptspiel «Tilgen». Sichere vorher deine Abschrift.</p><a href="./">Zum Hauptspiel</a>')}
function card(j){
 const q=quests[j]
 return `<button class="bild" data-go="${j}" aria-pressed="${i===j}" style="${attrs(j)}" title="${q[2]}"><span>${book.leaves[j]?.seal?'✓ ':''}${cap[j]} · ${q[1]}</span></button>`
}
function gallery(){
 modal('<h2>Zwölf Bilder, zwölf Stimmen</h2><p>Wähle ein Bild. Die Zeichnungen deuten die erfundenen Papiere frei.</p><div class="galerie">'+quests.map((_,j)=>card(j)).join('')+'</div>')
}
function progress(){
 ui('stand').textContent=sealed()+' / 12'
 ui('kapitel').innerHTML=quests.map((q,k)=>`<option value="${k}">${book.leaves[k]?.seal?'✓ ':''}${cap[k]} · ${q[1]}</option>`).join('')
 ui('kapitel').value=i
 ui('prev').disabled=i===0
 ui('next').disabled=i===11
}
function clue(k){
 const [n,j]=quests[i][3+k],page=pages[n-1],note=page.notes[j]
 return {n,j,note,excerpt:page.text[note[3]][1]}
}
function showClue(k){
 const {n,note:[type,label,comment,at],excerpt}=clue(k)
 modal(`<b>${type} · Blatt ${n}</b><h2>${pages[n-1].title}</h2><blockquote>${esc(excerpt)}</blockquote>
 <button data-read="${n}" data-pos="${at}">Im Zusammenhang lesen</button>
 <h3>Stellenkommentar</h3><p>${esc(comment)}</p>
 <label for="wort">Welches Wort oder Bild nimmst du mit?</label>
 <select id="wort"><option value="">Eine Spur wählen …</option>${[...new Set(words(excerpt).filter(w=>w.length>=4&&!/^(eine|einen|einer|einem|eines|aber|sich|oder|denn|noch|dass|seine|ihre|dies|auch|wenn|nicht|diese|meine|wird|haben|hatte|dann|doch|mich|mein|ihnen|sein|über|wieder|dieser|welche|deren|mehr|nach|schon|sind|kann|hier|sehr|ganz|ihrem|ihren|ihre|diesen|diese|muss)$/i.test(w)))].map(w=>`<option>${w}</option>`).join('')}</select>
 <div class="row"><button class="primary" id="nehmen" disabled>In die Werkstatt mitnehmen</button></div>`)
 const f=ui('wort')
 f.value=record.found[k]||''
 f.onchange=()=>ui('nehmen').disabled=!f.value
 f.onchange()
 ui('nehmen').onclick=()=>{
  if(record.found[k]!==f.value){record.found[k]=f.value;record.seal=false;save()}
  $('dialog').close();work()
 }
}
function work(){
 serial++
 progress()
 const q=quests[i]
 const hands=haende[i]
 ui('arbeit').innerHTML=`<article>
 <span class="band" aria-hidden="true">${cap[i]}</span>
 <h2>${q[1]}</h2>
 <button id="lupe" aria-label="Bild vergrössern · ${q[2]}" style="${attrs(i)}"><span aria-hidden="true">⤢</span></button>
 <button class="lesen" data-read="${q[0]}">Im Nachlass lesen · Blatt ${q[0]} →</button>
 <p class="aufforderung">Öffne beide Fährten. Welches Wort nimmst du aus jeder mit?</p>
 ${[0,1].map(k=>{
 const c=clue(k)
 return `<button class="spur" data-clue="${k}"><span>${k?'Ⅱ':'Ⅰ'}</span><span><b>${c.note[0]} · Blatt ${c.n}</b><em>${record.found[k]?'✓ '+esc(record.found[k]):'«'+esc(c.note[1])+'»'} ↗</em></span></button>`
 }).join('')}
 <a class="wechsel" href="#pult">Zur Feder ↓</a>
 </article>
 <div class="pult" id="pult">
 <div class="stimmen"><b>Wer führt die Feder?</b>
 <div>${hands.map((name,k)=>`<button data-trial="${k}" aria-pressed="${k===trial}"><span>${'AB'[k]}</span> ${name}</button>`).join('<i aria-hidden="true">⁂</i>')}</div></div>
 <div class="handschrift">
 <p class="auftrag">${q[5+trial]}</p>
 <label for="text" class="schreibe">${feder} <span>Fassung ${"AB"[trial]} · ${hands[trial]}</span></label>
 <textarea id="text" aria-label="Fassung ${'AB'[trial]} · ${hands[trial]}" maxlength="1800" rows="5" spellcheck="true" placeholder="Setze die Feder an …"></textarea>
 <div class="zeile"><small id="umfang"></small><button id="vergleich">Fassungen vergleichen ↗</button></div>
 </div>
 <div class="rand"><div class="ratgeber"><button id="hilfeRat">Einen Hinweis erbitten</button><button id="ki">Eckermanns KI fragen ↗</button></div>
 <div id="antwort" role="status"></div>
 <details class="technik"><summary>Wie liest Eckermann mit?</summary><small>Beim ersten Mal rund 145 MB. Die KI vergleicht Bedeutungen im Browser. Deine Texte bleiben bei der Prüfung auf dem Gerät. Sie kann sich irren.</small></details></div>
 <details id="schluss" ${record.seal?'open':''}><summary><span class="wachs" aria-hidden="true">S</span><span id="drucktitel">Für den Druck entscheiden ${record.seal?'✓':''}</span></summary>
 <p>Schreibe beide Stimmen mit je mindestens 25 Wörtern. Verwende die zwei Fundwörter in deinen Fassungen oder greife sie in deiner Begründung auf.</p>
 <label>Ins Heft kommt <select id="wahl"><option>A · ${hands[0]}</option><option>B · ${hands[1]}</option></select></label>
 <label>Welches Wort verändert den Blick? Was lässt deine andere Fassung vermissen? Begründe mit mindestens zehn Wörtern.<textarea id="grund" maxlength="700"></textarea></label>
 <button id="siegel">Blatt versiegeln</button><p role="status" id="urteil"></p></details>
 <a class="wechsel" href="#menue">↑ Zurück zu den Fährten</a>
 </div>`
 ui('lupe').onclick=()=>modal(`<b>Freie Bilddeutung · ${q[1]}</b><p>${q[2]} Was zeigt das Bild, was verschweigt es?</p><div class="grossbild" role="img" aria-label="${q[2]}" style="${attrs(i)}"></div><button data-read="${q[0]}">Zum Kapitel</button>`)
 ui('text').value=record.draft[trial]
 ui('grund').value=record.why
 ui('wahl').selectedIndex=record.pick
 function changed(){
  const had=record.seal
  record.seal=false
  if(had){progress();ui('drucktitel').textContent='Für den Druck entscheiden'}
  ui('urteil').textContent=''
  save()
 }
 ui('text').oninput=()=>{
  record.draft[trial]=ui('text').value
  serial++;ui('antwort').textContent='';ui('ki').disabled=false
  changed();measure()
 }
 ui('grund').oninput=()=>{record.why=ui('grund').value;changed()}
 ui('wahl').onchange=()=>{record.pick=ui('wahl').selectedIndex;changed()}
 ui('vergleich').onclick=compare
 ui('hilfeRat').onclick=()=>{ui('antwort').textContent=hint()}
 ui('ki').onclick=advice
 ui('siegel').onclick=seal
 if(record.seal)success()
 measure()
}
function measure(){
 const n=count(record.draft[trial])
 ui('umfang').textContent=n<25?n+' von 25 Wörtern':n+' Wörter ✓'
 const el=ui('text')
 el.style.height='auto'
 el.style.height=el.scrollHeight+'px'
}
function normal(t){return words(t.toLowerCase().replaceAll('ß','ss')).join(' ')}
function hint(){
 const missing=record.found.findIndex(x=>!x)
 if(missing>=0)return 'Öffne zuerst die Fährte «'+clue(missing).note[0]+'». Welches einzelne Wort lässt dich innehalten?'
 return fragen[i][trial]+' Stell dir «'+record.found[0]+'» neben «'+record.found[1]+'» vor. Wer würde das eine Wort aussprechen und das andere lieber verschweigen? Versuche es mit direkter Rede.'
}
function success(){
 ui('drucktitel').textContent='Für den Druck entschieden ✓'
 ui('urteil').innerHTML=sealed()===12?'Alle zwölf Blätter sind versiegelt. <button onclick="heft()">Dein Heft öffnen</button>':'Versiegelt. <button data-go="'+quests.findIndex((_,j)=>!book.leaves[j]?.seal)+'">Zum nächsten offenen Blatt →</button>'
}
function seal(){
 const [a,b]=record.draft.map(normal)
 let msg=''
 if(!record.found.every(Boolean))msg='Nimm aus beiden Fährten ein Wort mit.'
 else if(record.draft.some(t=>count(t)<25||new Set(words(normal(t))).size<12))msg='Schreibe in beiden Fassungen mindestens 25 Wörter in eigenen Sätzen.'
 else if([0,1].some(k=>record.draft.some(t=>normal(clue(k).excerpt).includes(normal(t)))))msg='Du hast den Wortlaut übernommen. Gib der Figur eine eigene Stimme.'
 else if(a===b||words(b).filter(w=>!words(a).includes(w)).length<4)msg='Wage in B einen anderen Blick. Ändere mehr als einzelne Wörter.'
 else if(count(record.why)<10||[a,b].includes(normal(record.why)))msg='Begründe die Wahl in mindestens zehn eigenen Wörtern.'
 else if(record.found.some(w=>!words(a+' '+b+' '+normal(record.why)).includes(normal(w))))msg='Welche Rolle spielen «'+record.found.join('» und «')+'»? Nenne fehlende Wörter in der Begründung, wenn du sie umschrieben hast.'
 else if(!words(normal(record.why)).some(w=>w.length>=4&&words(normal(record.draft[record.pick])).includes(w)))msg='Greife in deiner Begründung ein konkretes Wort deiner gewählten Fassung auf.'
 if(msg){ui('urteil').textContent=msg;return}
 record.seal=true;save();progress();success()
}
function compare(){
 modal('<b>Vor dem Druck</b><h2>Wie wechselt die Stimme?</h2>'+record.draft.map((t,k)=>`<h3>Fassung ${'AB'[k]} · ${haende[i][k]}</h3><p class="schrift">${esc(t)||'Noch unbeschrieben.'}</p><small>${rhythm(t)}</small><button data-trial="${k}">Hier weiterfeilen</button>`).join('')+'<p>Wessen Interesse tritt in der zweiten Fassung hervor? Was wird aus der ersten verdrängt?</p>')
}
function rhythm(t){
 const n=count(t),s=t.split(/[.!?…]+/).filter(x=>count(x)).length
 return n?n+' Wörter · '+s+' Sätze · im Mittel '+Math.round(n/s)+' Wörter je Satz · '+(t.match(/\?/g)||[]).length+' Fragen':''
}

// Das lokale mehrsprachige Satzmodell liefert Vektoren. Die Rückfragen sind redaktionell formuliert.
let reader,request=0
function vectors(texts,report){
 return new Promise((resolve,reject)=>{
  const id=++request
  reader??=new Worker('sprache/modell.js?v=2',{type:'module'})
  const w=reader
  let clock
  function fail(){clearTimeout(clock);w.terminate();if(w===reader)reader=null;reject(Error())}
  function wait(){clearTimeout(clock);clock=setTimeout(fail,180000)}
  wait()
  w.onerror=fail
  w.onmessage=({data:d})=>{
   if(d.error)return fail()
   if(d.mb||d.progress){wait();report(d.mb?'Sprachmodell · Teil '+d.part+' von 3 · '+d.mb+' MB':'Eckermann liest …');return}
   if(d.id===id){clearTimeout(clock);resolve(d.vectors)}
  }
  w.postMessage({id,texts})
 })
}
const similarity=(a,b)=>a.reduce((s,v,k)=>s+v*b[k],0)
let pending=false
async function advice(){
 const reply=ui('antwort'),button=ui('ki'),t=record.draft[trial].trim(),other=record.draft[1-trial].trim()
 if(pending){reply.textContent='Die vorige Lesung läuft noch. Bitte warte einen Augenblick.';return}
 if(!record.found.every(Boolean)||count(t)<10){reply.textContent='Wähle beide Spuren und schreibe mindestens zehn Wörter. '+hint();return}
 const run=++serial
 button.disabled=pending=true
 reply.textContent='Das Sprachmodell wird im Browser bereitgestellt …'
 const sentences=t.split(/(?<=[.!?…])\s+|\n+/).filter(z=>count(z)>=3)
 if(!sentences.length)sentences.push(t)
 const tracks=[0,1].map(clue)
 const samples=[t,other||t,...tracks.flatMap((c,k)=>[c.excerpt.slice(0,550),c.note[2].slice(0,550)]),...sentences]
 try{
  const v=await vectors(samples,msg=>{if(run===serial)reply.textContent=msg})
  if(run!==serial)return
  const links=tracks.map((c,k)=>{
   const best=sentences.map((z,j)=>({z,score:Math.max(similarity(v[6+j],v[2+k*2]),similarity(v[6+j],v[3+k*2]))})).sort((x,y)=>y.score-x.score)[0]
   const seen=words(normal(t)).includes(normal(record.found[k]))
   const keyWord=esc(record.found[k])
   const response=best.score<.28?'Ich finde wenig Nähe. Wie könnte «'+keyWord+'» den Lauf der Szene ändern?':
    normal(c.excerpt).includes(normal(best.z))?'Hier klingt der Wortlaut der Vorlage an. Was fügt deine Figur hinzu?':
    fragen[i][k]
   return {line:best.z,html:`<h3>${c.note[0]} · Blatt ${c.n}</h3><p>«${esc(best.z)}»</p><p>${response}</p><details><summary>${seen?'Wortspur':'Prüfe die Spur'} · ${keyWord}</summary>${esc(c.note[2])}</details>`}
  })
  const length=count(t)/sentences.length
  const style=length>26?'Lies den längsten Satz laut. Wo würde die Stimme abbrechen? Setze dort einen Punkt und höre, was sich ändert.':length<8?'Lauter kurze Atemzüge. Welche beiden Beobachtungen könnte ein «und» aneinanderbinden?':'Lies den ersten und letzten Satz laut. Hört man am Schluss noch dieselbe Gewissheit?'
  const pair=other?(similarity(v[0],v[1])>.78?'Beide Fassungen liegen dem Sinn nach nah beieinander. Gib der zweiten Hand ein anderes Interesse. Was würde sie streichen?':'Die Fassungen gehen dem Sinn nach auseinander. Welches gemeinsame Detail lässt die Lesenden dieselbe Szene erkennen?'):'Probiere die Gegenstimme aus. Behalte ein Ding bei und ändere, wer es ansieht.'
  reply.innerHTML='<b>Eckermanns Lesung · KI</b><p>Zu jeder Fährte siehst du den Satz mit der grössten sprachlichen Nähe. Prüfe selbst, ob die Verbindung trägt.</p>'+links.map(x=>x.html).join('')+(links[0].line===links[1].line?'<p>Beide Spuren führen mich zum selben Satz. Welche zweite Stelle könnte eine davon stützen?</p>':'')+'<h3>Stimme und Gegenstimme</h3><p>'+rhythm(t)+'</p><p>'+style+'</p><p>'+pair+'</p><small>Das Modell misst Ähnlichkeit. Es prüft weder historische Wahrheit noch Absichten.</small>'
 }catch{
  if(run===serial)reply.textContent='Die KI ist gerade nicht verfügbar. Hinweis ohne KI · '+hint()
 }finally{pending=false;button.disabled=false}
}
function pageButtons(list){
 return list.map(n=>`<button data-read="${n}">Blatt ${n}</button>`).join(' ')
}
function refs(t){
 return [...new Set((t.match(/\d+(?:–\d+)?/g)||[]).flatMap(x=>{
  const [a,b]=x.split('–').map(Number)
  return Array.from({length:(b||a)-a+1},(_,j)=>a+j)
 }).filter(k=>k>0&&k<=37))]
}
function trail(n,id){
 const [name,range]=paths[id].split('   ·   '),list=refs(range),pos=list.indexOf(n)
 return `<div class="rat"><strong>${esc(name)}</strong> · ${pos+1} / ${list.length}
 <div class="row">${pos>0?`<button data-read="${list[pos-1]}" data-path="${id}">← Blatt ${list[pos-1]}</button>`:''}
 ${pos<list.length-1?`<button class="primary" data-path="${id}" data-read="${list[pos+1]}">Folge der Fährte zu Blatt ${list[pos+1]} →</button>`:'<button onclick="sources()">Andere Fährte wählen</button>'}</div></div>`
}
function absatz(o,k,at,n){
 const [style,t]=o.text[k], notes=o.notes.filter(a=>a[3]===k)
 let prose=esc(t),gloss=''
 if(notes.length){
  const quote=notes[0][1].replace(/\s*…$/,'')
  const start=t.indexOf(quote)
  prose=esc(t.slice(0,start))+'<span role="button" tabindex="0" aria-expanded="false" aria-controls="tinte'+k+'" class="tinte" title="Randnotiz lesen">'+esc(quote)+'</span>'+esc(t.slice(start+quote.length))
  gloss='<aside hidden id="tinte'+k+'" class="glosse">'+notes.map(([kind,,comment])=>'<p><em>'+esc(kind)+'</em> '+esc(comment)+'</p>').join('')+'<button data-fold="'+k+'">Notiz schliessen ↑</button></aside>'
 }
 const tag=style?'h3':'p'
 return '<'+tag+' id="abs'+k+'" class="schrift art'+style+(k===at?' marke':'')+(n===1?' anfang':'')+'">'+prose+'</'+tag+'>'+gloss
}
function notesPage(n,at,path){
 reading=n
 const o=pages[n-1],j=Math.max(0,quests.filter(q=>q[0]<=n).length-1)
 const links=appendix.slice(1,5).flatMap(c=>c.filter((v,k)=>v[2]&&refs(c[k-1][1]).includes(n)))
 const turn=step=>{
  const next=n+step
  if(pages[next-1])notesPage(next)
 }
 modal(`<section class="leseraum" aria-label="Nachlass">
 <div class="lesekopf">
 <button data-read="${n-1}" ${n===1?'disabled':''} aria-label="Voriges Blatt">←</button>
 <label>Blatt ${n} / 37 ⌄<select id="blatt" aria-label="Blatt wählen">${pages.map((p,k)=>`<option value="${k+1}" ${k+1===n?'selected':''}>${k+1} · ${esc(p.text[0][1])}</option>`).join('')}</select></label>
 <button data-read="${n+1}" ${n===37?'disabled':''} aria-label="Nächstes Blatt">→</button>
 <button class="zurFeder" data-go="${j}">${feder} Zur Feder</button></div>
 <div class="lesepaar">
 <div class="kupfer" style="${attrs(j)}"><div><small>Generierte Weiterdichtung</small><h2>${esc(o.title)}</h2></div></div>
 <article class="papier">
 ${path!=null?trail(n,path):''}
 <div class="wink">✧ <i>Berühre die unterstrichenen Worte für eine Randnotiz.</i></div>
 ${o.text.map((_,k)=>absatz(o,k,at,n)).join('')}
 ${path!=null?trail(n,path):''}
 <div class="briefende"><button data-go="${j}">Zur Feder · ${esc(quests[j][1])}</button>${n<37?'<button data-read="'+(n+1)+'">Weiterblättern →</button>':''}</div>
 ${links.length?'<details><summary>Quellen zu diesem Blatt</summary>'+links.map(sourceLink).join('')+'</details>':''}
 </article></div></section>`)
 const room=$('.leseraum')
 ui('blatt').onchange=e=>notesPage(+e.target.value)
 room.onclick=e=>{
  const fold=e.target.dataset.fold
  const mark=fold!=null?$('#abs'+fold+' .tinte'):e.target.closest('.tinte')
  if(!mark)return
  const note=ui(mark.getAttribute('aria-controls'))
  note.hidden=!note.hidden
  mark.setAttribute('aria-expanded',String(!note.hidden))
  if(note.hidden)mark.focus({preventScroll:true})
  const el=note.hidden?mark:note
  if(el.getBoundingClientRect().top<60||el.getBoundingClientRect().bottom>innerHeight)el.scrollIntoView({block:'center'})
 }
 room.tabIndex=-1
 room.focus({preventScroll:true})
 room.onkeydown=e=>{
  if(e.target.matches('select')||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.target.matches('.tinte')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
 }
 let start
 room.ontouchstart=e=>{start=e.touches.length===1&&!e.target.closest('button,select,a')?e.touches[0]:null}
 room.ontouchcancel=()=>{start=null}
 room.ontouchend=e=>{
  if(!start||!getSelection().isCollapsed)return
  const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
  start=null
  if(Math.abs(dx)>Math.max(70,2*Math.abs(dy)))turn(dx<0?1:-1)
 }
 if(at!=null)ui('abs'+at).scrollIntoView({block:'center'})
}
function sourceLink([,t,u]){return `<p><a rel="noopener noreferrer" target="_blank" href="${esc(u)}">${esc(t)} ↗</a></p>`}
function sources(){
 modal('<b>Stellenkommentar</b><h2>Register &amp; Quellen</h2><p>Die vier Arten von Randbemerkungen unterscheiden Literatur, Geschichte, Erzählstimmen und Deutung. Mögliche Anklänge sind Lesarten. Die Seitenzahlen beziehen sich auf die 37 Blätter der Weiterdichtung.</p><h3>Drei Wege durch den Nachlass</h3>'+paths.map((s,k)=>`<button class="fund" data-read="${refs(s)[0]}" data-path="${k}">${esc(s.split('   ·   ')[0])} →</button>`).join('')+'<label>Nach einer Fährte suchen<input id="suche" type="search" placeholder="z. B. Wehr, Homer, Kirschen"></label><div id="treffer"></div>'+
 appendix.map((c,j)=>`<details ${j===0?'open':''}><summary>${esc(c[1][1])}</summary>`+c.slice(2).map(([style,t,u],k)=>{
  const pos=k+2
  if(!j)return '<div class="auswahl">'+esc(t)+'<div>'+pageButtons(refs(t.split('   ')[0]))+'</div></div>'
  if(j===5&&pos>=7&&pos<=51)return (pos===7?'<table>':'')+((pos-7)%5===0?'<tr>':'')+'<td>'+esc(t)+'</td>'+((pos-7)%5===4?'</tr>':'')+(pos===51?'</table>':'')
  return u?sourceLink([style,t,u]):'<p>'+esc(t)+'</p>'
 }).join('')+'</details>').join('')+'<small>Grundlage sind die Weiterdichtung «Aus dem Nachlasse der Hofrätin S.» und der zugehörige Stellenkommentar. Die Verweise führen zu externen Angeboten.</small>')
 ui('suche').oninput=e=>{
  const q=normal(e.target.value)
  const hits=pages.flatMap((p,k)=>p.notes.filter(n=>normal(n[1]+' '+n[2]+' '+p.text[n[3]][1]).includes(q)).map(n=>`<button class="fund" data-read="${k+1}" data-pos="${n[3]}">${k+1} · ${n[0]} · ${esc(n[1])}</button>`))
  ui('treffer').innerHTML=q?(hits.join('')||'Keine Fährte gefunden.'):''
 }
}
function heft(){
 const list=quests.flatMap((q,k)=>{
  const d=book.leaves[k]
  return d?.seal?[{kopf:cap[k]+' · '+q[1]+' · Fassung '+'AB'[d.pick],text:d.draft[d.pick]+'\n\nZur Wahl dieser Fassung\n'+d.why+'\n\nFährten · Blatt '+q[3][0]+' und '+q[4][0]}]:[]
 })
 const a={titel:'Briefstimmen · Mein Werkstattheft',vorwort:'Eigene Schreibversuche zu «Aus dem Nachlasse der Hofrätin S.», einer generierten Weiterdichtung zu Goethes Werther. Die Familienpapiere sind erfunden.',briefe:list}
 modal('<b>'+list.length+' von 12 Blättern</b><h2>'+a.titel+'</h2><p>'+a.vorwort+'</p>'+(list.length?'<button class="primary" id="pdf">Als PDF speichern</button><small id="pdfStatus" role="status"></small>':'<p>Folge zwei Fährten, schreibe beide Fassungen und versiegle deine Wahl.</p>')+list.map(x=>'<div class="auswahl"><h3>'+x.kopf+'</h3><p>'+esc(x.text)+'</p></div>').join(''))
 if(list.length)ui('pdf').onclick=()=>pdfSpeichern(a,'pdfStatus','Briefstimmen.pdf')
}
function go(j,focus=true){
 $('dialog').close()
 i=book.chapter=j
 record=entry();trial=record.active||0;reading=j===0?1:quests[j][0]
 work()
 if(focus){save();ui('menue').scrollIntoView({block:'start'})}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 const {go:chapter,trial:k,clue:c,read:n,pos}=el.dataset
 if(chapter!=null)go(+chapter)
 if(k!=null){$('dialog').close();trial=record.active=+k;save();work();ui('text').focus({preventScroll:true});ui('pult').scrollIntoView({block:'nearest'})}
 if(c!=null)showClue(+c)
 if(n!=null)notesPage(+n,pos==null?null:+pos,el.dataset.path)
})
ui('hilfe').onclick=()=>modal(`<h2>Willkommen im Nachlass</h2>
<p>1855 ordnet Elisabeth die Papiere ihrer Mutter Charlotte. Was darf sie über die Familie verraten? Du probierst in zwölf Kapiteln aus, wie sich ein Ereignis mit der erzählenden Stimme verändert.</p>
<ol><li>Wähle unter «Alle Kapitel» ein Bild. Öffne unter «Literatur» und «Geschichte» je eine Fundstelle und nimm ein Wort mit.</li>
<li>Wechsle unter «Wer führt die Feder?» zwischen den beiden Stimmen. Schreibe A und B mit je mindestens 25 Wörtern. Beispiel zur Uhr – wer sieht im Brot die Hände der Enkel, wer rechnet aus, was das Brot kostet?</li>
<li>Frag Eckermann, welcher deiner Sätze an die Fundstellen erinnert. Die KI wählt Sätze nach Bedeutungsnähe aus. Sie entscheidet nicht über das Siegel.</li>
<li>Vergleiche die Stimmen, wähle eine Fassung und begründe deine Wahl an einem Wort. Versiegle das Blatt. Unter «Mein Heft» kannst du deine Auswahl als PDF speichern.</li></ol>
<p>Im Register stehen dir drei Wege offen. Verfolge etwa den Streit am Wehr, bevor du als Zeugin schreibst.</p><p>Die Werkstatt gehört zum Spielstand. Wähle vor jedem Gerätewechsel «Änderungen speichern» und warte auf «Gespeichert». Lade auf dem anderen Gerät mit demselben Code die neueste Abschrift. Das Laden ersetzt auch die anderen Teile des Spiels.</p>
<button class="primary" onclick="ui('close').click()">Zur Werkstatt</button>`)
fetch('nachlass.json').then(res=>res.json()).then(data=>{
 pages=data.pages;appendix=data.appendix;paths=data.paths
 ui('prev').onclick=()=>go(i-1)
 ui('next').onclick=()=>go(i+1)
 ui('kapitel').onchange=e=>go(+e.target.value)
 ui('karte').onclick=gallery
 ui('lesen').onclick=()=>notesPage(reading)
 ui('heft').onclick=heft
 ui('quellen').onclick=sources
 for(const k of ['quellen','heft','karte','kapitel','lesen'])ui(k).disabled=false
 go(i,false)
 if(location.hash==='#nachlass')notesPage(1)
}).catch(()=>ui('arbeit').textContent='Die Briefmappe konnte nicht geöffnet werden. Lade die Seite neu.')
window.addEventListener('resize',()=>{if(ui('text'))measure()})
