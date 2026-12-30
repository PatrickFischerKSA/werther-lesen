// Nur über #drehprobe aktiv. Entwurf und Messungen bleiben im Arbeitsspeicher.
export function start(){
 const q=s=>document.querySelector(s),feld=q('#probeText'),weg=q('#probeWeg')
 if(!feld||!weg)return
 const lesen=q('#probeLesen')
 const anleitung=document.createElement('div')
 weg.hidden=true
 weg.before(anleitung)
 anleitung.innerHTML='<h2>Drehprobe</h2><p>Beginne im Hochformat. Lass die Tastatur offen und drehe das Handy viermal abwechselnd ins Quer- und Hochformat. Warte jedes Mal drei Sekunden. Tippe währenddessen nichts.</p><button>Mit Probesatz starten →</button>'
 anleitung.querySelector('button').onclick=()=>{
  anleitung.remove()
  lesen.click()
  q('#probeZurFeder').click()
  feld.value+=' Ihre Hände lagen an der Rinde.'
  q('#probeRinde').click()
  feld.setSelectionRange(feld.value.length,feld.value.length)
  const text=feld.value,cursor=feld.selectionStart,v=window.visualViewport
  const fehler=new Set(),messungen=[]
  const teile={'Anleitung':'#probeZurueck','Fundstelle':'#probeLesen','Vergleich':'#probeVergleich','Schliessen':'#close','Entwurf':'#probeText','Hinweis':'.federfrage'}
  function messen(){
   const quer=innerWidth>innerHeight
   if(messungen.length&&messungen.at(-1).quer===quer)return
   if(feld.value!==text)fehler.add('Entwurf verändert')
   if(feld.selectionStart!==cursor||feld.selectionEnd!==cursor)fehler.add('Schreibposition verschoben')
   if(document.activeElement!==feld)fehler.add('Schreibfeld nicht mehr aktiv')
   if(innerHeight-v.height<=60)fehler.add('Tastatur nicht durchgehend nachweisbar')
   const rects=[]
   for(const [name,selector] of Object.entries(teile)){
    const el=q(selector),r=el.getBoundingClientRect()
    if(!r.height||!r.width||r.top<v.offsetTop-1||r.bottom>v.offsetTop+v.height+1||
       r.left<v.offsetLeft-1||r.right>v.offsetLeft+v.width+1||
       !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||
       rects.some(b=>r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top))
     fehler.add(name+' nicht vollständig sichtbar')
    rects.push(r)
   }
   messungen.push({quer,hoehe:Math.round(v.height)})
   if(messungen.length===5)bericht()
  }
  function bericht(){
   clearInterval(timer)
   feld.blur()
   const ort=q('#probenblatt')
   ort.replaceChildren()
   const zeile=(tag,text)=>{
    const el=document.createElement(tag)
    el.textContent=text
    ort.append(el)
    return el
   }
   zeile('h2',fehler.size?'Drehprobe mit Hinweisen':'Drehprobe bestanden')
   zeile('p','Vier Wechsel · sichtbare Höhe in Pixeln · '+messungen.map(m=>(m.quer?'Q ':'H ')+m.hoehe).join(' · '))
   zeile('p',fehler.size?[...fehler].join(' · '):'Text und Schreibposition blieben erhalten. Hinweis, Schreibfeld und alle vier Knöpfe waren bei jeder Messung sichtbar.')
   zeile('button','Erneut prüfen').onclick=()=>location.reload()
  }
  let letzteBreite=innerWidth,seit=performance.now()
  const timer=setInterval(()=>{
   if(!feld.isConnected||!q('dialog').open||q('#probenblatt').hidden||!q('#probeGegenueber').hidden){clearInterval(timer);return}
   if(innerWidth!==letzteBreite){letzteBreite=innerWidth;seit=performance.now()}
   if(performance.now()-seit>=1100)messen()
  },150)
 }
}
