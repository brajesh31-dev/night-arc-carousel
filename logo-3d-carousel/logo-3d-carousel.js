const wrap=(x,n)=>((x+n/2)%n+n)%n-n/2;
class LogoCarousel extends HTMLElement{
 #items=[];#track;#resize;#observer;#events;#motion;#frame=0;#last=0;#offset=0;#rotate=0;#width=0;#pace=0;#wheel=0;#visible=false;#hover=false;#play=false;#drag=null;
 connectedCallback(){
  this.#track=this.querySelector('[data-track]');this.#items=[...this.querySelectorAll('li')];
  if(!this.#track||this.#items.length<3)return;
  this.#events=new AbortController();const signal=this.#events.signal;
  this.#motion=matchMedia('(prefers-reduced-motion: reduce)');this.#play=this.hasAttribute('autoplay');
  this.querySelector('[data-toggle]')?.addEventListener('click',()=>this.#toggle(),{signal});
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#step(-1),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#step(1),{signal});
  this.#track.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){this.#hover=true;this.#sync()}},{signal});
  this.#track.addEventListener('pointerleave',()=>{this.#hover=false;this.#sync()},{signal});
  this.#track.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();this.#step(e.key==='ArrowRight'?1:-1)}
    if(e.key===' '){e.preventDefault();this.#toggle()}
  },{signal});
  this.#track.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
   this.#play=false;this.#labels();this.#wheel=0;this.#pace=0;
   this.#drag={id:e.pointerId,x:e.clientX,t:e.timeStamp};this.#track.setPointerCapture(e.pointerId);this.setAttribute('data-drag','');this.#sync();
  },{signal});
  this.#track.addEventListener('pointermove',e=>{
   if(this.#drag?.id!==e.pointerId)return;
   const delta=e.clientX-this.#drag.x, dt=Math.max(8,e.timeStamp-this.#drag.t);
   this.#offset-=delta;this.#wheel=Math.max(-380,Math.min(380,-delta*1000/dt));
   this.#drag.x=e.clientX;this.#drag.t=e.timeStamp;this.#paint();
  },{signal});
  const release=e=>{
   if(this.#drag?.id!==e.pointerId)return;
   if(e.type!=='pointerup'||this.#motion.matches||e.timeStamp-this.#drag.t>120)this.#wheel=0;
   this.#drag=null;this.removeAttribute('data-drag');this.#sync();
  };
  for(const name of ['pointerup','pointercancel','lostpointercapture'])this.#track.addEventListener(name,release,{signal});
  this.#motion.addEventListener('change',()=>{this.#wheel=0;this.#labels();this.#sync()},{signal});
  document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#observer=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.25});this.#observer.observe(this);
  this.#resize=new ResizeObserver(()=>{this.#width=this.clientWidth;this.#rotate=Math.min(215,Math.max(106,.18*this.#width));this.#paint()});this.#resize.observe(this);
  this.#labels();this.setAttribute('data-ready','');
 }
 disconnectedCallback(){this.#events?.abort();this.#resize?.disconnect();this.#observer?.disconnect();cancelAnimationFrame(this.#frame);this.#visible=false;this.#frame=0;this.#drag=null}
 #labels(){const b=this.querySelector('[data-toggle]');if(b){b.textContent=this.#play&&!this.#motion.matches?'Pause':'Play';b.disabled=this.#motion.matches}}
 #toggle(){if(this.#motion.matches)return;this.#play=!this.#play;this.#labels();this.#sync()}
 #step(d){this.#play=false;this.#pace=0;this.#wheel=0;this.#offset=Math.round(this.#offset/this.#rotate+d)*this.#rotate;this.#labels();this.#paint();this.#sync()}
 #paint(){
   if(!this.#rotate||!this.#width)return;
   const n=this.#items.length,p=this.#rotate,half=this.#width/2,m=Math.round(this.#offset/p),index=((m%n)+n)%n;
   this.dataset.index=String(index+1);
   this.#offset=wrap(this.#offset,n*p);
   this.#items.forEach((item,i)=>{
    const x=wrap(i*p-this.#offset,n*p),a=Math.min(1,Math.abs(x)/(half+p*.17));
    item.dataset.visible=String(Math.abs(x)<half+p*.5);
    item.style.transform=`translate(-50%,-50%) translateX(${x}px) scale(${1-.51*a})`;
    item.style.filter=`blur(${7*a*a}px)`;item.style.opacity=String(1-0.97*a*a);
   });
 }
 #sync(){
  cancelAnimationFrame(this.#frame);this.#frame=0;this.#last=0;
  if(this.#drag||this.#motion.matches||document.hidden||!this.#visible){this.#paint();return}
  if(this.#play||this.#wheel||this.#pace)this.#frame=requestAnimationFrame(t=>this.#tick(t));
 }
 #tick(t){
  this.#frame=0;const dt=this.#last?Math.min(.033,(t-this.#last)/1000):0;this.#last=t;
  const goal=this.#play&&!this.#hover?53:0;
  this.#pace+=(goal-this.#pace)*(1-Math.exp(-dt*7));
  if(!goal&&Math.abs(this.#pace)<.3)this.#pace=0;
  this.#offset+=(this.#pace+this.#wheel)*dt;this.#wheel*=Math.exp(-dt*3.8);if(Math.abs(this.#wheel)<.4)this.#wheel=0;
  this.#paint();if(goal||this.#pace||this.#wheel)this.#frame=requestAnimationFrame(t2=>this.#tick(t2));
 }
}
if(!customElements.get('logo-3d-carousel'))customElements.define('logo-3d-carousel',LogoCarousel);
export { LogoCarousel };
