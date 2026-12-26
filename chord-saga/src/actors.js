/* Original 40 × 48 character cels. Solid pixel contours, separate dress, hair,
   instrument, sleeve and leg layers. Animation changes each limb's pose. */
const Actors=(()=>{
 'use strict'
 const dyes=[
   ['#072338','#103b45','#176359','#209676','#72cc9d','#b7f2bf'],
   ['#300f23','#601836','#98283d','#d7483a','#f87844','#ffc171'],
   ['#121b41','#1d3264','#244584','#3479ac','#61bcce','#b4ebed'],
   ['#2c1b42','#49245a','#713b83','#a35caa','#d29bd8','#f0c5e7']
 ]
 const ink='#171527',brass='#75422a',ochre='#bc7131',gold='#ffbb55',light='#ffed98',snow='#fff5d3',cream='#e8ceb0'
 const night=['#161322','#241d31','#36283b','#52384b','#785062']
 const silver=['#202439','#454976','#8384a4','#c8c4da','#fff3e8']
 const skin=['#9d4837','#d5784d','#f7b777','#ffdb99','#fff3ba']
 const cells=new Map()
 function sheet(w,h){
   const cv=document.createElement('canvas')
   cv.width=w;cv.height=h
   const g=cv.getContext('2d',{willReadFrequently:false})
   g.imageSmoothingEnabled=false
   return [cv,g]
 }
 function brush(g){
   function rect(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function line(c,x,y,X,Y,n=1){
     const len=Math.max(Math.abs(x-X),Math.abs(y-Y))||1
     for(let i=0;i<=len;i++)rect(c,Math.round(x+(X-x)*i/len),Math.round(y+(Y-y)*i/len),n,n)
   }
   function oval(c,x,y,a,b){
     for(let j=-b;j<=b;j++){
       const width=Math.floor(a*Math.sqrt(1-j*j/((b+.35)*(b+.35)))+.18)
       rect(c,x-width,y+j,width*2+1)
     }
   }
   function poly(c,...points){
     const ys=points.filter((_,i)=>i%2)
     for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
       const cross=[]
       for(let i=0;i<points.length;i+=2){
         const k=(i+2)%points.length
         const x=points[i],Y=points[i+1],dx=points[k]-x,dy=points[k+1]-Y
         if((Y>y)!==(Y+dy>y))cross.push(Math.round(x+dx*(y-Y)/dy))
       }
       cross.sort((a,b)=>a-b)
       for(let i=0;i<cross.length;i+=2)rect(c,cross[i],y,cross[i+1]-cross[i]+1,1)
     }
   }
   return {r:rect,l:line,o:oval,p:poly}
 }
 function body(role,look,dir,pose=0,blink=false){
   const id=[role,...look,dir,pose,+blink].join('.')
   if(cells.has(id))return cells.get(id)
   const [cv,g]=sheet(40,48),{r,l,o,p}=brush(g)
   const [coat,tint]=look,D=dyes[tint]||dyes[0],H=role===2||role===3?silver:night
   const side=dir==='left'||dir==='right',back=dir==='up',drum=role===1,elder=role===3
   if(dir==='left'){g.translate(40,0);g.scale(-1,1)}
   const step=pose===1?1:pose===3?-1:0
   const sway=step*2,bob=step?1:0
   const scarf=role===0?'#de3c29':drum?'#ff6429':'#03d7d9'
   const c=side?22:20
   // Alternating cloth boots and gold-edged gaiters.
   for(const k of [-1,1]){
     const x=side?18+k*step*4:18+k*4,y=39+(side?0:step*k*2)
     r(ink,x-1,y-2,6,7);r(ink,x+(side?1:k<0?-2:0),y+2,6,3)
     r(brass,x,y,4,3);r(ochre,x,y,3,1);r('#403044',x,y+2,4,2)
     r(cream,x+(side?4:k<0?-1:3),y+3,2,1)
   }
   g.translate(0,-bob)
   // Train and scarf are blown behind the feet, not in front of the face.
   const tailX=side?2:4+sway
   p(D[0],15,20,25,22,29,31,32,40,23,39,17,42,7,40,11,34,tailX,37,5,30,11,26)
   p(D[2],14,23,20,23,13,37,8,39,12,31,tailX+2,34)
   l(gold,8,39,14,36);l(D[4],7,32,15,25)
   const fly=(x,y,f)=>{
     p(ink,x,y,x-4,y+5,x-9,y+6,x-13,y+11+f,x-14,y+7+f,x-10,y+3,x-5,y+2,x-3,y-1)
     l(scarf,x-1,y+1,x-9,y+4,2);l(scarf,x-9,y+4,x-13,y+8+f)
     l(light,x-3,y+1,x-6,y+2)
   }
   if(!back)fly(16,20,step)
   // Hair silhouette. The back view has its own braid and carries the instrument.
   if(!drum){
     p(H[0],11,13,27,10,30,20,29,25,33+sway,31,25,32,19,30,9,35,4+sway,33,8,29,9,21)
     p(H[1],12,14,27,12,27,25,31+sway,29,21,26,15,28,7+sway,32,11,24)
     l(H[3],11,21,10,27);l(H[2],10,27,7+sway,31)
   }
   // Flared tunic, pleats, woven silver borders, sash.
   const a=side?13:12,b=side?28:29
   p(ink,14,22,25,22,b,30,b+2,38,24,41,16,41,a-3,39,a,31)
   p(D[2],15,23,24,23,b-1,31,b,37,23,40,16,40,a-1,38,a+2,31)
   p(D[3],16,29,23,29,26+sway,38,19,40,12+sway,38)
   p(D[4],16,31,18,32,16+sway,38,13+sway,37)
   p(D[1],23,31,25,32,28,38,25,38)
   l(gold,a-1,37,18,39);l(gold,19,39,b,37)
   l(cream,18,31,19,37,2);l(gold,21,31,23,38)
   if(drum){
     r('#372738',13,24,15,10)
     for(let t=0;t<3;t++)for(let i=0;i<4;i++){
       const x=14+i*3+(t%2)
       r(t===1?brass:ochre,x,24+t*3,2,2);r(gold,x,24+t*3)
     }
   }else{
     p(cream,13,23,25,23,23,28,18,31)
     l(snow,14,23,19,28,2);l(D[1],25,22,17,31,2);l(light,25,22,18,30)
   }
   r(ink,13,30,14,3);r(scarf,14,30,12,2);r(gold,19,30,4,3);r(light,20,30,2,1)
   // The two sleeves swing independently of the leg cycle.
   function arm(k){
     const x=side?(k<0?16:26)+sway*k:20+k*8
     const y=26+(side?k*step:-k*step)
     const base=drum?10:8
     o(ink,x,y+3,4,5);o(drum?D[1]:cream,x,y+3,3,4)
     l(drum?D[3]:snow,x-2,y+1,x-2,y+4)
     r(ink,x-3,y+5,7,3);r(gold,x-2,y+5,5,1);r(D[2],x-2,y+6,5,1)
     r(ink,x-2,y+7,5,3);r(skin[2],x-1,y+7,3,2);r(skin[3],x-1,y+7,2)
     if(drum){
       o(ink,x,y,5,3);o(ochre,x,y,4,2);r(light,x-3,y-1,5)
       r(D[1],x-3,y+1,6);r(gold,x+1,y+1,2)
     }else{
       r(D[3],x-3,y+1,6);r(D[4],x-3,y,4);r(ochre,x-2,y+3,1)
     }
   }
   if(!side)arm(1)
   arm(-1)
   if(back){
     p(D[0],10,24,29,24,27,30,31,39,20,42,9,39,13,30)
     p(D[2],12,25,27,25,26,31,29,38,20,40,11,38,14,30)
     l(D[4],15,29,12,37);l(gold,11,38,20,40);l(gold,20,40,29,38)
   }
   // Distinct instruments at field scale: moon lute, red barrel drum, jade flute.
   if(!drum&&!elder&&role===0){
     const x=side?11:17,y=side?30:32
     l(ink,x,y-1,x+(side?-4:9),19,3);l(ochre,x+1,y-1,x+(side?-3:10),19)
     o(ink,x,y,6,6);o(ochre,x,y,5,5);o('#ffcf77',x,y,4,4)
     r(light,x-2,y-3,4);r(brass,x-2,y+1,4,1)
     l(cream,x,y+2,x+(side?-1:3),y-4);r('#a84128',x-2,y-1,2,2)
     r(gold,x-1,y-1)
   }else if(drum){
     const x=side?10:20,y=side?30:34
     o(ink,x,y+2,side?5:8,5);o('#8e282c',x,y+2,side?4:7,4)
     r(gold,x-3,y+5,7);r(ochre,x-2,y+6,5)
     o(ink,x,y-1,side?5:8,4);o(ochre,x,y-1,side?4:7,3);o(cream,x,y-1,side?3:6,2)
     r(snow,x-2,y-2,5)
     if(!back&&!side){
       l(ink,11,29,18,33,2);l(ink,28,28,22,33,2);l(gold,11,29,18,33);l(gold,28,28,22,33)
       r(snow,17,32,2,2);r(snow,22,32,2,2)
     }
   }else if(role===2){
     const a=side?10:9,b=side?15:31
     l(ink,a,35,b,24,3);l('#11655d',a+1,36,b+1,25,2);l('#7de8cd',a+1,35,b+1,24)
     for(const k of [0,.2,.5,.87,1])r(gold,Math.round(a+(b-a)*k),Math.round(35-k*11),2,2)
     l('#2f5089',a,37,a-1,41);r(light,a-1,40,2,2)
   }else{l(ink,32,20,32,43,2);l(gold,32,20,32,42);o(gold,32,18,2,2)}
   // Hair, head, cheeks and brows use independent front, side and back cuts.
   if(!coat){
     const bx=side?15:20
     o(ink,bx,7,6,5);o(H[1],bx,6,5,4)
     l(H[2],bx-4,5,bx,3,2);l(H[3],bx-1,4,bx+2,4)
     r(ochre,bx-5,8,11,2);r(gold,bx-4,8,8)
     if(side||drum){
       p(ink,bx-3,5,7,6,3,11,3+sway,18,2+sway,24,9+sway,20,10,13,bx,10)
       p(H[2],bx-3,6,8,7,5,11,5+sway,20,8+sway,17,9,12,bx-1,8)
       l(H[3],9,8,6,11);l(H[3],6,11,6+sway,15)
     }
   }
   o(ink,20,16,11,10);o(H[1],20,15,10,9)
   o(H[2],19,12,8,5);l(H[3],12,13,15,10,2);r(H[3],16,9,6)
   if(!back){
     const left=side?17:12,right=side?30:28
     p(skin[0],left,15,right,13,right+1,21,c+3,25,c-3,25,left,22)
     p(drum?skin[1]:skin[2],left,16,right,15,right,21,c+3,24,c-2,24,left+1,21)
     p(drum?skin[2]:skin[3],c-4,16,right,15,right,21,c+3,24,c-1,24,c-4,21)
     o(skin[1],left,20,1,2);r(skin[3],left,19)
     const eye=(x,delta)=>{
       r(ink,x-1,17,4,1)
       if(drum)r(ink,x+delta,18,2,1)
       if(blink)r(ink,x,20,3)
       else{
         r(snow,x-1,19,4,2);r(ink,x,18,2,4)
         r(role===2?'#28748b':'#81362b',x,20,2,1)
         r('#fff7ed',x,18);r(ink,x,21,2)
       }
       r('#ee976d',x-1,22,2)
     }
     if(side)eye(26,-1)
     else {eye(15,1);eye(23,-1)}
     r('#ab5344',side?28:19,23,2)
     if(drum){r('#774531',c-2,24,5);r('#874934',c-3,23);r('#874934',c+3,23)}
     if(elder){
       p(cream,13,21,19,23,26,21,22,28,19,30,15,27)
       r(snow,16,23,8,2);r(snow,18,26,3,2)
     }
     if(!drum){
       p(H[1],10,15,13,11,20,10,24,11,29,12,30,16,25,15,23,13,20,17,15,18,17,14,13,17,13,22,10,20)
       l(H[3],13,13,18,11);l(H[2],17,16,22,12)
       if(side){p(H[1],10,13,22,10,25,13,19,18,18,23,14,24,11,20);l(H[3],18,15,23,12)}
       r(gold,side?15:11,21,2,3);r(light,side?15:11,23)
       if(!side)r(gold,28,21,2,3)
     }
   }else{
     o(H[1],20,16,10,8)
     for(let i=0;i<4;i++)l(H[2],12+4*i,15,14+4*i,20)
     o(H[2],19,12,8,4);r(H[3],14,12,6)
     if(!drum&&coat===0){
       p(H[0],17,8,23,8,24,19,23+sway,26,25+sway,31,20+sway,34,16,27,17,18)
       l(H[2],19,9,20+sway,27,3);l(H[3],20,13,20+sway,25)
       r(gold,18+sway,27,5,2);r(scarf,19+sway,29,3,3)
     }
   }
   if(drum){
     r('#6a1f2e',10,12,20,4);r(scarf,11,12,18,2)
     r(gold,side?24:18,12,4,3);r(light,side?25:19,12,2)
     if(side||back)fly(15,13,step)
   }
   if(coat===1){
     p(ink,1,15,9,10,15,5,21,3,28,7,38,14,38,16,29,18,10,18,1,16)
     p(ochre,2,15,17,5,21,4,36,14,31,16,10,16)
     p('#f5c06c',4,14,19,4,25,11,28,15)
     for(let k=6;k<34;k+=5)l('#ad7132',19,6,k,14)
     r(brass,8,15,24,2);r(light,6,14,28)
     l(gold,14,8,20,5);r(D[3],12,10,16,2);r(D[4],13,10,8)
     l(scarf,32,15,33+sway,23);r(gold,32+sway,23,3,2)
   }else if(coat===2){
     const shadow=!back?D[1]:D[2]
     p(ink,7,23,8,12,11,7,18,3,23,3,30,8,32,16,32,25,28,27,25,24,27,18,23,13,19,12,14,16,13,24,10,27,6,27)
     p(D[3],8,22,9,12,12,7,19,4,23,4,29,9,31,17,30,24,28,26,26,24,28,17,22,11,19,11,12,16,12,24,8,26)
     l(D[4],10,12,17,6,2);r(D[5],18,5,5)
     l(shadow,8,23,11,16,2);l(gold,11,17,20,10);l(gold,20,10,29,17)
     l(gold,11,17,11,24);l(gold,29,17,29,24)
     if(back){o(D[2],20,17,10,9);l(D[3],14,23,24,24);l(light,17,17,20,20);l(light,20,20,23,17)}
     else if(side){o(D[2],15,17,6,8);l(D[4],14,10,11,15);l(gold,21,13,20,24)}
   }
   if(coat===0&&!drum){
     const x=side?12:role===2?27:12
     o(brass,x,11,4,3);o(role===2?'#4697c8':scarf,x-1,10,2,2)
     o(role===2?'#a5edff':scarf,x+2,11,2,2);r(gold,x-1,10,3,2);r(light,x,10)
     l(gold,x-4,11,x+5,8);r(light,x+5,8,2)
     l(gold,x-2,13,x-3,17);r(scarf,x-3,17,2,2)
   }
   cells.set(id,cv)
   return cv
 }
 function enemy(phase){
   const id='wraith'+phase
   if(cells.has(id))return cells.get(id)
   const [cv,g]=sheet(40,48),{r,p,l,o}=brush(g)
   const move=phase?2:0
   for(const k of [-1,1]){
     g.save();if(k===-1){g.translate(40,0);g.scale(-1,1)}
     p(ink,22,35,30,24,36,19+move,38,13+move,38,31,32,37,37,36,31,42,20,42)
     p('#652644',24,34,36,21+move,35,31,28,36,34,37,29,40,19,41)
     l('#e2473e',35,24+move,30,31,2)
     p(ink,20,17,28,15,34,5+move,34,23,31,29,20,35)
     p('#b6383d',22,17,29,15,33,9+move,31,25,21,29)
     l('#ffb05b',32,12+move,29,18,2)
     g.restore()
   }
   o(ink,20,27,12,10);o('#80314b',20,26,11,9)
   p('#f6b65e',10,19,20,24,30,19,28,28,20,35,12,28)
   p('#ffeec0',11,21,18,25,20,33,13,28)
   p('#ffeec0',29,21,22,25,20,33,27,28)
   l(ink,12,23,17,26,2);l(ink,27,23,22,26,2)
   r('#e53225',15,26,3);r('#e53225',23,26,3)
   r(ink,19,30,3,2);r(gold,19,17,3,6);r(light,20,17)
   l('#e03737',13,35,24,38,2);o(ochre,20,38,2,2);r(light,20,36,2,2)
   cells.set(id,cv)
   return cv
 }
 return {body,enemy,dyes}
})()
