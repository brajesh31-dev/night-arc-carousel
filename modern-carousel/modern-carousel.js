class ModernCarousel extends HTMLElement{
 #abort;#observer;#stage;#slides;#mode;#timer;#visible=false;#playing=false;#index=0;#drag=null;
 connectedCallback(){
  this.#stage=this.querySelector('[data-stage]');this.#slides=[...this.querySelectorAll('[data-slide]')];
  if(!this.#stage||this.#slides.length<2)return;
  this.#abort=new AbortController();const signal=this.#abort.signal;
  this.#mode=matchMedia('(prefers-reduced-motion: reduce)');this.#playing=this.hasAttribute('autoplay');
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#next(-1,true),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#next(1,true),{signal});
  this.querySelector('[data-play]')?.addEventListener('click',()=>this.#toggle(),{signal});
  this.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.#next(e.key==='ArrowLeft'?-1:1,true)}
   if(e.code==='Space'&&e.target===this.#stage){e.preventDefault();this.#toggle()}
  },{signal});
  this.#stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
   this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY};this.#stage.setPointerCapture(e.pointerId);
  },{signal});
  this.#stage.addEventListener('pointerup',e=>{
   if(this.#drag?.id!==e.pointerId)return;const x=e.clientX-this.#drag.x,y=e.clientY-this.#drag.y;this.#drag=null;
   if(Math.abs(x)>35&&Math.abs(x)>Math.abs(y))this.#next(x>0?-1:1,true);
  },{signal});
  this.#stage.addEventListener('pointercancel',()=>{this.#drag=null},{signal});
  this.#observer=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.4});this.#observer.observe(this);
  this.#mode.addEventListener('change',()=>this.#sync(),{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#paint();this.#sync();
 }
 disconnectedCallback(){this.#abort?.abort();this.#observer?.disconnect();clearInterval(this.#timer);this.#visible=false;this.#drag=null}
 #paint(){
  this.dataset.index=String(this.#index+1);
  this.#slides.forEach((s,i)=>{s.toggleAttribute('data-active',i===this.#index);s.setAttribute('aria-hidden',String(i!==this.#index));});
 }
 #next(direction,manual){
  this.#index=(this.#index+direction+this.#slides.length)%this.#slides.length;this.#paint();
  if(manual){
   this.#playing=false;const s=this.querySelector('[data-status]');if(s)s.textContent='Slide '+(this.#index+1)+' of '+this.#slides.length+': '+this.#slides[this.#index].querySelector('img')?.alt;
   this.#sync();
  }
 }
 #toggle(){if(!this.#mode.matches){this.#playing=!this.#playing;this.#sync()}}
 #sync(){
  clearInterval(this.#timer);const b=this.querySelector('[data-play]');
  if(b){b.textContent=this.#playing&&!this.#mode.matches?'Pause autoplay':'Play autoplay';b.disabled=this.#mode.matches}
  if(this.#visible&&this.#playing&&!this.#mode.matches&&!document.hidden)this.#timer=setInterval(()=>this.#next(1,false),3400);
 }
}
if(!customElements.get('modern-carousel'))customElements.define('modern-carousel',ModernCarousel);
export {ModernCarousel};
