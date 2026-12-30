function auszug(t,k){
 return k===2?'':k===1?saetze(t)[0]+' […]':t
}
function ausgabe(){
 return {titel:state.titel?.trim()||'Wilhelms Briefe an Werther',vorwort:state.preface?.trim()||'',briefe:sent().filter(i=>data(i).cut!==2).map(i=>{
  const a=data(i)
  return {kopf:date(i)+' · Blatt '+(i+1),text:auszug(a.text,a.cut),zitat:a.beleg||briefe[i][2][a.mark],stimme:a.voice}
 })}
}
function edition(){
 modal(`<b>Rollenwechsel · Herausgabe</b><h2>Der Fund im doppelten Boden</h2>
 <p>Ein Bündel fällt aus der Mappe. Wilhelms Antworten! Wie soll die Nachwelt seine Freundschaft mit Werther lesen?</p>
 <details><summary>Wer ist der Herausgeber?</summary><p>Goethe erfindet einen Sammler, der für die Echtheit der Briefe einsteht. Gegen Ende ergänzt er die Briefe durch seinen Bericht. Schon in der Vorrede lenkt er deine Gefühle.</p><blockquote>${escapeHTML(vorrede.join(' '))}</blockquote><button onclick="render(83)">Zum Herausgeberbericht →</button></details>
 <label>Titel der Ausgabe<input id="buchtitel" maxlength="100" placeholder="Wilhelms Briefe an Werther"></label>
 <label>Deine Vorrede<textarea id="vorrede" placeholder="Was habe ich ausgewählt, was weggelassen und warum?"></textarea></label>
 <h3>Wilhelms Blätter</h3>
 <details open><summary>Auswahl bearbeiten · ${done()} versiegelt</summary>${sent().map(i=>`<div class="korrektur"><label>${date(i)} · Blatt ${i+1}<select onchange="data(${i}).cut=this.selectedIndex;save();preview()">${['Vollständig drucken','Nur den ersten Satz zeigen','Zurückhalten'].map((x,j)=>`<option ${(data(i).cut||0)===j?'selected':''}>${x}</option>`).join('')}</select></label><details><summary>Antwort lesen</summary>${escapeHTML(data(i).text)}</details></div>`).join('')||'Versiegle zunächst eine Antwort.'}</details>
 <p id="anzahl" class="mini"></p>
 <div class="actions"><button id="druck" onclick="window.print()">Drucken</button><button class="primary" id="pdf">PDF speichern ↓</button></div>
 <small id="pdfStatus" role="status"></small>
 <small>Falls eine Vorschau erscheint, nutze «Teilen» und «In Dateien sichern» oder den Pfeil zum Herunterladen. Enthalten sind deine Vorrede, ausgewählte Originalstellen und freigegebene Antworten.</small>
 <hr><p><a href="teil3.html">Teil III · Briefstimmen – zur Schreibwerkstatt →</a></p><b>Vorschau</b><div id="preview"></div>`)
 for(const [id,feld] of [['buchtitel','titel'],['vorrede','preface']]){
  const input=ui(id)
  input.value=state[feld]||''
  input.oninput=()=>{state[feld]=input.value;save();preview()}
 }
 ui('pdf').onclick=()=>pdfSpeichern(ausgabe())
 preview()
}
function preview(){
 const a=ausgabe(),kurz=sent().filter(i=>data(i).cut===1).length
 ui('anzahl').textContent=done()?`${a.briefe.length-kurz} vollständig · ${kurz} gekürzt · ${done()-a.briefe.length} zurückgehalten`:'Versiegle eine Antwort, um deine Ausgabe zu beginnen.'
 ui('druck').disabled=ui('pdf').disabled=!(a.briefe.length||a.vorwort)
 ui('pdfStatus').textContent=''
 ui('preview').innerHTML='<h2>'+escapeHTML(a.titel)+'</h2>'+(a.vorwort?'<h3>Vorrede</h3><p>'+escapeHTML(a.vorwort)+'</p>':'')+a.briefe.map(x=>'<h3>'+x.kopf+'</h3>'+(x.zitat?'<blockquote>'+escapeHTML(zitatText(x))+'</blockquote>':'')+'<p>'+escapeHTML(x.text)+'</p>').join('')
 ui('print').innerHTML=ui('preview').innerHTML
}
function zitatText(x){return '«'+x.zitat+'»'+(x.stimme?' — zugeschrieben an '+x.stimme:'')}
async function pdfSpeichern(a,status='pdfStatus',name='Wilhelms-Briefe.pdf'){
 const info=ui(status)
 info.textContent='PDF wird gesetzt …'
 try{
  const {PDFDocument,StandardFonts,rgb}=PDFLib
  const doc=await PDFDocument.create()
  doc.setTitle(a.titel)
  const [normal,fett,kursiv]=await Promise.all([StandardFonts.TimesRoman,StandardFonts.TimesRomanBold,StandardFonts.TimesRomanItalic].map(x=>doc.embedFont(x)))
  const rot=rgb(.53,.19,.11),tinte=rgb(.1,.18,.17)
  let page,y
  function seite(){
   page=doc.addPage([595,842])
   page.drawText('WERTHERS BRIEFE     /     EIGENE AUSGABE',{x:60,y:790,font:fett,size:10,color:rot})
   page.drawLine({start:{x:60,y:779},end:{x:535,y:779},color:rot,thickness:.6})
   page.drawText(String(doc.getPageCount()),{x:292,y:36,font:normal,size:11,color:tinte})
   y=742
  }
  function absatz(text,font=normal,size=13,color=tinte,x=60){
   const max=535-x
   function zeile(s){
    if(y<65)seite()
    page.drawText(s,{font,size,color,x,y})
    y-=size*1.4
   }
   for(const line of text.normalize('NFC').split(/\r?\n/)){
    let current=''
    for(const wort of line.trim().split(/\s+/)){
     if(current&&font.widthOfTextAtSize(current+' '+wort,size)>max){zeile(current);current=''}
     if(current)current+=' '
     for(const buchstabe of wort){
      if(font.widthOfTextAtSize(current+buchstabe,size)>max){zeile(current);current=''}
      current+=buchstabe
     }
    }
    zeile(current)
   }
   y-=12
  }
  seite()
  absatz(a.titel,fett,26)
  if(a.vorwort){absatz('Vorrede',fett,15,rot);absatz(a.vorwort)}
  for(const x of a.briefe){
   if(y<205)seite()
   absatz(x.kopf,fett,16,rot)
   if(x.zitat)absatz(zitatText(x),kursiv,12,tinte,78)
   absatz(x.text)
  }
  const url=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}))
  const link=document.createElement('a')
  link.href=url;link.download=name;link.textContent='PDF erneut öffnen ↓';link.target='_blank';link.rel='noopener'
  info.replaceChildren(link);link.click()
  setTimeout(()=>{URL.revokeObjectURL(url);link.remove()},300000)
 }catch(e){
  info.textContent='PDF konnte nicht gesetzt werden. Nutze den Druckdialog für Sonderzeichen.'
  if(status==='probeStatus')return
  const alt=document.createElement('button')
  alt.textContent='Drucken / als PDF sichern';alt.onclick=()=>window.print();info.append(alt)
 }
}
function resetDialog(){
 modal(`<b>Spielstand in diesem Browser</b><h2>Was möchtest du tilgen?</h2>
 <p>Du hast ${done()} Antworten versiegelt. Eine bereits gesicherte Abschrift bleibt unverändert. Sichere vorher deinen Spielcode.</p>
 <button class="entry" onclick="bestaetigen(false)">Dieses Blatt · ${date(n)} tilgen</button>
 <button class="entry" onclick="Speicher.vorReset()">Gesamtes Spiel neu beginnen</button>
 <button onclick="$('dialog').close()">Abbrechen</button>`)
}
function bestaetigen(alles){
 modal(`<b>Letzte Rückfrage</b><h2>${alles?'Spielstand auf diesem Gerät tilgen?':'Blatt '+(n+1)+' tilgen?'}</h2>
 <p>${alles?'Du tilgst alle Entwürfe, Antworten, Markierungen, Hörnotizen und deine Ausgabe samt Vorrede sowie die Schreibversuche aus Teil III in diesem Browser. Online gesicherte Spielstände bleiben erhalten. Dein Spielcode wird in diesem Tab vergessen. Die Anleitung startet erneut.':'Auf diesem Blatt gehen Entwurf, Antwort, Siegel, Markierung, Druckauswahl und Hörnotizen verloren. Alle anderen Blätter bleiben erhalten.'} Das lässt sich nicht rückgängig machen.</p>
 ${ausgabe().briefe.length||state.preface?'<button class="pdfLink" onclick="pdfSpeichern(ausgabe())">Vorher aktuelle Ausgabe als PDF sichern ↓</button><small id="pdfStatus" role="status"></small><p class="mini">Die PDF enthält nur die gesetzte Ausgabe. Entwürfe und zurückgehaltene Briefe fehlen darin.</p>':''}
 <div class="actions"><button class="primary" onclick="$('dialog').close()">Abbrechen</button><button class="loeschen" id="entfernen">${alles?'Ja, hier alles tilgen':'Ja, dieses Blatt tilgen'}</button></div>`)
 ui('entfernen').onclick=()=>{
  if(alles){
   Speicher.trennen();localStorage.removeItem(key);localStorage.removeItem(tourKey);location.reload()
  }else{
   delete state.letters[n];render(n)
  }
 }
}
