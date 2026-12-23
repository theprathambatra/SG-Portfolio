(()=>{
'use strict'
const bound=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
const mix=(a,b,f)=>a+(b-a)*f
function ease(n){n=bound(n);return n*n*(3-2*n)}
const phase=(v,a,b)=>ease((v-a)/(b-a))
const frame=requestAnimationFrame, cancel=cancelAnimationFrame
const portrait=$('#portrait'),tilt=$('#tilt'),eyes=$$('.pupil')
let goalX=0,goalY=0,hx=0,hy=0,gx=0,gy=0,poseFrame=0,poseTime=0
function pose(t){
 const dt=bound((t-poseTime)/1000,.002,.045);poseTime=t
 const headRate=1-Math.exp(-dt*8.5),eyeRate=1-Math.exp(-dt*27)
 hx=mix(hx,goalX,headRate);hy=mix(hy,goalY,headRate)
 gx=mix(gx,goalX,eyeRate);gy=mix(gy,goalY,eyeRate)
 tilt.style.transform='translate('+hx*14+'px,'+hy*13+'px) rotate('+hx*5.5+'deg) skewX('+hy*1.6+'deg) scale('+(1+hx*.037)+','+(1-hy*.018)+')'
 eyes.forEach((e,i)=>e.setAttribute('transform','translate('+(gx*(i?34:22))+' '+(gy*(i?12:10)-gx*1.8)+')'))
 poseFrame=Math.abs(hx-goalX)+Math.abs(hy-goalY)+Math.abs(gx-goalX)+Math.abs(gy-goalY)>.0005?frame(pose):0
}
function aim(x,y){goalX=x;goalY=y;if(!poseFrame)poseFrame=frame(pose)}
window.aimPortrait=(x,y)=>{
 if(reduced||portfolio.hidden)return
 const r=portrait.getBoundingClientRect()
 if(r.bottom<0||r.width===0)return
 const dx=(x-r.left)/r.width-.309,dy=(y-r.top)/r.height-.334
 const d=Math.sqrt(dx*dx+dy*dy+.039)
 aim(dx/d,dy/d)
}
window.addEventListener('pointermove',e=>{
 if(scrollY>innerHeight||portfolio.hidden)return
 window.lastAim=performance.now()
 look(e.clientX,e.clientY)
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>aim(0,0))
window.goldReaction=()=>{
 if(reduced)return
 const eye=$$('.eye')[1]
 eye.animate([{scale:'1 .9'},{scale:'1 .05'},{scale:'1 .05'},{scale:'1 .9'}],{delay:350,duration:510,easing:'ease-in-out'})
 $('#head').animate([{rotate:'0deg'},{rotate:'-4deg',translate:'0 7px'},{rotate:'2deg',translate:'0 -4px'},{rotate:'0deg'}],{duration:800,easing:'ease-in-out'})
}
// Each tag is a damped pendulum driven by the change in velocity at its pin.
function suspension(){
 const tags=$$('.tag').map((el,i)=>({el,a:0,w:0,fr:8.4+i%3*.6,delay:i*60}))
 const track=$('.tags')
 let pos=0,vel=0,drag=null,prev=0,id=0,max=0,enter=0,dest=null,dragVelocity=0
 function fit(){max=Math.max(0,track.offsetWidth-rail.clientWidth);pos=bound(pos,0,max);render()}
 function render(){
  track.style.transform='translate3d('+(-pos)+'px,0,0)'
  for(let b of tags){const a=b.a*57.2958;b.el.style.transform='rotate('+a+'deg)';b.el.style.setProperty('--counter',-a+'deg')}
 }
 const wake=()=>{if(!id){prev=performance.now();id=frame(run)}}
 function run(now){
  let elapsed=bound((now-prev)/1000,.002,.06);prev=now
  let count=Math.ceil(elapsed*120),dt=elapsed/count,active=false
  for(let n=0;n<count;n++){
   let prevV=vel
   if(drag){
    const delta=drag.aim-pos
    vel=delta*25
   }else if(dest!==null){vel+=(135*(dest-pos)-22*vel)*dt}
   else vel*=Math.exp(-4.1*dt)
   if(!drag&&(pos<0||pos>max))vel+=((bound(pos,0,max)-pos)*180-18*vel)*dt
   pos+=vel*dt
   for(let b of tags){
    const impulse=bound((vel-prevV)/Math.max(240,rail.clientWidth*.34),-3,3)
    b.w-=impulse*.59*Math.cos(b.a)
    b.w+=(-b.fr*b.fr*Math.sin(b.a)-3.6*b.w)*dt
    b.a+=b.w*dt
    if(Math.abs(b.a)>.235){b.a=Math.sign(b.a)*.235;b.w*=-.17}
   }
  }
  if(dest!==null&&Math.abs(dest-pos)<.3&&Math.abs(vel)<3){pos=dest;dest=null;vel=0}
  if(enter){
   for(let b of tags){
    if(!b.entered&&now-enter>b.delay){b.w+=1.3;b.entered=true}
    if(!b.entered)active=true
   }
   if(!active)enter=0
  }
  if(!drag&&dest===null&&Math.abs(vel)<.6&&Math.abs(bound(pos,0,max)-pos)<.2){vel=0;pos=bound(pos,0,max)}
  render()
  id=(active||drag||Math.abs(vel)>.5||dest!==null||Math.abs(pos-bound(pos,0,max))>.1||tags.some(b=>Math.abs(b.a)+Math.abs(b.w)>.002))?frame(run):0
 }
 arrows(rail,d=>{
  const step=tags[1].el.offsetLeft-tags[0].el.offsetLeft
  if(reduced)return rail.scrollBy({left:step*d})
  dest=bound((dest??pos)+step*d,0,max);wake()
 })
 if(reduced)return
 new ResizeObserver(fit).observe(rail);fit()
 let seen=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  seen.disconnect();enter=performance.now()
  tags.forEach((b,i)=>b.el.animate([{translate:'60vw 0',opacity:0},{translate:'0 0',opacity:1}],{duration:720,delay:i*63,easing:'cubic-bezier(.17,.82,.22,1)',fill:'backwards'}))
  wake()
 },{threshold:.1});seen.observe(rail)
 rail.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag)return
  rail.setPointerCapture(e.pointerId);dest=null;dragVelocity=0
  drag={id:e.pointerId,start:e.clientX,base:pos,aim:pos,x:e.clientX,t:performance.now()}
  wake()
 })
 rail.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const now=performance.now(),dt=bound(now-drag.t,5,100)
  dragVelocity=mix(dragVelocity,(drag.x-e.clientX)*1000/dt,.55)
  drag.x=e.clientX;drag.t=now
  const free=drag.base+drag.start-e.clientX,edge=bound(free,0,max)
  drag.aim=edge+Math.sign(free-edge)*Math.min(75,Math.abs(free-edge)*.24)
 })
 function release(e){
  if(!drag||drag.id!==e.pointerId)return
  const v=performance.now()-drag.t<90?dragVelocity:0
  vel=e.type==='pointercancel'?0:bound(v*.78+vel*.22,-3100,3100)
  drag=null;wake()
 }
 for(let event of ['pointercancel','pointerup','lostpointercapture'])rail.addEventListener(event,release)
 rail.addEventListener('wheel',e=>{
  if(!e.shiftKey&&Math.abs(e.deltaX)<Math.abs(e.deltaY))return
  const move=e.deltaX||e.deltaY
  e.preventDefault();dest=null;vel=bound(vel+move*9,-3200,3200);wake()
 },{passive:false})
}
suspension()
// Refract the photograph through a damped 2D wave field, with the original photo as the static fallback.
function ripples(){
 if(reduced)return
 const img=new Image(),plate=document.createElement('canvas'),out=document.createElement('canvas')
 const src=plate.getContext('2d',{willReadFrequently:true}),ctx=out.getContext('2d')
 if(!ctx||!src)return
 out.className='ripples'
 let w,h,cols,rows,a,b,pixels,dest,live=0,last=0,fade=0,active=false,host,prevX,prevY,oldIndex
 function setup(){
  const el=card.querySelector('.shot')
  if(!el||!img.naturalWidth||!el.clientWidth||!active)return
  const scale=Math.min(1.3,640/Math.max(el.clientWidth,el.clientHeight))
  w=plate.width=out.width=Math.round(el.clientWidth*scale)
  h=plate.height=out.height=Math.round(el.clientHeight*scale)
  el.append(out);host=el;oldIndex=index
  cols=Math.ceil(w/5)+3;rows=Math.ceil(h/5)+3;a=new Float32Array(cols*rows);b=new Float32Array(a.length)
  const sz=img.naturalWidth/3,side=Math.max(w,h)*1.01
  src.drawImage(img,index%3*sz,index>2?sz:0,sz,sz,(w-side)/2,(h-side)/2,side,side)
  pixels=new Uint32Array(src.getImageData(0,0,w,h).data.buffer);dest=ctx.createImageData(w,h)
  prevX=prevY=null
  splash(.53,.47,15,6)
 }
 function splash(x,y,amount,radius){
  x=x*(cols-2)+1;y=y*(rows-2)+1
  for(let v=Math.max(1,Math.floor(y-radius));v<=Math.min(rows-2,y+radius);v++)
   for(let u=Math.max(1,Math.floor(x-radius));u<=Math.min(cols-2,x+radius);u++){
    let dist=Math.hypot(u-x,v-y)/radius
    if(dist<1)a[u+cols*v]+=amount*(1+Math.cos(dist*Math.PI))*.5
   }
  fade=performance.now()+1550
  if(!live)live=frame(render)
 }
 function render(t){
  live=0
  if(!active||!host?.isConnected||t>fade){out.style.opacity=0;return}
  if(t-last<15){live=frame(render);return}
  const passes=bound(Math.round((t-last)/12),1,4);last=t
  for(let pass=0;pass<passes;pass++){
   for(let j=1;j<rows-1;j++)for(let i=j*cols+1;i<(j+1)*cols-1;i++)
    b[i]=(.5*(a[i-1]+a[i+1]+a[i-cols]+a[i+cols])-b[i])*.957
   const swap=a;a=b;b=swap
  }
  const buf=new Uint32Array(dest.data.buffer)
  for(let y=0;y<h;y++){
   let row=((y/5|0)+1)*cols,fy=(y%5)*.2
   for(let x0=0;x0<w;x0+=5){
    let k=row+x0/5+1
    const dx=mix(a[k-1]-a[k+1],a[k-1+cols]-a[k+1+cols],fy),dx1=mix(a[k]-a[k+2],a[k+cols]-a[k+2+cols],fy)
    const dy=mix(a[k-cols]-a[k+cols],a[k]-a[k+2*cols],fy),dy1=mix(a[k+1-cols]-a[k+1+cols],a[k+1]-a[k+1+2*cols],fy)
    for(let x=x0;x<Math.min(w,x0+5);x++){
     const f=(x-x0)*.2
     const px=bound(Math.round(x+25*Math.tanh(mix(dx,dx1,f)*.22)),0,w-1)
     const py=bound(Math.round(y+25*Math.tanh(mix(dy,dy1,f)*.22)),0,h-1)
     buf[y*w+x]=pixels[py*w+px]
    }
   }
  }
  out.style.opacity=bound((fade-t)/300);ctx.putImageData(dest,0,0);live=frame(render)
 }
 function move(e){
  if(!active)return
  if(!host?.isConnected||oldIndex!==index)setup()
  if(!host?.isConnected)return
  const r=host.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  if(x<0||y<0||x>1||y>1){prevX=prevY=null;return}
  const speed=prevX==null?1:Math.hypot(x-prevX,y-prevY)
  if(speed>.004||e.type==='pointerdown')splash(x,y,e.type==='pointerdown'?24:bound(speed*80,2.5,10),e.type==='pointerdown'?6:4)
  prevX=x;prevY=y
 }
 card.addEventListener('pointermove',move);card.addEventListener('pointerdown',move)
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active)setup()},{threshold:.18}).observe(card)
 new MutationObserver(setup).observe(card,{childList:true})
 new ResizeObserver(setup).observe(card)
 img.onload=setup;img.src='assets/work.webp'
}
ripples()


// A truncated icosahedron projected onto the ball. Face planes define the panel seams.
const ball=$('#ball'),shadow=$('.ball-shadow'),arena=$('.arena'),field=$('.grass'),board=$('.board'),about=$('#stadium'),roof=$('.roof'),grounds=$('.grounds')
const hint=$('.playhint'),call=$('.goal-call')
function leather(){
 const c=ball.querySelector('canvas'),ctx=c.getContext('2d'),n=c.width
 const vertices=[],phi=(1+Math.sqrt(5))/2,unit=v=>v.map(x=>x/Math.hypot(...v))
 for(let i of [-1,1])for(let j of [-phi,phi])vertices.push(unit([0,i,j]),unit([i,j,0]),unit([j,0,i]))
 const faces=vertices.map(v=>v.map(x=>x/.816))
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){
  const a=vertices[i],b=vertices[j],c=vertices[k]
  if(Math.min(dot(a,b),dot(a,c),dot(b,c))>.4)faces.push(unit(a.map((v,l)=>v+b[l]+c[l])).map(x=>x/.795))
 }
 const buf=ctx.createImageData(n,n),d=buf.data
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(2*i+1)/n-1,y=(2*j+1)/n-1,z=Math.sqrt(1-x*x-y*y);if(!z)continue
  const a=x*.966+z*.259,b=z*.966-x*.259,v=[a,y*.883+b*.469,b*.883-y*.469]
  let hi=-2,next=-2,idx=0
  for(let k=0;k<faces.length;k++){
   const p=dot(faces[k],v);if(p>hi){next=hi;hi=p;idx=k}else next=Math.max(next,p)
  }
  const light=bound(.43-.23*x-.4*y+.47*z),joint=phase(hi-next,0,.029)
  const col=(idx<12?14+19*light:107+148*light)*(.46+.54*joint)+13*(1-joint)+Math.random()*5+28*Math.pow(bound(-.32*x-.46*y+.825*z),32)
  const m=(j*n+i)*4;d[m]=col;d[m+1]=col+2;d[m+2]=col+6;d[m+3]=255
 }
 ctx.putImageData(buf,0,0)
}
leather()
let W,H,R,floor,bar,gameOn=false,request=0,time=0,hold=null,respawn=0
let x=0,y=0,vx=0,vy=0,spin=0,omega=0,scored=false
function measureGame(reset=false){
 const oldW=W,oldFloor=floor
 W=arena.clientWidth;H=arena.clientHeight;R=ball.offsetWidth/2
 const fh=field.offsetHeight
 floor=H-fh*.34;bar=H-fh*.69
 if(!oldW||reset){x=W/2;y=floor-R}
 else{x*=W/oldW;y*=floor/oldFloor}
}
function drawBall(){
 const high=bound((floor-y-R)/Math.max(1,H*.64))
 ball.style.transform='translate3d('+(x-R)+'px,'+(y-R)+'px,0) rotate('+spin+'rad)'
 shadow.style.transform='translate3d('+(x-50)+'px,'+(floor-13)+'px,0) scale('+((.8+high)*R/34)+')'
 shadow.style.opacity=(1-high*.9)*.95
}
function runGame(){
 if(!request&&gameOn){time=performance.now();request=frame(physics)}
}
function drop(){
 measureGame(true);scored=false;hold=null;spin=-.8;omega=1.7;vx=0;vy=10
 y=reduced?floor-R:-R-6
 ball.style.opacity=1;ball.classList.add('live')
 if(!reduced&&!hint.dataset.shown){hint.dataset.shown=1;hint.animate([{opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.78},{opacity:0}],{duration:4100,delay:600})}
 drawBall();runGame()
}
function play(on){
 if(gameOn===on)return;gameOn=on
 ball.tabIndex=on?0:-1
 if(on)drop()
 else{
  cancel(request);clearTimeout(respawn);request=0;ball.classList.remove('live')
  ball.style.opacity=0;shadow.style.opacity=0;hold=null
  for(const el of [hint,call,ball])el.getAnimations().forEach(a=>a.cancel())
 }
}
function goal(right){
 if(scored)return
 scored=true;ball.classList.remove('live')
 const counter=$(right?'#leftscore':'#rightscore')
 counter.textContent=+counter.textContent+1
 const r=arena.getBoundingClientRect()
 glitter(r.left+x,r.top+y,92,true)
 if(!reduced){
  counter.parentElement.animate([{background:'#ffae00',color:'#000',scale:1.24},{background:'#000',color:'#fff',scale:1}],{duration:740})
  call.animate([{opacity:0,scale:.2,rotate:'-12deg'},{opacity:1,scale:1.15,offset:.21},{opacity:1,scale:1,rotate:'0deg',offset:.72},{opacity:0,scale:.85}],{duration:1180})
  ball.animate([{opacity:1},{opacity:0,scale:.3}],{duration:460,delay:300,fill:'forwards'})
  const net=$(right?'#netR':'#netL')
  net.animate([{translate:'0'},{translate:(right?16:-16)+'px 0'},{translate:'0'}],{duration:400})
 }
 respawn=setTimeout(()=>{if(!gameOn)return;ball.getAnimations().forEach(a=>a.cancel());drop()},reduced?340:1280)
}
function physics(t){
 request=0
 if(!gameOn||hold)return
 let delta=bound((t-time)*.001,0,.06);time=t
 const gravity=bound(H*2.95,1600,3600),mouth=Math.max(W*.055,R+6)
 const frames=Math.ceil(delta*160)
 for(let i=0;i<frames;i++){
  const dt=delta/frames
  vx*=Math.exp(-.18*dt);vy+=gravity*dt;x+=vx*dt;y+=vy*dt;spin+=omega*dt
  if(y>floor-R){
   y=floor-R
   if(vy>115){vy*=-.687;vx*=.93;omega=mix(omega,vx/R,.44)
    if(!reduced)ball.querySelector('canvas').animate([{scale:'1.1 .88'},{scale:'1 1'}],{duration:155})}
   else{vy=0;vx*=Math.exp(-2.25*dt);omega=mix(omega,vx/R,.12)}
  }
  if(y<R&&vy<0){y=R;vy*=-.68}
  const edge=Math.min(x,W-x),right=x>W/2
  if(!scored&&edge<mouth&&y>bar+R*.55){goal(right);vx*=.21;vy*=.45}
  if(!scored&&edge<mouth+R*.68&&y<=bar+R*.55&&y>=bar-R*.58){
   x=right?W-mouth-R*.7:mouth+R*.7;vx=(right?-1:1)*Math.max(180,Math.abs(vx)*.76);vy=-Math.abs(vy)*.58-80
  }
  if(x<R||x>W-R){
   x=bound(x,R,W-R);vx*=-.76;omega*=-.53
  }
 }
 drawBall()
 if(Math.abs(vx)>2||Math.abs(vy)>1||y<floor-R-.2||Math.abs(omega)>.05)request=frame(physics)
}
function volley(side){
 if(!gameOn||scored||hold)return
 const flight=bound(.57*W/1300+.18,.42,1.05)
 const gravity=bound(H*2.95,1600,3600),distance=Math.abs((side===1?W*.95:W*.05)-x)
 vx=side*distance/flight*1.06
 vy=(floor-R-18-y)/flight-gravity*flight*.5;omega=vx/R*.72
 runGame()
}
arrows(ball,volley)
ball.addEventListener('click',e=>{if(!e.detail)volley(1)})
ball.onpointerdown=e=>{
 if(!gameOn||scored||hold||e.button!==0)return
 ball.setPointerCapture(e.pointerId)
 hold={id:e.pointerId,px:e.clientX,py:e.clientY,ox:x,oy:y,ts:performance.now(),moved:false,side:e.clientX-arena.getBoundingClientRect().left<x?1:-1}
 vx=vy=omega=0
}
ball.onpointermove=e=>{
 if(!hold||hold.id!==e.pointerId)return
 const now=performance.now(),dt=bound((now-hold.ts)/1000,.006,.09)
 const dx=e.clientX-hold.px,dy=e.clientY-hold.py
 if(Math.hypot(dx,dy)>5)hold.moved=true
 const nx=bound(hold.ox+dx,R,W-R),ny=bound(hold.oy+dy,R,floor-R)
 vx=mix(vx,(nx-x)/dt,.6);vy=mix(vy,(ny-y)/dt,.6)
 spin+=(nx-x)/R*.5;x=nx;y=ny;hold.ts=now;drawBall()
}
function releaseBall(e){
 if(!hold||e.pointerId!==hold.id)return
 const old=hold;hold=null
 if(e.type==='pointercancel'||performance.now()-old.ts>110)vx=vy=0
 else{vx=bound(vx*1.23,-W*2,W*2);vy=bound(vy*1.15,-H*2,H*2)}
 if(!old.moved&&e.type==='pointerup')return volley(old.side)
 omega=vx/R*.6;runGame()
}
;['pointerup','pointercancel','lostpointercapture'].forEach(evt=>ball.addEventListener(evt,releaseBall))


// One reversible scroll timeline runs from the waves through the roof and out to the guitar.
const waves=$$('.waves path'),waveBox=$('.waves'),runway=$('.runway'),outro=$('.outro')
const contact=$('#contact'),guitar=$('#guitar'),curve=$('#curve'),playLetters=$('.playLetters'),letters=[]
let length=0,topInset=0,progress=0,job=0,scrollAnimation=0
const ns='http://www.w3.org/2000/svg'
for(const c of 'READY TO PLAY?'){
 const g=document.createElementNS(ns,'text')
 g.textContent=c;g.setAttribute('text-anchor','middle')
 playLetters.append(g);letters.push(g)
}
function setLetters(){
 const total=curve.getTotalLength(),widths=letters.map(g=>g.textContent===' '?42:g.getComputedTextLength()+6)
 let start=(total-widths.reduce((a,b)=>a+b,0))/2
 letters.forEach((g,i)=>{
  const pos=start+widths[i]/2,pt=curve.getPointAtLength(pos),next=curve.getPointAtLength(pos+1)
  g.setAttribute('transform','translate('+pt.x+' '+pt.y+') rotate('+Math.atan2(next.y-pt.y,next.x-pt.x)*57.296+')')
  start+=widths[i]
 })
}
function stadiumStart(){
 return about.getBoundingClientRect().top+scrollY-topInset
}
function layout(){
 if(portfolio.hidden)return
 const small=innerWidth<769
 const bottom=board.offsetHeight+board.offsetTop
 const min=bottom+Math.max(small?252:300,Math.min(innerWidth*.25,440))
 arena.style.setProperty('--minArena',min+'px')
 const space=arena.clientHeight-bottom
 arena.style.setProperty('--fieldHeight',Math.round(space+Math.min(78,space*.19))+'px')
 topInset=parseFloat(getComputedStyle(arena).top)||0
 length=runway.offsetHeight
 setLetters();measureGame(!gameOn);if(gameOn)drawBall()
 schedule()
}
function schedule(){if(!job)job=frame(scrollScene)}
function scrollScene(){
 job=0
 if(portfolio.hidden){play(false);return}
 const rect=about.getBoundingClientRect(),view=innerHeight
 const inView=rect.top<view&&rect.bottom>0
 const moment=length?(topInset-rect.top)/length:1
 const p=reduced?1:bound(moment)
 const entered=phase(view-rect.top,0,view-topInset)
 const reveal=reduced?1:phase(moment,-.11,.46)
 const settled=reduced?1:phase(moment,.18,.55)
 const exit=reduced?0:phase(moment,.96,1.29)
 if(rect.top<view*1.65&&rect.top>-view*.45){
  const u=reduced?.5:phase(view-rect.top,-.14*view,.89*view)
  waves.forEach((wave,i)=>{
   const y=60+i*40,amplitude=(100-i*6)*Math.cos(i*1.3+u*3.55),b=(93-i*7)*Math.sin(i*.97-u*4)
   wave.setAttribute('d','M0 '+(y+amplitude*.45)+'C335 '+(y-amplitude*1.35)+' 470 '+(y+b*1.65)+' 760 '+(y+b*.5)+' S1240 '+(y-amplitude*1.75)+' 1500 '+(y+amplitude*.1)+' V331H0Z')
  })
 }
 if(inView||progress!==p){
  const startSize=1
  roof.style.transform='perspective(1400px) translateY('+((1-entered)*-2)+'%) rotateX('+((1-reveal)*17)+'deg) scale('+(startSize*(1+3.9*reveal*reveal))+')'
  roof.style.opacity=1-phase(moment,.30,.395)
  roof.style.visibility=moment>=.395?'hidden':'visible'
  $('.spokes').style.opacity=phase(entered,0,.8)
  const zoom=.486+.514*phase(moment,-.08,.36)
  grounds.style.transform='perspective(1450px) translateY('+(-18*(1-reveal)+exit*11)+'%) scale('+(zoom+exit*.14)+') rotateX('+(28*(1-reveal)+exit*10)+'deg)'
  board.style.transform='translateY('+(-123*(1-settled)-exit*48)+'%)'
  board.style.opacity=phase(settled,0,.38)
  board.inert=settled<.15
  progress=p
 }
 play(inView&&(reduced||moment>.55&&moment<1.04))
 const out=outro.getBoundingClientRect(),r=contact.getBoundingClientRect()
 if(out.top<view+100&&r.bottom>0){
  const room=Math.min(view*.86,contact.clientHeight+outro.offsetHeight-contact.offsetHeight+$('footer').offsetHeight)
  const traveled=view-out.top
  const f=reduced?1:bound(traveled/Math.min(view*.65,room*.76))
  letters.forEach((letter,i)=>{
   const s=phase(f,i*.027,.54+i*.027)
   letter.style.translate=(1-s)*(i-6)*23+'px '+(1-s)*(140+50*Math.sin(i*5))+'px'
   letter.style.rotate=(1-s)*(i%2===0?27:-26)+'deg'
   letter.style.opacity=s
  })
  const rest=Math.max(1,Math.min(view-parseFloat(getComputedStyle($('header')).height),r.height+$('footer').offsetHeight))
  const k=reduced?1:bound((view-r.top)/rest)
  const flyIn=phase(k,.04,.8)
  guitar.style.transform='translateY('+(1-flyIn)*23+'%) rotate('+((1-flyIn)*-12)+'deg) scale('+(1+(1-flyIn)*.69)+')'
  const pieces=[...guitar.children].filter(el=>el.tagName!=='defs'&&!el.classList.contains('string'))
  pieces.forEach((g,i)=>{
   const z=phase(k,.03+i*.008,.52+i*.009)
   g.style.transformOrigin='690px 305px'
   g.style.transform=i<2?'translateX('+(-330*(1-z))+'px)':i<6?'scale('+(.05+.95*z)+')':'translateX('+((1-z)*450)+'px)'
   g.style.opacity=z
  })
  $$('.string').forEach((g,i)=>{
   let z=phase(k,.23+i*.04,.61+i*.04)
   g.style.translate='0px '+((1-z)*(i%2===0?280:-280))+'px'
   g.style.opacity=z
   const path=g.querySelector('path')
   if(z<1||path.dataset.entering){
    path.setAttribute('d','M106 0 Q700 '+((1-z)*Math.sin(z*12)*180)+' 1320 0')
    if(z===1)delete path.dataset.entering;else path.dataset.entering='1'
   }
  })
  $$('#contact address a').forEach((link,i)=>{
   const z=phase(k,.49+i*.055,.83+i*.055)
   link.style.translate=(1-z)*115+'px 0';link.style.opacity=z
  })
 }
}
function stopScroll(){cancel(scrollAnimation);scrollAnimation=0}
;['wheel','touchstart','pointerdown','keydown'].forEach(evt=>addEventListener(evt,stopScroll,{passive:true}))
window.jumpToScene=(target,instant)=>{
 stopScroll();layout()
 const from=scrollY
 const header=$('header').offsetHeight
 let end=target===about&&!reduced?stadiumStart()+length*.71:scrollY+target.getBoundingClientRect().top-header
 end=bound(end,0,document.documentElement.scrollHeight-innerHeight)
 if(instant||Math.abs(end-from)<3){scrollTo(0,end);scrollScene();return}
 const start=performance.now()
 const duration=bound(500+Math.abs(end-from)*.31,600,target===about||target===contact?2050:1200)
 function go(now){
  const progress=bound((now-start)/duration)
  scrollTo(0,mix(from,end,ease(progress)))
  if(progress<1)scrollAnimation=frame(go)
 }
 scrollAnimation=frame(go)
}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',layout)
new ResizeObserver(layout).observe(board)
new MutationObserver(()=>{if(portfolio.hidden)play(false);else layout()}).observe(portfolio,{attributes:true,attributeFilter:['hidden']})
layout()
document.fonts.ready.then(()=>{layout();if(location.hash==='#about'&&!portfolio.hidden)window.jumpToScene(about,true)})
})()

