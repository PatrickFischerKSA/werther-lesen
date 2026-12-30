const Speicher=(()=>{
 const url='https://werther-spielstand-ksa.patrick-fischer.workers.dev/spiel'
 const tabKey='werther-tresor-1',utf=new TextEncoder()
 const kodieren=bytes=>{
  let raw=''
  for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(raw).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 const lesen=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const zufall=n=>crypto.getRandomValues(new Uint8Array(n))
 let aktiv=JSON.parse(sessionStorage.getItem(tabKey)||'null')
 function verbinden(a){
  aktiv=a
  if(a)sessionStorage.setItem(tabKey,JSON.stringify(a))
  else sessionStorage.removeItem(tabKey)
 }
 async function schluessel(code){
  if(!/^W1-[\w-]{43}$/.test(code))throw Error('Bitte den vollständigen persönlichen Spielcode einsetzen.')
  const bytes=lesen(code.slice(3))
  if(kodieren(bytes)!==code.slice(3))throw Error('Der Spielcode ist unvollständig.')
  const id='w1-'+kodieren(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))
  const sk=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])
  return {id,sk}
 }
 async function api(body){
  const res=await fetch(url,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)})
  if(!res.ok)throw Error(({404:'Kein Stand zu diesem Code. Prüfe die Schreibweise.',409:'Der Stand wurde anderswo geändert. Speichere deine lokale Fassung mit einem neuen Code oder lade die neuere Fassung.',429:'Zu viele Aufrufe. Versuche es in einer Minute erneut.',413:'Dieser Stand ist zu gross. Kürze die Notizen.'})[res.status]||'Speicher nicht erreichbar.')
  return res.json()
 }
 function pruefen(x){
  if(!x||!briefe[x.index]||!Number.isInteger(x.index)||!x.letters||typeof x.letters!=='object'||Array.isArray(x.letters))throw Error()
  if(x.werkstatt!=null){
   const {chapter,leaves}=x.werkstatt
   if(!Number.isInteger(chapter)||chapter<0||chapter>=12||!leaves||typeof leaves!=='object'||Array.isArray(leaves))throw Error()
   for(const [nr,d] of Object.entries(leaves)){
    if(!/^(?:[0-9]|1[01])$/.test(nr)||!Array.isArray(d.draft)||d.draft.length!==2||!d.draft.every(t=>typeof t==='string'))throw Error()
    if(!Array.isArray(d.found)||d.found.length!==2||!d.found.every(w=>w===false||typeof w==='string')||typeof d.why!=='string'||![0,1].includes(d.pick)||![0,1].includes(d.active??0))throw Error()
   }
  }
  for(const [i,l] of Object.entries(x.letters)){
   if(!/^\d+$/.test(i)||!briefe[i]||!l||typeof l!=='object'||Array.isArray(l))throw Error()
   if(l.mark!=null&&(!Number.isInteger(l.mark)||!briefe[i][2][l.mark]))throw Error()
   if(l.pic!=null&&![0,1,2].includes(l.pic))throw Error()
   if(l.text!=null&&typeof l.text!=='string'||l.sent&&!l.text)throw Error()
   if(l.hoeren&&!Array.isArray(l.hoeren))throw Error()
  }
 }
 async function sichern(neu,danach=oeffnen){
  const {code,version}=neu?{code:'W1-'+kodieren(zufall(32)),version:''}:aktiv
  const {id,sk}=await schluessel(code)
  const iv=zufall(12)
  const text=utf.encode(JSON.stringify(state))
  if(text.length>310000)throw Error('Der Stand ist zu gross. Kürze die Notizen.')
  const geheim=await crypto.subtle.encrypt({name:'AES-GCM',iv},sk,text)
  const stand=kodieren(new Uint8Array([...iv,...new Uint8Array(geheim)]))
  const res=await api({id,action:'speichern',version,stand})
  verbinden({code,version:res.version})
  danach(neu?'Gespeichert. Kopiere jetzt den Code und bewahre ihn privat auf.':'Gespeichert. Du kannst das Gerät jetzt wechseln. Dein Code bleibt derselbe.')
 }
 async function laden(){
  const code=ui('eingabe').value.trim()
  const {id,sk}=await schluessel(code)
  const res=await api({id,action:'laden'})
  let x
  try{
   const bytes=lesen(res.stand)
   const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},sk,bytes.slice(12))
   x=JSON.parse(new TextDecoder().decode(plain));pruefen(x)
  }catch{throw Error('Dieser Spielstand liess sich nicht entschlüsseln.')}
  modal(`<b>Spielstand laden</b><h2>Weiter bei Blatt ${x.index+1}?</h2><p>Gespeichert sind ${Object.values(x.letters).filter(a=>a.sent).length} versiegelte Antworten. Teil III enthält ${Object.values(x.werkstatt?.leaves||{}).filter(d=>d.seal).length} versiegelte Werkstattblätter. Beim Laden ersetzt du den lokalen Stand mit ${done()} versiegelten Antworten und allen Entwürfen, auch in Teil III. Ungesicherte Änderungen gehen verloren.</p><div class="actions"><button onclick="Speicher.oeffnen()">Abbrechen</button><button class="primary" id="ladenJa">Lokalen Stand ersetzen</button></div>`)
  ui('ladenJa').onclick=()=>{
   localStorage.setItem(key,JSON.stringify(x));verbinden({code,version:res.version})
   localStorage.setItem(tourKey,'gelesen');location.reload()
  }
 }
 async function entfernen(){
  const {id}=await schluessel(aktiv.code)
  await api({id,action:'loeschen',version:aktiv.version})
  verbinden(null);oeffnen('Die gesicherte Abschrift wurde gelöscht. Dein lokaler Stand bleibt erhalten.')
 }
 function codeAnzeigen(){
  const feld=ui('meinCode'),knopf=ui('kopie')
  feld.value=aktiv.code
  knopf.onclick=async()=>{
   feld.focus()
   feld.select()
   feld.setSelectionRange(0,feld.value.length)
   try{
    await navigator.clipboard.writeText(feld.value)
    knopf.textContent='Kopiert ✓'
   }catch{
    knopf.textContent='Bitte markierten Code manuell kopieren'
   }
  }
 }
 function vorReset(gesichert=false){
  const lokal=location.protocol==='file:'
  modal(`<b>Ganzen Spielstand hier tilgen</b><h2>${gesichert?'Spielstand online gesichert':'Achtung, ungesicherte Änderungen gehen verloren!'}</h2>
  <p>Du tilgst deine Briefe, Entwürfe, Notizen, Ausgabe und die Werkstatt aus Teil III in diesem Browser. Auch dein persönlicher Code wird hier vergessen. Deine gesicherte Abschrift bleibt erhalten.</p>
  ${lokal?'<p>In dieser lokalen Datei ist keine Online-Sicherung möglich.</p>':gesichert?`
   <label>Dein persönlicher Spielcode<input id="meinCode" readonly></label>
   <button class="primary" id="kopie">Code kopieren</button>
   <p>Füge den Code in eine private Notiz ausserhalb des Spiels ein. Teile ihn mit niemandem. Nach dem Tilgen kannst du unter «Spielstand» deine Sicherung mit diesem Code laden.</p>
   <label class="mini"><input type="checkbox" id="aufbewahrt"> Ich habe meinen Code sicher aufbewahrt.</label>`:`
   <p>${aktiv?'Aktualisiere die gesicherte Abschrift mit deinem bisherigen Code.':'Sichere jetzt deinen aktuellen Spielstand online. Du erhältst einen persönlichen Code zum Wiederladen.'}</p>
   <button class="primary" id="resetSichern">Jetzt online speichern</button>
   ${aktiv?'<button class="entry" id="resetNeu">Mit neuem Code separat sichern</button>':''}
   <p id="syncFehler" role="alert"></p>`}
  <div class="actions"><button onclick="$('dialog').close()">Abbrechen</button>
  <button class="loeschen" id="weiterReset">${gesichert?'Weiter zum Tilgen':'Ohne Speichern weiter'}</button></div>`)
  const weiter=ui('weiterReset')
  weiter.onclick=()=>bestaetigen(true)
  if(gesichert){
   codeAnzeigen()
   weiter.disabled=true
   ui('aufbewahrt').onchange=e=>weiter.disabled=!e.target.checked
  }else if(!lokal){
   const speichern=neu=>sichern(neu,()=>vorReset(true))
   bind('resetSichern',()=>speichern(!aktiv))
   if(aktiv)bind('resetNeu',()=>speichern(true))
  }
 }
 function oeffnen(info=''){
  if(location.protocol==='file:')return modal('<h2>Lokale Ausgabe</h2><p>Diese Datei speichert in deinem Browser. Die verschlüsselte Sicherung ist in der <a href="https://patrickfischerksa.github.io/werther-lesen/">Online-Version</a> verfügbar.</p>')
  modal(`<p id="syncInfo" role="status"></p><b>Briefarchiv · Spielstand</b><h2>Auf einem anderen Gerät weiterlesen</h2>
  <p>Dein Browser speichert beim Schreiben lokal. Hier kannst du Entwürfe, Antworten, Notizen, Ausgabe und die Werkstatt aus Teil III verschlüsselt bei Cloudflare sichern. Nach Änderungen erneut speichern.</p>
  <small>Wer den Spielcode hat, kann deine Kopie lesen, ändern oder löschen. Verlorene Codes können wir nicht wiederherstellen. Auf einem geteilten Gerät nach dem Sichern den Code vergessen und den Spielstand hier tilgen.</small>
  ${aktiv?`<label>Dein Spielcode<input id="meinCode" readonly></label>
  <div class="actions"><button id="kopie">Code kopieren</button><button class="primary" id="aktuell">Änderungen speichern</button></div>
  <div class="actions"><button id="trennen">Code in diesem Tab vergessen</button><button id="delCloud" class="loeschen">Gesicherte Abschrift tilgen</button></div>`:''}
  <button class="${aktiv?'entry':'primary'}" id="anlegen">${aktiv?'Als neue Kopie mit eigenem Code sichern':'Abschrift sichern und Code erhalten'}</button>
  <hr><label>Mit vorhandenem Code laden<input type="password" id="eingabe" placeholder="W1-…" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
  <button class="primary" id="holen">Spielstand abrufen</button><p id="syncFehler" role="alert"></p>
  <button class="loeschen" onclick="resetDialog()">Spielstand auf diesem Gerät tilgen</button>`)
  ui('syncInfo').textContent=info
  if(aktiv){
   codeAnzeigen()
   ui('trennen').onclick=()=>{verbinden(null);oeffnen('Code vergessen. Die gesicherte Abschrift bleibt erhalten.')}
   bind('aktuell',()=>sichern(false))
   ui('delCloud').onclick=()=>{
    modal('<h2>Gesicherte Abschrift tilgen?</h2><p>Dein Spielcode verliert seine Gültigkeit. Die lokale Fassung bleibt erhalten.</p><button onclick="Speicher.oeffnen()">Abbrechen</button><button class="loeschen" id="weg">Ja, gesicherte Abschrift tilgen</button><p role="alert" id="syncFehler"></p>')
    bind('weg',entfernen)
   }
  }
  bind('anlegen',()=>sichern(true))
  bind('holen',laden)
 }
 function bind(id,fn){
  ui(id).onclick=async()=>{
   const popup=$('dialog')
   const buttons=[...popup.querySelectorAll('button')]
   buttons.forEach(el=>el.disabled=true)
   const wait=ui('syncFehler');wait.textContent='Bitte warten …'
   const halt=e=>e.preventDefault()
   popup.addEventListener('cancel',halt)
   try{await fn()}catch(e){wait.textContent=e instanceof TypeError?'Keine Verbindung. Der lokale Stand bleibt erhalten.':e.message}
   finally{buttons.forEach(el=>el.disabled=false);popup.removeEventListener('cancel',halt)}
  }
 }
 return {oeffnen,vorReset,trennen:()=>verbinden(null)}
})()

// Beim Zurückblättern darf eine ältere Seite den anderen Spielteil nicht überschreiben.
let standBeimVerlassen
window.addEventListener('pagehide',()=>{standBeimVerlassen=localStorage.getItem(key)})
window.addEventListener('pageshow',e=>{
 if(e.persisted&&standBeimVerlassen!==localStorage.getItem(key))location.reload()
})
