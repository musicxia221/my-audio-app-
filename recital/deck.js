(() => {
'use strict'
const rate=44100, codec='audio/mp4; codecs="mp4a.40.2"'
function at(piece,t){
  const next=piece.times.findIndex(v=>v>t*rate)
  return next===-1?piece.times.length-2:Math.max(0,next-1)
}
const stamp=(piece,i)=>piece.times[i]/rate
function fragments(piece,signal){
  const cache=new Map()
  async function read(i){
    const url='listen/'+piece.id+'/'+String(i).padStart(2,'0')+'.m4s'
    for(let pass=0;;pass++){
      if(signal.aborted)throw new DOMException('Stopped','AbortError')
      const ctrl=new AbortController()
      const stop=()=>ctrl.abort()
      signal.addEventListener('abort',stop,{once:true})
      const timer=setTimeout(stop,13000)
      try{
        const response=await fetch(url,{signal:ctrl.signal,cache:pass?'reload':'default'})
        if(!response.ok)throw new Error('Audio '+response.status)
        const data=await response.arrayBuffer(),view=new DataView(data)
        const m=view.getUint32(0),end=m+view.getUint32(m)
        if(view.getUint32(4)!==0x6d6f6f66 || view.getUint32(m+4)!==0x6d646174 ||
          view.getUint32(end+4)!==0x66726565 || end+view.getUint32(end)!==data.byteLength)throw new Error('Audio data')
        return {data,m,end}
      }catch(e){
        if(signal.aborted || pass>=2)throw e
        await new Promise(resolve=>setTimeout(resolve,250*(pass+1)))
      }finally{clearTimeout(timer);signal.removeEventListener('abort',stop)}
    }
  }
  return function(i){
    if(!cache.has(i)){
      const job=read(i).catch(err=>{if(cache.get(i)===job)cache.delete(i);throw err})
      cache.set(i,job)
      if(cache.size>5)cache.delete(cache.keys().next().value)
    }
    return cache.get(i)
  }
}
class Player extends EventTarget{
  constructor(el){
    super()
    this.el=el
    this.native=!!window.MediaSource?.isTypeSupported?.(codec)
    this.paused=true
    this.ended=false
    this.error=null
    this.level=.9
    this.silent=false
    this.position=0
    this.serial=0
    this.volume=this.level
    if(this.native)this.listen()
    else el.hidden=true
  }
  emit(name){this.dispatchEvent(new Event(name))}
  apply(){
    if(this.native){
      this.el.volume=this.level
      this.el.muted=this.silent
    }
    if(this.gain)this.gain.gain.value=this.silent?0:this.level
    this.emit('volumechange')
  }
  get muted(){return this.silent}
  set muted(m){this.silent=m;this.apply()}
  get volume(){return this.level}
  set volume(v){this.level=v;this.apply()}
  get currentTime(){
    if(this.native)return this.target??this.el.currentTime??0
    if(this.offset==null)return this.position
    return Math.max(this.position,Math.min(this.until,this.ctx.currentTime-this.offset))
  }
  set currentTime(t){
    this.ended=false
    if(!this.native){
      this.stopNodes()
      this.position=t
      if(!this.paused)this.schedule()
      this.emit('seeked')
      return
    }
    this.target=t
    this.locate()
    this.fill?.()
  }
  get seeking(){return this.native?(this.target!=null || this.el.seeking):false}
  get readyState(){return this.native?this.el.readyState:(this.offset!=null?4:1)}
  set(piece,t=0){
    this.abort?.abort()
    this.pause()
    this.abort=new AbortController()
    this.piece=piece
    this.fragment=fragments(piece,this.abort.signal)
    this.error=null
    this.ended=false
    this.position=t
    this.target=t
    if(this.native)this.attach()
    else this.decoded=new Map()
  }
  fail(e){
    if(this.error)return
    this.error=e||new Error('Playback')
    this.pause()
    this.emit('error')
  }
  async play(){
    if(this.error)throw this.error
    this.ended=false
    this.paused=false
    if(this.native){
      this.fill?.()
      return this.el.play()
    }
    if(!this.ctx){
      const Context=window.AudioContext||window.webkitAudioContext
      try{this.ctx=new Context({sampleRate:rate})}catch{this.ctx=new Context()}
      this.gain=this.ctx.createGain()
      this.gain.connect(this.ctx.destination)
      this.apply()
    }
    const active=this.abort
    await this.ctx.resume()
    if(active===this.abort && !this.paused && this.offset==null)this.schedule()
  }
  pause(){
    const wasPlaying=!this.paused
    this.paused=true
    if(this.native)this.el.pause()
    else{
      this.position=this.currentTime
      this.stopNodes()
    }
    if(wasPlaying)this.emit('pause')
  }
  locate(){
    if(this.target==null||!this.el.readyState)return
    const target=this.target
    try{
      if(this.el.currentTime!==target)this.el.currentTime=target
      this.target=null
    }catch{this.target=target}
  }
  listen(){
    const a=this.el
    a.addEventListener('loadedmetadata',()=>{this.locate();this.fill?.()})
    for(const name of ['timeupdate','seeking','seeked','waiting','playing','pause','ended','error']){
      a.addEventListener(name,()=>{
        if(!this.piece || this.error)return
        if(name==='error'){if(a.error&&a.error.code!==1)this.fail(a.error);return}
        if(name==='ended'){
          if(!a.ended)return
          this.paused=this.ended=true
        }else if(name==='pause'){
          if(!a.paused||a.ended||this.paused)return
          this.paused=true
        }else if(name==='playing'){
          if(a.paused)return
          this.paused=false
          this.ended=false
        }
        if(['playing','timeupdate','waiting','seeked','seeking'].includes(name))this.fill?.()
        this.emit(name)
      })
    }
  }
  attach(){
    const a=this.el,ms=new MediaSource(),signal=this.abort.signal
    const piece=this.piece,last=piece.times.length-2,source=this.fragment
    const url=URL.createObjectURL(ms)
    let buffer,task=null
    const filled=new Set()
    const pump=()=>{
      if(signal.aborted||!buffer||buffer.updating||this.error||ms.readyState==='closed')return
      const t=this.currentTime
      const current=at(piece,t)
      if(!this.seeking && current>3 && buffer.buffered.length && buffer.buffered.start(0)<stamp(piece,current-3)-.1){
        try{
          buffer.remove(0,stamp(piece,current-2)-.003)
          for(let i of filled)if(i<current-2)filled.delete(i)
          return
        }catch{}
      }
      const ahead=this.paused?0:2
      let i=current
      if(i>0 && t-stamp(piece,i)<.14 && !filled.has(i-1))i--
      while(i<=Math.min(last,current+ahead)&&filled.has(i))i++
      if(i>Math.min(last,current+ahead)){
        if(filled.has(last) && current===last && ms.readyState==='open'){
          try{ms.endOfStream()}catch{}
        }
        return
      }
      if(task===i)return
      task=i
      source(i).then(({data,end})=>{
        if(signal.aborted||task!==i||this.error)return
        task=null
        if(buffer.updating)return
        buffer.appendBuffer(new Uint8Array(data,0,end))
        filled.add(i)
      }).catch(e=>{if(!signal.aborted&&(task===i||task===null))this.fail(e)})
    }
    this.fill=pump
    signal.addEventListener('abort',()=>{this.fill=null;URL.revokeObjectURL(url)},{once:true})
    ms.addEventListener('sourceopen',()=>{
      if(signal.aborted)return
      try{
        buffer=ms.addSourceBuffer(codec)
        ms.duration=piece.length
        buffer.addEventListener('updateend',pump)
        buffer.addEventListener('error',()=>{if(!signal.aborted)this.fail(new Error('Media data'))})
        buffer.appendBuffer(Uint8Array.from(atob(piece.init),c=>c.charCodeAt(0)))
      }catch(e){this.fail(e)}
    },{once:true})
    a.src=url
    a.load()
  }
  stopNodes(){
    ++this.serial
    this.offset=null
    this.until=null
    for(const node of this.nodes||[]){
      node.onended=null
      try{node.stop()}catch{}
      node.disconnect()
    }
    this.nodes=new Set()
    clearInterval(this.pulse)
  }
  decode(i){
    if(this.decoded.has(i))return this.decoded.get(i)
    const ctx=this.ctx
    const work=this.fragment(i).then(async({data,m,end})=>{
      const start=end+12,cut=start+new DataView(data).getUint32(end+8)
      const buf=await new Blob([data.slice(start,cut),data.slice(m+8,end),data.slice(cut)],{type:'audio/mp4'}).arrayBuffer()
      return ctx.decodeAudioData(buf)
    })
    this.decoded.set(i,work)
    if(this.decoded.size>4)this.decoded.delete(this.decoded.keys().next().value)
    return work
  }
  schedule(){
    const key=++this.serial,ctx=this.ctx,piece=this.piece,last=piece.times.length-2
    let index=at(piece,this.position),loading=false
    const active=()=>key===this.serial&&!this.paused
    this.emit('waiting')
    clearInterval(this.pulse)
    this.pulse=setInterval(()=>{if(active())this.emit('timeupdate')},250)
    const plan=async()=>{
      if(!active()||loading||index>last||this.nodes.size>=3)return
      loading=true
      const i=index++,start=stamp(piece,i),end=stamp(piece,i+1)
      try{
        const buf=await this.decode(i)
        if(!active())return
        const initial=this.offset==null
        const t=Math.max(start,this.position)
        if(initial)this.offset=ctx.currentTime+.025-t
        this.until=end
        const node=ctx.createBufferSource()
        node.buffer=buf
        node.connect(this.gain)
        this.nodes.add(node)
        node.onended=()=>{
          if(!active())return
          this.nodes.delete(node)
          node.disconnect()
          if(i===last){
            this.position=piece.length
            this.stopNodes()
            this.paused=this.ended=true
            this.emit('ended')
            return
          }
          if(!this.nodes.size){
            this.position=end
            this.offset=null
            this.emit('waiting')
          }
          plan()
        }
        const lead=buf.duration>=(end-start)+1023/rate?1024/rate:0
        node.start(this.offset+t,lead+t-start,Math.max(.00001,end-t))
        if(initial)this.emit('playing')
        loading=false
        plan()
      }catch(e){if(active())this.fail(e)}
    }
    plan()
  }
}
window.RecitalPlayer=Player
})()
