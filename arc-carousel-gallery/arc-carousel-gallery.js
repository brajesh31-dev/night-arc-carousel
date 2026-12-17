const wrap=(x,n)=>((x+n/2)%n+n)%n-n/2;
class ArcCarouselGallery extends HTMLElement {
 #items=[];#track;#label;#events;#mq;#view;#resize;#visible=false;#last=0;#start=0;#frame=0;#pos=0;#velocity=0;#target=null;#drag=null;#width=0;#pitch=210;#pause=false;#auto;#active=-1;#curve=.61;
 connectedCallback(){
  this.#track=this.querySelector('[data-track]');this.#label=this.querySelector('[data-state]');
  this.#items=[...this.querySelectorAll('li')];
  if(this.#items.length<3||!this.#track)return;
  this.#events=new AbortController();const signal=this.#events.signal;
  this.#mq=matchMedia('(prefers-reduced-motion: reduce)');this.#auto=this.hasAttribute('autoplay');this.#pause=false;
  const range=this.querySelector('input[type=range]');
  if(range){this.#curve=Number(range.value)/100;this.dataset.curve=range.value;range.addEventListener('input',()=>{this.#curve=Number(range.value)/100;this.dataset.curve=range.value;this.#paint()},{signal});}
  const b=this.querySelector('[data-toggle]');b?.addEventListener('click',()=>this.#toggle(),{signal});
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#step(-1),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#step(1),{signal});
  this.#track.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.#step(e.key==='ArrowLeft'?-1:1)}
   else if(e.key===' '){e.preventDefault();this.#toggle()}
  },{signal});
  this.#track.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
   this.#pause=true;this.#updateLabels();this.#target=null;this.#velocity=0;
   this.#drag={id:e.pointerId,x:e.clientX,t:e.timeStamp,moved:false};this.#track.setPointerCapture(e.pointerId);this.toggleAttribute('data-drag',true);this.#sync();
  },{signal});
  this.#track.addEventListener('pointermove',e=>{
   if(this.#drag?.id!==e.pointerId)return;
   let delta=e.clientX-this.#drag.x, dt=Math.max(8,e.timeStamp-this.#drag.t);
   if(delta){this.#pos-=delta/this.#pitch;const v=Math.max(-4.1,Math.min(4.1,-delta*1000/this.#pitch/dt));this.#velocity=.58*this.#velocity+.42*v;this.#drag.moved=true;this.#paint()}
   this.#drag.x=e.clientX;this.#drag.t=e.timeStamp;
  },{signal});
  const release=e=>{
   if(this.#drag?.id!==e.pointerId)return;
   if(e.type!=='pointerup'||e.timeStamp-this.#drag.t>110||!this.#drag.moved||this.#mq.matches)this.#velocity=0;
   this.#drag=null;this.toggleAttribute('data-drag',false);
   if(Math.abs(this.#velocity)<.04)this.#snap();else this.#sync();
  };
  for(const name of ['pointerup','pointercancel','lostpointercapture'])this.#track.addEventListener(name,release,{signal});
  this.#mq.addEventListener('change',()=>{if(this.#mq.matches){this.#velocity=0;this.#target=null;this.#pos=Math.round(this.#pos);this.#paint()}this.#updateLabels();this.#sync()},{signal});
  document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#resize=new ResizeObserver(()=>{this.#width=this.clientWidth;this.#pitch=this.#items[0].offsetWidth+Math.max(8,Math.min(12,this.#width*.009));this.#paint()});this.#resize.observe(this);
  this.#view=new IntersectionObserver(([entry])=>{this.#visible=entry.isIntersecting;this.#sync()},{threshold:.25});this.#view.observe(this);
  this.#updateLabels();this.setAttribute('data-ready','');
 }
 disconnectedCallback(){this.#events?.abort();this.#view?.disconnect();this.#resize?.disconnect();cancelAnimationFrame(this.#frame);this.#frame=0;this.#visible=false;this.#drag=null}
 #toggle(){if(this.#mq.matches)return;this.#pause=this.#auto&&!this.#pause;this.#auto=true;this.#target=null;this.#velocity=0;this.#updateLabels();this.#sync()}
 #updateLabels(){const b=this.querySelector('[data-toggle]');if(b){b.textContent=this.#auto&&!this.#pause&&!this.#mq.matches?'Pause':'Play';b.disabled=this.#mq.matches;b.title=this.#mq.matches?'Reduced motion is enabled':''}}
 #step(d){
  this.#pause=true;this.#updateLabels();this.#velocity=0;
  const goal=Math.round(this.#target??this.#pos)+d;
  if(this.#mq.matches){this.#pos=goal;this.#target=null;this.#paint();this.#announce()}else{this.#target=goal;this.#sync()}
 }
 #snap(){const goal=Math.round(this.#pos);if(this.#mq.matches){this.#pos=goal;this.#target=null;this.#paint();this.#announce()}else {this.#target=goal;this.#sync()}}
 #announce(){const n=this.#items.length,i=((Math.round(this.#pos)%n)+n)%n;if(this.#label)this.#label.textContent=(i+1)+' of '+n+': '+this.#items[i].querySelector('img')?.alt;}
 #paint(){
  if(!this.#width||!this.#pitch)return;
  const n=this.#items.length,center=((Math.round(this.#pos)%n)+n)%n;
  if(center!==this.#active){this.#active=center;this.dataset.index=String(center+1)}
  this.#items.forEach((card,i)=>{
   const d=wrap(i-this.#pos,n),a=Math.abs(d),k=Math.abs(this.#curve)*.9,t=d*k;
   const R=k>1e-4?this.#pitch/k:0;
   const x=R?R*Math.sin(t):d*this.#pitch;
   const z=R?-Math.sign(this.#curve)*R*(1-Math.cos(t)):0;
   const yaw= -t*Math.sign(this.#curve)*180/Math.PI;
   const front=k<.001||Math.cos(t)>-.10;
   card.dataset.visible=String(front&&Math.abs(x)<this.#width/2+this.#pitch*.65);
   card.style.zIndex=String(1000+Math.round(z)-Math.round(a));
   card.style.transform=`translate(-50%,-50%) translate3d(${x}px,0,${z}px) rotateY(${yaw}deg)`;
  });
 }
 #sync(){
  cancelAnimationFrame(this.#frame);this.#frame=0;this.#last=0;
  if(!this.#visible||document.hidden||this.#mq.matches||this.#drag)return;
  if(this.#target===null&&!this.#velocity&&!(this.#auto&&!this.#pause))return;
  this.#frame=requestAnimationFrame(t=>this.#tick(t));
 }
 #tick(t){
  this.#frame=0;const sec=this.#last?Math.min(.033,(t-this.#last)/1000):0;this.#last=t;
  if(this.#target!==null){
   this.#pos+=(this.#target-this.#pos)*(1-Math.exp(-sec*13));
   if(Math.abs(this.#target-this.#pos)<.004){this.#pos=this.#target;this.#target=null;this.#announce()}
  }else if(this.#velocity){
   this.#pos+=this.#velocity*sec;this.#velocity*=Math.exp(-3.8*sec);
   if(Math.abs(this.#velocity)<.075){this.#velocity=0;this.#target=Math.round(this.#pos);}
  }else if(this.#auto&&!this.#pause)this.#pos+=sec*.22;
  this.#paint();
  if(this.#target!==null||this.#velocity||(this.#auto&&!this.#pause))this.#frame=requestAnimationFrame(v=>this.#tick(v));
 }
}
if(!customElements.get('arc-carousel-gallery'))customElements.define('arc-carousel-gallery',ArcCarouselGallery);
export {ArcCarouselGallery};
