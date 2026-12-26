/* The played hand is the score. One card = one quarter, one turn = one bar.
 * The same event list drives the attack, field journal and type-1 MIDI export.
 * Times here use musical quarters. Neither input speed nor the device clock
 * changes a saved note. */
const Folio=(()=>{
 'use strict'
 const roots=[48,50,43,45],scale=[0,2,4,5,7,9,11]
 const pitch=(a,d)=>roots[a]+12*Math.floor(d/7)+scale[(d%7+7)%7]
 const bpm=[124,114,150,103,112]
 const voices=[['organ','organ'],['horn','cello'],['piano','piano'],['felt','felt'],['harp','bow']]
 const programs=[[19,19],[60,42],[0,0],[0,0],[46,48]]
 const chordNames=[
   ['C','Dm','Em','F','G7','Am','B°'],['D','Em','F♯m','G','A7','Bm','C♯°'],
   ['G','Am','Bm','C','D7','Em','F♯°'],['A','Bm','C♯m','D','E7','F♯m','G♯°']
 ]
 const label=(act,r)=>chordNames[act][(r-1)%7]
 function valid(bar){
   return !!bar&&Number.isInteger(bar.act)&&bar.act>=0&&bar.act<=3&&
    Number.isInteger(bar.battle)&&bar.battle>=0&&bar.battle<=15&&Number.isInteger(bar.turn)&&bar.turn>0&&
    Number.isInteger(bar.hit)&&bar.hit>=0&&Array.isArray(bar.notes)&&bar.notes.length>0&&bar.notes.length<=4&&
    bar.notes.every(p=>Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&p[0]>=1&&p[0]<=13&&Number.isInteger(p[1])&&p[1]>=0&&p[1]<4)
 }
 function part(bar,hero){
   const out=[]
   const push=(staff,at,dur,n,v,pan=0)=>{
     if(at>=4)return
     out.push({staff,at,dur:Math.min(dur,4-at),n,v:Math.min(1,v*(bar.finale?1.12:1)),pan,kind:voices[hero][staff]})
   }
   bar.notes.forEach(([r,suit],i)=>{
     const d=(r-1)%7,tone=x=>pitch(bar.act,d+x)
     const bass=tone(-7)<34?tone(0):tone(-7)
     const line=tone(r>7?14:7), last=i===bar.notes.length-1
     const tail=last?4-i:.93, span=last?Math.min(tail,2.1):.85
     const attack=(suit===1?.96:suit===0?.83:.88)*(i===0?1.06:1)
     if(hero===0){
       // Echo the subject a half beat later in the lower manual.
       push(0,i,span,line,attack,-.27)
       push(1,i,.92,bass,.74,.16)
       push(1,i+.06,.83,tone(2),.50,.09)
       push(1,i+.47,Math.min(span,.88),tone(4),.75,.35)
     }else if(hero===1){
       push(0,i,last?span:.55,line,attack,.15)
       push(0,i+.03,.62,tone(2),.49,.04)
       push(1,i,span,bass,.90,-.26)
       push(1,i+.08,.67,tone(4),.66,-.12)
       if(i%2||last)push(1,i+.63,.27,bass,.47,-.17)
     }else if(hero===2){
       // Octave lead and broken chords keep an ascending run audible.
       push(0,i,.86,line,attack,.23)
       push(1,i,.73,bass,.74,-.27)
       push(0,i+.19,.45,tone(2),.58,-.13)
       push(0,i+.39,.42,tone(4),.71,.06)
       push(0,i+.66,.5,tone(7),.76,.32)
     }else if(hero===3){
       push(0,i,span+.33,line,attack,.24)
       push(1,i,.89,bass,.87,-.25)
       push(1,i+.31,span*.73,tone(4),.69,-.09)
       push(1,i+.63,span*.75,tone(9),.58,.04)
       if(last&&tail>1)push(0,i+1.09,tail-.99,tone(11),.55,.29)
     }else{
       push(0,i,span+.37,line,attack,.2)
       push(1,i,span,bass,.75,-.31)
       push(0,i+.14,.92,tone(4),.66,-.32)
       push(0,i+.34,.86,tone(9),.65,.05)
       push(0,i+.56,.89,tone(11),.59,.36)
     }
     if(d===4)push(1,i+.11,.76,tone(6),.53,.06)
     if(last&&bar.finale)push(0,i+.63,tail-.63,tone(14),.85,.4)
   })
   return out.sort((a,b)=>a.at-b.at)
 }
 // Each track is time-sorted, with a note-off preceding the next note-on at a
 // shared tick. Adjacent equal pitches cannot silence one another in a DAW.
 const textBytes=str=>Array.from(new TextEncoder().encode(str))
 const u32=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255]
 function vlq(n){
   const out=[n&127]
   while(n>>>=7)out.unshift((n&127)|128)
   return out
 }
 const meta=(kind,str)=>{const b=textBytes(str);return [255,kind,...vlq(b.length),...b]}
 function track(events,total){
   let pos=0
   const b=[]
   events.sort((a,c)=>a[0]-c[0]||a[1]-c[1])
   for(const [tick,,msg] of events){
     b.push(...vlq(tick-pos),...msg)
     pos=tick
   }
   b.push(...vlq(total-pos),255,47,0)
   return [...textBytes('MTrk'),...u32(b.length),...b]
 }
 function midi(bars,hero){
   if(!bars.length||!bars.every(valid)||!voices[hero])throw Error('無法匯出樂句')
   const ppq=480,total=bars.length*4*ppq,us=Math.round(60000000/bpm[hero])
   const groups=[[[0,0,meta(3,'Chord SAGA')],[0,0,[255,81,3,...u32(us).slice(1)]],[0,0,[255,88,4,4,2,24,8]]]]
   const notes=[[],[]]
   for(let ch=0;ch<2;ch++)groups.push([
     [0,0,meta(3,(ch?'Answer':'Subject')+' / '+voices[hero][ch])],
     [0,0,[192+ch,programs[hero][ch]]]
   ])
   bars.forEach((bar,i)=>{
     const start=i*4*ppq
     if(!i||bar.act!==bars[i-1].act)groups[0].push([start,1,[255,89,2,[0,2,1,3][bar.act],0]])
     if(!i||bar.battle!==bars[i-1].battle)groups[0].push([start,1,meta(6,'Movement '+(bar.act+1)+' / '+(bar.battle+1))])
     for(const e of part(bar,hero)){
       const at=start+Math.round(e.at*ppq)
       notes[e.staff].push({at,end:Math.min(total,at+Math.round(e.dur*ppq)),n:e.n,v:Math.round(106*e.v)})
     }
   })
   for(let ch=0;ch<2;ch++){
     const last=new Map(),data=groups[ch+1]
     for(const note of notes[ch]){
       const prev=last.get(note.n)
       if(prev&&prev.at===note.at){prev.v=Math.max(prev.v,note.v);prev.end=Math.max(prev.end,note.end);note.end=note.at;continue}
       if(prev&&prev.end>note.at)prev.end=note.at
       last.set(note.n,note)
     }
     for(const {at,end,n,v} of notes[ch]){
       if(at>=end)continue
       data.push([at,2,[144+ch,n,v]],[end,1,[128+ch,n,0]])
     }
   }
   return Uint8Array.from([...textBytes('MThd'),0,0,0,6,0,1,0,3,1,224,...groups.flatMap(g=>track(g,total))])
 }
 // Keep a single playable personal best per composer. Replays survive
 // starting a new campaign. No user data or recordings leave the browser.
 function better(old,fresh){
   if(!old)return fresh
   if(!fresh)return old
   if(fresh.wins!==old.wins)return fresh.wins>old.wins?fresh:old
   if(!!fresh.hard!==!!old.hard)return fresh.hard?fresh:old
   return fresh.score.length<old.score.length?fresh:old
 }
 function album(records){
   if(!records||typeof records!=='object')return {}
   const good={}
   for(let i=0;i<5;i++){
     const r=records[i]
     if(!r||r.maestro!==i||!Number.isInteger(r.seed)||!Number.isInteger(r.wins)||r.wins<1||r.wins>16||
        !Array.isArray(r.score)||!r.score.length||r.score.length>384||!r.score.every(valid))continue
     good[i]=r
   }
   return good
 }
 function record(records,s){
   const i=s.maestro
   if(!voices[i]||!s.score?.length||!s.wins)return
   const entry={maestro:i,seed:s.seed,wins:s.wins,hard:s.hard,score:s.score.slice()}
   records[i]=better(records[i],entry)
 }
 return {valid,pitch,bpm,label,part,midi,better,album,record}
})()
if(typeof module!=='undefined')module.exports=Folio
