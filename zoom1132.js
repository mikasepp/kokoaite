'use strict';
// Local view preferences, never part of a book or shared shelf.
const shelfZoom1132=(()=>{
 const levels=[60,80,100,120,140,160,180]
 const views=new WeakMap()
 const sheet=document.createElement('style')
 sheet.textContent=`
 .z1132 .fitOpen{display:flex;gap:5px;font-size:13px;padding:0 10px 0 6px;white-space:nowrap}
 .z1132 .fitOpen svg{width:18px}
 @media(max-width:365px){.z1132 .fitOpen svg{display:none}.z1132 .fitOpen{padding:0 5px}}
 body:has(#fit1133[open]){overflow:hidden}
 #fit1133[open]{position:fixed;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr);margin:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;box-sizing:border-box;overflow:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);border:0;border-radius:0;background:#f8f2e7;color:#123e32}
 #fit1133 .fitHead{display:flex;align-items:center;justify-content:space-between;padding:4px 12px;font:18px Georgia,serif}
 #fit1133 .fitHead button{padding:0 12px;min-height:44px;background:transparent;border:0;color:inherit;font-weight:600}
 #fit1133 .fitArea{position:relative;min-height:0;overflow:hidden;margin:0 6px 6px;background:#ece0ce var(--birch) center/cover;box-shadow:inset 0 0 8px #502d1430}
 #fit1133 .fitRow{position:absolute;width:100%;background:linear-gradient(#35220e30,transparent 25%,#3e280d15)}
 #fit1133 .fitRow:after{content:'';position:absolute;bottom:0;left:0;right:0;height:var(--trim1133);background:var(--trim,linear-gradient(#fff9ee,#ba9f80))}
 #fit1133 .fitBook{position:absolute;bottom:var(--trim1133);padding:0;margin:0;border:0;border-radius:0;min-width:0;min-height:0;overflow:hidden;container-type:inline-size;box-shadow:inset 1px 0 #0002,inset -1px 0 #fff2;background-repeat:no-repeat;color:#fff4d8}
 #fit1133 .fitBook img{display:block;width:100%;height:100%;object-fit:contain}
 #fit1133 .fitBook span{display:block;font:600 13cqw/1.1 Georgia,serif;overflow-wrap:anywhere;padding:4%;text-shadow:0 1px 2px #0009}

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
 function overview(el,all){
  if(!el.isConnected||document.querySelector('#fit1133'))return
  const panel=document.createElement('dialog')
  panel.id='fit1133'
  panel.setAttribute('aria-label',t('Koko hylly','Full shelf'))
  const head=document.createElement('div'),label=document.createElement('strong'),close=document.createElement('button'),area=document.createElement('div')
  head.className='fitHead';area.className='fitArea'
  close.type='button';close.textContent=t('Sulje','Close')
  head.append(label,close);panel.append(head,area);document.body.append(panel)
  let frame=0,ended=false
  const redraw=()=>{if(!frame&&!ended)frame=requestAnimationFrame(drawFit)}
  const changes=new MutationObserver(redraw),resize=new ResizeObserver(redraw)
  const parent=el.closest('dialog')
  function exit(){
   if(ended)return
   ended=true;changes.disconnect();resize.disconnect();cancelAnimationFrame(frame)
   window.removeEventListener('popstate',exit);parent?.removeEventListener('close',exit)
   if(panel.open)panel.close()
   panel.remove()
  }
  close.onclick=exit;panel.onclose=exit
  parent?.addEventListener('close',exit);window.addEventListener('popstate',exit)
  panel.showModal()
  if(all)all()
  resize.observe(area)
  changes.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['style','src']})
  changes.observe(el.parentNode,{childList:true})
  changes.observe(main,{childList:true})
  function drawFit(){
   frame=0
   if(!el.isConnected||!panel.open)return exit()
   const cards=[...el.querySelectorAll('.book')]
   if(!cards.length)return exit()
   label.textContent=t('Koko hylly','Full shelf')+' · '+cards.length
   const width=area.clientWidth-4,height=area.clientHeight-4
   if(width<1||height<1)return
   const side=!!el.querySelector('.spines')
   const dims=cards.map(card=>{
    const css=getComputedStyle(card)
    return {card,w:Math.max(1,parseFloat(css.width)||1),h:Math.max(1,parseFloat(css.height)||1)}
   })
   const tallest=dims.reduce((v,b)=>Math.max(v,b.h),1)
   const gap=tallest*(side?.005:.018),trim=tallest*.105
   // Pack rows in the source order. The common scale preserves relative sizes.
   function pack(s,rows){
    let used=0,total=0,rowHeight=0,row
    for(const b of dims){
     const span=(b.w+gap)*s
     if(span>width)return Infinity
     if(!used||used+span>width){
      total+=rowHeight;used=0;rowHeight=0
      if(rows){row={start:total,items:[]};rows.push(row)}
     }
     used+=span;rowHeight=Math.max(rowHeight,(b.h+trim)*s)
     if(rows){row.items.push(b);row.height=rowHeight;row.width=used}
    }
    return total+rowHeight
   }
   let low=0,high=Math.min(height/tallest,2.4)
   for(let i=0;i<20;i++){
    const mid=(low+high)/2
    if(pack(mid)<=height)low=mid
    else high=mid
   }
   const rows=[],s=low,total=pack(s,rows),out=document.createDocumentFragment()
   for(const row of rows){
    const strip=document.createElement('div')
    strip.className='fitRow'
    strip.style.cssText='top:'+((area.clientHeight-total)/2+row.start)+'px;height:'+row.height+'px;--trim1133:'+trim*s*.46+'px'
    let x=(area.clientWidth-row.width+gap*s)/2
    for(const {card,w,h} of row.items){
     const tile=document.createElement('button')
     tile.type='button';tile.className='fitBook'
     const name=card.getAttribute('aria-label')||card.textContent.trim()||t('Kirja','Book')
     tile.setAttribute('aria-label',name);tile.title=name
     Object.assign(tile.style,{width:w*s+'px',height:h*s+'px',left:x+'px',backgroundColor:card.style.backgroundColor||'#795537',backgroundImage:card.style.backgroundImage,backgroundSize:card.style.backgroundSize||'cover',backgroundPosition:card.style.backgroundPosition||'center'})
     const image=card.querySelector('img:not(.tint):not([hidden])')
     if(image?.src){
      const cover=document.createElement('img');cover.alt='';cover.referrerPolicy='no-referrer';cover.src=image.src
      cover.onerror=()=>cover.remove();tile.append(cover)
     }else if(!card.style.backgroundImage&&w*s>24){
      const title=document.createElement('span');title.textContent=card.querySelector('strong')?.textContent||name
      tile.append(title)
     }
     tile.onclick=()=>{exit();if(card.isConnected)card.click()}
     strip.append(tile);x+=(w+gap)*s
    }
    out.append(strip)
   }
   area.replaceChildren(out)
  }
  drawFit()
 }
 function attach(el,kind,layout,all){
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
  const fit=document.createElement('button')
  fit.type='button';fit.className='fitOpen'
  fit.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15 M7 9V15 M11 7V15 M15 8L17 15"/></svg>'
  fit.append(t('Koko hylly','Full shelf'))
  fit.onclick=e=>{e.stopPropagation();overview(el,all)}
  bar.append(fit)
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
