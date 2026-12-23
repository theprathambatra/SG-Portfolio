const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const jobs=[
{slug:'union-station',code:'UNI',title:'Union Station',employer:'West Egg Security',position:'Security Guard Specialist',date:'Feb 2026 – Present',tags:['Transit','Service','Reports','Safety'],color:'#d8ae7e',image:'Illustration of Toronto Union Station’s Great Hall',body:['At Union Station, I’m often the first person commuters and visitors approach. I give directions, answer questions and help people resolve concerns while keeping sensitive information private.','I record daily activity, write occurrence reports and coordinate with police, fire and ambulance personnel during emergencies. The work calls for a practical understanding of the Trespass to Property Act and section 494 of the Criminal Code of Canada.'],note:'Giving directions in a busy station',lesson:'A traveller with a train to catch needs the next turn first. I start with a visible landmark, explain where to go from there and check that the route makes sense.'},
{slug:'west-egg',code:'WES',title:'West Egg Security',employer:'West Egg Security',position:'Security Guard, Mobile Unit Specialist, Mobile Unit Supervisor and Loss Prevention Officer',date:'Dec 2023 – Jan 2026',tags:['Mobile','Access','Training','Response'],color:'#94a8d2',image:'Security radio at dusk in Toronto',body:['I worked across several properties, checking identification, managing access permissions and responding to client concerns. In tense situations, I listened first and kept people informed while working toward a resolution.','As a mobile unit supervisor, I coached new team members on site procedures, communication and professional conduct. My duties also included responding to medical emergencies.'],note:'How to hand over a shift',lesson:'A useful handover separates what happened from what still needs attention. I record the time, the response and any outstanding follow-up so the next person knows where to begin.'},
{slug:'aritzia',code:'ARZ',title:'Aritzia',employer:'Aritzia',position:'Seasonal Sales Associate',date:'Oct 2025 – Dec 2025',tags:['Retail','Orders','SKUs','Packing'],color:'#efaab3',image:'Clothing on display in a fashion boutique',body:['I used pick lists and scanners to fulfil customer orders during the seasonal rush. For each order, I checked the SKU, size and quantity before staging it for packing.','I kept outgoing orders organized so the packing team could work through them on time, while meeting accuracy and productivity targets.'],note:'One last check before packing',lesson:'Two garments can look identical on the rack. Checking the SKU, size and quantity against the pick list catches the differences that matter to the person opening the parcel.'},
{slug:'cne',code:'CNE',title:'Canadian National Exhibition',employer:'Executek International',position:'Event Mobile Supervisor',date:'Aug 2025 – Oct 2025',tags:['Events','Coverage','Teams','Guests'],color:'#f3a16e',image:'Ferris wheel and midway at sunset in Toronto',body:['At the Canadian National Exhibition, I supervised a mobile team covering several busy areas of the fairgrounds. I coordinated coverage and gave team members clear directions as guest needs changed.','I responded to guest concerns and worked with staff across zones to keep people safe and help them enjoy the event.'],note:'Keeping a team in sync at the CNE',lesson:'When a fairground is crowded, a short radio message helps. I lead with the location, describe the concern and make clear who will respond.'},
{slug:'best-buy',code:'BBY',title:'Best Buy',employer:'Best Buy',position:'Seasonal Sales Associate',date:'Aug 2023 – Dec 2023',tags:['Sales','Advice','Retail','POS'],color:'#ffdc59',image:'Blue headphones on yellow',body:['I asked customers about their needs, explained product differences and helped them choose suitable technology. Product knowledge and sales training helped me give accurate recommendations.','I also processed point-of-sale transactions and contributed to the team’s monthly sales targets.'],note:'Start with how the product will be used',lesson:'Someone shopping for headphones might be taking calls on the train or listening at home. Asking where they plan to use them helps narrow the choice before getting into specifications.'},
{slug:'council',code:'CCQ',title:'Canadian Council for Quality and Business Process Improvement',employer:'Canadian Council for Quality and Business Process Improvement',position:'Brand Manager',date:'',tags:['Brand','Content','Email','Digital'],color:'#85c6bb',image:'Illustrative brand collateral and printed reports',body:['I managed the Council’s brand identity and planned digital marketing for its quality and business process improvement programs. I wrote for the website, social media and email, with members and partners in mind.','I worked with internal teams and stakeholders to promote training, events and other initiatives while keeping the organization’s voice consistent.'],note:'One event, three different messages',lesson:'A social post gives people a reason to care. An email tells members how to take part. The website holds the details they can return to. All three need to agree on the essentials.'}
]
const skills=[
['CSX','Customer service','#f44948','Inquiries|Directions|Empathy|Privacy|Listening|Follow-up|Support|Resolution','ASK','HELP'],
['OPS','Office operations','#fadd49','Scheduling|Records|Data entry|Reports|Planning|Workflow|Accuracy|Privacy','PLAN','DO'],
['SUP','Team supervision','#78dfc6','Coverage|Coaching|Briefings|Training|Teamwork|Feedback|Timing|Support','LEAD','TEAM'],
['SEC','Site security','#bc93fa','Access|Patrols|ID checks|Reports|Response|Privacy|Policy|Safety','SITE','SAFE'],
['MKT','Brand marketing','#f68357','Branding|Content|Social|Email|Research|Digital|Events|Analysis','IDEA','POST'],
['POS','Retail sales','#f5a6d0','Products|Advice|Orders|Picking|SKUs|Scanning|Packing|Checkout','SHOP','SALE'],
['OFF','Digital tools','#91c7fa','Excel|Word|PowerPoint|Data|Tables|Reports|Slides|POS','DATA','INFO'],
['COM','Communication','#a5e05a','English|Hindi|In person|Phone|Writing|Listening|Clarity|Empathy','TALK','ACT']
]
const credentials=['Standard First Aid and CPR','Mental Health First Aid (MHFA)','Overdose Prevention, Recognition and Response Training','Naloxone Training','WHMIS','Health & Safety 4 Steps','Class G driver’s licence']
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const roll=a=>{let s=a.textContent;a.setAttribute('aria-label',s);a.innerHTML='<span class="roll" aria-hidden="true">'+[...s].map((l,i)=>'<i style="--i:'+i+'">'+esc(l)+'</i>').join('')+'</span>'}
$$('nav a,.talk').forEach(roll)
$('.ticker div').innerHTML=[0,1].map(n=>'<span aria-hidden="'+!!n+'">'+credentials.join(' / ')+' /&nbsp;</span>').join('')
$('.tags').innerHTML=skills.map(([code,name,col,tags,start,end],i)=>`<article class="tag" style="--t:${col};--i:${i}"><div class="code">${code}</div><div class="hole">${code}<small>SG • 0${i+1}</small></div><i class="rod"></i><div class="name"><span class="label">Skill</span><h3>${name}</h3></div><div class="track">${tags.split('|').map(t=>'<span>'+t+'</span>').join('')}</div><div class="journey">${start}<i>⟶</i>${end}</div></article>`).join('')
const image=i=>`<span class="shot" role="img" aria-label="${jobs[i].image}"><span class="photo" style="--x:${i%3*50}%;--y:${i>2?100:0}%"></span></span>`
const card=$('.workcard'),rail=$('.rail')
let index=0
function show(i,dir=0){
 index=(i+jobs.length)%jobs.length
 const j=jobs[index],url='#work/'+j.slug
 card.style.background=j.color+'ca'
 card.innerHTML=`<div class="worktext"><div class="code">${j.code}</div><div class="name"><span class="label">${index===0||index===3?j.employer:'Employer'}</span><h3 style="${index===5?'font-size:clamp(1.75rem,3.15vw,6rem)':''}">${j.title}</h3></div><div class="points">${j.tags.map(s=>'<span>'+s+'</span>').join('')}</div><div class="workfoot"><a class="action" href="${url}">View work<i aria-hidden="true">→</i></a><span>${index+1}/6</span></div></div><a class="picture" href="${url}" aria-label="View ${j.title}" draggable="false">${image(index)}</a>`
 if(dir&&!reduced){card.animate([{transform:'translateX('+dir*8+'%)',opacity:.3},{transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.17,.84,.19,1)'});$('.workcard .photo').animate([{clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:550,easing:'ease-out'})}
}
show(0)
const step=d=>show(index+d,d)
$('.next').onclick=()=>step(1);$('.previous').onclick=()=>step(-1)
const arrows=(el,fn)=>el.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();fn(e.key==='ArrowRight'?1:-1)}})
arrows($('.carousel'),step)
let startX=null,travel=0
card.ondragstart=e=>e.preventDefault()
card.onpointerdown=e=>{if(e.button===0){startX=e.clientX;travel=0}}
card.addEventListener('pointermove',e=>{
 if(startX===null||(!e.buttons&&e.pointerType==='mouse'))return
 travel=e.clientX-startX
 if(Math.abs(travel)>7)card.setPointerCapture(e.pointerId)
 if(!reduced)card.style.transform='translateX('+travel*.26+'px)'
})
card.onpointerup=()=>{if(startX===null)return;startX=null;card.style.transform='';if(Math.abs(travel)>38)step(travel<0?1:-1)}
card.onpointercancel=()=>{startX=null;travel=0;card.style.transform=''}
card.addEventListener('click',e=>{if(Math.abs(travel)>7&&e.detail)e.preventDefault()},true)
const portfolio=$('#portfolio'),sub=$('#subpage')
function detail(i){
 const j=jobs[i],previous=jobs[(i+5)%6],next=jobs[(i+1)%6]
 return `<div class="detailnav"><a href="#work/${previous.slug}">Previous</a><a href="#work">All work</a><a href="#work/${next.slug}">Next</a></div><div class="detailhead" style="background:${j.color}"><div><div class="code">${j.code}</div><span class="label">${j.employer===j.title?'Employer':j.employer}</span><h2>${j.title}</h2><div class="date">${j.date}</div></div>${image(i)}</div><div class="detailcopy"><h3>${j.position}</h3><div>${j.body.map(p=>'<p>'+p+'</p>').join('')}</div></div><div class="detailnav"><a href="#work">Back to work</a><a href="#lab">Lab</a><a href="#contact">Contact</a></div>`
}
function lab(){
 return `<div class="labhead"><h1 class="labtitle">Lab</h1><div class="lablist">Notes<br>Service<br>Transit<br>Teams<br>Retail<br>Events<br>Branding</div></div>`+jobs.map((j,i)=>`<a class="labrow" href="#work/${j.slug}"><div class="labimage">${image(i)}</div><article><span class="label">${j.tags[0]}</span><h3>${j.note}</h3><p>${j.lesson}</p><span class="action">View role<i>→</i></span></article></a>`).join('')
}
function resume(){
 return `<div class="detailnav"><a href="#about">Back to About</a><a href="#contact">Contact</a></div><article class="resume"><button class="action" id="print">Print / Save PDF</button><h2>Sarthak Goel</h2><p>Toronto, Ontario · <a href="tel:+16477176619">(647) 717-6619</a> · <a href="mailto:sarthakgoel.mail01@gmail.com">sarthakgoel.mail01@gmail.com</a> · <a href="https://www.linkedin.com/in/sarthakgoel2311/">LinkedIn</a></p><h3>Profile</h3><p>Customer service professional with nearly three years of client-facing experience across transit, retail and large events in Toronto. Skilled in office administration, scheduling, documentation, workflow coordination and handling confidential information.</p><h3>Work experience</h3>${jobs.map(j=>`<article><h4>${j.employer}${j.slug==='union-station'||j.slug==='cne'?' · '+j.title:''}<small>${j.position}${j.date?' | '+j.date:''}</small></h4><p>${j.body.join(' ')}</p></article>`).join('')}<h3>Education</h3><p>York University, Toronto | Postgraduate Diploma, Digital and Content Marketing, May 2025<br>York University, Toronto | Postgraduate Diploma, Public Relations, May 2024<br>University of Delhi, India | Bachelor of Arts, May 2023</p><h3>Skills and training</h3><p>Microsoft Office (Excel, Word and PowerPoint), data entry and verification, consumer behaviour analysis, data interpretation, brand management, digital marketing, customer service, issue resolution, privacy, scheduling, team coordination and POS systems.</p><p>${credentials.join(' · ')}</p><p>Languages: English and Hindi</p></article>`
}
const links=$$('nav a')
function active(s){links.forEach(l=>{const yes=l.hash==='#'+s;l.classList.toggle('active',yes);if(yes)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')})}
let sections=$$('#portfolio section')
function mark(){if(portfolio.hidden)return;const items=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.49);active(scrollY+innerHeight>=document.documentElement.scrollHeight-5?'contact':items.at(-1)?.dataset.anchor||items.at(-1)?.id)}
window.addEventListener('scroll',mark,{passive:true})
history.scrollRestoration='manual'
function navigate(first=false){
 let [id,slug]=location.hash.slice(1).split('/'),j=jobs.findIndex(job=>job.slug===slug)
 const extra=id==='lab'||id==='resume'||(id==='work'&&j>=0),swap=extra||portfolio.hidden
 if(!first&&swap&&!reduced)$('.wipe').animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:520,easing:'cubic-bezier(.76,0,.2,1)'})
 portfolio.hidden=extra;sub.hidden=!extra
 if(extra){
 sub.innerHTML=id==='lab'?lab():id==='resume'?resume():detail(j)
 if(id==='resume')$('#print').onclick=()=>window.print()
 if(id==='work')show(j)
 active(id==='resume'?'about':id);scrollTo(0,0)
 }else{
 sub.innerHTML='';const target=sections.find(s=>(s.dataset.anchor||s.id)===id)||$('#home')
 if(window.jumpToScene)window.jumpToScene(target,first||swap||reduced);else target.scrollIntoView({behavior:'instant'});mark()
 }
 document.title='Sarthak Goel | '+(id==='lab'?'Lab':id==='resume'?'Résumé':extra?jobs[j].title:'Toronto')
}
addEventListener('popstate',()=>navigate())
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);navigate()})
const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('seen')}),{threshold:.08})
$$('.reveal').forEach(el=>obs.observe(el))
navigate(true);document.fonts.ready.then(()=>{if(location.hash&&!portfolio.hidden)navigate(true)})
setTimeout(()=>root.classList.remove('intro'),2600)
const scene=$('.scene'),actor=$('.actor'),butterfly=$('#flutter'),gold=$('#gold')
const isGold=()=>root.classList.contains('gold')
gold.setAttribute('aria-pressed',isGold())
let happyTimer
function smile(){actor.classList.add('happy');clearTimeout(happyTimer);happyTimer=setTimeout(()=>actor.classList.remove('happy'),1900)}
function look(x,y){window.aimPortrait?.(x,y)}
scene.onclick=e=>{look(e.clientX,e.clientY);smile();fly()}
const canvas=$('#dust'),ctx=canvas.getContext('2d')
let dust=[],anim=0
function size(){canvas.width=innerWidth;canvas.height=innerHeight}
addEventListener('resize',size);size()
function glitter(x,y,count=3,force=false){
 if(reduced)return
 for(let i=0;i<count;i++)dust.push({x,y,vx:(Math.random()-.5)*(force?17:3),vy:force?-Math.random()*16:Math.random()*2,life:1,r:Math.random()*1.8+.4})
 if(!anim)anim=requestAnimationFrame(tick)
}
function tick(){
 ctx.clearRect(0,0,canvas.width,canvas.height)
 for(const p of dust){p.x+=p.vx;p.y+=p.vy;p.vy+=.09;p.life-=.012;ctx.fillStyle='rgba(255,218,113,'+p.life+')';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
 dust=dust.filter(p=>p.life>0);anim=dust.length?requestAnimationFrame(tick):0
}
let flight
function fly(){
 if(reduced||scene.getBoundingClientRect().bottom<100||portfolio.hidden)return
 cancelAnimationFrame(flight)
 const start=performance.now(),r=scene.getBoundingClientRect()
 function move(t){const f=(t-start)/4900;if(f>=1||scrollY>r.height||portfolio.hidden){butterfly.style.opacity=0;return}
 const x=r.width*(.49-.28*Math.sin(4*f)+.065*Math.sin(20*f)),y=r.height*(1-f*1.1+.09*Math.sin(f*15))
 butterfly.style.opacity=1;butterfly.style.transform='translate('+x+'px,'+y+'px) rotate('+(Math.sin(f*22)*32)+'deg)'
 const a=scene.getBoundingClientRect();if(performance.now()-(window.lastAim||0)>2400)look(x+a.left,y+a.top);if(Math.random()>.42)glitter(x+a.left+22,y+a.top+20,1)
 flight=requestAnimationFrame(move)
 }
 flight=requestAnimationFrame(move)
}
gold.onclick=()=>{root.classList.toggle('gold');gold.setAttribute('aria-pressed',isGold());try{localStorage.sgGold=isGold()?'yes':'no'}catch{}glitter(innerWidth/2,innerHeight-10,120,true);clearTimeout(happyTimer);actor.classList.remove('happy');if(isGold()){fly();window.goldReaction?.()}}
document.addEventListener('pointermove',e=>{if(isGold()&&Math.random()<.6)glitter(e.clientX,e.clientY,1)})
setInterval(()=>{if(!document.hidden&&isGold())glitter(Math.random()*innerWidth,-3,1)},125)
setInterval(()=>{if(!document.hidden&&scrollY<50&&!portfolio.hidden){smile();fly()}},18000)
let audioCtx
function pluck(g,i){
 if(!reduced){const p=g.querySelector('path');let start=performance.now()
 function vibrate(t){let d=t-start,h=d>640?0:Math.sin(d*.079)*Math.exp(-d/145)*29;p.setAttribute('d','M106 0Q700 '+h+' 1320 0');if(d<640)requestAnimationFrame(vibrate)}
 requestAnimationFrame(vibrate)}
 if(!(window.AudioContext||window.webkitAudioContext))return
 audioCtx??=new (window.AudioContext||window.webkitAudioContext)()
 if(audioCtx.state==='suspended')audioCtx.resume()
 const ac=audioCtx,sr=ac.sampleRate,len=Math.round(sr/[82.41,110,146.83,196,246.94,329.63][i]),buf=ac.createBuffer(1,sr*2,sr),data=buf.getChannelData(0)
 for(let n=0;n<len;n++)data[n]=Math.random()*.48-.24
 for(let n=len;n<data.length;n++)data[n]=.495*(data[n-len]+data[n-len+1])
 const sound=ac.createBufferSource(),gain=ac.createGain();sound.buffer=buf;gain.gain.setValueAtTime(.65,ac.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ac.currentTime+1.95);sound.connect(gain).connect(ac.destination);sound.start()
}
$$('.string').forEach((g,i)=>{g.onpointerenter=e=>{if(e.pointerType==='mouse'&&audioCtx)pluck(g,i)};g.onpointerdown=()=>pluck(g,i);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pluck(g,i)}}})
$('#guitar').addEventListener('touchmove',e=>{let t=e.touches[0],g=document.elementFromPoint(t.clientX,t.clientY)?.closest('.string');if(g&&g!==lastString)pluck(g,$$('.string').indexOf(g));lastString=g},{passive:true})
let lastString
