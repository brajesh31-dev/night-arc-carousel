const wrap=(n,len)=>((n%len)+len)%len;
class FlowstackGallery extends HTMLElement{
 #events;#observer;#resize;#stage;#groups;#real;#timer;#motion;#visible=false;#auto=false;#hover=false;#drag=null;#index=0;#previous=-1;
 connectedCallback(){
  this.#stage=this.querySelector('[data-stage]');this.#real=[...this.querySelectorAll('figure[data-slide]')];
  this.#groups={left:this.querySelector('[data-left]'),right:this.querySelector('[data-right]')};
  if(!this.#stage||this.#real.length<3||!this.#groups.left||!this.#groups.right)return;
  const signal=(this.#events=new AbortController()).signal;this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.#auto=this.hasAttribute('autoplay');
  for(const stack of Object.values(this.#groups)){
   const clones=Array.from({length:9},()=>document.createElement('img'));
   for(const im of clones){im.alt='';im.draggable=false;im.decoding='async'}
   stack.replaceChildren(...clones);
  }
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#manual(-1),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#manual(1),{signal});
  this.querySelector('[data-toggle]')?.addEventListener('click',()=>this.#toggle(),{signal});
  this.#stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||this.#drag)return;const r=this.#stage.getBoundingClientRect();const hover=e.clientY>r.top+r.height*.16&&e.clientY<r.top+r.height*.9;if(hover!==this.#hover){this.#hover=hover;this.#sync()}},{signal});
  this.#stage.addEventListener('pointerleave',()=>{this.#hover=false;this.#sync()},{signal});
  this.#stage.addEventListener('keydown',e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();this.#manual(e.key==='ArrowRight'?1:-1)}
   else if(e.code==='Space'){e.preventDefault();this.#toggle()}
  },{signal});
  this.#stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
   this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY};this.#stage.setPointerCapture(e.pointerId);
   this.setAttribute('data-drag','');this.#sync();
  },{signal});
  this.#stage.addEventListener('pointermove',e=>{
   if(this.#drag?.id===e.pointerId)this.style.setProperty('--pull',Math.max(-28,Math.min(28,(e.clientX-this.#drag.x)*.18))+'px');
  },{signal});
  const release=e=>{
   if(this.#drag?.id!==e.pointerId)return;
   const dx=e.clientX-this.#drag.x,dy=e.clientY-this.#drag.y;
   this.#drag=null;this.removeAttribute('data-drag');this.style.removeProperty('--pull');
   if(e.type==='pointerup'&&Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy))this.#manual(dx<0?1:-1);else this.#sync();
  };
  for(const name of ['pointerup','pointercancel','lostpointercapture'])this.#stage.addEventListener(name,release,{signal});
  this.#observer=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.35});this.#observer.observe(this);
  this.#resize=new ResizeObserver(()=>this.#layout());this.#resize.observe(this);
  this.#motion.addEventListener('change',()=>this.#sync(),{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#draw();this.#sync();
 }
 disconnectedCallback(){clearInterval(this.#timer);this.#events?.abort();this.#observer?.disconnect();this.#resize?.disconnect();this.#visible=false;this.#hover=false;this.#drag=null}
 #layout(){const w=this.clientWidth;this.style.setProperty('--spread',Math.min(365,Math.max(105,.28*w))+'px');}
 #manual(dir){this.#auto=false;this.#step(dir,true);this.#sync()}
 #toggle(){if(!this.#motion.matches){this.#auto=!this.#auto;this.#sync()}}
 #step(dir,announce){
  this.#previous=this.#index;this.#index=wrap(this.#index+dir,this.#real.length);this.dataset.direction=String(dir);this.#draw();
  if(announce){const s=this.querySelector('[data-status]');if(s)s.textContent=(this.#index+1)+' of '+this.#real.length+': '+this.#real[this.#index].querySelector('img').alt;}
 }
 #draw(){
  this.dataset.index=String(this.#index+1);
  this.#real.forEach((f,i)=>{f.toggleAttribute('data-active',i===this.#index);f.toggleAttribute('data-previous',i===this.#previous);f.setAttribute('aria-hidden',String(i!==this.#index));});
  for(const [side,stack] of Object.entries(this.#groups))[...stack.children].forEach((im,i)=>{
   const sign=side==='right'?1:-1;const base=wrap(this.#index+sign*(i+1),this.#real.length);
   im.src=this.#real[base].querySelector('img').getAttribute('src');
   im.style.setProperty('--i',String(i));im.style.zIndex=String(12-i);
  });
 }
 #sync(){
  clearInterval(this.#timer);const b=this.querySelector('[data-toggle]');
  if(b){b.textContent=this.#auto&&!this.#motion.matches?'Pause':'Play';b.disabled=this.#motion.matches;}
  if(this.#visible&&this.#auto&&!this.#motion.matches&&!this.#hover&&!this.#drag&&!document.hidden)this.#timer=setInterval(()=>this.#step(1,false),2450);
 }
}
if(!customElements.get('flowstack-gallery'))customElements.define('flowstack-gallery',FlowstackGallery);
export {FlowstackGallery};
