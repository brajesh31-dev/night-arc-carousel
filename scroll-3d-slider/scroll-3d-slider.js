const fx=new Set(['distortion','carousel','coverflow','cube','cards']);
class Scroll3DSlider extends HTMLElement{
 #events;#observe;#stage;#slides;#motion;#timer;#index=0;#last=0;#visible=false;#play=false;#drag=null;#wheel=0;
 connectedCallback(){
  this.#stage=this.querySelector('[data-stage]');this.#slides=[...this.querySelectorAll('[data-slide]')];
  if(!this.#stage||this.#slides.length<2)return;
  const signal=(this.#events=new AbortController()).signal;this.#motion=matchMedia('(prefers-reduced-motion: reduce)');this.#play=this.hasAttribute('autoplay');
  const effect=this.querySelector('[data-effect-control]'),axis=this.querySelector('[data-axis-control]');
  if(effect){const set=()=>{this.dataset.effect=fx.has(effect.value)?effect.value:'distortion'};effect.addEventListener('change',set,{signal});set()}
  if(axis){axis.addEventListener('change',()=>{this.dataset.axis=axis.value==='vertical'?'vertical':'horizontal'},{signal});this.dataset.axis=axis.value}
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#step(-1,true),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#step(1,true),{signal});
  this.querySelector('[data-play]')?.addEventListener('click',()=>this.#toggle(),{signal});
  this.#stage.addEventListener('keydown',e=>{
   if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();this.#step(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1,true)}
   else if(e.code==='Space'){e.preventDefault();this.#toggle()}
  },{signal});
  this.#stage.addEventListener('wheel',e=>{
   if(performance.now()<this.#wheel)return;const vertical=this.dataset.axis==='vertical';
   const dx=vertical?e.deltaY:e.deltaX,other=vertical?e.deltaX:e.deltaY;
   if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(other))return;
   if(vertical&&!this.#stage.matches(':focus-within'))return;
   e.preventDefault();this.#wheel=performance.now()+415;this.#step(dx>0?1:-1,true);
  },{signal,passive:false});
  this.#stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY};this.#stage.setPointerCapture(e.pointerId)},{signal});
  this.#stage.addEventListener('pointerup',e=>{
   if(this.#drag?.id!==e.pointerId)return;
   const x=e.clientX-this.#drag.x,y=e.clientY-this.#drag.y;this.#drag=null;
   const main=this.dataset.axis==='vertical'?y:x, other=this.dataset.axis==='vertical'?x:y;
   if(Math.abs(main)>35&&Math.abs(main)>Math.abs(other))this.#step(main<0?1:-1,true);
  },{signal});
  this.#stage.addEventListener('pointercancel',()=>{this.#drag=null},{signal});
  this.#observe=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.4});this.#observe.observe(this);
  this.#motion.addEventListener('change',()=>this.#sync(),{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});this.#paint();this.#sync();
 }
 disconnectedCallback(){this.#events?.abort();this.#observe?.disconnect();clearInterval(this.#timer);this.#visible=false;this.#drag=null}
 #toggle(){if(!this.#motion.matches){this.#play=!this.#play;this.#sync()}}
 #step(d,manual){this.#last=this.#index;this.#index=(this.#index+d+this.#slides.length)%this.#slides.length;this.dataset.direction=String(d);
  if(manual)this.#play=false;this.#paint();if(manual)this.#sync();}
 #paint(){
  this.dataset.index=String(this.#index+1);
  this.#slides.forEach((f,i)=>{f.toggleAttribute('data-active',i===this.#index);f.toggleAttribute('data-old',this.#index!==this.#last&&i===this.#last);f.setAttribute('aria-hidden',String(i!==this.#index));});
  this.querySelector('[data-title]').textContent='Slide '+(this.#index+1);
  this.querySelector('[data-count]').textContent=String(this.#index+1).padStart(2,'0')+' / '+String(this.#slides.length).padStart(2,'0');
 }
 #sync(){
  clearInterval(this.#timer);const b=this.querySelector('[data-play]');
  if(b){b.textContent=this.#play&&!this.#motion.matches?'Pause':'Play';b.disabled=this.#motion.matches}
  if(this.#play&&!this.#motion.matches&&this.#visible&&!document.hidden)this.#timer=setInterval(()=>this.#step(1,false),3150)
 }
}
if(!customElements.get('scroll-3d-slider'))customElements.define('scroll-3d-slider',Scroll3DSlider);
export {Scroll3DSlider};
