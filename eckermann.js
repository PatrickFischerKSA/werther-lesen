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
// Wortbelege sind überprüfbar. Über die Deutung entscheidet der Schreibende.
const floskeln=new Set(woerter('aber ach alle allein allen aller alles allzu andere anderen anders auch beim besser beste besten bester bin bisschen bißchen bloss bloß brief briefe dabei dafür dann daran darauf darf darfst darin darum darüber dass davon dazu dein deine deinem deinen deines denke denkst denn deren dessen dich dies diese diesem diesen dieser dieses dinge doch dort durch eher eine einem einer eines einfach einmal etwas euch eure euren frage freilich freund freunde freundin freundschaft ganz gefühl gefühle gegen geht gemacht genug gerade gern gesagt geschieht geschrieben getan gewesen gewiss gleich guter habe haben hast hatte herz herzen heute hier hätte ihnen ihre ihrem ihren ihrer ihres immer irgend jeder jetzt kann kein keine kenne kommen konnt konnte können könnt könnte lange lass lassen leben liebe lieben lieber liebsten liebster machen macht mehr mein meine meinen mensch menschen mich muss musst mögen nach nicht nichts noch nun oder ohne recht sagen sagst sagt schon schreiben schreibst schöne schönen schönes sehe sehen sehr sein seine seiner selbst sich sind solche solchen solcher soll sollst sollte sollten sowohl tun unser unsre unter viel vielleicht vielmehr vorne wahr wann waren warum weil weiss weit weiß wenig wenn werther weshalb wie wieder wieso wilhelm will willst wird wirklich wirst wissen wohl wollen wollte wort worte wurde wurden während wäre wären würde zuerst zurück zwischen über überall').map(x=>x.replaceAll('ß','ss')))
function kernwort(w){
 return w.replaceAll('ß','ss').replace(/^ge(?=.{4,}t$)/,'').replace(/(?<=.{4})(?:est|en|em|er|es|te|st|e|s|t)$/,'')
}
function detailsatz(text,row){
 const fund=new Map()
 for(const w of woerter(text)){
  if(w.length<4||floskeln.has(w.replaceAll('ß','ss'))||row.slice(4,6).some(m=>motiv(w,m)))continue
  fund.set(kernwort(w),w)
 }
 return fund
}
function wortspur(z,s,row){
 const fund=detailsatz(z,row),antwort=detailsatz(s,row)
 return [...fund].filter(([k])=>antwort.has(k)).map(([,w])=>w)
}
const rein=t=>woerter(t).join(' ').replaceAll('ß','ss')
function satzRat(z,s,row){
 const spur=wortspur(z,s,row)
 const beispiele=[...detailsatz(z,row).values()].sort((a,b)=>b.length-a.length).slice(0,3)
 const wahl=beispiele.map(x=>'«'+x+'»').join(', ')
 const aussage=s.replace(/^(?:mein )?(?:lieber |bester )?(?:werther|freund)[,! ]+/i,'')
 const originalWoerter=new Set(woerter(z))
 const eigeneWoerter=woerter(aussage).filter(w=>!originalWoerter.has(w))
 let rat=''
 if(!beispiele.length)rat='Wähle einen Satz mit einer Handlung, einem Gegenstand oder einem auffälligen Ausdruck. Die beiden Motive allein genügen nicht.'
 else if(!spur.length)rat='Greife ein genaueres Wort aus diesem Satz auf, etwa '+wahl+'. Was verrät es dir über Werther?'
 else if(rein(z).includes(rein(aussage))||eigeneWoerter.length<3||!stoff(eigeneWoerter.join(' ')).size)rat='Du wiederholst fast nur den Wortlaut. Was bezweifelst du, was überrascht dich an dieser Stelle?'
 else if(!/[?]|\b(?:ich|mir|mich|wir|uns|mein|doch|allein|aber|denn|weil|wenn|obwohl|warum|wie|bedenk|sieh|sag|lass|möge|bitte|fürchte|glaube|dünkt|wohl|schreib)\b/iu.test(aussage))rat='Du greifst «'+spur[0]+'» auf. Zeige in diesem Satz auch deine Haltung, etwa durch eine Frage oder einen Einwand.'
 return {spur,rat,wort:spur[0]||beispiele[0]}
}
function satzPaar(stellen,eigene,row){
 let best={a:0,b:0,zahl:-1,passend:false}
 const saetzeMitWort=eigene.map(x=>detailsatz(x,row))
 stellen.forEach((z,a)=>{
  const keys=[...detailsatz(z,row).keys()]
  if(keys.length&&best.zahl<0)best={a,b:0,zahl:0,passend:false}
  saetzeMitWort.forEach((map,b)=>{
   const zahl=keys.filter(k=>map.has(k)).length
   if(!zahl)return
   const passend=!satzRat(z,eigene[b],row).rat
   if(passend&&!best.passend||passend===best.passend&&zahl>best.zahl)best={a,b,zahl,passend}
  })
 })
 return best
}
function beratung(t){
 const box=ui('beratung')
 if(d.mark==null){
  box.innerHTML='<h3>Wo hältst du beim Lesen inne?</h3><p>Markiere zuerst einen Absatz. Wähle eine Stelle, an der Werther etwas tut, sich widerspricht oder ein auffälliges Bild gebraucht.</p>'
  return
 }
 const stellen=saetze(r[2][d.mark]),eigene=saetze(t).filter(x=>woerter(x).length>=5)
 const best=satzPaar(stellen,eigene,r)
 box.innerHTML=`<h3>Am Wortlaut entlang</h3>
 <label>Original · Absatz ${d.mark+1}<select id="ratQuelle"></select></label>
 <blockquote id="ratOriginal"></blockquote>
 <div id="ratAntwort"><label>Dein Satz<select id="ratWahl"></select></label><blockquote id="ratEigen"></blockquote></div>
 <p id="ratBefund" role="status"></p>
 <small>Für das Siegel brauche ich einen eigenen Satz mit mindestens fünf Wörtern. Nimm einen Ausdruck aus dem Original auf, der über die beiden Motive hinausgeht. Frage nach, widersprich oder sage, was dich daran berührt.</small>
 <label>Wie willst du antworten?<select id="ratArt"><option>Genau beobachten</option><option>Widersprechen</option><option>Als Freund nachfragen</option></select></label>
 <p id="ratImpuls" aria-live="polite"></p>
 <button id="ratZurueck" class="primary">Am Brief weiterarbeiten</button>`
 const a=ui('ratQuelle'),b=ui('ratWahl'),art=ui('ratArt')
 stellen.forEach((s,i)=>a.add(new Option((i+1)+' · '+s.slice(0,86),i)))
 eigene.forEach((s,i)=>b.add(new Option((i+1)+' · '+s.slice(0,86),i)))
 a.selectedIndex=best.a
 b.selectedIndex=best.b
 art.selectedIndex=d.tone||0
 ui('ratAntwort').hidden=!eigene.length
 function zeigen(){
  const z=stellen[a.selectedIndex],s=eigene[b.selectedIndex]||''
  const {rat,wort,spur}=satzRat(z,s,r)
  ui('ratOriginal').textContent=z
  ui('ratEigen').textContent=s
  ui('ratBefund').textContent=rat||'Ich erkenne «'+spur.join('», «')+'» wieder. Was folgerst du daraus, das Werther selbst nicht ausspricht?'
  ui('ratImpuls').textContent=wort?[
   'Bleib bei «'+wort+'». Was könnte ein anderer Zeuge sehen oder hören? Was fügt Werther in seiner Erzählung hinzu?',
   'Lies «'+wort+'» gegen den Strich. Welche andere Erklärung wäre denkbar? Frag ihn, worauf er seine Gewissheit gründet.',
   'Was macht dir an «'+wort+'» Sorge? Bitte ihn um eine Einzelheit, die er dir bisher verschweigt.'
  ][art.selectedIndex]:r[6]
 }
 a.onchange=b.onchange=art.onchange=zeigen
 zeigen()
 ui('ratZurueck').onclick=()=>{
  const s=eigene[b.selectedIndex]
  $('dialog').close()
  const feld=ui('reply')
  feld.focus()
  if(s){const pos=t.indexOf(s)+s.length;feld.setSelectionRange(pos,pos)}
 }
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
 <section id="beratung"></section>
 <details id="lokal" open><summary>Schreibhilfe ohne KI</summary>
 <h3>Dein Gedanke</h3><p>${r[6]}</p>
 <p>${d.mark!=null&&gemeinsam(r[2][d.mark],t)?'Du greifst Wörter aus der markierten Stelle auf. Was folgerst du daraus?':'An welchem Detail des Originals kann ich deinen Gedanken prüfen?'}</p>
 <p>${bruecke}</p><h3>Ton und Rhythmus</h3>${beispiel?'<blockquote>'+escapeHTML(beispiel)+'</blockquote>':''}<p>${vorschlag}</p>
 ${stellen.map(([pos,alt,neu,warum],j)=>`<div class="korrektur"><del>${escapeHTML(alt)}</del> → <strong>${neu}</strong><p>${warum}</p><button data-fix="${j}">Änderung übernehmen</button></div>`).join('')}
 ${missing.length?'<h3>Vor dem Siegel</h3><ul>'+missing.map(m=>'<li>'+m+'</li>').join('')+'</ul>':''}
 </details><div class="actions"><button onclick="$('dialog').close();$('#letter').scrollIntoView()">Zum Original</button><button class="primary" onclick="$('dialog').close();$('#reply').focus()">Weiterfeilen</button></div>`)
 beratung(t)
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
function lesartFehler(z,satz,grund,original,brief,row){
 const fehler=[]
 if(woerter(grund).length<10||stoff(grund).size<4)fehler.push('Erkläre den Zusammenhang in mindestens zehn Wörtern mit eigenen Gedanken.')
 const {rat,spur}=satzRat(z,satz,row)
 if(rat)fehler.push(rat)
 else if(!wortspur(spur.join(' '),grund,row).length)fehler.push('Erkläre den Bezug zu «'+spur[0]+'» ausdrücklich in deiner Begründung.')
 else if(wortspur(original+' '+satz,grund,row).length<2&&detailsatz(original+' '+satz,row).size>1)fehler.push('Verknüpfe «'+spur[0]+'» mit einem weiteren Detail aus deinem Satz oder dem markierten Absatz.')
 const bekannt=stoff(z+' '+satz)
 if([...stoff(grund)].filter(w=>!bekannt.has(w)).length<2)fehler.push('Was liest du zwischen den Zeilen? Füge eine eigene Folgerung hinzu.')
 if(!/\b(weil|da|daher|deshalb|darum|denn|obwohl|wenn|aber|während|damit|doch|zeigt|deute|vermut\p{L}*|fürchte|widerspreche|meine|könnte|wirkt|bedeutet|verbind\p{L}*|erinnert|dass|daran|dadurch|so|indem|als)\b/iu.test(grund))fehler.push('Begründe, was du aus der Stelle schliesst, etwa mit «weil» oder «obwohl».')
 if([brief,original].some(x=>x.toLowerCase().includes(grund.toLowerCase())))fehler.push('Erkläre deine Auswahl in eigenen Worten.')
 return fehler
}
const lesartEntwurf=new WeakMap()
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
 <p id="paarRat" class="mini" role="status"></p>
 <label>Wie verbindest du «${r[4]}» und «${r[5]}»? Begründe in mindestens zehn eigenen Wörtern, wie du das aufgegriffene Detail deutest. Verknüpfe es mit einem zweiten Detail aus deinem Satz oder dem markierten Absatz. Was schliesst du daraus?
 <textarea id="grund" placeholder="Ich greife … auf, weil …"></textarea></label>
 <small>Nur für dich · Deine Begründung bleibt ausserhalb der Ausgabe. Du darfst in deiner heutigen Sprache schreiben.</small>
 <p id="urteil" role="status"></p><div class="actions"><button onclick="$('dialog').close();$('#reply').focus()">Noch feilen</button><button id="ratHolen">Eckermann fragen</button><button class="primary" id="siegel">So soll er gehen</button></div>`)
 const a=$('#beleg'),b=$('#antwortSatz'),g=$('#grund')
 const paar=satzPaar(stellen,eigene,r)
 a.selectedIndex=stellen.includes(d.beleg)?stellen.indexOf(d.beleg):paar.a
 b.selectedIndex=eigene.includes(d.haltung)?eigene.indexOf(d.haltung):paar.b
 g.value=d.grund||lesartEntwurf.get(d)||''
 g.oninput=()=>lesartEntwurf.set(d,g.value)
 const leeren=federRat(g,()=>deutungsTipps(stellen[a.selectedIndex],eigene[b.selectedIndex],g.value,original,d.text,r))
 function zeigen(){
  leeren()
  $('#zitat').textContent=stellen[a.selectedIndex]
  $('#bezug').textContent=eigene[b.selectedIndex]
  const {rat,spur}=satzRat(stellen[a.selectedIndex],eigene[b.selectedIndex],r)
  ui('paarRat').textContent=rat||'Dein Textbeleg · «'+spur.join('», «')+'»'
  $('#urteil').textContent=''
 }
 a.onchange=b.onchange=zeigen
 zeigen()
 ui('ratHolen').onclick=()=>{
  const auswahl=[a.selectedIndex,b.selectedIndex]
  eckermann()
  ui('ratQuelle').selectedIndex=auswahl[0]
  ui('ratWahl').selectedIndex=auswahl[1]
  ui('ratQuelle').onchange()
  ui('beratung').scrollIntoView({block:'center'})
 }
 $('#siegel').onclick=()=>{
  const z=stellen[a.selectedIndex],satz=eigene[b.selectedIndex],grund=g.value.trim()
  const fehler=[]
  const hinweise=[...document.querySelectorAll('.indirekt')].map(el=>eigene[el.value])
  if(hinweise.some(x=>!x))fehler.push('Zeige an deinem Text, wo die umschriebenen Motive anklingen.')
  if(hinweise.some(x=>x&&stoff(x).size&&!gemeinsam(x,grund)))fehler.push('Greife für jede Umschreibung ein wichtiges Wort aus dem zugehörigen Satz auf.')

  fehler.push(...lesartFehler(z,satz,grund,original,d.text,r))
  if(fehler.length){$('#urteil').textContent=fehler.join(' ');return}
  lesartEntwurf.delete(d)
  Object.assign(d,{beleg:z,haltung:satz,grund,hinweise,sent:true})
  save();$('dialog').close();check()
  ui('desk').classList.add('frisch')
  ui('send').scrollIntoView({block:'nearest'})
 }
}

// Lokale Randnotizen. Der Entwurf bleibt allein in der Hand der Schreibenden.
function federRat(feld,ideen){
 const rand=document.createElement('div'),id=feld.id+'Rat'
 rand.className='federRat'
 rand.innerHTML=`<button type="button" aria-controls="${id}" aria-expanded="false">✎ Ich komme nicht weiter</button>
 <div id="${id}" hidden><strong>Eckermanns Rat</strong><div role="status"></div>
 <button type="button">Noch ein Tipp</button> <button type="button">Weiterschreiben</button></div>`
 ;(feld.closest('label')||feld).after(rand)
 const [frage,mehr,weiter]=rand.querySelectorAll('button'),box=rand.lastElementChild
 let timer,index=0,angeboten=false
 function schliessen(){
  clearTimeout(timer)
  box.hidden=true
  frage.setAttribute('aria-expanded','false')
  index=0
 }
 function zeigen(){
  clearTimeout(timer)
  angeboten=true
  const tipps=ideen()
  box.hidden=false
  frage.setAttribute('aria-expanded','true')
  box.querySelector('[role=status]').textContent=tipps[index++%tipps.length]
 }
 function warten(){
  clearTimeout(timer)
  if(!angeboten)timer=setTimeout(()=>{
   if(document.activeElement===feld&&!document.hidden&&feld.getClientRects().length)zeigen()
  },30000)
 }
 frage.onclick=()=>box.hidden?zeigen():schliessen()
 mehr.onclick=zeigen
 weiter.onclick=()=>{schliessen();feld.focus()}
 feld.addEventListener('focus',warten)
 feld.addEventListener('blur',()=>clearTimeout(timer))
 feld.addEventListener('input',()=>{schliessen();warten()})
 return ()=>{schliessen();angeboten=false}
}

function wortlaut(text,rat){
 const original=new Map((text.match(/\p{L}+/gu)||[]).map(w=>[w.toLowerCase(),w]))
 return rat.replace(/«(\p{L}+)»/gu,(ganz,w)=>original.has(w)?'«'+original.get(w)+'»':ganz)
}
function briefTipps(row,absatz,text,ton){
 const verbindung='Stell dir vor, Werther sässe dir gegenüber. '+row[6]+' Wie hängt «'+row[4]+'» für dich mit «'+row[5]+'» zusammen?'
 const stimme=['Lies den Satz laut. An welchem Wort stockst du? Beginne mit «Ich stutzte, lieber Freund, als du …».',
 'Wo macht es sich dein Freund zu leicht? Versuch einen kurzen Einwand. «Du sagst … Allein, mein Freund, …»',
 'Was verschweigt er dir vielleicht aus Sorge? Frag ihn behutsam. «Sag mir, lieber Werther, …»'][ton||0]
 if(!absatz)return ['Tippe oben auf «Eine Stelle aus dem Brief wählen». Wo möchtest du Werther beim Lesen unterbrechen? Wähle diesen Absatz.',verbindung,stimme]
 const stellen=saetze(absatz),eigene=saetze(text).filter(s=>woerter(s).length>=5)
 const {a,b}=satzPaar(stellen,eigene,row)
 const {rat,wort}=satzRat(stellen[a]||absatz,eigene[b]||'',row)
 const detail=wort?'Lies «'+wort+'» noch einmal. Was würde fehlen, wenn Werther das Wort gestrichen hätte?':stimme
 const umfang=woerter(text).length
 const feinschliff=umfang>100?'Streiche zuerst, was Werther selbst schon erzählt hat. Welcher Einwand soll ihm im Gedächtnis bleiben?':
 umfang<35?'Was wünschst du dir als Antwort von ihm? Stell ihm diese Frage vor deinem Gruss.':'Lies deinen Brief laut. Lass auf einen langen Gedanken einen kurzen Ausruf oder eine Frage folgen. Wie klingt das?'
 return [wortlaut(absatz,rat||detail),stimme,verbindung,feinschliff]
}

function deutungsTipps(z,s,grund,absatz,brief,row){
 const {rat,spur}=satzRat(z,s,row)
 const fehler=lesartFehler(z,s,grund.trim(),absatz,brief,row)
 return [wortlaut(z,rat||'Was hörst du in «'+spur[0]+'»? Versuch es so. «Ich greife das Wort auf, weil ich darin … höre.»'),
 'Lies deinen Satz neben Werthers Absatz. Welches zweite Detail stützt deine Vermutung? Erkläre, wie die beiden zusammenpassen.',
 wortlaut(absatz,fehler[0]||'')||'Was könnte jemand anders in derselben Stelle lesen? Prüfe, welches Wort für deine Deutung spricht.']
}
