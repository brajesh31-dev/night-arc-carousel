const wrap=(n,len)=>((n%len)+len)%len;
class EditorialVideo extends HTMLElement{
 #scope;#observer;#motion;#cards=[];#videos=[];#titles=[];#section;#sound;#play;#progress;#index=0;#visible=false;#paused=false;#explicit=false;#muted=true;#timer;#drag=null;#wheel=0;
 connectedCallback(){
  this.#section=this.querySelector('[data-stage]');this.#sound=this.querySelector('[data-sound]');this.#play=this.querySelector('[data-play]');this.#progress=this.querySelector('progress');
  if(!this.#section||!this.#sound||!this.#play||!this.#progress)return;
  const signal=(this.#scope=new AbortController()).signal;
  this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  let entries;
  try{entries=JSON.parse(this.querySelector('script[type="application/json"]').textContent);if(!Array.isArray(entries)||entries.length<2||entries.length>40)throw Error();}
  catch{this.dataset.state='empty';this.#section.textContent='No video entries are available.';return}
  try{const cards=entries.map((entry,i)=>this.#card(entry,i,signal));this.#section.replaceChildren(...cards);this.#cards=cards;this.#videos=cards.map(c=>c.querySelector('video'));this.#titles=cards.map(c=>c.querySelector('h2').textContent);}
  catch{this.dataset.state='empty';this.#section.textContent='The video entries could not be loaded.';return}
  this.#sound.addEventListener('click',()=>{this.#muted=!this.#muted;if(!this.#muted){this.#paused=false;this.#explicit=true}this.setAttribute('data-engaged','');this.#sync()},{signal});
  this.#play.addEventListener('click',()=>{this.#paused=!this.#videos[this.#index].paused;this.#explicit=!this.#paused;this.setAttribute('data-engaged','');this.#sync()},{signal});
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#select(this.#index-1,true),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#select(this.#index+1,true),{signal});
  this.#section.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.#select(this.#index+(e.key==='ArrowRight'?1:-1),true)}},{signal});
  this.#section.addEventListener('wheel',e=>{
   if(Math.abs(e.deltaX)<35||this.#drag||performance.now()<this.#wheel)return;
   this.#wheel=performance.now()+340;this.#select(this.#index+(e.deltaX>0?1:-1),true);
  },{signal,passive:true});
  this.#section.addEventListener('pointerdown',e=>{if(e.isPrimary&&!(e.pointerType==='mouse'&&e.button!==0))this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY}},{signal});
  this.#section.addEventListener('pointerup',e=>{if(this.#drag?.id!==e.pointerId)return;const x=e.clientX-this.#drag.x,y=e.clientY-this.#drag.y;this.#drag=null;if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)){this.#select(this.#index+(x<0?1:-1),true);this.#wheel=performance.now()+250}},{signal});
  this.#section.addEventListener('pointercancel',()=>{this.#drag=null},{signal});
  this.#observer=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.33});this.#observer.observe(this);
  this.#motion.addEventListener('change',()=>this.#sync(),{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#select(0,false);
 }
 disconnectedCallback(){this.#scope?.abort();this.#observer?.disconnect();clearTimeout(this.#timer);this.#videos.forEach(v=>v.pause());this.#visible=false;this.#drag=null;this.#muted=true;this.#explicit=false;this.#paused=false}
 #media(value){const u=new URL(String(value),document.baseURI);if(u.origin!==location.origin||!['http:','https:'].includes(u.protocol))throw Error('Media must be same-origin');return u.href}
 #card(e,i,signal){
  if(!e||typeof e.title!=='string'||typeof e.poster!=='string'||typeof e.video!=='string')throw Error('Invalid entry');
  const f=document.createElement('article'),v=document.createElement('video'), cap=document.createElement('section');
  f.dataset.card='';v.src=this.#media(e.video);v.poster=this.#media(e.poster);v.preload='metadata';v.loop=true;v.muted=true;v.playsInline=true;v.setAttribute('aria-label',e.title);
  cap.dataset.caption='';
  for(const [tag,key] of [['p','eyebrow'],['h2','title'],['p','description']]){const n=document.createElement(tag);n.className=key;n.textContent=String(e[key]??'');cap.append(n)}
  f.append(v,cap);f.addEventListener('click',()=>{if(this.#index!==i&&performance.now()>=this.#wheel)this.#select(i,true)},{signal});
  v.addEventListener('timeupdate',()=>{if(this.#index===i)this.#progress.value=v.duration?v.currentTime/v.duration:0},{signal});
  for(const ev of ['play','pause'])v.addEventListener(ev,()=>this.#buttons(),{signal});
  return f;
 }
 #buttons(){if(!this.#videos.length)return;const paused=this.#videos[this.#index].paused;this.#play.textContent=paused?'▶':'Ⅱ';this.#play.setAttribute('aria-label',paused?'Play video':'Pause video');this.#sound.textContent=this.#muted?'◖×':'◖♪';this.#sound.setAttribute('aria-label',this.#muted?'Unmute video':'Mute video')}
 #select(i,manual){this.#index=wrap(i,this.#cards.length);this.dataset.index=String(this.#index+1);this.#progress.value=0;
  this.#cards.forEach((c,j)=>{const k=wrap(j-this.#index+Math.floor(this.#cards.length/2),this.#cards.length)-Math.floor(this.#cards.length/2),a=Math.abs(k);c.style.setProperty('--dir',k);c.style.setProperty('--distance',a);c.style.zIndex=String(50-a);c.toggleAttribute('data-active',!a);c.setAttribute('aria-hidden',String(!!a));});
  if(manual){this.setAttribute('data-engaged','');const status=this.querySelector('[data-status]');if(status)status.textContent=this.#titles[this.#index];}
  this.#sync();
 }
 #sync(){
  clearTimeout(this.#timer);
  const play=this.#visible&&!document.hidden&&!this.#paused&&(!this.#motion.matches||this.#explicit);
  this.#videos.forEach((v,i)=>{const a=i===this.#index;v.muted=!a||this.#muted;if(a&&play)v.play().catch(()=>this.#buttons());else v.pause()});this.#buttons();
  if(play&&this.hasAttribute('autoplay')&&!this.hasAttribute('data-engaged')&&!this.#motion.matches)this.#timer=setTimeout(()=>this.#select(this.#index+1,false),5300);
 }
}
if(!customElements.get('cms-editorial-video'))customElements.define('cms-editorial-video',EditorialVideo);
export {EditorialVideo};
