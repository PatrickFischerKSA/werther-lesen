// Lokale Lesehilfen. Die Formulierung und die Deutung bleiben bei den Spielenden.
const zeitton=/(?<!\p{L})(?:ach|o|wohl|allein|doch|freilich|wahrlich|gar|möcht\p{L}*|wär\p{L}*|mich dünkt|herz\p{L}*|seele\p{L}*|gleichwie|als ob|könnt\p{L}*|indes|vermöcht\p{L}*|laß|lass|eh ich|gleichwohl|wehe|muß|hätt\p{L}*|verzeih|bedenk|wohlan|dünkt|sag an|sieh|wüsst\p{L}*|wüßt\p{L}*|magst|deinetwegen)(?!\p{L})/iu
const modern=/\b(?:smartphone|whatsapp|internet|okay|cool|handy|lol|e-mail|chatten|mega|krass)\b/i
const woerter=t=>t.toLowerCase().match(/\p{L}+/gu)||[]
const saetze=t=>t.trim().split(/(?<=[.!?…])\s+/).filter(x=>x.trim())
function motiv(t,x){
 const re=new RegExp('^(?:'+x.slice(0,x.length>5?-1:undefined)+'|'+(synonyms[x]||x)+')','i')
 return woerter(t).some(w=>re.test(w))
}
const leer=new Set(woerter('mein lieber liebe mein bester freund werther wilhelm deine deiner deines deinen deine dieser diese dieses einen eines einem einer seine seinem seiner ihrer nicht oder doch auch kann soll sehr dass aber weil denn wenn habe hast sich wird würde hätte mich kann könnte mich dich sind noch warum einen deine will wahrlich herz alles alle ganz muss über immer beide beiden motiv motive frage text brief daher unter etwas sein macht also diese erste macht sagt steht möchte allein'))
function stoff(text){
 return new Set(woerter(text).filter(w=>w.length>3&&!leer.has(w)).map(w=>w.replace(/ß/g,'ss').slice(0,5)))
}
function gemeinsam(a,b){
 const w=stoff(a)
 return [...stoff(b)].some(x=>w.has(x))
}
function gedanken(t,row){
 const s=saetze(t).filter(x=>woerter(x).length>=5)
 const norm=x=>woerter(x).join(' ')
 const original=norm(row[2].join(' '))
 const fremd=s.filter(x=>!original.includes(norm(x))).map(norm)
 return [
  [new Set(fremd).size>=2,'Entwickle einen Gedanken in mindestens zwei eigenen Sätzen mit je fünf Wörtern.'],
  [s.some(x=>/\b(du|dir|dein\p{L}*|dich)\b/iu.test(x)&&(/\?|\b(ich|mir|mich|wir|uns|doch|warum|wie|weil|wenn|denn|aber|bedenk|sieh|sag|laß|lass|so|möge|bitte|schreib|allein)\b/i.test(x))),'Sprich Werther direkt an. Frage nach, widersprich oder sage, was seine Worte in dir auslösen.'],
  [!briefe.some((b,i)=>b!==row&&state.letters[i]?.sent&&norm(state.letters[i].text)===norm(t)),'Diesen Brief hast du schon versiegelt. Was ist diesmal anders?']
 ]
}
const formen=[
 [/ich empfinde eine (?:grosse|große) traurigkeit/i,'Mir ist das Herz schwer','Lass die Empfindung den Körper erreichen.'],
 [/ich mache mir sorgen um dich/i,'Mir ist um dich bang','Lies beide Fassungen laut. In der zweiten fällt das Gewicht auf das letzte Wort.'],
 [/ich kann nicht aufhören, an dich zu denken/i,'Du gehst mir nicht aus dem Sinn','Stelle den Freund an den Anfang.'],
 [/ich verstehe nicht, warum du/i,'Ich begreife nicht, wie du','Prüfe, ob du nach einem Grund oder nach der Möglichkeit fragst.'],

 [/ich möchte dir (?:gerne |gern )?sagen, dass/i,'Wisse, dass','Vom umständlichen Vorsatz zur direkten Anrede. Wäre das deinem Freund zu streng?'],

 [/ich bin der meinung/i,'Mich dünkt','Traue dem Leser die Wendung deines Gedankens zu.'],
 [/ich denke(?=,? dass)/i,'Mir scheint','Versuche einen knapperen Anfang. Prüfe danach die Stellung des Verbs.'],
 [/meiner meinung nach/i,'Mich dünkt,','Lass Wilhelm im Gespräch bleiben. Prüfe die Wortfolge nach dem Komma.'],
 [/ich würde dir (gerne? )?raten,?/i,'Ich bitte dich,','Gib dem Rat die Wärme einer Bitte.'],
 [/ich kann (?:das|es) gut verstehen/i,'Ich fühle mit dir','Nimm die Entfernung zwischen den Freunden aus dem Satz.'],
 [/auf jeden fall/i,'gewiss','Ein Wort trägt hier den Nachdruck.'],
 [/nichtsdestotrotz/i,'dennoch','Halte die Gegenrede kurz.'],
 [/aus diesem grund/i,'darum','Gib dem nächsten Gedanken früher Raum.'],
 [/\bwirklich sehr\b/i,'sehr','Zwei Verstärkungen nehmen einander die Kraft.'],
 [/\b(?:okay|cool)\b/i,'gut','Höre nach, wie das Wort in einem Brief aus Werthers Zeit klingt.'],
 [/\b(?:handy|smartphone)\b/i,'Brief','Welche Nachricht könnte ein Bote tragen? Prüfe den Artikel.'],
 [/\b(?:krass|mega)\b/i,'überaus','Suche lieber ein genaues Bild für die Stärke deiner Empfindung.'],
 [/[!?]{2,}/,'!','Gönne dem Leser nach einem Ausruf Ruhe.']
]
function befunde(t){
 const result=[]
 for(const [rx,v,warum] of formen){
  const m=t.match(rx)
  if(!m)continue
  const ersatz=(!t.slice(0,m.index).trim()||/[.!?]\s*$/.test(t.slice(0,m.index)))?v:v[0].toLowerCase()+v.slice(1)
  result.push([m.index,m[0],ersatz,warum])
 }
 return result
}
function eckermann(){
 const t=d.text||'',s=saetze(t),{missing}=test(t,r)
 if(d.mark==null)missing.push('Tippe im Original auf den Absatz, den du beantworten willst.')
 const stellen=befunde(t)
 const implizit=r.slice(4,6).filter(x=>!motiv(t,x))
 const bruecke=implizit.length?'Du umschreibst vielleicht '+implizit.map(x=>'«'+x+'»').join(' und ')+'. An welchem Satz kann ich das erkennen?':'Du nennst beide Motive. Was verändert das eine am anderen? Streiche probeweise einen Gedanken. Was fehlt dann?'

 const beispiel=s.find(x=>woerter(x).length>26)||s.find(x=>/\b(sehr|irgendwie|schön|schlimm|traurig|gefühle|eigentlich)\b/i.test(x))||s.find(x=>woerter(x).length>=5)
 const vorschlag=!beispiel?'Nimm einen Augenblick aus dem Brief. Was sähe ich, stünde ich neben Werther?':
 woerter(beispiel).length>26?'Lies diesen Satz laut. Wo dir die Luft ausgeht, versuche einen Punkt. Was gewinnt der kurze Nachsatz?':
 /\b(sehr|irgendwie|schön|schlimm|traurig|gefühle|eigentlich)\b/i.test(beispiel)?'Lass mich sehen, was du fühlst. Welche Bewegung der Hand, welcher Blick verrät es?':
 beispiel.includes('?')?'Wie würde Werther sich verteidigen? Gib dem Einwand in deinem nächsten Satz Raum.':'Versuche an der Stelle, wo du urteilst, eine Frage. Welche Fassung lässt dem Freund mehr Freiheit?'
 modal(`<b>Schreibstube · Fiktiver Lektor</b><h2>Eckermann liest mit</h2>
 <section id="lektuere"><button class="primary" id="kiStart">KI · Inhalt und Duktus prüfen</button>
 <small>Der erste Start lädt rund 145 MB. Nutze möglichst WLAN. Die KI liest deinen Entwurf auf diesem Gerät. Sie kann Ähnlichkeiten erkennen, aber auch Ironie oder Widersprüche übersehen.</small>
 <div role="status" id="kiMeldung"></div></section>
 <details id="lokal" open><summary>Schreibhilfe ohne KI</summary>
 <h3>Dein Gedanke</h3><p>${r[6]}</p>
 <p>${d.mark!=null&&gemeinsam(r[2][d.mark],t)?'Du greifst Wörter aus der markierten Stelle auf. Was folgerst du daraus?':'An welchem Detail des Originals kann ich deinen Gedanken prüfen?'}</p>
 <p>${bruecke}</p><h3>Ton und Rhythmus</h3>${beispiel?'<blockquote>'+escapeHTML(beispiel)+'</blockquote>':''}<p>${vorschlag}</p>
 ${stellen.map(([pos,alt,neu,warum],j)=>`<div class="korrektur"><del>${escapeHTML(alt)}</del> → <strong>${neu}</strong><p>${warum}</p><button data-fix="${j}">Änderung übernehmen</button></div>`).join('')}
 ${missing.length?'<h3>Vor dem Siegel</h3><ul>'+missing.map(m=>'<li>'+m+'</li>').join('')+'</ul>':''}
 </details><div class="actions"><button onclick="$('dialog').close();$('#letter').scrollIntoView()">Zum Original</button><button class="primary" onclick="$('dialog').close();$('#reply').focus()">Weiterfeilen</button></div>`)
 ui('kiStart').onclick=()=>Lektuere.start(n,t,d.mark)
 document.querySelectorAll('[data-fix]').forEach(btn=>btn.onclick=()=>{
  const [pos,alt,neu]=stellen[btn.dataset.fix]
  const el=$('#reply')
  $('dialog').close()
  el.setRangeText(neu,pos,pos+alt.length,'select')
  el.oninput();el.focus()
  $('#after').innerHTML='<button id="undo">Eckermanns Änderung rückgängig machen</button>'
  $('#undo').onclick=()=>{el.value=t;el.oninput();el.focus()}
 })
}
function pruefLesart(){
 const original=r[2][d.mark]
 const stellen=saetze(original)
 const indirekt=r.slice(4,6).filter(x=>!motiv(d.text,x))
 const eigene=saetze(d.text).filter(x=>woerter(x).length>=5)
 const optionen=arr=>arr.map((s,i)=>`<option value="${i}">${escapeHTML(s.slice(0,90))}</option>`).join('')
 modal(`<b>Vor dem Siegel · Deine Lesart</b><h2>${r[6]}</h2>
 <label>Welche Stelle beantwortest du?<select id="beleg">${optionen(stellen)}</select></label><blockquote id="zitat"></blockquote>
 <label>Welcher Satz zeigt deine Haltung?<select id="antwortSatz">${optionen(eigene)}</select></label><blockquote id="bezug"></blockquote>
 ${indirekt.map((x,j)=>`<label>Wo klingt «${x}» an? Wähle die passende Umschreibung.<select class="indirekt"><option value="">Eine Stelle wählen …</option>${optionen(eigene)}</select></label>`).join('')}
 <label>Wie verbindest du «${r[4]}» und «${r[5]}»? Erkläre deine Lesart an einem konkreten Detail der gewählten Stelle.
 <textarea id="grund" placeholder="Ich greife … auf, weil …"></textarea></label>
 <small>Nur für dich · Deine Begründung bleibt ausserhalb der Ausgabe. Du darfst in deiner heutigen Sprache schreiben.</small>
 <p id="urteil" role="status"></p><div class="actions"><button onclick="$('dialog').close();$('#reply').focus()">Noch feilen</button><button class="primary" id="siegel">So soll er gehen</button></div>`)
 const a=$('#beleg'),b=$('#antwortSatz'),g=$('#grund')
 a.selectedIndex=Math.max(0,stellen.findIndex(x=>x===d.beleg))
 b.selectedIndex=Math.max(0,eigene.indexOf(d.haltung))
 g.value=d.grund||''
 function zeigen(){
  $('#zitat').textContent=stellen[a.selectedIndex]
  $('#bezug').textContent=eigene[b.selectedIndex]
  $('#urteil').textContent=''
 }
 a.onchange=b.onchange=zeigen
 zeigen()
 $('#siegel').onclick=()=>{
  const z=stellen[a.selectedIndex],satz=eigene[b.selectedIndex],grund=g.value.trim()
  const fehler=[]
  const hinweise=[...document.querySelectorAll('.indirekt')].map(el=>eigene[el.value])
  if(hinweise.some(x=>!x))fehler.push('Zeige an deinem Text, wo die umschriebenen Motive anklingen.')
  if(hinweise.some(x=>x&&stoff(x).size&&!gemeinsam(x,grund)))fehler.push('Greife für jede Umschreibung ein wichtiges Wort aus dem zugehörigen Satz auf.')

  if(woerter(grund).length<10||stoff(grund).size<4)fehler.push('Erkläre den Zusammenhang in mindestens zehn Wörtern mit eigenen Gedanken.')
  if(!gemeinsam(z,grund+' '+satz)&&stoff(z).size)fehler.push('Nenne ein konkretes Wort aus dem gewählten Originalsatz in deiner Begründung oder Antwort.')
  if(!gemeinsam(satz,grund)&&stoff(satz).size)fehler.push('Greife in deiner Begründung einen Ausdruck deines Antwortsatzes auf.')
  if(!/\b(weil|da|daher|deshalb|darum|denn|obwohl|wenn|aber|während|damit|doch|zeigt|deute|vermut\p{L}*|fürchte|widerspreche|meine|könnte|wirkt|bedeutet|verbind\p{L}*|erinnert|dass|daran|dadurch|so|indem|als)\b/iu.test(grund))fehler.push('Begründe, was du aus der Stelle schliesst, etwa mit «weil» oder «obwohl».')
  if([d.text,original].some(x=>x.toLowerCase().includes(grund.toLowerCase())))fehler.push('Erkläre deine Auswahl in eigenen Worten.')
  if(fehler.length){$('#urteil').textContent=fehler.join(' ');return}
  Object.assign(d,{beleg:z,haltung:satz,grund,hinweise,sent:true})
  save();$('dialog').close();check()
 }
}
