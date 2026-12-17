const wrap=(n,len)=>((n%len)+len)%len;
class VideoSlideShow extends HTMLElement{
 #events;#observer;#motion;#stage;#cards;#videos;#dots;#sound;#play;#index=0;#visible=false;#muted=true;#paused=false;#manualPlay=false;#advance;#drag=null;
 connectedCallback(){
  this.#stage=this.querySelector('[data-stage]');this.#cards=[...this.querySelectorAll('[data-clip]')];this.#videos=this.#cards.map(c=>c.querySelector('video'));this.#dots=[...this.querySelectorAll('[data-dot]')];this.#sound=this.querySelector('[data-sound]');this.#play=this.querySelector('[data-play]');
  if(!this.#stage||!this.#sound||!this.#play||this.#videos.length<3||this.#videos.some(v=>!v))return;
  const signal=(this.#events=new AbortController()).signal;this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#select(this.#index-1,true),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#select(this.#index+1,true),{signal});
  this.#dots.forEach((dot,i)=>dot.addEventListener('click',()=>this.#select(i,true),{signal}));
  this.#sound.addEventListener('click',()=>{this.setAttribute('data-engaged','');this.#muted=!this.#muted;if(!this.#muted){this.#manualPlay=true;this.#paused=false}this.#sync()},{signal});
  this.#play.addEventListener('click',()=>{this.setAttribute('data-engaged','');this.#paused=!this.#videos[this.#index].paused;this.#manualPlay=!this.#paused;this.#sync()},{signal});
  this.#stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0)||e.target.closest('button'))return;this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY};this.#stage.setPointerCapture(e.pointerId)},{signal});
  this.#stage.addEventListener('pointerup',e=>{if(this.#drag?.id!==e.pointerId)return;const x=e.clientX-this.#drag.x,y=e.clientY-this.#drag.y;this.#drag=null;if(Math.abs(x)>35&&Math.abs(x)>Math.abs(y))this.#select(this.#index+(x<0?1:-1),true)},{signal});
  this.#stage.addEventListener('pointercancel',()=>{this.#drag=null},{signal});
  this.addEventListener('keydown',e=>{
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();const focus=e.target.closest('[data-dot]');this.#select(this.#index+(e.key==='ArrowRight'?1:-1),true);if(focus)this.#dots[this.#index]?.focus();
  },{signal});
  this.#videos.forEach(v=>{v.addEventListener('play',()=>this.#buttons(),{signal});v.addEventListener('pause',()=>this.#buttons(),{signal});});
  this.#motion.addEventListener('change',()=>this.#sync(),{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#observer=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.33});this.#observer.observe(this);
  this.#select(0,false);
 }
 disconnectedCallback(){this.#events?.abort();this.#observer?.disconnect();clearTimeout(this.#advance);this.#videos?.forEach(v=>v.pause());this.#visible=false;this.#drag=null;this.#muted=true;this.#manualPlay=false;this.#paused=false;}
 #buttons(){
  const v=this.#videos?.[this.#index];if(!v||!this.#sound||!this.#play)return;
  this.#play.textContent=v.paused?'▶':'Ⅱ';this.#play.setAttribute('aria-label',v.paused?'Play video':'Pause video');
  this.#sound.textContent=this.#muted?'◖×':'◖♪';this.#sound.setAttribute('aria-label',this.#muted?'Unmute video':'Mute video');
 }
 #select(index,manual){
  const n=this.#videos.length;this.#index=wrap(index,n);this.dataset.index=String(this.#index+1);
  if(manual)this.setAttribute('data-engaged','');
  this.#cards.forEach((card,j)=>{
   const delta=wrap(j-this.#index+Math.floor(n/2),n)-Math.floor(n/2),nudge=Math.abs(delta);
   card.style.setProperty('--distance',delta);card.style.setProperty('--away',nudge);
   card.style.zIndex=String(20-nudge);card.toggleAttribute('data-active',nudge===0);
   card.setAttribute('aria-hidden',String(nudge!==0));
  });
  this.#dots.forEach((dot,j)=>{const active=j===this.#index;dot.setAttribute('aria-selected',String(active));dot.tabIndex=active?0:-1;});
  this.#sync();
 }
 #sync(){
  clearTimeout(this.#advance);
  const suggested=this.#visible&&!document.hidden&&!this.#paused&&(!this.#motion.matches||this.#manualPlay);
  this.#videos.forEach((v,i)=>{
   const active=i===this.#index;v.muted=!active||this.#muted;
   if(!active||!suggested)v.pause();else v.play().catch(()=>this.#buttons());
  });
  if(suggested&&this.hasAttribute('autoplay')&&!this.hasAttribute('data-engaged')&&!this.#motion.matches)
   this.#advance=setTimeout(()=>this.#select(this.#index+1,false),5000);
  this.#buttons();
 }
}
if(!customElements.get('video-slide-show'))customElements.define('video-slide-show',VideoSlideShow);
export {VideoSlideShow};
