(()=>{
const $=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)],root=document.documentElement
const listen=(selector,fn)=>{const el=$(selector);if(el)el.onclick=fn}
const remember=(key,v)=>{try{localStorage[key]=v}catch{}}
listen('#night',()=>{remember('drNight',root.toggleAttribute('dark')?'1':'0')})
function menu(v){$('#nav').classList.toggle('open',v);$('#menu').setAttribute('aria-expanded',v)}
listen('#menu',()=>menu(!$('#nav').classList.contains('open')))
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
function init(){
listen('#news',()=>{const b=$('#news'),expanded=b.getAttribute('aria-expanded')==='true';all('.update').slice(3).forEach(el=>el.hidden=expanded);b.setAttribute('aria-expanded',!expanded);b.textContent=expanded?'All updates':'Show fewer'})
const track=$('.track')
if(track){
const toggle=$('#play'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let active=!reduce,hover=false,idx=0
const move=n=>{idx=(idx+n+track.children.length)%track.children.length;track.scrollTo({left:track.clientWidth*idx,behavior:reduce?'instant':'smooth'})}
const state=()=>{toggle.innerHTML=active?'<svg viewBox="0 0 20 20" fill="currentColor"><path d="M5 3h3v14H5zm7 0h3v14h-3z"/></svg>':'<svg viewBox="0 0 20 20" fill="currentColor"><path d="M4 2l13 8-13 8z"/></svg>';toggle.title=active?'Pause slideshow':'Play slideshow';toggle.setAttribute('aria-label',toggle.title)}
const stop=()=>{active=false;state()}
const count=$('#dots')
const sync=()=>{count.textContent=(idx+1)+' / '+track.children.length}
if(track.children.length<=1)$('.controls').hidden=true
sync()
const align=()=>{if(track.clientWidth)track.scrollTo({left:idx*track.clientWidth,behavior:'instant'})}
new ResizeObserver(align).observe(track)
all('.track .zoom').forEach(b=>b.addEventListener('click',stop))
track.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){stop();e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}
track.onscroll=()=>{if(track.clientWidth){idx=Math.max(0,Math.min(track.children.length-1,Math.round(track.scrollLeft/track.clientWidth)));sync()}}
track.onpointerdown=stop;track.onmouseenter=()=>hover=true;track.onmouseleave=()=>hover=false
listen('#prev',()=>{stop();move(-1)});listen('#next',()=>{stop();move(1)});listen('#play',()=>{active=!active;state()});state()
setInterval(()=>{if(track.clientWidth>0&&!document.hidden&&active&&!hover&&track.getBoundingClientRect().top<innerHeight&&track.getBoundingClientRect().bottom>0)move(1)},6800)
}
if($('#search')){
const filters=[$('#kind'),$('#year'),$('#topic')],papers=all('.paper')
const filter=()=>{let n=0;const q=$('#search').value.trim().toLowerCase()
for(const p of papers){p.hidden=!p.textContent.toLowerCase().includes(q)||filters.some(el=>el.value&&p.dataset[el.id]!==el.value);if(!p.hidden)n++}
all('.year').forEach(y=>y.hidden=!y.querySelector('.paper:not([hidden])'));$('#count').textContent=n?n+(n===1?' result':' results'):'No matching papers'}
for(const el of [...filters,$('#search')])el.oninput=filter
listen('#reset',()=>{for(const el of [...filters,$('#search')])el.value='';filter()})
all('.bibbtn').forEach(b=>b.onclick=()=>{const box=b.parentElement.nextElementSibling;box.hidden=!box.hidden;b.setAttribute('aria-expanded',!box.hidden);b.textContent=box.hidden?'BibTeX':'Hide BibTeX'})
all('.copy').forEach(b=>b.onclick=async()=>{const el=b.closest('.cite').querySelector('pre');try{await navigator.clipboard.writeText(el.textContent);b.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selected · press Ctrl/Cmd+C'}});filter()
}
const viewer=$('#viewer')
if(viewer){
 const target=viewer.querySelector('img'), frame=viewer.querySelector('.viewport'), zoom=$('#scale-photo')
 const setScale=on=>{
  frame.classList.toggle('actual',on)
  zoom.textContent=on?'Fit to screen':'Zoom in'
  zoom.setAttribute('aria-pressed',String(on))
  frame.scrollTo(0,0)
 }
 const toggleScale=()=>setScale(!frame.classList.contains('actual'))
 zoom.onclick=toggleScale
 target.onclick=toggleScale
 all('.zoom').forEach(b=>b.addEventListener('click',()=>{
  const im=b.querySelector('img')
  target.alt=im.alt
  target.src=b.dataset.full||im.currentSrc||im.src
  viewer.querySelector('p').textContent=b.nextElementSibling.textContent
  setScale(false)
  viewer.showModal()
 }))
 listen('#close-photo',()=>viewer.close())
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
 viewer.onclose=()=>{target.removeAttribute('src')}
}
}
init()
})()
