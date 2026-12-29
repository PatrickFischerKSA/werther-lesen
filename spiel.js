const $=q=>document.querySelector(q), escapeHTML=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const key='werther-post-1', state=JSON.parse(localStorage.getItem(key)||'{"letters":{},"index":0}')
const save=()=>localStorage.setItem(key,JSON.stringify(state)), total=briefe.length
const data=i=>state.letters[i]??={}, done=()=>Object.values(state.letters).filter(x=>x.sent).length
let n,r,d
const date=i=>{
 const [id,h]=briefe[i]
 return h.replace(/^(Am |Den |Zur Nachricht Am )/,'').replace(/ 177[12]/,'').replace('Junius','Juni').replace('Julius','Juli')+(id<45?' 1771':id<88?' 1772':'')
}
function modal(html){
 $('#inside').innerHTML=html
 const el=$('dialog')
 if(!el.open)el.showModal()
 el.scrollTop=0
}
const labels='Aufbruch|Werthers Blick|Am Fenster|Feder und Siegel|Im Tal|Am Brunnen|Unter der Linde|Der junge Bauer|Die Lektüre|Der Zeichner|Im Garten|Mondlicht|Lotte teilt Brot|Der Tanz|Das Gewitter|Am Fenster im Regen|Die Berührung|Am Klavier|Albert|Im Profil|Lotte|Spielende Kinder|Die Kutsche|Leere Bank|Am Schreibtisch|Die Gesellschaft|Im Salon|Der Reiter|Im Wirtshaus|Der Kirchhof|Der Baumstumpf|Herbst|Im Schnee|Die Flut|Bei Kerzenlicht|In Bedrängnis'.split('|')
function scene(j,large=false){
 const k='ABCDEFGHIJKLabcdefghijklMNOPQRSTUVWX'.indexOf(r[3][j])
 let text=r[2][0].replace(/^»/,'')
 if(text==='Abends')text=r[2][1]
 const caption=n===0?['Wie froh bin ich, daß ich weg bin!','','Die arme Leonore!'][j]:j===0?text.split(/(?<=[!?;.])/)[0].replace(/^(.{14,42})\s.+$/,'$1 …').slice(0,49):''
 return `<button class="scene" onclick="bild(${(j+Number(large))%3})" aria-label="${labels[k]} · ${large?'Weiter':'Vergrössern'}"><i style="background-image:url(bilder/${['de','9a','42'][Math.floor(k/12)]}.jpg);background-position:${[.5,33.5,66.5,99.5][k%4]}% ${[.8,50,99.2][Math.floor(k%12/4)]}%"></i>${caption&&!large?'<span>'+escapeHTML(caption)+'</span>':''}</button>`
}
function bild(j){
 modal(`<b>Bild ${j+1} von 3 · Freie Deutung</b>${scene(j,true)}<p>Was liest du in diesem Bild, das Werther selbst nicht sagt?</p><div class="actions"><button onclick="bild(${(j+1)%3})">Weiter →</button><button class="primary" onclick="d.pic=${j};save();render(n,false)">Als Leitbild wählen</button></div>`)
}
function render(i,top=true){
 $('dialog').close()
 n=state.index=i;r=briefe[n];d=data(n);save()
 $('#count').textContent='Briefarchiv · '+done()+' / '+total
 $('#head').innerHTML=`<button aria-label="Zurück" onclick="render(n-1)" ${n?'':'disabled'}>←</button><b>${r[0]<40?'Erstes Buch':n>=83?'Nachlass':'Zweites Buch'} &nbsp; ✦ &nbsp; Blatt ${String(n+1).padStart(2,'0')}</b><h1>${date(n)}</h1><button aria-label="Weiter" onclick="${n===total-1?'edition()':'render(n+1)'}">→</button>`
 $('#panels').innerHTML=[0,1,2].map(j=>scene(j)).join('')
 const fremd=[25,46,49].includes(r[0])||n>=90&&n!==92
 $('#from').textContent=fremd?'Werther · Fremde Post':n>=83?'Aus Werthers Nachlass':'Werther an Wilhelm'
 $('#letter').innerHTML=(fremd?'<small>Gedankenexperiment · Du liest mit und antwortest als Wilhelm.</small>':'')+
 (n>=83&&![86,92].includes(n)?'<details><summary>Die Hand des Herausgebers</summary><small>Hier wechseln Bericht und überlieferte Blätter. Markiere einen Absatz und prüfe, wer spricht. Die Anordnung folgt der EPUB.</small></details><select aria-label="Stimmen trennen" onchange="schicht(this.selectedIndex)"><option>Alle Stimmen lesen</option><option>Nur Werthers Aufzeichnungen</option><option>Nur den Rahmenbericht</option>'+(n===90?'<option>Nur Ossian</option>':'')+'</select>':'')+
 r[2].map((x,j)=>`<p class="${d.mark===j?'marked':''}" onclick="mark(${j})">${escapeHTML(x)}</p>`).join('')
 $('#desk').innerHTML=`<b>Du bist Wilhelm</b><h2>Deine Antwort</h2><p>${r[6]}</p><div id="themes"></div>
 <div id="source" class="mini"></div><button class="listen" onclick="musik()">♫ Mit Musik lesen</button><div class="mini" id="echo"></div>
 <details><summary>Wilhelms Schreibstube</summary><small>Schreibe 35–100 Wörter mit beiden Motiven. Rede Werther vertraut an. Setze ein Bild neben einen Einwand oder unterbrich dich mit einer Frage. Schliesse mit Wilhelm.</small>
 <select aria-label="Haltung" onchange="d.tone=this.selectedIndex;save();hint()"><option>Der genaue Beobachter</option><option>Der spitze Kritiker</option><option>Der besorgte Freund</option></select><blockquote id="hint"></blockquote></details>
 <textarea id="reply" aria-label="Dein Brief" placeholder="Mein lieber Werther, …" rows="6"></textarea>
 <div id="feedback" class="mini" aria-live="polite"></div><div class="actions"><small id="words"></small><button id="send" class="primary"></button></div>
 <div id="after"></div>`
 $('#desk select').selectedIndex=d.tone||0;hint();source();echoNotiz();zuBrief(n)
 $('#reply').value=d.text||''
 $('#reply').oninput=()=>{d.text=$('#reply').value;d.sent=false;save();check()}
 check()
 if(top)window.scrollTo(0,0)
}
function hint(){
 $('#hint').textContent=['Ich hielt die Feder an, da ich von dir las – wie sah denn …','Du malst mir da ein schönes Bild, Freund. Allein, wo blieb …','Ach, könnt’ ich nur an deiner Türe stehen! Sag mir …'][d.tone||0]
}
function mark(j){
 d.voice=null;d.mark=d.mark===j?null:j;save()
 document.querySelectorAll('#letter p').forEach((p,i)=>p.classList.toggle('marked',i===d.mark));source()
}
function source(){
 $('#source').innerHTML=(d.pic!=null?'Leitbild '+(d.pic+1)+' · ':'')+(d.mark==null?'Tippe auf einen Absatz, um ihn hierher zu holen.':`<blockquote>${escapeHTML(r[2][d.mark].slice(0,155))}…</blockquote><button onclick="stimme()">Wer spricht hier?</button>`)
}
function stimme(){
 const j=d.mark
 modal(`<b>Quellenprobe</b><blockquote>${escapeHTML(r[2][j])}</blockquote>Welche Stimme führt hier das Wort?<div class="actions">${['Werther','Herausgeber','Weitere Stimme'].map((x,i)=>`<button onclick="zuordnen(${i})">${x}</button>`).join('')}</div><p id="comment"></p>`)
}
function layer(j){
 if(n<83||n===86||n===92)return 0
 if(n===83)return +(j>=2)
 if(n===90)return j>=15&&j<=46||j===48?2:+(j!==0&&j!==5&&j<52)
 if(n===91)return +(j!==10&&j!==1)
 if(n===94)return +(j>=7)
 return +(j>0)
}
function zuordnen(i){
 const k=layer(d.mark)
 d.voice=['Werther','Herausgeber','Weitere Stimme'][i];save()
 $('#comment').textContent=(i===k?'Das passt zur Rahmung. ':'Prüfe deine Lesart am Übergang zum vorigen Absatz. ')+['Der Absatz steht in Werthers Aufzeichnung. Wo leiht er jemand anderem seine Stimme?','Hier führt der Herausgeber durch das Material. Welche Behauptung könnte er kaum selbst bezeugen?','Hier hörst du die Stimmen aus Ossian in Werthers Übertragung. Wer spricht durch wen?'][k]+' Deine Zuschreibung bleibt in der Ausgabe stehen.'
}
function schicht(value){
 document.querySelectorAll('#letter p').forEach((p,j)=>p.hidden=value!==0&&layer(j)!==value-1)
}
const synonyms={Schuld:'unschuld|verantwort|reue',Tal:'thal|bach|wiese',Kunst:'maler|zeich|pinsel',Krug:'krüg|wasser',Stand:'ständ|rang',Bäume:'baum|bäum',Nähe:'nah|näher',Gehen:'geh|ging',Mutter:'mütter',Tod:'sterb|tode',Hand:'händ',Kind:'knabe',Augen:'auge|blick',Beistand:'beisteh|komme|hilfe',Fort:'reis|aufbruch',Wärme:'warm',Gefallen:'gefällt',Gerecht:'recht',Halt:'halten|hält',Geben:'gib|gab'}
function test(t,row){
 const words=t.match(/\p{L}+/gu)||[]
 const hits=row.slice(4,6).map(x=>new RegExp(x.slice(0,x.length>5?-1:undefined)+'|'+(synonyms[x]||x),'i').test(t))
 const checks=[
 [words.length>=35&&words.length<=100,'35–100 Wörter'],
 [/^(?:[^.!?]{0,40})\b(Werther|Freund|Liebster|Bester|Lieber)\b/i.test(t)&&/\b(du|dir|dein\w*|dich)\b/i.test(t),'Vertraute Anrede und Du'],
 [/(ach|o |wohl|allein|doch|freilich|wahrlich|gar |möcht|wär|mich dünkt|herz|seele|gleichwie|als ob|könnt|indes|vermöcht|laß|lass |eh ich|gleichwohl|wehe|muß|hätt)/i.test(t),'Eine Wendung wie „mich dünkt“, „allein“ oder „ach“'],
 [/[!?–—]|;|\.\.\./.test(t),'Frage, Ausruf oder Gedankenstrich'],
 [/wilhelm[.!\s]*$/i.test(t),'Unterschrift Wilhelm'],
 [!/(smartphone|whatsapp|internet|okay|cool|handy|lol\b|e-mail)/i.test(t),'Moderne Wörter ersetzen'],
 [new Set(words.map(w=>w.toLowerCase())).size>=21,'Mehr eigene Formulierungen']]
 return {hits,missing:checks.filter(c=>!c[0]).map(c=>c[1]),length:words.length}
}
function check(strict=false){
 const {hits,missing,length}=test(d.text||'',r)
 $('#themes').innerHTML=hits.map((x,i)=>`<span class="chip ${x?'ok':''}">${x?'✓ ':''}${r[i+4]}</span>`).join('')
 $('#words').textContent=length+' Wörter · '+(d.sent?'versiegelt':'Entwurf')
 $('#count').textContent='Briefarchiv · '+done()+' / '+total
 if(hits.includes(false))missing.unshift('Beide markierten Themen aufgreifen')
 $('#feedback').textContent=missing.length?(strict?missing.join(' · '):length?'Noch offen · '+missing[0]:'35–100 Wörter · Anrede, Zeitstil und Unterschrift'):'Die sprachlichen Merkmale sind erfüllt. Trägt dein Einwand?'
 $('#send').textContent=d.sent?(n===total-1?'Ausgabe setzen':'Nächster Brief →'):'Brief versiegeln'
 $('#send').onclick=()=>{
 if(d.sent)return n===total-1?edition():render(n+1)
 if(missing.length)return check(true)
 modal(`<b>Vor dem Siegel</b><h2>${r[6]}</h2><blockquote style="white-space:pre-wrap">${escapeHTML(d.text)}</blockquote><p>Wo lässt du Werther Raum, dir zu widersprechen?</p><button onclick="$('dialog').close()">Noch feilen</button> <button class="primary" onclick="d.sent=true;save();$('dialog').close();check()">So soll er gehen</button>`)
 }
 $('#after').innerHTML=d.sent?'<button onclick="edition()">Für den Druck prüfen →</button>':''
}
function rolle(){
 modal(`<b>Ein Briefroman zum Mitspielen</b><h2>Wer war Wilhelm?</h2><p>Du öffnest Werthers Post. Von deinen Antworten hat der Herausgeber wenig übrig gelassen. Was, wenn sie noch in einer Schublade liegen?</p>
 <p>Du prüfst ein Manuskript mit dem Auge eines Verlegers. Du liebst einen guten Satz und misstraust ihm, sobald er zu schön gerät. Manchmal streichst du deine schärfste Bemerkung wieder aus.</p>
 <p>Öffne ein Bild, wähle einen Absatz und antworte mit beiden Themen. Im Archiv kannst du frei blättern. Jede versiegelte Antwort lässt sich neu bearbeiten. In der Herausgabe bestimmst du, was davon überliefert wird.</p>
 <small>Die Wortprüfung sucht sprachliche Merkmale. Sie kann Sinn und Stil nur annähern. Deine Texte bleiben in diesem Browser. Der Roman behandelt Suizid und Gewalt. Du kannst jederzeit ein Blatt überspringen.</small>
 <details><summary>Zur Textgrundlage</summary>Goethe, Die Leiden des jungen Werther, beide Bücher der bereitgestellten EPUB. Daten im Kopf sind vereinheitlicht. Die Bilder, Fragen und Wilhelms Schreibanstösse sind freie Ergänzungen. Seine Rolle spielt mit Zügen des Kritikers und Verlegers <a href="https://www.goethe-gesellschaft.de/aktuelles/goethe-und-merck-martin-demmlers-geschichte-einer-freundschaft/" target="_blank" rel="noopener">Johann Heinrich Merck</a>. Wer Wilhelm ist, bleibt offen.</details>
 <button class="primary" onclick="edition()">Die gefundene Mappe öffnen</button>`)
}
function archiv(){
 modal(`<b>Briefarchiv · ${done()} versiegelt</b><h2>Die Korrespondenz</h2><input type="search" placeholder="Datum, Motiv oder Textstelle" aria-label="Briefe durchsuchen" oninput="filter()"><label class="mini"><input type="checkbox" onchange="filter()"> Nur unbeantwortete Blätter</label><div id="list"></div>`)
 filter()
}
function filter(){
 const query=$('input[type=search]').value.toLowerCase()
 $('#list').innerHTML=briefe.map((x,i)=>($('input[type=checkbox]').checked&&data(i).sent)||!(date(i)+' '+x.flat().join(' ')).toLowerCase().includes(query)?'':`<button class="entry" onclick="render(${i})">${i+1} · ${date(i)} · ${x[4]} &amp; ${x[5]} ${data(i).sent?'✓':data(i).text?'✎':''}</button>`).join('')||'Kein Blatt gefunden.'
}
const sent=()=>briefe.map((_,i)=>i).filter(i=>data(i).sent)
function edition(){
 modal(`<b>Rollenwechsel · Du gibst die Briefe heraus</b><h2>Der Fund im doppelten Boden</h2>
 <p>Beim Binden löst sich der Rücken der Mappe. Ein Bündel fällt heraus. Wilhelms Hand! Der Drucker wartet. Was soll er erfahren?</p>
 <details open><summary>Goethes fiktiver Herausgeber</summary><blockquote>${escapeHTML(vorrede.join(' '))}</blockquote></details>
 <p>Er verspricht Sorgfalt und bittet schon um Tränen. Welche Reaktion legst du deinem Publikum nahe?</p>
 <label><b>Deine Vorrede</b><textarea placeholder="Was ich in diesen Blättern fand …" oninput="state.preface=this.value;save();preview()">${escapeHTML(state.preface)}</textarea></label>
 <h3>Wilhelms Blätter</h3>${sent().map(i=>`<label>${date(i)} · ${briefe[i][4]}<select onchange="data(${i}).cut=this.selectedIndex;save();preview()">${['Vollständig drucken','Nur den ersten Satz zeigen','Zurückhalten'].map((x,j)=>`<option ${data(i).cut===j?'selected':''}>${x}</option>`).join('')}</select></label>`).join('')||'<p>Versiegle deine erste Antwort, um sie hier zu setzen.</p>'}
 <hr><b>Die gesetzte Ausgabe</b><div id="preview" style="white-space:pre-wrap"></div>
 <div class="actions"><button onclick="render(83)">Zum Herausgeberbericht</button><button class="primary" onclick="window.print()">Drucken / PDF</button></div>`)
 preview()
}
function preview(){
 let text='Wilhelms Briefe an Werther\n\n'+(state.preface||'[…]')+'\n'
 let full=0,short=0
 for(const i of sent()){
 const a=data(i)
 if(a.cut===2)continue
 a.cut?short++:full++
 text+='\n'+date(i)+' · Blatt '+(i+1)+'\n'
 if(a.mark!=null)text+='«'+briefe[i][2][a.mark]+'» '+(a.voice?'— zugeschrieben an '+a.voice:'')+'\n'
 text+=(a.cut?a.text.split(/(?<=[.!?])\s/)[0]+' […]':a.text)+'\n'
 }
 $('#print').textContent=text
 $('#preview').textContent=full+' vollständig · '+short+' gekürzt · '+(done()-full-short)+' verschwiegen\n\n'+text
}

const programme=[
 ['LwS_rKMKi-o','Sturm und Drang','Joseph Haydn','Sinfonie Nr. 49 in f-Moll «La Passione»','Il Giardino Armonico · Giovanni Antonini','Wo würdest du beim Vorlesen länger innehalten? Probiere die Pause in Wilhelms Antwort aus.'],
 ['Oqli8TTLmQg','Der Roman als Oper','Jules Massenet','Werther','Mit Jonas Kaufmann','Welches Wort würdest du singen lassen? Schreibe einen Satz, in dem Wilhelm darauf leiser oder entschiedener reagiert.']
]
function echoNotiz(){
 const notes=programme.map((track,i)=>d.hoeren?.[i]?.trim()?'<p><strong>'+track[2]+'</strong> · '+escapeHTML(d.hoeren[i])+'</p>':'').join('')
 $('#echo').innerHTML=notes?'<details><summary>Meine Hörnotizen</summary>'+notes+'</details>':''
}
function musik(){
 const passage=r[2][d.mark??0]
 modal(`<b>Musik · Blatt ${n+1}</b><h2>Ein Brief, zwei Klangwelten</h2>
 <p>Lies die Stelle erst in Stille. Wähle eine Aufnahme. Du kannst das Filmfenster beim Schreiben einklappen. Die Musik läuft weiter.</p>
 <button onclick="$('dialog').close();studioAuf(true)">♫ Film &amp; Ton öffnen</button>
 <blockquote>${escapeHTML(passage.slice(0,260))}${passage.length>260?' …':''}</blockquote>
 <small>${d.mark==null?'Du kannst im Brief auch einen anderen Absatz markieren.':'Deine markierte Stelle'}</small>
 ${programme.map(([id,zeit,autor,werk,aufnahme,frage],i)=>`
 <section class="track"><b>${zeit}</b><h3>${autor}</h3>${werk}<br><small>${aufnahme}</small>
 <button class="primary" onclick="$('dialog').close();musikWahl(${i})">▶ Im Spiel hören</button>
 <a onclick="document.getElementById('film').pause()" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer">▶ Auf YouTube öffnen ↗</a>
 <label class="mini">${frage}<textarea placeholder="Meine Hörnotiz …" oninput="notiere(${i},this.value)">${escapeHTML(d.hoeren?.[i])}</textarea></label></section>`).join('')}
 <p>${n>=83?'Welche Aufnahme würde der Herausgeber wählen, um uns zu Tränen zu rühren?':'Nach welcher Aufnahme würdest du Werther eher widersprechen?'}</p>
 <button class="primary" onclick="$('dialog').close();$('#reply').focus()">Zur Antwort →</button>`)
}
function notiere(i,text){
 d.hoeren??=[]
 d.hoeren[i]=text
 save()
 echoNotiz()
}
render(state.index)
