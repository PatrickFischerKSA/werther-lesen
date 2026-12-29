const Lektuere=(()=>{
 let worker,laden,busy=false
 const pfad='sprache/'
 async function bestand(){
  const [j,b]=await Promise.all(['vergleich.json','vergleich.bin'].map(x=>fetch(pfad+x)))
  if(!b.ok||!j.ok)throw Error()
  const {liste,texte}=await j.json(),raw=new Int8Array(await b.arrayBuffer())
  if(raw.length!==384*texte.length)throw Error()
  const vec=texte.map((_,i)=>normal(raw.slice(i*384,(i+1)*384)))
  return {liste,texte,vec}
 }
 function normal(v){
  const len=Math.hypot(...v)||1
  return Float32Array.from(v,x=>x/len)
 }
 function dot(a,b){
  let s=0
  for(let i=0;i<a.length;i++)s+=a[i]*b[i]
  return s
 }
 function encode(texts,progress){
  worker??=new Worker(pfad+'modell.js?v=2',{type:'module'})
  return new Promise((resolve,reject)=>{
   let alarm
   function warteAufFortschritt(){
    clearTimeout(alarm)
    alarm=setTimeout(()=>reject(Error()),180000)
   }
   warteAufFortschritt()
   worker.onerror=()=>{clearTimeout(alarm);reject(Error())}
   worker.onmessage=({data})=>{
    if(data.mb||data.progress){
     warteAufFortschritt()
     progress(data.mb?'Sprachmodell · Teil '+data.part+' von 3 · '+data.mb+' MB geladen':data.progress===3?'Sprachmodell geladen. Eckermann liest …':'Sprachmodell · Teil '+data.progress+' von 3 geladen.')
     return
    }
    clearTimeout(alarm)
    if(data.error)reject(Error())
    else resolve(data.vectors)
   }
   worker.postMessage({id:1,texts})
  })
 }
 const norm=t=>t.toLowerCase().replace(/ß/g,'ss').replace(/[^\p{L}]+/gu,' ').trim()
 function analyse(k,entwurf,mark,samples,emb,{liste,texte,vec}){
  const original=briefe[k][2].join(' ')
  const ziele=liste.map((row,i)=>{
   let win={wert:-2},kern=-1
   for(let j=0;j<emb.length;j++){
    const v=emb[j]
    const frage=Math.max(...row.refs.map(x=>dot(v,vec[x])))
    kern=Math.max(kern,frage)
    for(const [abs,id] of row.abs){
     const nah=dot(v,vec[id])
     const wert=nah*.54+frage*.46+(abs===mark&&i===k?.012:0)
     if(wert>win.wert)win={wert,j,id,abs,nah,frage}
    }
   }
   return {...win,kern,i}
  })
  const hit=ziele[k],andere=ziele.filter(x=>x.i!==k).sort((a,b)=>b.wert-a.wert)[0]
  const satz=samples[hit.j],thema=texte[liste[k].refs[0]]
  const kopie=norm(original).includes(norm(satz))&&woerter(satz).length>=7
  const listeStattSatz=samples.length<2||!samples.some(s=>woerter(s).length>6&&/\b(du|dein\p{L}*|dir|dich|ich|mir|mich|wir|uns)\b/iu.test(s))
  const fremd=andere.wert>hit.wert+.12&&andere.wert>.48
  const nah=hit.wert>.48&&hit.wert>=andere.wert-.06&&hit.kern>.43
  const status=kopie?'Vom Zitat zum eigenen Gedanken':listeStattSatz?'Deine Antwort fehlt noch':fremd?'Ein anderer Brief klingt stärker an':nah?'Ein konkreter Bezug ist erkennbar':hit.wert>.44&&hit.kern>.40?'Ein möglicher Bezug':'Der Bezug bleibt offen'
  const urteil=kopie?'Diese Wendung steht schon im Original. Was siehst du als Freund anders?':listeStattSatz?'Aus einzelnen Motiven wird noch kein Gegenbrief. Sag Werther, was dich an seinem Verhalten beschäftigt.':fremd?'Deine Worte erinnern mich eher an Blatt '+(andere.i+1)+' ('+date(andere.i)+'). Wenn du die beiden Briefe absichtlich verbindest, mache den Übergang sichtbar.':nah?'Diese beiden Stellen liegen für mich gedanklich nahe. Welche Folgerung ziehst du, die Werther selbst noch nicht zieht?':'Prüfe, ob dein Rat ebenso gut zu einem anderen Brief passen würde. Verknüpfe ihn mit einer Handlung oder einer Beobachtung aus diesem Text.'
  const themaText=hit.kern<.43?'Die Leitfrage klingt in deinem Entwurf bisher nur schwach an.':hit.frage<.30?'Der stärkste Bezug zum Text und die Leitfrage liegen auseinander. Verbinde beides in einem Satz.':'Was spricht für deine Lesart, was könnte Werther dir entgegnen?'
  const quelle=texte[hit.id]
  const weiterer=samples.find((s,j)=>j!==hit.j&&woerter(s).length>7&&Math.max(...liste[k].refs.map(x=>dot(emb[j],vec[x])))<.20)
  const sprung=weiterer&&nah?'<p>Und dieser Gedanke?</p><blockquote>'+escapeHTML(weiterer)+'</blockquote><p>Hier ist der Bezug schwächer. Was verbindet diesen Satz mit dem vorherigen Bild?</p>':''
  let markierung=''
  if(mark!=null&&hit.abs!==mark){
   const kandidat=liste[k].abs.filter(([abs])=>abs===mark).map(([,id])=>({id,wert:dot(emb[hit.j],vec[id])})).sort((a,b)=>b.wert-a.wert)[0]
   if(kandidat)markierung='<h4>Deine Markierung · Absatz '+(mark+1)+'</h4><blockquote>'+escapeHTML(texte[kandidat.id])+'</blockquote><p>Mein stärkster Vergleich führt zu einem anderen Absatz. Was verbindet diese beiden Stellen? Zeige den Zusammenhang oder prüfe deine Markierung.</p>'
  }
  const html=`<h3>${status}</h3><small>Deine Formulierung</small><blockquote>${escapeHTML(satz)}</blockquote>
   <small>Nächste Vergleichsstelle · Absatz ${hit.abs+1}${hit.abs===mark?' · von dir markiert':''}</small>
   <blockquote>${escapeHTML(quelle)}</blockquote><p>${urteil}</p>${markierung}${sprung}
   <details><summary>Zurück zur Leitfrage</summary><p>${briefe[k][6]}</p><p class="beleg">Eine mögliche Lesart · ${escapeHTML(thema)}</p><p>${themaText}</p></details>
   ${stil(entwurf,samples,k,hit,texte,liste)}
   <small>MiniLM vergleicht Bedeutungen mit allen 95 Blättern. Der Stilvergleich arbeitet mit Satzmustern aus den Briefen. Beides sind Lesehilfen, keine Benotung.</small>`
  return {html,status,hit,andere}
 }
 function merkmale(t){
  const s=saetze(t),w=woerter(t),l=s.map(x=>woerter(x).length)
  const m=w.length/Math.max(1,l.length)
  const pro=rx=>Math.min(1,(t.match(rx)||[]).length*18/Math.max(1,w.length))
  return [Math.min(1,m/32),Math.min(1,Math.sqrt(l.reduce((a,x)=>a+(x-m)**2,0)/l.length)/12),pro(/[,;]/g)/2,pro(/[!]/g),pro(/\?/g),pro(/[–—…]/g),pro(/\b(?:ach|wohl|allein|doch|gar|o|mich dünkt|freilich|denn|indes|wahrlich|vermag|weh|hätt|wär|sieh|sag|wie|möcht)\b/gi),pro(/\b(ich|mich|mir|mein|meine|mein(e[snrm])?)\b/gi),pro(/\b(du|dir|dich|dein|deine)\b/gi),pro(/\b(als|wie|wenn|da|ob|daß|dass|was|so|welch|wäre|hätte)\b/gi),pro(/\b(aufgrund|dementsprechend|abschliessend|insgesamt|meiner meinung|problematisch|situation|reflektieren|thematik|kommunizieren|verhalten|emotionen|diesbezüglich|bezüglich|problem|fazit)\b/gi)]
 }
 function stil(entwurf,samples,k,hit,texte,liste){
  const profil=merkmale(entwurf)
  const dist=t=>Math.hypot(...merkmale(t).map((x,i)=>x-profil[i]))
  const beispiele=[]
  for(let i=0;i<82;i++)for(const [,id] of liste[i].abs){
   const s=texte[id]
   if(woerter(s).length>=19&&saetze(s).length>=2)beispiele.push([dist(s),s])
  }
  beispiele.sort((a,b)=>a[0]-b[0])
  const heute=liste.map(({refs})=>dist(texte[refs[0]])).sort((a,b)=>a-b)
  const alt=beispiele.slice(0,8)
  const abstand=alt.reduce((a,b)=>a+b[0],0)/alt.length-heute.slice(0,8).reduce((a,b)=>a+b,0)/8
  const modernSatz=samples.find(s=>modern.test(s)||merkmale(s)[10]>0)
  const stark=samples.find(s=>/[!?–—]/.test(s))||samples[0]
  const flach=profil[1]<.23&&samples.length>=3
  const druck=(entwurf.match(/!/g)||[]).length>3
  const wechsel=(profil[6]+profil[5]+profil[4]+profil[3]+profil[1])*.18
  const stimme=abstand-wechsel
  const stilTitel=woerter(entwurf).length<22?'Kurze Stilprobe':modernSatz?'Ein heutiger Ton':druck?'Zu viel Nachdruck?':stimme<-.18&&(profil[5]+profil[6]+profil[3]>.2)?'Anklänge an Goethes Briefton':stimme>.12&&wechsel<.36?'Eher berichtend':'Zwischen Bericht und Gespräch'
  const rat=modernSatz?'Diese Wendung klingt für mich gegenwärtig. Versuche, aus einer Feststellung eine unmittelbare Anrede zu machen.':druck?'Setze versuchsweise nur einen Ausruf. Welcher Gedanke verdient den grössten Nachdruck?':flach?'Deine Sätze haben einen ähnlichen Takt. Lass auf einen längeren Gedanken eine kurze, unbequeme Frage folgen.':profil[5]?'Lies den Satz vor und halte am Gedankenstrich inne. Ändert Wilhelm dort seinen Gedanken oder setzt er bloss eine Pause?':profil[4]?'Deine Frage bringt den Freund ins Gespräch. Wie würde sie klingen, wenn Wilhelm mitten im Fragen selbst unsicher würde?':'Gib dem Gedanken ein sichtbares Detail aus dem Brief. Wilhelm darf dabei nüchterner klingen als Werther.'
  return `<h3>Duktus · ${stilTitel}</h3><blockquote>${escapeHTML(modernSatz||stark)}</blockquote><p>${rat}</p>
   <details><summary>Ein ähnlicher Satzrhythmus bei Goethe</summary><blockquote>${escapeHTML(beispiele[0][1])}</blockquote><small>Vergleiche Anrede, Satzlängen, Unterbrechungen und Wendungen beim Vorlesen. Die sprachliche Nähe ist kein Nachweis für Stiltreue.</small></details>`
 }
 async function start(k,t,mark){
  const box=ui('kiMeldung'),button=ui('kiStart')
  if(busy){box.textContent='Eine Lektüre läuft noch. Versuche es gleich wieder.';return}
  if(woerter(t).length<12||t.length>2200){box.textContent='Schreibe erst einige eigene Sätze. Für die KI genügen 12 bis 100 Wörter.';return}
  if(location.protocol==='file:'){box.innerHTML='Die KI benötigt beim ersten Start die <a href="https://patrickfischerksa.github.io/werther-lesen/">Online-Version</a>.';return}
  const text=t.trim().replace(/^.{0,30}?(Werther|Freund|Liebster)[!,\s]+/i,'').replace(/(?:dein\s+)?Wilhelm[.!\s]*$/i,'')
  const samples=saetze(text).filter(x=>woerter(x).length>=4)
  if(!samples.length)samples.push(text||t)
  busy=true;button.disabled=true;ui('lokal').open=false
  box.textContent='Eckermann lädt das Sprachmodell und vergleicht deine Antwort …'
  try{
   const [set,vec]=await Promise.all([laden??=bestand(),encode(samples.slice(0,24),s=>box.textContent=s)])
   if(!box.isConnected)return
   const {html}=analyse(k,text,mark,samples.slice(0,24),vec,set)
   box.replaceWith(Object.assign(document.createElement('div'),{innerHTML:html}))
   button.remove()
  }catch{
   worker?.terminate();worker=null;laden=null
   box.textContent='Das Sprachmodell konnte nicht starten. Prüfe die Verbindung und versuche es noch einmal. Die Schreibhilfe bleibt nutzbar.'
   if(box.isConnected)ui('lokal').open=true
  }finally{button.disabled=false;busy=false}
 }
 return {start,analyse,encode,bestand}
})()
