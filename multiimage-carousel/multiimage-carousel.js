class MultiImageCarousel extends HTMLElement{
 #events;#observer;#stage;#frames;#dots;#counter;#motion;#timer;#drag;#index=0;#visible=false;#play=false;
 connectedCallback(){
  this.#stage=this.querySelector('[data-stage]');this.#frames=[...this.querySelectorAll('[data-frame]')];this.#dots=[...this.querySelectorAll('[data-dot]')];this.#counter=this.querySelector('[data-count]');
  if(!this.#stage||this.#frames.length<2||this.#frames.length>10)return;
  this.#events=new AbortController();const signal=this.#events.signal;this.#motion=matchMedia('(prefers-reduced-motion: reduce)');this.#play=this.hasAttribute('autoplay');
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#set(this.#index-1,true),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#set(this.#index+1,true),{signal});
  this.#dots.forEach((b,i)=>b.addEventListener('click',()=>this.#set(i,true),{signal}));
  this.#stage.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.#set(this.#index+(e.key==='ArrowLeft'?-1:1),true)}
   if(e.code==='Space'&&e.target===this.#stage&&!this.#motion.matches){e.preventDefault();this.#play=!this.#play;this.#sync()}
  },{signal});
  this.#stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.target.closest('button')||(e.pointerType==='mouse'&&e.button!==0))return;this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY};this.#stage.setPointerCapture(e.pointerId)},{signal});
  this.#stage.addEventListener('pointerup',e=>{if(this.#drag?.id!==e.pointerId)return;const x=e.clientX-this.#drag.x,y=e.clientY-this.#drag.y;this.#drag=null;if(Math.abs(x)>35&&Math.abs(x)>Math.abs(y))this.#set(this.#index+(x<0?1:-1),true)},{signal});
  this.#stage.addEventListener('pointercancel',()=>{this.#drag=null},{signal});
  this.#observer=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.35});this.#observer.observe(this);
  this.#motion.addEventListener('change',()=>this.#sync(),{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#frames.forEach(f=>f.querySelector('img')?.decode?.().catch(()=>{}));this.#set(0,false);
 }
 disconnectedCallback(){this.#events?.abort();this.#observer?.disconnect();clearInterval(this.#timer);this.#visible=false;this.#drag=null}
 #set(i,manual){
  const n=this.#frames.length,old=this.#index;this.#index=((i%n)+n)%n;this.dataset.index=String(this.#index+1);
  this.#frames.forEach((f,j)=>{const active=j===this.#index;f.toggleAttribute('data-current',active);f.toggleAttribute('data-old',old!==this.#index&&j===old);f.setAttribute('aria-hidden',String(!active));});
  this.#dots.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===this.#index)));
  if(this.#counter)this.#counter.textContent=(this.#index+1)+' / '+n;
  if(manual){this.#play=false;const live=this.querySelector('[data-live]');if(live)live.textContent='Slide '+(this.#index+1)+' of '+n;this.#sync();}
 }
 #sync(){
  clearInterval(this.#timer);
  if(this.#visible&&this.#play&&!this.#motion.matches&&!document.hidden)this.#timer=setInterval(()=>this.#set(this.#index+1,false),3650);
 }
}
if(!customElements.get('multiimage-carousel'))customElements.define('multiimage-carousel',MultiImageCarousel);
export {MultiImageCarousel};
