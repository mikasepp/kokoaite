'use strict';
// Local view preferences, never part of a book or shared shelf.
const shelfZoom1132=(()=>{
 const levels=[60,80,100,120,140,160,180]
 const views=new WeakMap()
 const sheet=document.createElement('style')
 sheet.textContent=`
 .z1132{display:flex;align-items:center;justify-content:center;gap:3px;margin:6px auto;width:fit-content;max-width:100%;padding:2px;border-radius:28px;background:#faf6ec;color:#133f34;box-shadow:0 0 0 1px #183e3026}
 .z1132 button{display:grid;place-items:center;min-height:44px;min-width:44px;margin:0;padding:0 8px;border:0;background:transparent;border-radius:24px;color:inherit;box-shadow:none;font:600 14px/1 system-ui;font-variant-numeric:tabular-nums;touch-action:manipulation}
 .z1132 button:nth-child(2){min-width:76px;background:#e8e8db}
 .z1132 button:disabled{opacity:.32}
 .z1132 button:focus-visible{outline:2px solid #aa7927}
 .z1132 button:active{background:#d6dfd0}
 .z1132 svg{width:22px;height:22px;display:block}
 .z1132-area:not(.dragging){touch-action:pan-x pan-y}
 .z1132-badge{position:fixed;pointer-events:none;z-index:2000;padding:9px 16px;border-radius:24px;background:#123d32;color:white;font:600 15px system-ui;transform:translate(-50%,-50%)}
 `
 document.head.append(sheet)
 function attach(el,kind,layout){
  const key='koZoom1132:'+kind+':'+(uid||'demo')
  let level=100
  try{const saved=Number(localStorage.getItem(key));if(levels.includes(saved))level=saved}catch{}
  const bar=document.createElement('div')
  bar.className='z1132';bar.role='group'
  bar.setAttribute('aria-label',t('Hyllyn zoomaus','Shelf zoom'))
  el.before(bar);el.classList.add('z1132-area')
  const buttons=[t('Loitonna','Zoom out'),t('Palauta oletuskoko','Reset zoom'),t('Lähennä','Zoom in')].map((label,i)=>{
   const b=document.createElement('button')
   b.type='button';b.title=label;b.setAttribute('aria-label',label)
   if(i!==1)b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.4"/><path d="M15.5 15.5 21 21M6.8 10h6.4'+(i===2?'M10 6.8v6.4':'')+'"/></svg>'
   b.onclick=e=>{e.stopPropagation();set(i===1?100:level+(i-1)*20)}
   bar.append(b);return b
  })
  function sync(){
   buttons[0].disabled=level===60;buttons[2].disabled=level===180
   buttons[1].textContent=level+' %'
   buttons[1].setAttribute('aria-label',level+' %. '+buttons[1].title)
  }
  function set(next,anchor){
   if(next===level||!levels.includes(next)||el.classList.contains('dragging'))return
   level=next;sync()
   try{localStorage.setItem(key,String(level))}catch{}
   layout()
   if(anchor){
    const target=el.querySelectorAll('.book')[anchor.index]
    if(target){
     const delta=target.getBoundingClientRect().top-anchor.top
     const panel=el.closest('dialog')
     if(panel)panel.scrollTop+=delta
     else window.scrollBy(0,delta)
    }
   }
  }
  let pinch,until=0
  const badge=document.createElement('span')
  badge.className='z1132-badge';badge.setAttribute('aria-hidden','true')
  const distance=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  function finish(e){
   if(!pinch)return
   const old=pinch;pinch=null;badge.remove();until=Date.now()+420
   if(e.type==='touchend')set(old.next,old.anchor)
  }
  el.addEventListener('touchstart',e=>{
   if(e.touches.length>2)return finish(e)
   if(e.touches.length!==2||el.classList.contains('dragging'))return
   const [a,b]=e.touches
   if(!el.contains(a.target)||!el.contains(b.target))return
   if(e.cancelable)e.preventDefault()
   const x=(a.clientX+b.clientX)/2,y=(a.clientY+b.clientY)/2
   const card=document.elementFromPoint(x,y)?.closest('.book')||a.target.closest('.book')||b.target.closest('.book')
   pinch={start:Math.max(1,distance(e.touches)),next:level,anchor:card&&el.contains(card)?{index:[...el.querySelectorAll('.book')].indexOf(card),top:card.getBoundingClientRect().top}:null}
   badge.style.left=x+'px';badge.style.top=y+'px';badge.textContent=level+' %'
   ;(el.closest('dialog')||document.body).append(badge)
  },{passive:false})
  el.addEventListener('touchmove',e=>{
   if(!pinch||e.touches.length!==2)return
   if(e.cancelable)e.preventDefault()
   const value=level*distance(e.touches)/pinch.start
   pinch.next=Math.min(180,Math.max(60,Math.round(value/20)*20))
   badge.textContent=pinch.next+' %'
  },{passive:false})
  for(const name of ['touchend','touchcancel'])el.addEventListener(name,finish)
  el.addEventListener('click',e=>{if(Date.now()<until&&e.detail){e.preventDefault();e.stopImmediatePropagation()}},true)
  views.set(el,{bar,scale:()=>level/100});sync()
 }
 function scale(el,visible=true){
  const v=views.get(el)
  if(!v)return 1
  v.bar.style.display=visible?'':'none'
  return v.scale()
 }
 // Reuse loaded club cards, listeners and thumbnails, including earlier pages.
 function club(el){
  const cards=[...el.querySelectorAll('.book')]
  const ratio=scale(el,!!cards.length)
  if(!cards.length)return
  const width=30*ratio,cols=Math.floor(104/(width+4))
  const actual=Math.min(width,(100-(cols-1)*4)/cols)
  const fragment=document.createDocumentFragment()
  let row
  cards.forEach((card,i)=>{
   if(i%cols===0){
    row=document.createElement('div');row.className='rack'
    row.style.cssText='justify-content:flex-start;gap:4%;padding:24px 4% 0'
    fragment.append(row)
   }
   card.style.width=actual+'%';card.style.padding=(actual/3)+'% '+(actual/6)+'% '+(actual*.23)+'%'
   row.append(card)
  })
  el.replaceChildren(fragment)
 }
 return {attach,scale,club}
})()
