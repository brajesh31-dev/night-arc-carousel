class ProductSelection extends HTMLElement{
 #events;#observe;#resize;#track;#cards;#back;#next;#rm;#timer;#visible=false;#manual=false;
 connectedCallback(){
  this.#track=this.querySelector('[data-track]');this.#cards=[...this.querySelectorAll('[data-product]')];
  this.#back=this.querySelector('[data-back]');this.#next=this.querySelector('[data-next]');
  if(!this.#track||!this.#back||!this.#next||!this.#cards.length)return;
  const signal=(this.#events=new AbortController()).signal;this.#rm=matchMedia('(prefers-reduced-motion: reduce)');
  const manual=()=>{this.#manual=true;clearInterval(this.#timer)};
  this.#track.addEventListener('pointerenter',manual,{signal});this.addEventListener('focusin',manual,{signal});this.addEventListener('pointerdown',manual,{signal});
  this.#back.addEventListener('click',()=>{manual();this.#step(-1)},{signal});this.#next.addEventListener('click',()=>{manual();this.#step(1)},{signal});
  this.#track.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();manual();this.#step(e.key==='ArrowLeft'?-1:1)}},{signal});
  this.#track.addEventListener('scroll',()=>this.#paint(),{signal,passive:true});
  this.#rm.addEventListener('change',()=>this.#sync(),{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#resize=new ResizeObserver(()=>this.#paint());this.#resize.observe(this.#track);
  this.#observe=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.25});this.#observe.observe(this);
  this.#paint();
 }
 disconnectedCallback(){this.#events?.abort();this.#resize?.disconnect();this.#observe?.disconnect();clearInterval(this.#timer);this.#manual=false;this.#visible=false}
 #pitch(){return this.#cards[1]?this.#cards[1].offsetLeft-this.#cards[0].offsetLeft:this.#track.clientWidth}
 #last(){return Math.max(0,this.#track.scrollWidth-this.#track.clientWidth)}
 #paint(){
  const x=this.#track.scrollLeft;this.#back.disabled=x<2;this.#next.disabled=x>=this.#last()-2;
  this.dataset.index=String(Math.round(x/Math.max(1,this.#pitch()))+1);
 }
 #step(d){
  const p=Math.max(1,this.#pitch()), i=Math.round(this.#track.scrollLeft/p);
  const left=Math.max(0,Math.min(this.#last(),(i+d)*p));
  this.#track.scrollTo({left,behavior:this.#rm.matches?'instant':'smooth'});
 }
 #sync(){
  clearInterval(this.#timer);
  if(this.hasAttribute('autoplay')&&!this.#manual&&this.#visible&&!this.#rm.matches&&!document.hidden)
   this.#timer=setInterval(()=>{if(this.#next.disabled)this.#track.scrollTo({left:0,behavior:'smooth'});else this.#step(1)},3250);
 }
}
if(!customElements.get('product-selection'))customElements.define('product-selection',ProductSelection);
export {ProductSelection};
