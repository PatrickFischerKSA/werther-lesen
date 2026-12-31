'use strict'
const ui=id=>document.getElementById(id), $=q=>document.querySelector(q)
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='werther-post-1',tourKey='werther-anleitung-3'
const state=JSON.parse(localStorage.getItem(key)||'{"letters":{},"index":0}')
const done=()=>Object.values(state.letters).filter(x=>x.sent).length
const book=state.werkstatt??={chapter:0,leaves:{}}
const cap=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']
// Kapitelanfang, Bild, literarische und historische Fundstelle
const quests=[
 [2,'Die Uhr','Charlotte hält eine goldene Uhr ans Licht.',[2,2],[4,0]],
 [6,'Die untere Mühle','Eine Weberin vor dem Mühlrad.',[7,5],[7,1]],
 [8,'Die Ehrensache','Zwei Männer im Morgenlicht.',[8,5],[8,4]],
 [11,'Zwei Bücher','Zwei Menschen über den Rechnungen.',[11,1],[11,5]],
 [17,'Was unter dem Brief steht','Charlotte mit Feder und Brief.',[18,0],[18,7]],
 [20,'Das Ende des Reichs','Ein Mann prüft ein Schriftstück mit Siegel.',[21,2],[20,0]],
 [22,'Des Knaben Lied','Eine rote Blume auf dem Stoff.',[23,0],[23,2]],
 [24,'Die Heimkehr','Eine Mutter wartet am offenen Tor.',[24,2],[24,4]],
 [28,'Die Witwe','Charlotte im dunklen Schleier.',[27,5],[28,5]],
 [29,'Die Deutschen','Eine junge Frau liest einer älteren vor.',[30,0],[29,4]],
 [31,'März','Eine Menge am Wehr unter einer Fahne.',[32,4],[31,2]],
 [34,'Soll und Haben','Elisabeth ordnet Briefe neben einem Teller Kirschen.',[37,6],[37,2]]
]
const haende=[
 ['Charlotte','Elisabeth'],['Der Schreiber','Die Zeugin'],['Der Bote','Das Kind'],['Charlotte','Elisabeth'],
 ['An Goethe','Für mich'],['Das Kind','Der Anwalt'],['Am Webstuhl','Charlotte'],['Charlotte','Albert'],
 ['Die Witwe','Die Erbin'],['Elisabeth','Der Kaufmann'],['An Johann','An die Familien'],['Elisabeth','Johann']
]
const feder=`<svg viewBox="0 0 55 60" width="34" height="37" fill="currentColor" aria-hidden="true"><path d="M3 58Q12 33 49 3 34 18 18 38L30 32 24 33Q45 29 51 1 31 5 22 16L19 24 19 19Q11 28 11 39L8 45Z"/><path d="M2 56Q20 52 32 54T53 52Q43 57 31 56T2 58"/></svg>`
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
const vorleser=Briefklang($('dialog'),n=>notesPage(n))
function modal(html){
 if(!html.includes('id="blatt"'))vorleser.ende()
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
function zeuge(j,k){
 const [b,p,start,end]=stimmen[j][0],s=briefe[b][2][p]
 const [n,r]=quests[j][3+k],o=pages[n-1],note=o.notes[r]
 return k?['Stellenkommentar · Blatt '+n+' · '+note[0],note[2]]:['Goethe · Werther · '+(b===94?'Schlussbericht':briefe[b][1])+' · Absatz '+(p+1),s.slice(s.indexOf(start),s.indexOf(end)+end.length)]
}
function saetze(t){
 const parts=t.split(/\n+|(?<=[.!?…])\s+(?=[A-ZÄÖÜ«»])/u)
 return parts.reduce((a,s)=>{
  if(a.length&&(!eigen(s).length||!eigen(a.at(-1)).length))a[a.length-1]+=' '+s
  else a.push(s)
  return a
 },[])
}
function stilwahl(){
 return `<details class="probe" id="meister"><summary>${record.muster==null?'Ein literarisches Vorbild wählen':vorlagen[record.muster][0]+' · '+vorlagen[record.muster][1]}</summary>
 <p>Wähle eine Schreibweise. Probiere sie in A oder B aus. Schreibe die andere Fassung bewusst anders. Den Namen des Vorbilds nennst Du erst bei der Druckwahl.</p>
 ${vorlagen.map(([name,title,impuls,a,b,c,d],k)=>`<details><summary>${name} · ${title}</summary>
 ${sourceLink(appendix[a][b])}<p>${impuls}</p>
 <details><summary>Aus dem Stellenkommentar</summary><p>${esc(appendix[c][d][1])}</p></details>
 <button data-muster="${k}">Mit ${name} schreiben →</button></details>`).join('')}</details>`
}
function stilfrage(){
 const m=record.muster
 if(m==null)return ''
 const use=[/zeit|takt|puls|körper|uhr|geschwindigkeit|rhythm|schlag|tempo|schnell|langsam|bewegung|dauert/i,/abwes|gespräch|antwort|einwand|widerspr|anrede|dialog|bruder|adress|gegenrede|spricht|rede|stimme/i,/bild|geschäft|erwäg|vergleich|metapher|sachlich|umschlag|zufall|nüchtern/i,/auge|blick|reaktion|gegenüber|lese|adress|empfän|anrede|gegenüber|sehen|anschau/i,/wechsel|sorge|alltag|ton|bestell|umschlag|bruch|kippt|sprung/i][m]
 return use.test(record.why.replace(/[«„“"]([^»“”"]+)[»“”"]/g,''))?'':'Wie verwendest Du das Verfahren «'+vorlagen[m][1]+'»? '+vorlagen[m][2]
}
function unterschied(){
 const [a,b]=record.draft
 if(!a||!b)return 'Schreibe die Gegenstimme, um die Sätze miteinander zu vergleichen.'
 const features=t=>[t.split(/[.!?…]+/).map(count).filter(Boolean),t.match(/\?/g)?.length||0,t.match(/\b(du|dir|dich|euch|ihr|sie|ihnen)\b/gi)?.length||0,t.match(/[,;–—]/g)?.length||0]
 const x=features(a),y=features(b)
 const fmt=z=>'Satzlängen in Wörtern · '+z[0].join(' / ')+' · Fragezeichen '+z[1]+' · Kommas und Einschnitte '+z[3]
 return 'A · '+fmt(x)+'<br>B · '+fmt(y)+'<br>'+(x[1]!==y[1]?'Wer darf fragen, wer muss antworten?':x[0].length===y[0].length?'Beide Texte haben gleich viele Sätze. Wo könntest Du einen langen Satz teilen, um die Figur unsicherer klingen zu lassen?':'Welche Stimme lässt sich mehr Zeit, bevor sie einen Gedanken abschliesst?')
}
function stimmenprobe(k){
 const [n,p,,,ton]=stimmen[i][5+k]
 return `<p class="ton">${ton}</p><details class="probe"><summary>Sprachprobe lesen · Blatt ${n}</summary><blockquote>${esc(pages[n-1].text[p][1])}</blockquote><button data-read="${n}" data-pos="${p}">Im Nachlass lesen ↗</button>
 <p>Sprachprobe aus der generierten Weiterdichtung. Achte auf den Satzbau, die Anrede und die Stelle, an der die Stimme sich selbst berichtigt.</p>
 <button id="vorbilder">Wie die Briefstimmen entstanden ↗</button></details>`
}
function vorbilder(){
 modal('<h2>Wie klingt ein abwesendes Du?</h2><p>Aus dem Stellenkommentar · S. 44–47</p>'+[[5,4],[7,4],[7,8],[7,10],[8,9]].map(([a,b])=>'<p>'+esc(appendix[a][b][1])+'</p>').join('')+'<h3>Zum Vergleich lesen</h3>'+[appendix[6][10],...appendix[8].slice(10)].map(sourceLink).join(''))
}
function auftakt(k){
 if(k===0)return `<p class="konflikt">${stimmen[0][2]}</p>
 <p><em>32 Jahre später.</em> Hier beginnt die erfundene Fortsetzung. Werther ist längst tot. Charlotte schneidet wieder Brot, diesmal für ihre Enkel. Sie erinnert sich an den jungen Mann in der Tür.</p>
 <p>Schreibe zuerst <strong>A</strong> als Charlotte. Öffne dazu Werthers Brief. Streiche an, was Du aus seiner Beschreibung in Dein Tagebuch übernehmen möchtest.</p>`
 return `<p class="konflikt"><em>1855, weitere 52 Jahre später.</em> Charlottes Tochter Elisabeth ordnet mit ihrem Bruder Johann, genannt Hans, die Familienpapiere. Hans schreibt, Vater Albert habe Mutter Charlotte immer unterstützt. Beim Abschreiben der Worte «in allen Wechselfällen des Lebens» stockt Elisabeth. Stimmt «allen» wirklich?</p>
 <p><strong>Caroline ist Charlottes Schwester</strong> und damit Elisabeths Tante. Albert, Charlottes Mann, hat Caroline jährlich 120 Gulden zugesagt. Charlotte schreibt, dass Caroline seit Ostern acht weniger bekommt. Die acht Gulden liegen in Charlottes Nähkorb.</p>
 <p>Weiss Albert davon? Das lässt Charlotte offen. Lies für <strong>B</strong> den Kommentar zur Familie und entscheide als Elisabeth, wie Du Deinem Bruder davon erzählst.</p>`
}
function lesebruecke(k){
 if(k)return `<p>Mit «meiner Schwester» meint Charlotte <strong>Caroline</strong>, die Tante ihrer Tochter Elisabeth. Charlottes Mann Albert hat Caroline jährlich 120 Gulden zugesagt. Lies auch, was Charlotte zwei Absätze später schreibt.</p>`
 return `<p>Werther steht 1771 in der Tür und sieht Lotte, also Charlotte, beim Brotschneiden für ihre Geschwister. Lies, was er sieht. Achte besonders auf das Brot. Wie könnte Charlotte 1803 dieselbe Bewegung beschreiben, wenn ihr dabei Werther wieder einfällt?</p>`
}
function fundstellen(voice){
 return `<details class="probe herkunft"><summary>Wo steht das im Nachlass?</summary>
 <p>Diese Stellen stammen aus der erfundenen Familiengeschichte. Du kannst sie hier nachlesen, während Du schreibst.</p>
 ${voice[7].map(([n,pos,label])=>`<button data-read="${n}" data-pos="${pos}">${esc(label)} · Blatt ${n} ↗</button><blockquote>${esc(pages[n-1].text[pos][1])}</blockquote>`).join('')}</details>`
}
function wechselhilfe(k){
 return k?'':`<details class="probe weg"><summary>Wie wird aus Werthers Brief mein Tagebucheintrag?</summary>
 <p>Werther schreibt über Lotte «Sie hielt ein schwarzes Brot». In Deinem Tagebuch wird aus «sie» ein «ich». Du kannst jetzt erzählen, was niemand von aussen sieht.</p>
 <p><i>Ein erfundenes Beispiel</i></p><blockquote>«Ich hielt das Brot noch in der Hand. Den Kindern sagte ich, ich sei müde. Ach, wie nahe mir die Tür auf einmal war!»</blockquote>
 <p>Was antwortest Du den Enkeln? Was behältst Du für Dich? Schreibe Deine eigene Version.</p></details>`
}
function showClue(k,origin=document.activeElement){
 ui('zuruecklegen')?.click()
 const {n,note:[,,comment,at],excerpt}=clue(k)
 const [title,t]=zeuge(i,k),parts=saetze(t)
 const oldY=scrollY
 const page=ui('einlage'),chapter=ui('kapitelblick')
 const [,,date,para]=title.split(' · ')
 chapter.hidden=true
 page.hidden=false
 page.innerHTML=`<span class="band" aria-hidden="true">${'AB'[k]}</span>
 <button class="rueck" id="zuruecklegen">← ${esc(quests[i][1])}</button>
 <div class="kupferkopf"><div class="vignette" aria-hidden="true" style="${attrs(i)}"></div>
 <div><small>${k?'Stellenkommentar':'Goethe · Werther'}</small>
 <h2>${k?'Blatt '+n:esc(date)}</h2>
 <i>${k?esc(date):esc(para)}</i></div></div>
 ${i===0?lesebruecke(k):''}
 <p class="anweisung">Tippe auf eine Stelle, um sie anzustreichen.</p>
 <div class="auszug" role="group" aria-label="${esc(title)}">${parts.map((s,j)=>`<button data-stelle="${j}" aria-pressed="${record.beleg[k]===s}"><span>${esc(s)}</span></button>`).join('')}</div>
 <button id="nehmen" disabled>${feder}<span>Als Beleg für ${'AB'[k]} mitnehmen</span></button>
 <div class="florett" aria-hidden="true">❦</div>
 <div class="gegenblatt"><small>Aus dem Nachlass · Blatt ${n}</small>
 <blockquote>${esc(excerpt)}</blockquote>
 ${i===0?`<blockquote>${esc(k?pages[3].text[4][1]:pages[1].text[9][1])}</blockquote>`:''}
 <button data-read="${n}" data-pos="${at}">Im Zusammenhang lesen ↗</button></div>
 <p class="frage">${stimmen[i][3+k]}</p>
 <details class="probe"><summary>${k?'Was ist belegt?':'Stellenkommentar'}</summary><p>${k?'Der Kommentar deutet die erfundene Szene. Was wäre auch ausserhalb der Familienpapiere belegbar? Unterscheide in Deiner Randnotiz Befund und Vermutung.':esc(comment)}</p></details>
 <details class="probe"><summary>Originale und Vergleichstexte</summary>${[appendix[1][stimmen[i][0][0]<40?4:6],...stimmen[i][1].map(([a,b])=>appendix[a][b])].map(sourceLink).join('')}</details>`
 let choice=record.beleg[k]
 const take=ui('nehmen')
 take.disabled=!parts.includes(choice)
 for(const el of page.querySelectorAll('[data-stelle]'))el.onclick=()=>{
  choice=parts[+el.dataset.stelle]
  for(const b of page.querySelectorAll('[data-stelle]'))b.setAttribute('aria-pressed',String(b===el))
  take.disabled=false
 }
 function closePage(accept){
  if(accept&&choice!==record.beleg[k]){
   record.beleg[k]=choice;record.found[k]=choice;record.seal=false;save()
   serial++;ui('antwort').textContent='';ui('ki').disabled=false
   progress();ui('drucktitel').textContent='Für den Druck entscheiden';ui('urteil').textContent=''
   chapter.querySelector('[data-clue="'+k+'"] em').textContent='✓ '+choice+' ↗'
   if(k===trial){
    $('.handschrift [data-clue]').textContent='Beleg wiederlesen · '+ 'AB'[k]+' ↗'
    ui('belegtext').textContent=choice
    ui('pruefspur').textContent=echoCheck(k)||'Beleg und eigene Stelle gefunden. Trägt Deine Deutung?'
   }
  }
  page.hidden=true;page.replaceChildren();chapter.hidden=false
  if(accept&&trial!==k){
   trial=record.active=k;save();work()
   const hand=$('.stimmen [data-trial="'+k+'"]')
   hand.focus({preventScroll:true})
   ui('pult').scrollIntoView({block:'start'})
   return
  }
  scrollTo(0,oldY)
  if(origin?.matches('[data-clue]'))origin.focus({preventScroll:true})
  if(accept&&matchMedia('(max-width:840px)').matches){
   $('.stimmen [aria-pressed=true]').focus({preventScroll:true})
   ui('pult').scrollIntoView({block:'start'})
  }
 }
 take.onclick=()=>closePage(true)
 ui('zuruecklegen').onclick=()=>closePage(false)
 page.focus({preventScroll:true})
 $('#arbeit').scrollIntoView({block:'start'})
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog').open&&ui('zuruecklegen'))ui('zuruecklegen').click()
})
function eigen(t){return words(normal(t)).filter(w=>w.length>=4&&!/^(eine|einer|eines|einen|einem|auch|noch|aber|dass|nicht|sich|mich|mein|meine|dein|sein|seine|ihre|wird|wurde|haben|hier|denn|dies|diese|oder|sind|schon|wenn|über|durch|euch|ihnen|ihren|auch|dort|weil|eher|damit|dann|mehr|nach|doch|dieser|ihrem|wieder|wäre|hatte|etwas|ganz|diesem|ohne|eine|meiner|dabei|eigenen)$/.test(w))}
function zitate(t){return [...t.matchAll(/[«„“"]([^»“”"]+)[»“”"]/g)].map(m=>normal(m[1])).filter(Boolean)}
function echoCheck(k){
 const s=record.beleg[k],t=record.draft[k],m=record.rand[k],who=haende[i][k]
 if(!saetze(zeuge(i,k)[1]).includes(s))return 'Wähle zuerst einen Beleg für '+who+'.'
 if(count(t)<25)return 'Schreibe mindestens 25 Wörter für Fassung '+ 'AB'[k]+'.'
 const own=zitate(m).filter(x=>count(x)>=2&&(' '+normal(t)+' ').includes(' '+x+' ')&&!normal(s).includes(x))
 if(!own.length)return 'Zitiere in der Randnotiz für '+who+' zwei oder mehr aufeinanderfolgende eigene Wörter in «…».'
 const scene=[...(i===0?[pages[3].text[4][1],pages[1].text[9][1]]:[]),stimmen[i][2],stimmen[i][5+k][3],clue(0).excerpt,clue(1).excerpt,...record.beleg].join(' ')
 const stems=new Set(eigen(scene).filter(w=>w.length>4||/^(brot|hand|kind|geld|wald|buch|wehr|band|puls|zeit|lohn|saum|arzt|acht)$/.test(w)).map(w=>w.slice(0,5)))
 const matches=new Set(eigen(t).map(w=>stems.has(w.slice(0,4))?w.slice(0,4):w.slice(0,5)).filter(w=>stems.has(w)))
 if(matches.size<2)return 'Ich erkenne die Szene bei '+who+' noch kaum. Greife zwei Details aus der Szene auf. Suche zum Beispiel im Beleg nach Wörtern wie '+[...new Set(eigen(clue(k).excerpt).filter(w=>w.length>5))].slice(0,4).join(', ')+'.'
 const prose=m.replace(/[«„“"]([^»“”"]+)[»“”"]/g,'')
 if(!eigen(s).some(w=>words(normal(prose)).includes(w)))return 'Nenne in der Randnotiz für '+who+' ein konkretes Wort aus dem Beleg ausserhalb des eigenen Zitats.'
 if(count(prose)<15||new Set(eigen(prose)).size<5)return 'Erkläre für '+who+' die Wirkung Deiner Änderung in mindestens 15 eigenen Wörtern neben dem Zitat.'
 if(!/(weil|dadurch|damit|dagegen|während|indem|zeigt|lässt|wirkt|klingt|verschweig|verdeckt|ändert|beleg|vermut|erfind|untersch|statt|anders|jedoch|hingegen|macht|obwohl|sodass|denn|könnte|deshalb|darum|beton|verrat|rückt|verschieb|stellt|deute|bleibt|offen|bricht)/i.test(prose))return 'Erkläre, was sich durch Deine Formulierung ändert. Versuche es zum Beispiel mit «weil» oder «während».'
 return ''
}
function randnotiz(k){
 const s=record.beleg[k]
 return `<details class="probe" id="belegarbeit"><summary>${record.rand[k]?'Meine Randnotiz':'Eine Randnotiz schreiben'} · ${'AB'[k]}</summary>
 <button data-clue="${k}">${zeuge(i,k)[0]} ↗</button>
 <blockquote id="belegtext">${s?esc(s):"Öffne oben die Quelle und wähle eine Stelle."}</blockquote>
 <p>${stimmen[i][3+k]}</p>
 <p>Antworte jetzt als Du selbst. Nenne ein konkretes Wort aus dem Beleg ohne Anführungszeichen. Zitiere dann aus Deinem Entwurf mindestens zwei Wörter hintereinander in «…».</p>
 <p>Erkläre in mindestens 15 eigenen Wörtern, ${k?'was der Kommentar belegt und was Du selbst erfunden hast.':'was Deine Figur anders sieht oder erzählt als bei Goethe.'} Das Zitat zählt dabei nicht mit.</p>
 <details><summary>Wie kann ich das formulieren?</summary><p>${k?'Der Kommentar erwähnt ___. In meinem Satz «…» erfinde ich dazu ___, weil …':'Bei Goethe fällt mir das Wort ___ auf. Mit «…» zeige ich dagegen, dass meine Figur …'}</p></details>
 <button id="zitieren">Im Entwurf markierte Worte einsetzen ↓</button>
 <textarea id="notiz" rows="4" maxlength="850" aria-label="Eigene Randnotiz" placeholder="In meiner Fassung …">${esc(record.rand[k])}</textarea>
 <small id="pruefspur"></small></details>`
}
function nachweis(d,j){
 if(!Array.isArray(d.beleg)||!Array.isArray(d.rand)||!d.beleg.every(Boolean)||!d.rand.every(Boolean))return ''
 const v=vorlagen[d.muster]
 return (v?'\n\nStilvorbild · '+appendix[v[3]][v[4]][1]+' · '+v[1]:'')+'\n\n'+[0,1].map(k=>'Fassung '+'AB'[k]+' · '+haende[j][k]+'\n'+(k===d.pick?'Siehe Druckfassung oben.':d.draft[k])+'\n'+zeuge(j,k)[0]+'\n«'+d.beleg[k]+'»\nRandnotiz · '+d.rand[k]).join('\n\n')
}
function work(){
 serial++
 progress()
 for(const field of ['beleg','rand'])if(!Array.isArray(record[field])||record[field].length!==2||!record[field].every(v=>typeof v==='string'))record[field]=['','']
 if(!Number.isInteger(record.muster)||!vorlagen[record.muster])delete record.muster
 const fall=stimmen[i],voice=fall[5+trial]
 const q=quests[i]
 const hands=haende[i]
 ui('arbeit').innerHTML=`<article><section hidden id="einlage" tabindex="-1" aria-label="Quellenblatt"></section><div id="kapitelblick">
 <span class="band" aria-hidden="true">${cap[i]}</span>
 <h2>${q[1]}</h2>
 <button id="lupe" aria-label="Bild vergrössern · ${q[2]}" style="${attrs(i)}"><span aria-hidden="true">⤢</span></button>
 <button class="lesen" data-read="${q[0]}">Im Nachlass lesen · Blatt ${q[0]} →</button>
 ${i===0?'':`<p class="konflikt">${fall[2]}</p>
 <details class="probe"><summary>Wer ordnet diese Papiere?</summary><p>Goethes Herausgeber lässt uns um Lottes Leben fürchten. In dieser generierten Weiterdichtung lebt sie weiter. 1855 wählen Charlottes Kinder Elisabeth und Johann, genannt Hans, Briefe und Tagebuchseiten für die nächste Generation aus. Ihre Auswahl schützt manche und belastet andere. Auch Du entscheidest mit dem Druck, welche Stimme bleibt.</p><button data-read="1" data-pos="7">Elisabeths Auftrag lesen ↗</button></details>
 <p class="aufforderung">Wähle bei A eine Stelle aus Goethes Roman. Sie dient Dir als Vergleich für Deine eigene Szene. Für B wählst Du eine Erklärung aus dem Stellenkommentar. Halte in den Randnotizen fest, wie Du beide Texte verwendet hast.</p>`}
 ${[0,1].map(k=>`${i===0?auftakt(k):''}<button class="spur" data-clue="${k}"><span>${'AB'[k]}</span><span><b>${zeuge(i,k)[0]}</b><em>${record.beleg[k]?'✓ '+esc(record.beleg[k]):fall[3+k]} ↗</em></span></button>`).join('')}
 ${stilwahl()}
 <details class="probe"><summary>Originale und Vergleichstexte</summary>${fall[1].map(([a,b])=>sourceLink(appendix[a][b])).join('')}</details>
 <a class="wechsel" href="#pult">Zur Feder ↓</a>
 </div></article>
 <div class="pult" id="pult">
 <div class="stimmen"><b>Wer führt die Feder?</b>
 <div>${hands.map((name,k)=>`<button data-trial="${k}" aria-pressed="${k===trial}"><span>${'AB'[k]}</span> ${name}</button>`).join('<i aria-hidden="true">⁂</i>')}</div></div>
 <div class="handschrift">
 <p class="zeit">${voice[2]}</p>
 <p class="vorgeschichte">${voice[6]}</p>
 ${fundstellen(voice)}
 <p class="auftrag">${voice[3]}</p>
 ${i===0?wechselhilfe(trial):''}
 ${stimmenprobe(trial)}
 <details class="probe einstieg"><summary>Wie könnte ich anfangen?</summary><blockquote>«${voice[5]}»</blockquote><p>Das ist ein erfundener Anfang. Du kannst ihn fortsetzen oder selbst beginnen.</p></details>
 <button class="musterlink" id="musterlink">${record.muster==null?'Wähle ein Stilvorbild für den Vergleich ↗':vorlagen[record.muster][0]+' · '+vorlagen[record.muster][2]}</button>
 <button class="lesen" data-clue="${trial}">${record.beleg[trial]?'Beleg wiederlesen':'Beleg wählen'} · ${'AB'[trial]} ↗</button>
 <label for="text" class="schreibe">${feder} <span>Fassung ${"AB"[trial]} · mindestens 25 Wörter</span></label>
 <textarea id="text" aria-label="Fassung ${'AB'[trial]} · ${hands[trial]}" maxlength="1800" rows="5" spellcheck="true" placeholder="Greife zwei Details aus der Szene auf …"></textarea>
 <div class="zeile"><small id="umfang"></small><button id="vergleich">Fassungen vergleichen ↗</button></div>
 </div>
 ${randnotiz(trial)}
 ${i===0&&trial===0?'<button class="lesen" data-trial="1">Weiter zu B · Elisabeth liest Mutters Tagebuch →</button>':''}
 <div class="rand"><div class="ratgeber"><button id="hilfeRat">Einen Hinweis erbitten</button><button id="ki">Eckermanns KI fragen ↗</button></div>
 <div id="antwort" role="status"></div>
 <details class="technik"><summary>Wie liest Eckermann mit?</summary><small>Beim ersten Mal rund 145 MB. Die KI vergleicht Bedeutungen im Browser. Deine Texte bleiben bei der Prüfung auf dem Gerät. Sie kann sich irren.</small></details></div>
 <details id="schluss" ${record.seal?'open':''}><summary><span class="wachs" aria-hidden="true">S</span><span id="drucktitel">Für den Druck entscheiden ${record.seal?'✓':''}</span></summary>
 <p>Jede Stimme braucht zwei konkrete Einzelheiten aus der Szene, mindestens 25 Wörter und eine eigene Randnotiz zum Beleg. Welche Fassung darf für die Familie sprechen?</p>
 <label>Ins Heft kommt <select id="wahl"><option>A · ${hands[0]}</option><option>B · ${hands[1]}</option></select></label>
 <p>${record.muster==null?'Wähle zuerst ein Stilvorbild.':'Nenne '+vorlagen[record.muster][0]+' in Deiner Begründung. In welcher Fassung hast Du die Schreibweise «'+vorlagen[record.muster][1]+'» ausprobiert?'}</p>
 <p>Zitiere aus jeder Fassung mindestens zwei aufeinanderfolgende Wörter in «…». Wähle jeweils eine Stelle, die nur in dieser Fassung vorkommt.</p>
 <label>Vergleiche den Satzbau, die Anrede oder den Ton. Warum druckst Du gerade diese Fassung? Was erfahren die Leser dadurch nicht? Schreibe mindestens 15 eigene Wörter zusätzlich zu den Zitaten.<textarea id="grund" maxlength="700" placeholder="Ich wähle …, weil …"></textarea></label>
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
  changed();measure();status()
 }
 ui('vorbilder').onclick=vorbilder
 ui('musterlink').onclick=()=>{
  ui('zuruecklegen')?.click()
  ui('meister').open=true;ui('meister').scrollIntoView({block:'center'});$('#meister summary').focus({preventScroll:true})
 }
 for(const btn of document.querySelectorAll('[data-muster]'))btn.onclick=()=>{
  const v=+btn.dataset.muster
  if(v!==record.muster){record.muster=v;record.seal=false;save()}
  work();ui('musterlink').scrollIntoView({block:'center'})
 }
 const status=()=>ui('pruefspur').textContent=echoCheck(trial)||'Beleg und eigene Stelle gefunden. Trägt Deine Deutung?'
 ui('notiz').oninput=()=>{record.rand[trial]=ui('notiz').value;changed();status()}
 ui('belegarbeit').ontoggle=status
 ui('zitieren').onmousedown=e=>e.preventDefault()
 ui('zitieren').onclick=()=>{
  const el=ui('text'),t=el.value.slice(el.selectionStart,el.selectionEnd).trim(),m=ui('notiz')
  if(count(t)<2){ui('pruefspur').textContent='Markiere oben mindestens zwei Wörter oder tippe sie unten zwischen « und ».';return}
  m.setRangeText('«'+t+'»',m.selectionStart,m.selectionEnd,'end');m.oninput();m.focus()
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
 const k=trial
 if(!record.beleg[k])return 'Öffne «Beleg wählen» und streiche eine passende Stelle an. '+stimmen[i][3+k]
 if(!count(record.draft[k]))return 'Versuche es mit diesem erfundenen Anfang «'+stimmen[i][5+k][5]+'». '+stimmen[i][5+k][4]
 return (echoCheck(k)||stimmen[i][3+k])+' '+stimmen[i][5+k][4]
}
function success(){
 ui('drucktitel').textContent='Für den Druck entschieden ✓'
 ui('urteil').innerHTML=sealed()===12?'Alle zwölf Blätter sind versiegelt. <button onclick="heft()">Dein Heft öffnen</button>':'Versiegelt. <button data-go="'+quests.findIndex((_,j)=>!book.leaves[j]?.seal)+'">Zum nächsten offenen Blatt →</button>'
}
function seal(){
 const [a,b]=record.draft.map(normal)
 let msg=''
 const why=record.why,quotes=zitate(why).filter(x=>count(x)>=2)
 const prose=why.replace(/[«„“"]([^»“”"]+)[»“”"]/g,'')
 msg=echoCheck(0)||echoCheck(1)
 if(!msg&&record.muster==null)msg='Wähle unter «Ein literarisches Vorbild wählen» eine Schreibweise für den Vergleich.'
 if(!msg&&!normal(prose).includes(normal(vorlagen[record.muster][0])))msg='Nenne '+vorlagen[record.muster][0]+' im Vergleich. Wo folgst Du dem Vorbild und wo weichst Du ab?'
 if(!msg)msg=stilfrage()
 if(!msg){
  const variants=[a,b].map(t=>new Set(eigen(t)))
  if([0,1].some(k=>[...variants[k]].filter(w=>!variants[1-k].has(w)).length<5))msg='Die Stimmen liegen zu nah beieinander. Verändere Satzbau und Blickrichtung.'
  else if([0,1].some(k=>[zeuge(i,0)[1],zeuge(i,1)[1],clue(0).excerpt,clue(1).excerpt,...stimmen[i].slice(5).map(([n,p])=>pages[n-1].text[p][1])].some(src=>{
   const w=words(normal(record.draft[k]))
   return w.some((_,j)=>j+12<=w.length&&normal(src).includes(w.slice(j,j+12).join(' ')))
  })))msg='Zwölf Wörter am Stück folgen der Vorlage. Formuliere die Stelle aus dem Blick Deiner Figur neu.'
  else if([0,1].some(k=>!quotes.some(q=>(' '+[a,b][k]+' ').includes(' '+q+' ')&&![a,b][1-k].includes(q))))msg='Zitiere je eine eigene Wendung aus A und B in «…». Sie muss nur in dieser Fassung vorkommen.'
  else if(count(prose)<15||new Set(eigen(prose)).size<5||!/(satz|sätze|anrede|frage|ton|stimme|pause|wiederhol|abb[r]|abgebr|verb|fürwort|pronomen|rede|rhythm|aufzähl|wortwahl|schweig|ansprache|passiv|konjunktiv|ausruf|ellipse|zeiten|tempus|perspektiv|erzähl|kling|sprache|stil)/i.test(prose))msg='Begründe die Wahl in 15 eigenen Wörtern. Was bewirkt etwa die Anrede, eine Pause oder der Satzbau?'
 }
 if(msg){ui('urteil').textContent=msg
  const k=echoCheck(0)?0:echoCheck(1)?1:-1
  if(k>=0){const btn=document.createElement('button');btn.textContent='Zur Randnotiz '+ 'AB'[k]+' →';btn.onclick=()=>{trial=record.active=k;save();work();ui('belegarbeit').open=true;ui('belegarbeit').scrollIntoView({block:'center'})};ui('urteil').append(btn)}
  return}
 record.seal=true;save();progress();success()
}
function compare(){
 modal('<b>Vor dem Druck</b><h2>Wie wechselt die Stimme?</h2><p>'+unterschied()+'</p>'+record.draft.map((t,k)=>`<h3>Fassung ${'AB'[k]} · ${haende[i][k]}</h3><p class="schrift">${esc(t)||'Noch unbeschrieben.'}</p><small>${rhythm(t)}</small><button data-trial="${k}">Hier weiterfeilen</button>`).join('')+'<p>Wessen Interesse tritt in der zweiten Fassung hervor? Was wird aus der ersten verdrängt?</p>')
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
 if(!record.beleg.every(Boolean)||count(t)<10){reply.textContent='Wähle beide Belege und schreibe mindestens zehn Wörter. '+hint();return}
 const run=++serial
 button.disabled=pending=true
 reply.textContent='Das Sprachmodell wird im Browser bereitgestellt …'
 const sentences=t.split(/(?<=[.!?…])\s+|\n+/).filter(z=>count(z)>=3)
 if(!sentences.length)sentences.push(t)
 const tracks=[0,1].map(clue)
 const samples=[t,other||t,...tracks.flatMap((c,k)=>[record.beleg[k].slice(0,550),c.excerpt.slice(0,550)]),...sentences]
 try{
  const v=await vectors(samples,msg=>{if(run===serial)reply.textContent=msg})
  if(run!==serial)return
  const links=tracks.map((c,k)=>{
   const best=sentences.map((z,j)=>({z,score:similarity(v[6+j],v[2+k*2])})).sort((x,y)=>y.score-x.score)[0]
   const response=best.score<.28?'Ich finde wenig sprachliche Nähe. Wo wird der Beleg in Deiner Fassung wirksam?':stimmen[i][3+k]
   return {line:best.z,html:`<h3>${zeuge(i,k)[0]}</h3><p>«${esc(best.z)}»</p><p>${response}</p><details><summary>Daneben den Beleg lesen</summary>${esc(record.beleg[k])}</details>`}
  })
  const length=count(t)/sentences.length
  const style=length>26?'Lies den längsten Satz laut. Wo würde die Stimme abbrechen? Setze dort einen Punkt und höre, was sich ändert.':length<8?'Lauter kurze Atemzüge. Welche beiden Beobachtungen könnte ein «und» aneinanderbinden?':'Lies den ersten und letzten Satz laut. Hört man am Schluss noch dieselbe Gewissheit?'
  const pair=other?(similarity(v[0],v[1])>.78?'Beide Fassungen liegen dem Sinn nach nah beieinander. Gib der zweiten Hand ein anderes Interesse. Was würde sie streichen?':'Die Fassungen gehen dem Sinn nach auseinander. Welches gemeinsame Detail lässt die Lesenden dieselbe Szene erkennen?'):'Probiere die Gegenstimme aus. Behalte ein Ding bei und ändere, wer es ansieht.'
  reply.innerHTML='<b>Eckermanns Lesung · KI</b><p>Zu jeder Fährte siehst du den Satz mit der grössten sprachlichen Nähe. Prüfe selbst, ob die Verbindung trägt.</p>'+links.map(x=>x.html).join('')+(links[0].line===links[1].line?'<p>Beide Spuren führen mich zum selben Satz. Welche zweite Stelle könnte eine davon stützen?</p>':'')+'<h3>Stimme und Gegenstimme</h3><p>'+esc(hint())+'</p><p>'+unterschied()+'</p><p>'+(record.muster==null?'Wähle ein literarisches Vorbild.':vorlagen[record.muster][2])+'</p><p>'+rhythm(t)+'</p><p>'+style+'</p><p>'+pair+'</p><small>Das Modell misst Ähnlichkeit. Es prüft weder historische Wahrheit noch Absichten.</small>'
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
 vorleser.blatt(n,at)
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
  return d?.seal?[{kopf:cap[k]+' · '+q[1]+' · Fassung '+'AB'[d.pick],text:d.draft[d.pick]+'\n\nZur Wahl dieser Fassung\n'+d.why+'\n\nFährten · Blatt '+q[3][0]+' und '+q[4][0]+nachweis(d,k)}]:[]
 })
 const a={titel:'Briefstimmen · Mein Werkstattheft',vorwort:'Eigene Schreibversuche zu «Aus dem Nachlasse der Hofrätin S.», einer generierten Weiterdichtung zu Goethes Werther. Die Familienpapiere sind erfunden.',briefe:list}
 modal('<b>'+list.length+' von 12 Blättern</b><h2>'+a.titel+'</h2><p>'+a.vorwort+'</p>'+(list.length?'<button class="primary" id="pdf">Als PDF speichern</button><small id="pdfStatus" role="status"></small>':'<p>Lies die Belege, schreibe beide Fassungen samt Randnotizen und versiegle deine Wahl.</p>')+list.map(x=>'<div class="auswahl"><h3>'+x.kopf+'</h3><p>'+esc(x.text)+'</p></div>').join(''))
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
 if(k!=null){$('dialog').close();trial=record.active=+k;save();work();$('.stimmen [aria-pressed=true]').focus({preventScroll:true});ui('pult').scrollIntoView({block:'start'})}
 if(c!=null)showClue(+c,el)
 if(n!=null)notesPage(+n,pos==null?null:+pos,el.dataset.path)
})
// Die Tastatur verkleinert oft nur den sichtbaren Ausschnitt des Dokuments.
function schreibfenster(){
 const d=$('dialog'),feld=ui('probeText'),v=window.visualViewport
 const hoehe=v?.height??innerHeight
 const eng=d.open&&feld&&document.activeElement===feld&&(!v||v.scale===1)&&
  (innerHeight-hoehe>60||hoehe<220)
 d.classList.toggle('federblick',!!eng)
 if(eng){
  d.style.setProperty('--sicht',Math.floor(hoehe)+'px')
  d.style.setProperty('--oben',(v?.offsetTop??0)+'px')
  d.scrollTop=0
 }
}
window.visualViewport?.addEventListener('resize',schreibfenster)
window.visualViewport?.addEventListener('scroll',schreibfenster)
window.addEventListener('resize',schreibfenster)
$('dialog').addEventListener('close',schreibfenster)
// Probe im Leseraum. Alle Eingaben bleiben im Dialog, getrennt vom Spielstand.
function nachlassprobe(){
 const [n,pos,label]=stimmen[0][5][7][0],blatt=pages[n-1].text
 modal(`<section class="leseraum probelesen" aria-label="Schreibprobe mit einer Fundstelle">
 <div class="lesekopf"><button id="probeZurueck">← Spielanleitung</button></div>
 <div class="lesepaar"><div class="kupfer" style="${attrs(0)}"><div><small>Schreibprobe · Generierte Weiterdichtung</small><h2>Was die Kinder nicht sehen</h2></div></div>
 <article class="papier" id="probenblatt">
 <div id="probeWeg">
 <div class="kleinblatt"><h2>Was die Kinder nicht sehen</h2>
 <p>1803 · Du bist Charlotte. Du schneidest den Enkeln Brot und denkst an Werther. Vor 32 Jahren sah er Dich Brot für Deine Geschwister schneiden.</p>
 <p>Öffne den Nachlass und tippe auf Blatt ${n}. Was berühren die Kinder?</p></div>
 <div class="grossblatt"><h2>Charlottes Tagebuch</h2>
 <p>1803. Du bist Charlotte. Als Du Deinen Enkeln Brot schneidest, erinnerst Du Dich an Werther. Er sah Dich vor 32 Jahren beim Brotschneiden für Deine Geschwister.</p>
 <p>Dein erster Satz steht schon im Probeentwurf.</p><blockquote>«Heute schnitt ich den Kleinen Brot.»</blockquote>
 <p>Öffne «Wo steht das im Nachlass?» und tippe auf den Titel mit der Blattnummer. Was berühren die Kinder?</p></div>
 <details class="probe herkunft"><summary>Wo steht das im Nachlass?</summary>
 <button id="probeLesen">${esc(label)} · Blatt ${n} ↗</button>
 <blockquote>${esc(blatt[pos][1])}</blockquote></details>
 </div>
 <div id="probeWahl" hidden>
 <h2 tabindex="-1">Zurück am Schreibtisch</h2>
 <p>Was steht im goldenen Absatz?</p>
 <button id="probeIrrtum">Sie greifen nach der goldenen Uhr.</button>
 <button id="probeRinde">Ihre Hände liegen an der Brotrinde.</button>
 <p id="probeAntwort" role="status"></p>
 </div>
 <div id="probeFeder" hidden>
 <p class="federfrage">Hände an der Rinde. Was sagst Du den Enkeln? Was bleibt im Tagebuch?</p>
 <p class="kleinblatt">Die Hände an der Rinde hast Du richtig erkannt. Was sagst Du den Enkeln? Was schreibst Du nur ins Tagebuch?</p>
 <p class="grossblatt">Behalte die Hände an der Rinde bei. Erfinde, was Charlotte den Kindern sagt und was sie nur ihrem Tagebuch anvertraut.</p>
 <p class="kleinblatt zitat">Blatt ${n} · «jedes mit seinem Händchen schon an der Rinde»</p>
 <label for="probeText">Dein Probeentwurf · 16. Juni 1803</label>
 <textarea id="probeText" aria-label="Dein Probeentwurf" maxlength="1000" rows="5">Heute schnitt ich den Kleinen Brot.</textarea>
 <button id="probeVergleich"><span>Mit der Fundstelle vergleichen →</span><span class="kurz">Vergleichen</span></button>
 <div id="probeGegenueber" hidden>
 <div class="grossblatt"><h3 tabindex="-1">Aus dem Nachlass · Blatt ${n}</h3>
 <blockquote>${esc(blatt[pos][1])}</blockquote>
 <h3>Dein Text</h3><p class="schrift" id="probeEigen"></p></div>
 <p id="probeRat"></p>
 <details class="probe"><summary>Eine Fortsetzung</summary>
 <blockquote>«Die Finger an der Kruste – da stand er wieder in der Tür. ‹Das Brot ist warm›, sagte ich. Wie kalt mir die Hände waren!»</blockquote>
 <p>Belegt sind die Finger an der Kruste. Erfunden ist der Gegensatz zwischen warmem Brot und kalten Händen.</p></details>
 <details class="probe spielspur"><summary>Im Spiel</summary><p>Unter der Vorgeschichte öffnest Du «Wo steht das im Nachlass?» und dann ein Blatt. Mit × kehrst Du zum Entwurf zurück. Belege A mit Goethe, B mit dem Stellenkommentar.</p></details>
 <button id="probeAbschluss">Probe abschliessen →</button>
 </div></div>
 <p class="probemerke">Beim Verlassen verfällt der Probeentwurf.</p>
 </article>
 <article id="probeOriginal" class="papier" hidden>
 <p><i>Charlottes erstes Heft · Blatt ${n} · 16. Juni 1803</i></p>
 <p class="kleinblatt">Generierte Weiterdichtung · Wo sind die Hände?</p><p class="grossblatt">Der gesuchte Absatz ist golden markiert. Achte auf die Hände der Kinder. Kehre dann mit × oben rechts zur Probe zurück.</p>
 ${[pos-1,pos,pos+1].map(k=>`<p class="schrift ${k===pos?'marke':''}">${esc(blatt[k][1])}</p>`).join('')}
 <div class="kleinblatt blattwechsel"><button id="probeVor" aria-label="Voriger Absatz">←</button><span id="probeNr" aria-live="polite"></span><button id="probeNach" aria-label="Nächster Absatz">→</button></div>
 <button id="probeZurFeder">← Zurück zur Probe</button></article>
 </div>
 <section class="probenende" hidden aria-labelledby="endeTitel">
 <h2 id="endeTitel" tabindex="-1">Wie weiter?</h2>
 <div class="endwege">
 <div><button id="probeWeiter" aria-describedby="weiterHinweis">Zur Quellenwerkstatt →</button>
 <p id="weiterHinweis">Hier beginnen oder auf diesem Gerät weiterschreiben.</p></div>
 <div><button id="probeLaden" aria-describedby="ladenHinweis">Mit persönlichem Code laden →</button>
 <p id="ladenHinweis">Nach einem Gerätewechsel die Abschrift laden. Erst Deine Bestätigung ersetzt den lokalen Stand.</p></div>
 </div>
 <p class="probemerke">Der Probeentwurf wird beim Verlassen verworfen.</p>
 </section></section>`)
 const d=$('dialog'),close=ui('close'),start=ui('probeText').value
 $('.probelesen').addEventListener('click',e=>{
  if(e.target.closest('button')&&d.classList.contains('federblick')){
   ui('probeText')?.blur()
   schreibfenster()
  }
 },true)
 ui('probeText').onfocus=schreibfenster
 // Erst nach dem Antippen umstellen, damit der Knopf unter dem Finger bleibt.
 ui('probeText').onblur=()=>setTimeout(schreibfenster,160)
 const abschnitte=[...ui('probeOriginal').querySelectorAll('.schrift')]
 function blaettern(i){
  abschnitte.forEach((el,k)=>el.classList.toggle('aktuell',k===i))
  ui('probeNr').textContent='Absatz '+(i+1)+' von 3'
  ui('probeVor').disabled=i===0
  ui('probeNach').disabled=i===2
  ui('probeVor').onclick=()=>blaettern(i-1)
  ui('probeNach').onclick=()=>blaettern(i+1)
 }
 const hilfen=[...ui('probeGegenueber').querySelectorAll('details')]
 for(const hilfe of hilfen)hilfe.ontoggle=()=>{
  if(hilfe.open)for(const andere of hilfen)if(andere!==hilfe)andere.open=false
 }
 function zeige(el){
  el.focus({preventScroll:true})
  el.scrollIntoView({block:'center'})
 }
 function zurueck(){
  ui('probeOriginal').hidden=true
  ui('probenblatt').hidden=false
  ui('probeWeg').hidden=true
  ui('probeWahl').hidden=false
  ui('probeZurueck').innerHTML='<span>← Spielanleitung</span><span class="kurz">← Anleitung</span>'
  close.setAttribute('aria-label','Schliessen')
  close.onclick=()=>d.close()
  d.oncancel=null
  ui('probeLesen').innerHTML='<span>Noch einmal lesen · Blatt '+n+' ↗</span><span class="kurz">Blatt '+n+'</span>'
  ui('probeWahl').prepend(ui('probeLesen'))
  zeige(ui('probeLesen'))
 }
 ui('probeLesen').onclick=()=>{
  ui('probenblatt').hidden=true
  blaettern(1)
  ui('probeOriginal').hidden=false
  ui('probeZurueck').textContent='← Zur Probe'
  close.setAttribute('aria-label','Zurück zur Probe')
  close.onclick=zurueck
  d.oncancel=e=>{e.preventDefault();zurueck()}
  $('.probelesen .marke').scrollIntoView({block:'center'})
  close.focus({preventScroll:true})
 }
 const ende=$('.probenende'),seiten=$('.probelesen .lesepaar')
 ui('probeAbschluss').onclick=()=>{
  seiten.hidden=true
  ende.hidden=false
  ui('probeZurueck').textContent='← Zum Vergleich'
  ui('endeTitel').focus({preventScroll:true})
  d.scrollTop=0
 }
 ui('probeZurueck').onclick=()=>{
  if(!ende.hidden){
   ende.hidden=true
   seiten.hidden=false
   ui('probeZurueck').innerHTML='<span>← Spielanleitung</span><span class="kurz">← Anleitung</span>'
   zeige(ui('probeAbschluss'))
  }else if(ui('probeOriginal').hidden)ui('hilfe').click()
  else zurueck()
 }
 ui('probeZurFeder').onclick=zurueck
 ui('probeIrrtum').onclick=()=>{
  ui('probeAntwort').textContent='Die Uhr gehört Charlotte. Lies noch einmal nach. Was berühren die Kinder?'
 }
 ui('probeRinde').onclick=()=>{
  ui('probeAntwort').textContent='Genau. Du hast ein Detail gefunden, das die Erinnerung auslöst.'
  ui('probeFeder').hidden=false
  zeige(ui('probeText'))
 }
 ui('probeText').oninput=()=>{
  ui('probeGegenueber').hidden=true
  for(const hilfe of hilfen)hilfe.open=false
 }
 ui('probeVergleich').onclick=()=>{
  const text=ui('probeText').value.trim()
  ui('probeEigen').textContent=text||'Dein Blatt ist noch leer.'
  ui('probeRat').textContent=!text||text===start?'Schreibe noch einen Satz dazu. Was passiert, als die Kinder nach der Kruste greifen?':normal(text).includes(normal(blatt[pos][1]))?'Du hast den Absatz übernommen. Behalte ein Detail. Was verschweigt Charlotte?':'Zeigst Du die Hände am Brot? Wo erfährt das Tagebuch mehr als die Kinder?'
  ui('probeGegenueber').hidden=false
  ui('probeRat').tabIndex=-1
  zeige(ui('probeRat'))
 }
 function zurWerkstatt(){
  d.close()
  ui('menue').scrollIntoView({block:'start'})
  ui('arbeit').focus({preventScroll:true})
 }
 ui('probeWeiter').onclick=zurWerkstatt
 ui('probeLaden').onclick=()=>{
  zurWerkstatt()
  Speicher.oeffnen()
  const feld=ui('eingabe')
  if(feld){feld.focus({preventScroll:true});feld.scrollIntoView({block:'center'})}
 }
}
ui('hilfe').onclick=()=>modal(`<h2>Willkommen im Nachlass</h2>
<p>1855 ordnet Elisabeth die Papiere ihrer Mutter Charlotte. Was darf sie über die Familie verraten? Du probierst in zwölf Kapiteln aus, wie sich ein Ereignis mit der erzählenden Stimme verändert.</p>
<button class="probestart" id="probeStart" onclick="nachlassprobe()" ${pages?'':'disabled'}>${feder}<span>Wo steht das im Nachlass?<br><i>Eine Stelle finden und selbst weiterschreiben →</i></span></button>
<p>Mit «Hörbuch» kannst Du alle 37 Blätter hören und mitlesen.</p>
<details id="mitTon"><summary>«Briefstimmen» mit Ton herunterladen und ohne Internet lesen</summary>
<h3>Solange Du noch im Netz bist</h3>
<ol><li>Öffne <a href="teil3.html#hoerbuch" target="_blank" rel="noopener">die 37 Blätter in einem neuen Fenster</a>. So kannst Du hier nachschauen.</li>
<li>Wähle unten <strong>«Mit Ton sichern ↓»</strong>. Warte, bis «Lesedatei wird vorbereitet …» verschwindet. Beginnt der Download nicht von selbst, tippe auf «Lesedatei speichern ↓».</li>
<li>Warte, bis <strong>Briefstimmen.html</strong> vollständig gespeichert ist (rund 100 MB). Darin stecken Text und Ton. «MP3 ↓» gibt Dir allein die Aufnahme.</li></ol>
<h3>Wo findest Du die Datei?</h3>
<details><summary>Windows</summary><p>Drücke die Windows-Taste und E zugleich. Öffne im Explorer «Downloads». Klicke mit der rechten Maustaste auf «Briefstimmen» und wähle «Öffnen mit» → Edge oder Chrome. Die Endung .html ist manchmal ausgeblendet.</p></details>
<details><summary>iPad und iPhone</summary><p>Öffne «Dateien» → «Durchsuchen» → «Downloads». Schau auch unter «iCloud Drive» nach. Kopiere die Datei vor der Reise nach «Auf meinem iPad» oder «Auf meinem iPhone».</p><p>Halte die Kopie gedrückt. Wähle über «Öffnen mit» oder «Teilen» eine App, die lokale HTML-Dateien mit JavaScript und Ton abspielt, falls eine solche App angeboten wird. Die Vorschau allein reicht oft nicht.</p></details>
<details><summary>Android-Handy</summary><p>Öffne «Dateien» oder «Eigene Dateien» und gehe zu «Downloads». Tippe auf «Briefstimmen.html». Falls Du gefragt wirst, wähle einen Browser, etwa Chrome. In Chrome findest Du die Datei auch unter ⋮ → «Downloads».</p></details>
<h3>Die Hörprobe vor dem Aufbruch</h3>
<p>Schalte WLAN und mobile Daten aus. Öffne die gespeicherte Datei von Deinem Gerät. Wähle oben ein Blatt und tippe unten auf <strong>«▶ Hörbuch»</strong>. Der gesprochene Absatz leuchtet golden auf. Mit «Folgen» rollt der Text mit. Auch wenn Du «Folgen» ausschaltest, blättert die Lesung von selbst weiter. Mit der Pausentaste hältst Du sie an.</p>
<p><strong>Keine Stimme oder kein Abspielknopf?</strong> Prüfe die Lautstärke und öffne die Datei in einer anderen geeigneten App. Geht das auf Deinem Gerät nicht, verbinde Dich nochmals mit dem Netz und lade über «MP3 ↓» die Aufnahme zum Hören herunter. Für das Leselicht kannst Du den Schülerlink mit Internet verwenden.</p>
<p>Die Lesedatei enthält die 37 Blätter. Zum Schreiben und Sichern Deiner Entwürfe kehrst Du über den Schülerlink in die Werkstatt zurück.</p>
</details>
<p>Du kannst in jedem Kapitel beginnen. Unter «Wo steht das im Nachlass?» findest Du die passenden Absätze für Deine Rolle. Du schreibst zugleich als Figur und als Herausgeber. Die Figur weiss nur, was sie damals erfahren konnte. In Deinen Randnotizen darfst Du späteres Wissen hinzuziehen.</p>
<ol><li>Öffne links A und B und markiere jeweils eine Stelle. A stammt aus Goethes Roman, B aus dem mitgelieferten Stellenkommentar. Die Familienpapiere sind erfunden. Prüfe historische Aussagen an den verlinkten Vergleichstexten.</li>
<li>Wähle ein Stilvorbild. Öffne den verlinkten Text und lies den Kommentar dazu. Probiere die Schreibweise in einer Fassung aus und schreibe die andere bewusst anders. Nenne das Vorbild bei der Druckwahl.</li>
<li>Wähle oben den Namen Deiner Figur. Öffne «Sprachprobe lesen» für ein Beispiel aus dem Nachlass. Unter «Wie könnte ich anfangen?» findest Du einen erfundenen Satzanfang. Schreibe für jede Figur mindestens 25 Wörter mit zwei Details aus der Szene.</li>
<li>Belege jeden Versuch in einer Randnotiz. Beispiel für A mit dem Quellenwort «Schauspiel» und einer frei erfundenen Zeile <i>«Das Messer stockt» unterbricht Charlottes Satz, weil sie in diesem Augenblick selbst erschrickt, während Werther ein Schauspiel bewundert.</i> In B trennst Du Befund und Erfindung.</li>
<li>Eckermanns KI stellt Deine Sätze neben die Belege. Sie misst sprachliche Nähe. Ob die Deutung überzeugt, bleibt eine Frage für die Lesenden.</li>
<li>Öffne das Siegel. Zitiere aus jeder Fassung eine eigene Wendung in «…». Begründe Deine Wahl am Stil. In «Mein Heft» erscheinen auch die Gegenstimme und die Belege.</li></ol>
<p>Im Register stehen dir drei Wege offen. Verfolge etwa den Streit am Wehr, bevor du als Zeugin schreibst.</p><p>Die Werkstatt gehört zum Spielstand. Wähle vor jedem Gerätewechsel «Änderungen speichern» und warte auf «Gespeichert». Lade auf dem anderen Gerät mit demselben Code die neueste Abschrift. Das Laden ersetzt auch die anderen Teile des Spiels.</p>
<button class="primary" onclick="ui('close').click()">Zur Werkstatt</button>`)
fetch('nachlass.json').then(res=>res.json()).then(data=>{
 pages=data.pages;appendix=data.appendix;paths=data.paths
 if(ui('probeStart'))ui('probeStart').disabled=false
 ui('prev').onclick=()=>go(i-1)
 ui('next').onclick=()=>go(i+1)
 ui('kapitel').onchange=e=>go(+e.target.value)
 ui('karte').onclick=gallery
 ui('lesen').onclick=()=>notesPage(reading)
 ui('hoeren').disabled=false
 ui('hoeren').onclick=()=>{notesPage(reading);vorleser.spielen()}
 ui('heft').onclick=heft
 ui('quellen').onclick=sources
 for(const k of ['quellen','heft','karte','kapitel','lesen'])ui(k).disabled=false
 go(i,false)
 if(location.hash==='#mit-ton'){
  ui('hilfe').click()
  ui('mitTon').open=true
  ui('mitTon').querySelector('summary').focus()
  ui('mitTon').scrollIntoView({block:'start'})
 }
 else if(['#nachlass','#hoerbuch'].includes(location.hash))notesPage(1)
 else if(new URLSearchParams(location.search).get('probe')==='was-die-kinder-nicht-sehen'){
  nachlassprobe()
  if(location.hash==='#drehprobe')import('./drehprobe.js').then(m=>m.start())
  $('dialog').addEventListener('close',()=>{
   const url=new URL(location.href)
   url.searchParams.delete('probe')
   history.replaceState(history.state,'',url)
  },{once:true})
 }
}).catch(()=>ui('arbeit').textContent='Die Briefmappe konnte nicht geöffnet werden. Lade die Seite neu.')
window.addEventListener('resize',()=>{if(ui('text'))measure()})
