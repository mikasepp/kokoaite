const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
let en=localStorage.koLang?localStorage.koLang==='en':!navigator.language.startsWith('fi')
const t=(fi,eng)=>en?eng:fi, esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const colors=['#142d46','#803823','#175750','#794020','#203658','#344427','#661e27','#015365','#173f2c','#885917','#3f495a','#64442a']
const titles=['Salamurhaajan oppipoika','Kuninkaan salamurhaaja','Salamurhaajan taival','Dyyni','Dyynin messias','Hobitti','Taikuuden laiva','Hullu laiva','Kohtalon laiva','Taru sormusten herrasta','Majakka','Book Nook']
function seed(){return [0,1,2,3,11,4,6,7,8,5,9].map(i=>({id:i+1,art:i,nook:i===11,title:titles[i],color:colors[i],author:i===11?'':i===5||i===9?'J. R. R. Tolkien':i===3||i===4?'Frank Herbert':'Robin Hobb',series:i<3?'Näkijän taru':i<5?'Dyyni':i>=6&&i<=8?'Elolaivat':'',part:[1,2,3,1,2,'',1,2,3][i],genre:[3,4].includes(i)?'Sci-fi':'Fantasia',read:i<3,added:new Date().toISOString().slice(0,10),w:[144,147,150,155,121,129,148,148,148,158,145,98][i],h:[217,220,223,230,188,195,220,220,220,239,213,209][i],d:[34,42,52,48,21,24,44,47,51,64,32,89][i]}))}
let books=config.url?[]:JSON.parse(localStorage.koDemo||'null')||seed(), spine=localStorage.koView==='1',sort=localStorage.koSort||'manual',page='home',term='',db,uid,version=0,stream,reader
const paths=['M3 21V4h4v17z M10 21V3h4v18z M16 5l4-1 3 16-4 1z','M12 21L3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z','M12 2V22M2 12H22','M3 7H21L16 2M21 17H3L8 22','M4 20V10M12 20V3M20 20V6']
function icon(i){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'}
const btn=(a,b,c='')=>'<button class="'+c+'" data-a="'+a+'">'+b+'</button>'
function modal(title,html){stop();dialog.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close','✕','plain')+'</div>'+html;dialog.showModal();dialog.scrollTop=0}
function stop(){stream?.getTracks().forEach(x=>x.stop());reader?.stop();reader=null;stream=null}
dialog.onclose=stop
function options(obj,val){return Object.entries(obj).map(([k,v])=>'<option value="'+k+'" '+(val===k?'selected':'')+'>'+v+'</option>').join('')}
let readFilter='',searchOpen=false
function shelfIcon(path){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
}
function draw(){
 document.body.classList.add('library')
 document.documentElement.lang=en?'en':'fi';$('#lang').textContent=en?'FI':'EN'
 let labels=[t('Kirjahylly','Bookshelf'),t('Toiveet','Wishlist'),t('Lisää','Add'),t('Lainat','Loans'),t('Tilastot','Stats')]
 const tabs=[['stats',t('Koti','Home'),shelfIcon('M2 11L12 2L22 11V22H15V14H9V22H2Z')],['home',t('Hyllyt','Shelves'),icon(0)],['add','',icon(2)],['wish',labels[1],icon(1)],['more',t('Lisää','More'),shelfIcon('M4 12h.2M12 12h.2M20 12h.2')]]
 $('nav').innerHTML=tabs.map(([a,l,i])=>btn(a,i+l,a==='add'?'plus':a===page?'current':'')).join('')
 $('nav .plus').setAttribute('aria-label',t('Lisää kirja','Add book'))
 let all=books.filter(b=>!b.nook&&!b.wish),count=all.filter(b=>b.read).length
 let title=labels[['home','wish','add','loans','stats'].indexOf(page)]
 main.innerHTML='<div class="pad"><div class="mast"><h1>'+title+'</h1>'+(page==='stats'?'':'<div>'+btn('find',shelfIcon('M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'),'plain')+btn('filters',shelfIcon('M2 6h12m5 0h3M2 17h3m5 0h12M19 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M10 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0'),readFilter?'on':'plain')+'</div>')+'</div>'+
 (page==='stats'?'<h2>'+count+' / '+all.length+' '+t('luettu','read')+'</h2><progress style="width:100%" value="'+count+'" max="'+(all.length||1)+'"></progress><p>'+t('Hyllytilaa','Shelf space')+' ≈ '+(all.reduce((a,b)=>a+Number(b.d),0)/1000).toFixed(2)+' m</p>'+[...new Set(all.map(b=>b.author).filter(Boolean))].map(a=>'<p>'+esc(a)+' · '+all.filter(b=>b.author===a).length+'</p>').join(''):
 '<input type="search" id="search" placeholder="'+t('Hae kirjaa, kirjailijaa tai sarjaa…','Search books, authors or series…')+'" value="'+esc(term)+'"><div class="tools"><div class="switch">'+btn('covers',t('Kannet','Covers'),spine?'':'on')+btn('spines',t('Selkämykset','Spines'),spine?'on':'')+'</div><select id="sort">'+options({manual:t('Oma järjestys','Custom order'),author:t('Kirjailija','Author'),title:'A–Ö',genre:t('Genre','Genre'),series:t('Sarja','Series'),color:t('Väri','Colour'),added:t('Uusimmat','Newest'),read:t('Lukemattomat ensin','Unread first')},sort)+'</select></div>')+'</div><div id="rack"></div>'
 if($('#search')){
 $('#search').hidden=!searchOpen&&!term
 $('[data-a=find]').setAttribute('aria-label',t('Haku','Search'))
 $('[data-a=filters]').setAttribute('aria-label',t('Suodata','Filter'))
 $('#search').oninput=e=>{term=e.target.value;racks()};$('#sort').onchange=e=>{sort=localStorage.koSort=e.target.value;racks()};racks()}
}
function book(b,scale,side){
 let w=(side?b.d:b.w)*scale,h=b.h*scale,i=b.art,photo=side?b.back:b.cover
 let bg=photo?'background-image:url('+photo+')':(!side||b.nook)&&i!=null?'background-image:url(art.webp);background-size:400% 300%;background-position:'+i%4*100/3+'% '+Math.floor(i/4)*50+'%':''
 return '<button aria-label="'+esc(b.title)+'" data-a="show'+b.id+'" class="book '+(b.nook?'nook':'')+'" style="width:'+w+'px;height:'+h+'px;background-color:'+(side&&b.tone?b.tone:b.color)+';'+bg+'">'+(!side&&!photo&&/^https:\/\/(otava\.kauppakv\.fi|books\.google\.com|covers\.openlibrary\.org|api\.finna\.fi)\//.test(b.coverUrl)?'<img alt="" referrerpolicy="no-referrer" src="'+esc(b.coverUrl)+'" style="position:absolute;inset:0;width:100%;height:100%;z-index:1" onerror="this.hidden=true">':'')+(side&&!photo&&!b.nook&&!b.tone&&(b.cover||/^https:\/\/(otava\.kauppakv\.fi|books\.google\.com|covers\.openlibrary\.org|api\.finna\.fi)\//.test(b.coverUrl))?'<img class="tint" alt="" referrerpolicy="no-referrer" src="'+esc(b.cover||b.coverUrl)+'" onerror="this.hidden=true">':'')+(photo||b.nook?'':side?'<span class="back" >✦<span>'+esc(b.title)+'</span><b>'+esc(b.part||'◆')+'</b></span>':'<span class="face">'+esc(String(b.author||'').replace(/^([^,;]+),\s*([^,;]+)$/,'$2 $1'))+'<strong style="font-size:'+Math.min(12.5,145/Math.max(...String(b.title).split(/\s+/).map(w=>w.length),1))+'cqw">'+esc(b.title)+'</strong></span>')+'</button>'
}
function racks(){
 let el=$('#rack');if(!el||page==='stats')return
 let list=books.filter(b=>(page==='loans'?b.loan:page==='wish'?b.wish:!b.wish)&&[b.title,b.author,b.series,b.genre,b.isbn,b.loan].join(' ').toLowerCase().includes(term.toLowerCase()))
 if(typeof readFilter!=='undefined'&&readFilter)list=list.filter(b=>!b.nook&&(readFilter==='loan'?b.loan:!!b.read===(readFilter==='read')))
 if(sort!=='manual'){
 let sorted=list.filter(b=>!b.nook).sort((a,b)=>String(a[sort]||'').localeCompare(String(b[sort]||''),en?'en':'fi',{numeric:true})*(sort==='added'?-1:1)||(a.series&&a.series===b.series?a.part-b.part:0))
 list=list.map(b=>b.nook?b:sorted.shift())
 }
 if(!list.length){el.innerHTML='<div class="shelf"><div class="empty rack">'+t('Ei kirjoja tässä näkymässä','No books here')+'<p>'+btn('add',t('Lisää kirja','Add book'),'primary')+'</p></div><div class="rack"></div><div class="rack"></div></div>';return}
 let width=(el.clientWidth-14)*(spine?.93:.96),scale=Math.min(spine?1.14:.99,width/(spine?304:466),width/Math.max(...list.map(b=>spine?b.d:b.w)))
 let rows=[],row='',used=0
 for(let b of list){let size=(spine?b.d:b.w)*scale+(spine?0:3);if(row&&used+size>width){rows.push(row);row='';used=0}row+=book(b,scale,spine);used+=size}
 rows.push(row)
 const height=Math.max(200,Math.min(338,scale*238+30))
 el.style.setProperty('--bay',height+'px')
 while(rows.length<Math.ceil((innerHeight-120)/(height+16)))rows.push('')
 el.innerHTML='<div class="shelf">'+rows.map(r=>'<div class="rack '+(spine?'spines':'')+'">'+r+'</div>').join('')+'</div>'
}
window.onresize=racks
let active
function byline(name){
 return String(name||'').replace(/^([^,;]+),\s*([^,;]+)$/,'$2 $1')
}
function dateText(s){
 return /^\d{4}-\d\d-\d\d$/.test(s)?new Date(s+'T12:00:00').toLocaleDateString(en?'en-GB':'fi-FI'):s
}
function show(b){
 active=b
 const bits=[b.year,b.genre,b.pages&&b.pages+t(' s.',' pp.'),b.binding==='hard'?t('Kovakantinen','Hardcover'):b.binding==='soft'?t('Pehmeäkantinen','Paperback'):'']
 const facts=[['ISBN',b.isbn],[t('Mitat','Dimensions'),[b.w,b.h,b.d].join(' × ')+' mm'],[t('Hankittu','Acquired'),dateText(b.acquired)],[t('Lisätty','Added'),dateText(b.added)],[t('Lainassa','On loan'),b.loan]]
 const rating=Number(b.rating)||0
 modal(b.nook?'Book Nook':b.title,'<div class="hero">'+book(b,Math.min(1.25,200/b.w,245/b.h),false)+'</div>'+
 (b.nook?'':'<div class="details"><h2>'+esc(byline(b.author))+'</h2><strong>'+esc([b.series,b.part&&t('Osa ','Part ')+b.part].filter(Boolean).join(' · '))+'</strong><div class="tags">'+bits.filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'+
 '<div class="row">'+btn('read',b.read?t('✓ Luettu','✓ Read'):t('Merkitse luetuksi','Mark read'),b.read?'on':'')+
 '<div class="rating" role="group" aria-label="'+t('Oma arvio','My rating')+'">'+[1,2,3,4,5].map(i=>'<button aria-label="'+i+'/5" aria-pressed="'+(rating===i)+'" data-a="rate'+i+'">'+(i<=rating?'★':'☆')+'</button>').join('')+'</div></div>'+
 '<div class="tools">'+btn('edit',t('Muokkaa','Edit'))+(b.wish?btn('own',t('Siirrä hyllyyn','Move to shelf')):btn('loan',b.loan?t('Palauta','Return'):t('Lainaa','Lend')))+btn('enrich',t('Täydennä','Compare'),'primary')+'</div>'+
 (b.description?'<details><summary>'+t('Kirjan kuvaus','Description')+'</summary><p>'+esc(b.description)+'</p></details>':'')+
 '<dl>'+facts.filter(x=>x[1]).map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl></div>')+
 '<small>'+t('Oma järjestys','Custom order')+'</small><div class="row">'+btn('left','← '+t('Siirrä','Move'))+btn('right',t('Siirrä','Move')+' →')+btn('remove',t('Poista','Delete'),'danger')+'</div>')
}
const onlineCover=s=>/^https:\/\/(otava\.kauppakv\.fi|books\.google\.com|covers\.openlibrary\.org|api\.finna\.fi)\//.test(s)
// Detect long, nearly parallel edges on a small copy. Work in normalized coordinates.
function detectBook(src,ratio){
 const c=document.createElement('canvas'),s=320/Math.max(src.width,src.height)
 const w=c.width=Math.max(2,Math.round(src.width*s)),h=c.height=Math.max(2,Math.round(src.height*s))
 const ctx=c.getContext('2d');ctx.drawImage(src,0,0,w,h)
 const pix=ctx.getImageData(0,0,w,h).data
 function edges(vertical,start,end){
  const n=vertical?w:h,m=vertical?h:w,step=vertical?4:w*4
  const grad=new Float32Array(n*m),a=Math.max(0,Math.floor(start)),z=Math.min(m,Math.ceil(end))
  for(let y=a;y<z;y++)for(let x=1;x<n-1;x++){
   const j=4*(vertical?y*w+x:x*w+y)
   let contrast=0
   for(let k=j;k<j+3;k++)contrast+=Math.abs(pix[k+step]-pix[k-step])
   grad[y*n+x]=Math.min(1,Math.max(0,(contrast-36)/210))
  }
  let lines=[]
  for(let x=1;x<n-1;x++){
   let best={score:0,x,k:0}
   const delta=1.5/Math.max(6,z-a)
   for(let k=-.43;k<=.43;k+=delta){
    let score=0
    for(let y=a;y<z;y++){
     const p=Math.round(x+k*(y-m/2))
     if(p>0&&p<n-1)score+=grad[y*n+p]
    }
    score/=Math.max(1,z-a)
    if(score>best.score)best={score,x,k}
   }
   lines.push(best)
  }
  return lines.sort((u,v)=>v.score-u.score).slice(0,70)
 }
 function pair(lines,n,expected,vertical){
  let best=-1,result
  for(const l of lines)for(const r of lines){
   const gap=r.x-l.x
   if(gap<n*(vertical?.035:.28)||gap<expected*.32||gap>expected*2.7)continue
   const score=(l.score+r.score+Math.min(l.score,r.score))/
    (1+1.6*Math.abs(l.k-r.k)+.55*Math.abs(Math.log(gap/expected))+Math.abs((l.x+r.x)/n-1))
   if(score>best){best=score;result=[l,r]}
  }
  if(best>.19)return result
  return [-1,1].map(sign=>({x:(n+sign*expected)/2,k:0}))
 }
 const [l,r]=pair(edges(true,h*.21,h*.79),w,Math.min(w*.93,h*.8*ratio),true)
 const gap=r.x-l.x
 const [u,d]=pair(edges(false,l.x+gap*.1,r.x-gap*.1),h,Math.min(.94*h,Math.max(.56*h,gap/ratio)),false)
 function cross(v,b){
  const x=(v.x+v.k*(b.x-h/2-b.k*w/2))/(1-v.k*b.k)
  const y=b.x+b.k*(x-w/2)
  return [x/w,y/h].map(x=>Math.max(0,Math.min(1,x)))
 }
 const points=[cross(l,u),cross(r,u),cross(r,d),cross(l,d)]
 return validCorners(points)?points:[[.1,.05],[.9,.05],[.9,.95],[.1,.95]]
}
function validCorners(p){
 return p.every(([x,y],i)=>{
  const [a,b]=p[(i+1)%4],[c,d]=p[(i+2)%4]
  return (a-x)*(d-y)-(b-y)*(c-x)>.0005
 })
}
// Inverse projective mapping with bilinear sampling.
function rectify(src,points,ratio,height){
 const out=document.createElement('canvas'),w=out.width=Math.max(4,Math.min(1000,Math.round(height*ratio))),h=out.height=height
 const ctx=out.getContext('2d'),image=ctx.createImageData(w,h),dst=image.data
 const W=src.width,H=src.height,pix=src.getContext('2d').getImageData(0,0,W,H).data
 const [[a,b],[c,d],[e,f],[g,j]]=points
 const dx=a-c+e-g,dy=b-d+f-j,det=(c-e)*(j-f)-(g-e)*(d-f)
 const k=(dx*(j-f)-dy*(g-e))/det,l=((c-e)*dy-(d-f)*dx)/det
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,z=1+k*u+l*v
  const X=(W-1)*(a+(c-a+c*k)*u+(g-a+g*l)*v)/z,Y=(H-1)*(b+(d-b+d*k)*u+(j-b+j*l)*v)/z
  const i=Math.min(W-2,Math.floor(X)),m=Math.min(H-2,Math.floor(Y)),fx=X-i,fy=Y-m
  const p=4*(m*W+i),q=4*(y*w+x)
  for(let t=0;t<3;t++){
   const A=p+t,B=A+4*W
   dst[q+t]=(1-fy)*((1-fx)*pix[A]+fx*pix[A+4])+fy*((1-fx)*pix[B]+fx*pix[B+4])
  }
  dst[q+3]=255
 }
 ctx.putImageData(image,0,0);return out
}
async function cropPhoto(source,side,ratio){
 const img=new Image(),url=typeof source==='string'?source:URL.createObjectURL(source)
 try{img.src=url;await img.decode()}finally{if(typeof source!=='string')URL.revokeObjectURL(url)}
 let src=document.createElement('canvas'),s=Math.min(1,2000/Math.max(img.naturalWidth,img.naturalHeight))
 src.width=Math.max(2,Math.round(img.naturalWidth*s));src.height=Math.max(2,Math.round(img.naturalHeight*s))
 src.getContext('2d',{willReadFrequently:true}).drawImage(img,0,0,src.width,src.height)
 function rotate(){
  const c=document.createElement('canvas');c.width=src.height;c.height=src.width
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.translate(c.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(src,0,0);src=c
 }
 if(src.width>src.height*1.25)rotate()
 const box=document.createElement('dialog')
 box.style.cssText='max-height:96dvh;padding:14px;width:min(98vw,560px)'
 box.innerHTML='<strong>'+t(side?'Rajaa selkämys':'Rajaa kansi',side?'Crop spine':'Crop cover')+'</strong><p style="font-size:14px;margin:6px 0">'+t('Vedä pisteet kirjan kulmiin. Tarkista suoristettu kuva.','Drag the dots to the corners. Check the corrected image.')+'</p><canvas style="display:block;margin:auto;touch-action:none;width:100%;cursor:crosshair"></canvas><div class="row"><div class="tools" style="flex:1"></div><div class="proof"></div></div><div class="row" style="margin-top:8px"><button>'+t('Peruuta','Cancel')+'</button><button class="primary">'+t('Käytä rajausta','Apply crop')+'</button></div>'
 const view=box.querySelector('canvas'),ctx=view.getContext('2d'),proof=box.querySelector('.proof')
 const [cancel,accept]=box.querySelectorAll('button')
 let points,index=-1,offset,frame
 function paint(){
  const W=view.width,H=view.height
  ctx.drawImage(src,0,0,W,H)
  ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x*W,y*H));ctx.closePath()
  ctx.strokeStyle='#ffcf65';ctx.lineWidth=4;ctx.stroke()
  ctx.rect(0,0,W,H);ctx.fillStyle='#061d2088';ctx.fill('evenodd')
  const radius=14*W/view.clientWidth
  for(const [x,y] of points){
   ctx.beginPath();ctx.arc(x*W,y*H,radius*.7,0,Math.PI*2);ctx.fillStyle='#0c523d';ctx.fill();ctx.strokeStyle='white';ctx.stroke()
  }
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{
   const preview=rectify(src,points,ratio,side?540:180)
   if(side&&ratio<.45){
    const strip=document.createElement('canvas');strip.width=preview.height;strip.height=preview.width
    const g=strip.getContext('2d');g.translate(0,strip.height);g.rotate(-Math.PI/2);g.drawImage(preview,0,0)
    proof.parentNode.style.flexDirection='column-reverse';proof.parentNode.style.gap='0'
    proof.style.width='100%';strip.style.cssText='display:block;width:100%;margin-top:8px;max-height:80px'
    proof.replaceChildren(strip)
   }else{
    preview.style.cssText='height:90px;max-width:95px;display:block;margin:6px'
    proof.replaceChildren(preview)
   }
  })
 }
 function detect(){
  const scale=Math.min(1,1000/Math.max(src.width,src.height))
  view.width=Math.round(src.width*scale);view.height=Math.round(src.height*scale)
  view.style.width=Math.min(box.clientWidth-34,innerHeight*.49*src.width/src.height)+'px'
  points=detectBook(src,ratio);paint()
 }
 function action(label,fn){
  const button=document.createElement('button');button.textContent=label;button.onclick=fn;box.querySelector('.tools').append(button)
 }
 action(t('↻ Kierrä','↻ Rotate'),()=>{rotate();detect()})
 action(t('Tunnista','Detect'),detect)
 action(t('Koko kuva','Full image'),()=>{points=[[0,0],[1,0],[1,1],[0,1]];paint()})
 function pos(e){const r=view.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
 view.onpointerdown=e=>{
  const [x,y]=pos(e)
  const distances=points.map(([a,b])=>Math.hypot((a-x)*view.clientWidth,(b-y)*view.clientHeight))
  index=distances.indexOf(Math.min(...distances));offset=[points[index][0]-x,points[index][1]-y];view.setPointerCapture(e.pointerId)
 }
 view.onpointermove=e=>{
  if(index<0||!view.hasPointerCapture(e.pointerId))return
  const next=points.slice();next[index]=pos(e).map((v,i)=>Math.min(1,Math.max(0,v+offset[i])))
  if(validCorners(next)){points=next;paint()}
 }
 view.onlostpointercapture=()=>index=-1
 document.body.append(box);box.showModal();detect()
 return new Promise(resolve=>{
  let result
  box.onclose=()=>{cancelAnimationFrame(frame);box.remove();resolve(result)}
  cancel.onclick=()=>box.close()
  accept.onclick=()=>{const dist=(i,j)=>Math.hypot((points[i][0]-points[j][0])*src.width,(points[i][1]-points[j][1])*src.height)
   const height=Math.max(4,Math.floor(Math.min(1080,(dist(0,3)+dist(1,2))/2,(dist(0,1)+dist(3,2))/(2*ratio))))
   result=compressImage(rectify(src,points,ratio,height),side?'back':'cover');box.close()}
 })
}
function previewImages(form,b){
 const removed=new Set(),pending={}
 for(const k of ['cover','back']){
  const input=form.elements.namedItem(k),box=document.createElement('div')
  input.parentNode.after(box);box.className='preview';box.style.flexWrap='wrap'
  const original=b[k]||(k==='cover'&&onlineCover(b.coverUrl)?b.coverUrl:'')
  let source
  async function crop(file){
   const ratio=Number(form.elements.namedItem(k==='back'?'d':'w').value)/Number(form.elements.namedItem('h').value)
   const submit=form.querySelector('button.primary');submit.disabled=true
   try{
    let result=await cropPhoto(file,k==='back',ratio>0&&ratio<2?ratio:k==='back'?.15:.67)
    if(result){
     source=file;pending[k]=result;removed.delete(k);input.dataset.cropped='yes';redraw()
    }
   }catch{alert(t('Kuvan avaaminen epäonnistui. Kokeile JPEG- tai PNG-kuvaa.','Cannot open image. Try JPEG or PNG.'))}
   finally{submit.disabled=false}
  }
  function redraw(){
   box.replaceChildren()
   const src=pending[k]||(removed.has(k)?'':original)
   if(src){
    const img=new Image();img.referrerPolicy='no-referrer';img.src=src;box.append(img)
    if(src.startsWith('data:image/')){
     const cut=document.createElement('button');cut.type='button';cut.textContent=t('Rajaa','Crop');cut.onclick=()=>crop(source||src);box.append(cut)
    }
   }
   if(!src&&!original)return
   const clear=document.createElement('button');clear.type='button'
   clear.textContent=pending[k]?t('Peru rajaus','Undo crop'):src?t('Poista kuva','Remove image'):t('Palauta kuva','Restore image')
   clear.onclick=()=>{if(pending[k]){source=null;delete pending[k];delete input.dataset.cropped}else if(src)removed.add(k);else removed.delete(k);redraw()}
   box.append(clear)
  }
  input.onchange=()=>{const file=input.files[0];input.value='';if(file)crop(file)};redraw()
 }
 return {removed,pending}
}
async function coverTone(src){
 if(!src)return
 try{
  const img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';img.src=src
  await Promise.race([img.decode(),new Promise((_,fail)=>setTimeout(fail,2500))])
  const c=document.createElement('canvas');c.width=c.height=20
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0,20,20)
  const data=ctx.getImageData(0,0,20,20).data
  let sum=[0,0,0],total=0
  for(let i=0;i<data.length;i+=4){
   const rgb=data.slice(i,i+3),weight=(1+Math.max(...rgb)-Math.min(...rgb))*data[i+3]
   total+=weight;rgb.forEach((v,j)=>sum[j]+=weight*v)
  }
  if(total)return '#'+sum.map(v=>Math.round(12+v/total*.42).toString(16).padStart(2,'0')).join('')
 }catch{}
}

const field=(k,l,v='',type='text',extra='')=>'<label>'+l+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+extra+'></label>'
function edit(b,searchNow=false){
 active=b
 let f=(k,l,type,extra)=>field(k,l,b[k],type,extra)
 modal(t('Kirjan tiedot','Book details'),'<form id="edit">'+f('title',t('Nimi','Title'),'text','required')+f('author',t('Kirjailija','Author'))+'<div class="grid">'+f('isbn','ISBN')+f('year',t('Julkaisuvuosi','Year'))+f('series',t('Sarja','Series'))+f('part',t('Osa','Part'))+f('genre','Genre')+f('pages',t('Sivuja','Pages'),'number','min="1"')+'</div><label>'+t('Sidos','Binding')+'<select name="binding">'+options({'':'—',hard:t('Kovakantinen','Hardcover'),soft:t('Pehmeäkantinen','Paperback')},b.binding)+'</select></label><label>'+t('Kuvaus','Description')+'<textarea name="description" rows="4">'+esc(b.description)+'</textarea></label>'+f('acquired',t('Hankittu','Acquired'),'date')+'<div class="grid">'+['w','h','d'].map((k,i)=>f(k,t(['Leveys','Korkeus','Paksuus'][i],['Width','Height','Thickness'][i])+' mm','number','required min="1" max="600"')).join('')+f('color',t('Väri','Colour'),'color')+'</div><small>'+t('Oletusmitat ovat arvioita.','Default dimensions are estimates.')+'</small>'+field('cover',t('Kansikuva','Cover photo'),'','file','accept="image/*"')+field('back',t('Selkämys','Spine photo'),'','file','accept="image/*"')+'<label><select name="wish">'+options({no:t('Kirjahylly','Bookshelf'),yes:t('Toiveet','Wishlist')},b.wish?'yes':'no')+'</select></label><button class="primary wide">'+t('Tallenna','Save')+'</button></form>')
 const {removed,pending}=previewImages($('#edit'),b)
 if(b.tone)$('#edit [name=color]').value=b.tone
 const applySuggestions=completeFields($('#edit'),b)
 if(searchNow)$('#suggest').click()
 $('#edit').onsubmit=async e=>{
 e.preventDefault();let data=Object.fromEntries(new FormData(e.target)),next={...b,sources:{...b.sources}}
 const warning=ownership({...data,id:b.id})
 if(warning&&(!books.some(x=>x.id===b.id)||isbnKey(b.isbn)!==isbnKey(data.isbn))&&!confirm(warning+t('. Lisää silti?','. Add anyway?')))return
 const submit=e.target.querySelector('button.primary');submit.disabled=true
 for(const k of removed){delete next[k];delete next[k+"Path"];delete next.sources[k];if(k==='cover'){delete next.coverUrl;delete next.tone}}
 for(const k in next.sources)if(k!=='cover'&&String(data[k])!==String(b[k]))delete next.sources[k]
 try{for(let k of ['cover','back']){if(pending[k]){delete next.sources[k];next[k]=pending[k];next[k+'Fmt']=1;if(k==='cover')delete next.coverUrl};delete data[k]}
 
 await applySuggestions(data,next)
 if(data.color!==(b.tone||b.color)||b.colorManual)next.tone=data.color
 else if((next.cover||next.coverUrl)!==(b.cover||b.coverUrl)||(!b.tone&&!b.colorManual)){
  next.tone=await coverTone(next.cover||next.coverUrl)
 }
 if(data.color!==(b.tone||b.color))next.colorManual=true
 Object.assign(next,data,{wish:data.wish==='yes'});if(next.wish)next.loan=''
 await save(books.some(x=>x.id===b.id)?books.map(x=>x.id===b.id?next:x):[...books,next],next.wish?'wish':'home')
 }catch(err){alert(err.message)}finally{submit.disabled=false}
 }
}
const limits={cover:[720,1080,180*1024],back:[240,1080,70*1024]}
function compressImage(img,key){
 const [mw,mh,max]=limits[key],W=img.naturalWidth||img.width,H=img.naturalHeight||img.height
 let scale=Math.min(1,mw/W,mh/H)
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 for(;;){
  canvas.width=Math.max(1,Math.floor(W*scale));canvas.height=Math.max(1,Math.floor(H*scale))
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,canvas.width,canvas.height)
  for(const quality of [.88,.81,.74,.66]){
   const jpeg=canvas.toDataURL('image/jpeg',quality)
   if(jpeg.startsWith('data:image/jpeg;')&&jpeg.split(',')[1].length*.75<=max)return jpeg
  }
  if(canvas.height<8)throw Error('JPEG')
  scale*=.85
 }
}
async function resizeImage(src,key){
 const img=new Image();img.src=src;await img.decode()
 return compressImage(img,key)
}
async function photo(file){
 const url=URL.createObjectURL(file)
 try{return await resizeImage(url,'cover')}finally{URL.revokeObjectURL(url)}
}
const bucket=()=>db.storage.from('kokoaite-books')
let storageReady=false,saving=false
const fileCache=new Map()
function readData(blob){
 return new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(blob)})
}
async function restoreImages(items){
 const jobs=[]
 for(const item of items)for(const k of ['cover','back']){
  const path=item[k+'Path']
  if(!path)continue
  jobs.push(async()=>{
   try{
   if(!path.startsWith(uid+'/'))throw Error('Invalid image reference')
   const {data,error}=await bucket().download(path)
   if(error)throw error
   item[k]=await readData(data);fileCache.set(path,item[k])
   }catch{ /* Keep the private path for retry even when offline. */ }
  })
 }
 await Promise.all(Array.from({length:4},async()=>{while(jobs.length)await jobs.shift()()}))
}
function pathsOf(items){return new Set(items.flatMap(b=>[b.coverPath,b.backPath]).filter(Boolean))}
async function storeImages(items){
 const local=[],remote=[]
 for(const b of items){
  const copy={...b}
  for(const k of ['cover','back']){
   const p=k+'Path'
   if(!b[k])continue
   if(copy[p]&&fileCache.get(copy[p])===b[k])continue
   if(b[k+'Fmt']!==1)copy[k]=await resizeImage(b[k],k)
   copy[k+'Fmt']=1
   if(!storageReady)continue
   const blob=await (await fetch(copy[k])).blob()
   const path=uid+'/'+crypto.randomUUID()+'.jpg'
   const {error}=await bucket().upload(path,blob,{contentType:'image/jpeg',upsert:false})
   if(error)throw error
   const verify=await bucket().download(path)
   if(verify.error||await readData(verify.data)!==copy[k])throw Error('Image verification failed')
   copy[p]=path;fileCache.set(path,copy[k])
  }
  local.push(copy)
  const record={...copy}
  for(const k of ['cover','back'])if(record[k+'Path'])delete record[k]
  remote.push(record)
 }
 return {local,remote}
}
function imageStats(items){
 let count=0,stored=0,missing=0,bytes=0
 for(const b of items)for(const k of ['cover','back']){
  const path=b[k+'Path'],src=b[k]
  if(path||src)count++
  if(path)stored++
  if(path&&!src)missing++
  if(src?.startsWith('data:'))bytes+=Math.floor((src.length-src.indexOf(',')-1)*.75)-(src.endsWith('==')?2:src.endsWith('=')?1:0)
 }
 return {count,stored,missing,bytes}
}
function imageStatus(){
 const {count,stored,missing,bytes}=imageStats(books)
 const size=(bytes/1048576).toLocaleString(document.documentElement.lang||'fi',{maximumFractionDigits:2})
 return '<p>'+t('Omat kuvat','Uploaded images')+' · '+count+'<br><small>'+ (storageReady?'Storage '+stored+' / '+count:t('Kuvat tallentuvat vielä hyllyn tietoihin.','Images are still embedded in shelf data.'))+' · '+t('Ladattu','Loaded')+' '+size+' MiB</small></p>'+
 (missing?'<p role="alert">'+t('Kuvia lataamatta','Images unavailable')+' · '+missing+'</p>'+btn('retryImages',t('Yritä uudelleen','Retry images'),'wide'):'')+
 (storageReady&&stored<count?btn('migrate',t('Siirrä kuvat Storageen','Move images to Storage'),'wide'):'')
}
function cleanSeries(value,author=''){
 let s=String(value||'').replace(/\s*\(teksti\s*:\s*nide\)\s*\.?$/i,'').trim()
 for(const a of [author,byline(author)])if(a&&s.toLowerCase().startsWith(a.toLowerCase()+'. '))s=s.slice(a.length+2)
 return s.replace(/^[^,.]+,\s+[^,.]+\.\s+/,'').replace(/\s*;\s*\d+\.?$/,'').replace(/\.$/,'').trim()
}
function seriesInfo(x){
 const s=x.series?.[0],value=s?.name||s?.title||s
 return {series:typeof value==='string'?cleanSeries(value,x.nonPresenterAuthors?.[0]?.name):'',part:String(s?.number||s?.volume||String(value||'').match(/;\s*(\d+)\.?$/)?.[1]||'').match(/\d+/)?.[0]||''}
}
function seriesView(){
 const groups=new Map()
 for(const b of books){
  const name=cleanSeries(b.series,b.author)
  if(!name||b.nook)continue
  const key=name.toLocaleLowerCase()
  if(!groups.has(key))groups.set(key,{name,items:[]})
  groups.get(key).items.push(b)
 }
 let content=''
 for(const {name,items} of groups.values()){
  const owned=new Set(items.filter(b=>!b.wish).map(b=>Number(b.part)).filter(n=>Number.isInteger(n)&&n>0&&n<=500))
  const last=Math.max(0,...owned),missing=Array.from({length:last},(_,i)=>i+1).filter(n=>!owned.has(n))
  content+='<h2>'+esc(name)+'</h2>'+items.sort((a,b)=>a.part-b.part).map(b=>btn('show'+b.id,esc((b.part||'–')+' · '+b.title)+(b.wish?' ♡':b.read?' ✓':''),'result')).join('')+(missing.length?'<p>'+t('Hyllystä puuttuu','Missing from shelf')+' '+missing.join(', ')+'</p>':'')
 }
 modal(t('Kirjasarjat','Series'),'<small>'+t('Puuttuvat osat päätellään suurimpaan omistamaasi osanumeroon asti. ♡ = toive.','Gaps up to your highest owned volume. ♡ = wishlist.')+'</small>'+(content||'<p>'+t('Lisää kirjalle sarja ja osanumero.','Enter a series and part number.')+'</p>'))
}
function isbnKey(value){
 const s=String(value||'').replace(/[-\s]/g,'').toUpperCase()
 if(!/^\d{9}[\dX]$/.test(s))return s
 const stem='978'+s.slice(0,9)
 return stem+(10-[...stem].reduce((a,c,i)=>a+Number(c)*(i%2?3:1),0)%10)%10
}
function matchBooks(b){
 const same=books.filter(x=>!x.nook&&x.id!==b.id&&b.isbn&&isbnKey(x.isbn)===isbnKey(b.isbn))
 if(same.length)return same
 const norm=s=>String(s||'').trim().toLowerCase()
 return books.filter(x=>!x.nook&&x.id!==b.id&&b.title&&norm(x.title)===norm(b.title)&&(!b.author||norm(byline(x.author))===norm(byline(b.author))))
}
function ownership(b){
 const matches=matchBooks(b)
 if(matches.some(x=>!x.wish&&b.isbn&&isbnKey(b.isbn)===isbnKey(x.isbn)))return t('Omistat jo tämän painoksen','Already owned')
 if(matches.some(x=>!x.wish))return t('Sama nimi hyllyssä – tarkista painos','Same title – check edition')
 if(matches.length)return t('Toivelistalla','On wishlist')
 return ''
}
let batch=[],scanToken=0,batchLoaded=false
function saveQueue(){
 try{
  if(batch.length)sessionStorage.setItem('koQueue:'+(uid||'demo'),JSON.stringify(batch))
  else sessionStorage.removeItem('koQueue:'+(uid||'demo'))
 }catch{}
}
function multiScan(shop=false){
 if(!batchLoaded){
  batchLoaded=true
  try{const rows=JSON.parse(sessionStorage.getItem('koQueue:'+(uid||'demo')))
   if(Array.isArray(rows))batch=rows
  }catch{}
 }
 const name=shop?t('Kirjakauppatila','Bookshop'):t('Sarjaskannaus','Batch scan')
 modal(name,'<video playsinline muted style="max-height:24dvh"></video><small id="cam"></small><form class="row" id="codeForm"><input required inputmode="numeric" placeholder="ISBN"><button>'+t('Hae','Find')+'</button></form><div id="report" aria-live="polite"></div><div id="queue"></div>')
 const v=$('video'),report=$('#report'),queue=$('#queue'),cam=$('#cam'),token=++scanToken
 let previous='',busy=false
 const pending=new Set()
 function render(){
  if(shop||!v.isConnected)return
  saveQueue()
  queue.innerHTML=batch.length?'<p>'+t('Valitse tallennettavat painokset','Select editions to save')+'</p>'+batch.map((x,i)=>'<div style="padding:8px 0;border-top:1px solid #ddd"><small>'+esc(x.code)+'</small><label class="row"><input style="width:22px;flex:none" type="checkbox" data-row="'+i+'" '+(x.selected?'checked':'')+' '+(!x.hits.length?'disabled':'')+'><select style="flex:1" data-pick="'+i+'">'+(x.hits.map((b,j)=>'<option value="'+j+'" '+(x.pick===j?'selected':'')+'>'+esc([b.title,b.year,b.source].filter(Boolean).join(' · '))+'</option>').join('')||'<option>'+t('Ei osumia','No results')+'</option>')+'</select></label><small>'+esc(x.hits.length?[x.hits[x.pick].author,ownership(x.hits[x.pick])].filter(Boolean).join(' · '):'')+'</small><button class="plain" data-drop="'+i+'">×</button></div>').join('')+'<button id="commitQueue" class="wide primary">'+t('Tallenna valitut','Save selected')+' ('+batch.filter(x=>x.selected).length+')</button>':''
  queue.querySelectorAll('[data-row]').forEach(el=>el.onchange=()=>{batch[el.dataset.row].selected=el.checked;render()})
  queue.querySelectorAll('[data-pick]').forEach(el=>el.onchange=()=>{let x=batch[el.dataset.pick];x.pick=Number(el.value);x.selected=false;render()})
  queue.querySelectorAll('[data-drop]').forEach(el=>el.onclick=()=>{batch.splice(el.dataset.drop,1);previous='';render()})
  if($('#commitQueue'))$('#commitQueue').onclick=async()=>{
   const selected=batch.filter(x=>x.selected)
   if(!selected.length||busy)return
   const items=selected.map((x,i)=>({...fresh(),...x.hits[x.pick],id:Date.now()+i,wish:false}))
   if(items.some(b=>ownership(b))&&!confirm(t('Mukana on hyllyssä tai toivelistalla olevia kirjoja. Lisää erillisinä kappaleina?','Some books already exist. Add separate copies?')))return
   busy=true;stop()
   if(await save([...books,...items],'home')){batch=batch.filter(x=>!selected.includes(x));saveQueue()}
   busy=false
  }
 }
 async function take(value,manual=false){
  const code=isbnKey(value)
  if(!dialog.open||!v.isConnected||(!manual&&previous===code)||saving)return
  if(!/^97[89]\d{10}$/.test(code)){report.textContent=t('Tarkista ISBN','Check ISBN');return}
  if(busy){
   if(!shop&&!batch.some(x=>x.code===code))pending.add(code)
   else if(shop){pending.clear();pending.add(code)}
   return
  }
  previous=code
  if(!shop&&batch.some(x=>x.code===code)){report.textContent=t('Jo jonossa','Already queued')+' · '+code;return}
  const known=matchBooks({isbn:code})[0]
  if(shop&&known){report.textContent=known.title+' · '+ownership({isbn:code});return}
  busy=true;report.textContent=code+' · '+t('Haetaan…','Searching…')
  const hits=await searchBooks(code).catch(()=>[])
  busy=false
  if(token!==scanToken||!v.isConnected||!dialog.open)return
  const item=hits[0]||{isbn:code}
  report.textContent=[item.title||code,ownership(item)||t('ISBN ei ole hyllyssä','ISBN not on shelf')].join(' · ')
  if(!shop){batch.unshift({code,hits,pick:0,selected:false});render()}
  if(pending.size){
   const next=pending.values().next().value
   pending.delete(next)
   await take(next,true)
  }
 }
 $('#codeForm').onsubmit=e=>{e.preventDefault();const input=e.target.querySelector('input');take(input.value,true);input.value=''}
 render()
 scan(v,code=>take(code),cam)
}
function fresh(){return {id:Date.now(),w:145,h:215,d:32,color:colors[books.length%10],wish:page==='wish',added:new Date().toISOString().slice(0,10)}}
function add(){
 modal(t('Lisää kirja','Add book'),'<form class="row" id="lookup"><input required type="search" placeholder="'+t('ISBN tai nimi','ISBN or title')+'"><button class="primary">'+t('Hae','Search')+'</button></form>'+btn('scan',t('Skannaa viivakoodi','Scan barcode'),'wide')+btn('batch',t('Sarjaskannaus','Batch scan')+(batch.length?' ('+batch.length+')':''),'wide')+btn('shop',t('Kirjakauppatila','Bookshop'),'wide')+'<section></section>'+btn('manual',t('Lisää käsin','Enter manually'),'wide')+btn('nook','+ Book Nook','wide'))
 $('#lookup').onsubmit=e=>{e.preventDefault();lookup($('#lookup input').value.trim())}
}
let results=[]
async function searchBooks(q){
 const isbn=q.replace(/[- ]/g,''),code=/^(\d{13}|\d{9}[\dX])$/i.test(isbn)
 const json=async url=>{let r=await fetch(url,{signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error();return r.json()}
 let hits=await Promise.allSettled([
 json('https://api.finna.fi/v1/search?limit=8&filter[]=~format%3A%220%2FBook%2F%22&type='+(code?'ISN':'Title')+'&lookfor='+encodeURIComponent(code?isbn:q)+'&field[]=title&field[]=nonPresenterAuthors&field[]=year&field[]=isbns&field[]=summary&field[]=physicalDescriptions&field[]=series').then(r=>r.records.map(x=>({...seriesInfo(x),title:x.title,author:x.nonPresenterAuthors?.[0]?.name||x.primaryAuthors?.[0]?.name,year:x.year,isbn:code?isbn:x.isbns?.[0],description:x.summary?.[0],pages:x.physicalDescriptions?.[0]?.match(/(\d+) s/)?.[1],source:'Finna'}))),
 json('https://openlibrary.org/search.json?limit=8&fields=title,author_name,first_publish_year,isbn,number_of_pages_median&'+(code?'isbn=':'title=')+encodeURIComponent(code?isbn:q)).then(r=>r.docs.map(x=>({title:x.title,author:x.author_name?.join(', '),isbn:code?isbn:'',source:'Open Library'})))])
 return hits.flatMap(r=>r.value||[]).filter(x=>x.title)
}
let searchId=0
async function lookup(q){
 stop();const el=$('section'),id=++searchId;el.textContent=t('Haetaan…','Searching…')
 const found=await searchBooks(q)
 if(!el.isConnected||id!==searchId)return
 results=found
 el.innerHTML=results.length?'<small>'+t('Tarkista painos ennen tallennusta','Check edition before saving')+'</small>'+results.map((b,i)=>btn('hit'+i,esc([b.title,byline(b.author),b.year,b.source,ownership(b)].filter(Boolean).join(' · ')),'result')).join(''):'<p>'+t('Ei tuloksia tai hakupalvelu ei vastaa. Voit lisätä käsin.','No results or service unavailable. Try manual entry.')+'</p>'
}
function loadScript(src){return new Promise((ok,no)=>{let s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
async function scan(video,onCode,message){
 stop();let el=message||$('section')
 if(!video)el.innerHTML='<video playsinline muted></video>'
 const v=video||$('video')
 try{
 if(!window.ZXingBrowser)await loadScript('https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js')
 if(!v.isConnected||!dialog.open)return
 const acquired=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}})
 if(!v.isConnected||!dialog.open){acquired.getTracks().forEach(x=>x.stop());return}
 stream=acquired
 reader=await new ZXingBrowser.BrowserMultiFormatReader().decodeFromStream(stream,v,(r,e,c)=>{if(r&&/^97[89]\d{10}$/.test(r.getText())){if(onCode){onCode(r.getText());return}c.stop();$('#lookup input').value=r.getText();lookup(r.getText())}})
 }catch{stop();el.textContent=t('Kamera ei käynnistynyt. Syötä ISBN.','Camera unavailable. Enter ISBN.')}
}
async function save(next,target=page){
 if(saving)return false
 saving=true
 const expected=version,old=pathsOf(books)
 try{
 if(uid){
 const {local,remote}=await storeImages(next)
 next=local
 let {data,error}=await db.from('shelves').update({items:remote,version:expected+1}).eq('owner',uid).eq('version',expected).select('version').single()
 if(error)throw error
 version=data.version
 const keep=pathsOf(next)
 const obsolete=[...old].filter(path=>!keep.has(path)&&path.startsWith(uid+'/'))
 if(obsolete.length)bucket().remove(obsolete).then(({error})=>{if(!error)obsolete.forEach(p=>fileCache.delete(p))})
 }else localStorage.koDemo=JSON.stringify(next)
 books=next;page=target;term='';readFilter='';dialog.close();draw();return true
 }catch{alert(t('Tallennus epäonnistui. Tarkista tallennustila ja yhteys tai lataa muutokset uudelleen.','Save failed. Check storage and connection or refresh to see changes.'))}finally{saving=false}
}
function change(values){return save(books.map(b=>b===active?{...b,...values}:b))}
function move(by){
 let arr=[...books],i=arr.indexOf(active),j=i+by
 while(arr[j]&&!!arr[j].wish!==!!active.wish)j+=by
 if(!arr[j])return
 arr.splice(i,1);arr.splice(j,0,active);sort=localStorage.koSort='manual';save(arr,active.wish?'wish':'home')
}
function csv(){
 const keys=['rating','title','author','isbn','year','series','part','genre','pages','binding','description','added','acquired','w','h','d','read','wish']
 let rows=[keys,...books.filter(b=>!b.nook).map(b=>keys.map(k=>String(b[k]??'').replace(/^(?=\s*[=+@-])/,"'")))]
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Kokoaite.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('#lang').onclick=()=>{en=!en;localStorage.koLang=en?'en':'fi';if(config.url&&!uid)login();else draw()}
$('#menu').onclick=()=>modal('Kokoaite','<p>0.5.1 · 8bit Media</p>'+btn('series',t('Kirjasarjat','Series'),'wide')+imageStatus()+btn('loans',t('Lainat','Loans'),'wide')+btn('language',t('Kieli · English','Language · Suomi'),'wide')+'<p>'+(uid?t('Oma kokoelma','My collection'):t('Paikallinen demo. Esimerkkikannet ja mitat ovat kuvitteellisia. Muutokset tallentuvat vain tähän selaimeen.','Local demo. Illustrative covers and sizes. Changes are saved only in this browser.'))+'</p>'+btn('html',t('Vie hylly HTML','Export shelf HTML'),'wide')+btn('csv',t('Vie CSV','Export CSV'),'wide')+btn(uid?'logout':'clear',uid?t('Kirjaudu ulos','Sign out'):t('Tyhjennä demohylly','Clear demo shelf'),'wide')+(!uid?btn('reset',t('Palauta esimerkkikirjat','Restore sample books'),'wide'):''))
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-a]')?.dataset.a;if(!a)return
 if(a==='more')return $('#menu').click()
 if(a==='language'){dialog.close();return $('#lang').click()}
 if(a==='find'){
  const box=$('#search');searchOpen=box.hidden;box.hidden=!searchOpen
  if(searchOpen)box.focus();else{term=box.value='';racks()}
  return
 }
 if(a==='filters')return modal(t('Suodata','Filter'),[['',t('Kaikki','All')],['read',t('Luetut','Read')],['unread',t('Lukemattomat','Unread')],['loan',t('Lainassa','On loan')]].map(([k,l])=>btn('filter-'+k,l,'wide '+(readFilter===k?'on':''))).join(''))
 if(a.startsWith('filter-')){readFilter=a.slice(7);dialog.close();draw();return}
 if(['home','wish','loans','stats'].includes(a)){dialog.close();searchOpen=false;readFilter='';page=a;term='';draw();scrollTo(0,0);return}
 if(a.startsWith('rate')){
  const n=Number(a.slice(4)),id=active.id
  dialog.querySelectorAll('.rating button').forEach(x=>x.disabled=true)
  change({rating:active.rating===n?0:n}).then(ok=>{if(ok)show(books.find(x=>x.id===id));else dialog.querySelectorAll('.rating button').forEach(x=>x.disabled=false)})
  return
 }
 if(a.startsWith('show'))return show(books.find(x=>x.id===Number(a.slice(4))))
 if(a.startsWith('hit'))return edit({...fresh(),...results[Number(a.slice(3))]})
 switch(a){
 case 'close':dialog.close();break
 case 'covers':case 'spines':spine=a==='spines';localStorage.koView=spine?'1':'0';draw();break
 case 'read':change({read:!active.read});break
 case 'left':move(-1);break
 case 'right':move(1);break
 case 'remove':if(confirm(t('Poistetaanko kohde?','Delete item?')))save(books.filter(b=>b!==active));break
 case 'enrich':edit(active,true);break
 case 'edit':edit(active);break
 case 'own':change({wish:false});break
 case 'loan':{let loan=active.loan?'':prompt(t('Lainaajan nimi','Borrower name'));if(loan!==null)change({loan:loan.trim()});break}
 case 'add':add();break
 case 'series':seriesView();break
 case 'batch':multiScan();break
 case 'shop':multiScan(true);break
 case 'retryImages':location.reload();break
 case 'migrate':if(confirm(t('Pakkaa ja siirrä nykyiset kuvat yksityiseen Storageen?','Compress and move existing images to private Storage?')))save(books);break
 case 'scan':scan();break
 case 'manual':{let q=$('#lookup input').value;edit({...fresh(),...(/^\d/.test(q)?{isbn:q}:{title:q})});break}
 case 'nook':save([...books,{...seed().find(x=>x.nook),id:Date.now()}],'home');break
 case 'html':exportShelf();break;case 'csv':csv();break
 case 'logout':batch=[];saveQueue();db.auth.signOut({scope:'local'}).then(()=>location.reload());break
 case 'clear':case 'reset':if(confirm(t('Korvataanko kaikki demotiedot?','Replace all demo data?')))save(a==='clear'?[]:seed(),'home')
 }
})
function login(){
 document.documentElement.lang=en?'en':'fi';$('#lang').textContent=en?'FI':'EN'
 $('#menu').hidden=true
 main.innerHTML='<form class="pad"><h1>'+t('Kirjaudu sisään','Sign in')+'</h1>'+field('email',t('Sähköposti','Email'),'','email','required')+field('password',t('Salasana','Password'),'','password','required')+'<button class="primary wide">'+t('Kirjaudu','Sign in')+'</button><p></p></form>'
 $('form').onsubmit=async e=>{e.preventDefault();let {error}=await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));if(error)$('form p').textContent=t('Kirjautuminen epäonnistui','Login failed');else location.reload()}
}
let stage='SDK'
async function init(){
 if(!config.url)return draw()
 $('#menu').hidden=true
 await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2')
 db=supabase.createClient(config.url,config.key)
 stage='AUTH'
 const {data:{user},error:authError}=await db.auth.getUser()
 if(!user){
  if(authError&&authError.name!=='AuthSessionMissingError'&&authError.status!==401&&authError.status!==403)throw authError
  return login()
 }
 async function readShelf(){
  stage='READ'
  const {data,error}=await db.from('shelves').select('*').eq('owner',user.id).limit(1)
  if(error)throw error
  return data[0]
 }
 let row=await readShelf()
 if(!row){
  stage='CREATE'
  const {error}=await db.from('shelves').insert({owner:user.id})
  if(error&&error.code!=='23505')throw error
  row=await readShelf()
  if(!row)throw {code:'NOT_VISIBLE'}
 }
 stage='VIEW'
 if(!Array.isArray(row.items))throw {code:'ITEMS'}
 uid=user.id;books=row.items;version=row.version;storageReady=row.storage_ready===true;stage='IMAGES';await restoreImages(books);$('#menu').hidden=false
 db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')location.reload()});draw()
}
init().catch(err=>{
 const code=String(err?.code||err?.status||err?.name||'NETWORK').replace(/[^a-z0-9_]/gi,'').slice(0,32)
 const hint=['PGRST205','42P01'].includes(code)?t('Supabase ei löydä shelves-taulua. Tarkista SQL-asennus ja Data API.','Supabase cannot find shelves. Check SQL setup and Data API.'):
 ['42501','NOT_VISIBLE'].includes(code)?t('Tarkista shelves-taulun käyttöoikeudet ja RLS-säännöt.','Check shelves permissions and RLS policies.'):
 ['42703','PGRST204'].includes(code)?t('Hyllytaulun sarakkeet eivät vastaa sovellusta.','Check shelf columns.'):
 stage==='SDK'?t('Supabase-kirjasto ei latautunut.','Supabase library failed to load.'):
 stage==='AUTH'?t('Istunnon tarkistus epäonnistui.','Session check failed.'):
 t('Hyllyn avaaminen epäonnistui. Jos virhe toistuu, ilmoita alla oleva koodi.','Could not open shelf. If this persists, report the code below.')
 main.innerHTML='<div class="pad"><h2>'+t('Avaaminen keskeytyi','Unable to open')+'</h2><p>'+hint+'</p><code>0.5.1 · '+stage+' / '+code+'</code><button class="primary wide" id="retry">'+t('Yritä uudelleen','Try again')+'</button>'+(db?btn('logout',t('Kirjaudu ulos','Sign out'),'wide'):'')+'</div>'
 $('#retry').onclick=()=>location.reload()
})
async function exportShelf(){
 if(imageStats(books.filter(b=>!b.wish)).missing&&!confirm(t('Osa kuvista ei latautunut. Vie HTML ilman niitä?','Some images could not load. Export HTML without them?')))return
 try{
 const art=await (await fetch('art.webp')).blob()
 const data=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(art)})
 const css=Array.from(document.styleSheets[0].cssRules,r=>r.cssText).join('\n')
 let clean=books.filter(b=>!b.wish).map(({loan,acquired,coverUrl,coverPath,backPath,...b})=>b)
 let html='<!doctype html><html lang="'+document.documentElement.lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kokoaite</title><style>'+css+'.book{cursor:default}</style><body class="library"><main><div class="pad"><div class="mast"><h1>Kokoaite</h1></div><input type="search" id="search" placeholder="'+t('Hae','Search')+'"><button class="wide" id="toggle">'+t('Kannet / Selkämykset','Covers / Spines')+'</button></div><div id="rack"></div></main><script>const books='+JSON.stringify(clean).replaceAll('<','\\u003c')+',en='+en+',page="home",sort='+JSON.stringify(sort).replaceAll('<','\\u003c')+',art='+JSON.stringify(data)+',esc='+esc.toString()+',t='+t.toString()+', $=q=>document.querySelector(q);let spine='+spine+',term="";'+book.toString().replace('url(art.webp)',"url('+art+')")+';'+racks.toString()+';document.getElementById("search").oninput=e=>{term=e.target.value;racks()};document.getElementById("toggle").onclick=()=>{spine=!spine;racks()};window.onresize=racks;racks()</script></html>'
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download='Kokoaite.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }catch{alert(t('Vienti epäonnistui','Export failed'))}
}

function completeFields(form,b){
 const field=k=>form.elements.namedItem(k)
 const panel=document.createElement('section')
 panel.style.cssText='padding:12px;background:#eee9da;border-radius:14px;overflow-wrap:anywhere'
 form.prepend(panel)
 panel.innerHTML='<strong>'+t('Vertaa ja täydennä','Compare book details')+'</strong><p style="font-size:14px">'+t('Haku jakaa ISBN:n tai nimen ja tekijän Finnan, Open Libraryn ja Google Booksin kanssa. Kansi voi jäädä verkkolinkiksi, jos kuvaa ei voi tallentaa. Tarkista painos.','Search shares ISBN or title and author with Finna, Open Library and Google Books. Covers may be saved as online links. Check the edition.')+'</p><button type="button" class="wide" id="suggest">'+t('Hae kansi ja ehdotukset','Find cover and details')+'</button><div aria-live="polite"></div>'
 const out=panel.querySelector('div'),button=panel.querySelector('button')
 const labels={cover:t('Kansikuva','Cover'),series:t('Sarja','Series'),part:t('Osa','Part'),genre:'Genre',binding:t('Sidos','Binding'),pages:t('Sivuja','Pages'),description:t('Kuvaus','Description'),year:t('Vuosi','Year'),author:t('Kirjailija','Author'),title:t('Nimi','Title')}
 let choices=[],run=0
 const current=k=>k==='cover'?(b.cover||b.coverUrl||''):field(k).value.trim()
 const display=(k,v)=>k==='binding'?(v==='hard'?t('Kovakantinen','Hardcover'):t('Pehmeäkantinen','Paperback')):v
 function reset(){run++;choices=[];out.replaceChildren();button.disabled=false}
 for(let k of ['isbn','title','author'])field(k).addEventListener('input',reset)
 button.onclick=async()=>{
  reset()
  const token=run, clean=v=>String(v||'').replace(/[-\s]/g,'').toUpperCase()
  const raw=clean(field('isbn').value),isbn=/^(\d{13}|\d{9}[\dX])$/.test(raw)?raw:''
  const title=field('title').value.trim(),author=field('author').value.split(',').reverse().join(' ').trim()
  if(!title&&!isbn){out.textContent=t('Anna ISBN tai nimi.','Enter ISBN or title.');return}
  button.disabled=true
  const status=document.createElement('p');out.append(status)
  status.textContent=t('Haetaan…','Searching…')
  let failed=0
  const norm=s=>String(s||'').toLowerCase().replace(/[^\p{L}\d]/gu,'')
  function offer(source,match,values){
   if(run!==token||!form.isConnected)return
   for(let [k,v] of Object.entries(values)){
    if(!labels[k]||!v||(k==='author'&&norm(byline(current(k)))===norm(byline(v)))||current(k)===String(v)||(k==='cover'&&(field(k).files.length||field(k).dataset.cropped))||typeof v==='object'||choices.some(c=>c.k===k&&c.v===String(v))||choices.filter(c=>c.k===k).length>=4)continue
    const old=current(k)
    let row=document.createElement('label'),check=document.createElement('input')
    row.style.cssText='display:flex;align-items:center;gap:12px;background:#fffcf6;padding:10px;border-radius:10px;line-height:1.45;color:#153e32'
    check.type='checkbox';check.style.cssText='width:21px;height:21px;flex:none;accent-color:#103e31'
    check.onchange=()=>{if(check.checked)for(let c of choices)if(c.k===k&&c.check!==check)c.check.checked=false}
    let body=document.createElement('div')
    body.innerHTML='<strong>'+labels[k]+'</strong><br><small>'+esc(source)+' · '+esc(match)+'</small><br>'
    if(old){
     row.style.border='1px solid #bf9559'
     let diff=document.createElement('div')
     diff.style.cssText='max-height:120px;overflow:auto;color:#805321;margin:7px 0'
     diff.textContent=t('Nykyinen · ','Current · ')+(k==='cover'?t('Kansikuva','Cover'):display(k,old))
     body.append(diff)
     if(k==='cover'&&(old.startsWith('data:image/')||onlineCover(old))){const pic=new Image();pic.referrerPolicy='no-referrer';pic.src=old;pic.width=70;body.append(pic)}
     body.append(document.createElement('br'),document.createTextNode(t('Ehdotus · ','Suggested · ')))
    }
    if(k==='cover'){
     let img=new Image()
     img.referrerPolicy='no-referrer';img.style.cssText='width:90px;display:block;margin-top:6px'
     const show=()=>{if(img.naturalWidth>35&&img.naturalHeight>50&&run===token){check.disabled=false;row.hidden=false;row.style.display='flex';update()}}
     img.onload=show;img.src=v;body.append(img);check.disabled=true;row.style.display='none'
    }else body.append(document.createTextNode(k==='binding'?(v==='hard'?t('Kovakantinen','Hardcover'):t('Pehmeäkantinen','Paperback')):String(v)))
    choices.push({k,old,v:String(v),source,match,check});row.append(check,body);out.append(row)
   }
  }
  let done=false
  function update(){
   if(token!==run)return
   status.textContent=(choices.some(c=>!c.check.disabled)?t('Valitse haluamasi tiedot ja paina lopuksi Tallenna.','Select suggestions, then press Save.'):done?t('Ei muita tietoja. Voit lisätä oman kuvan alla.','No additional results. Add your own photo below.'):t('Haetaan…','Searching…'))+(failed?t(' Kaikki lähteet eivät vastanneet.',' Some sources did not respond.'):'')
  }
  const exact=t('Sama ISBN','Same ISBN'),weak=t('Nimiosuma, painos epävarma','Title match, edition uncertain')
  const enc=encodeURIComponent
  if(isbn==='9789511537557')offer('Otava',exact,{cover:'https://otava.kauppakv.fi/onix/media/6196800.jpg?ch=b19a894262848fe165359ca07a12f89a&cl=888016&size=max800',series:'Sadekorven kronikat',part:1,genre:t('Fantasia','Fantasy'),binding:'hard'})
  if(isbn)offer('Open Library',t('ISBN-haku','ISBN lookup'),{cover:'https://covers.openlibrary.org/b/isbn/'+isbn+'-L.jpg?default=false'})
  const json=async url=>{let r=await fetch(url,{signal:AbortSignal.timeout(8500),referrerPolicy:'no-referrer'});if(!r.ok)throw Error();return r.json()}
  const first=v=>Array.isArray(v)?v[0]:v
  const tasks=[]
  if(isbn)tasks.push(json('https://openlibrary.org/isbn/'+isbn+'.json').then(x=>{
   const cover=Number(first(x.covers)),fmt=x.physical_format||''
   offer('Open Library',t('ISBN-haku','ISBN lookup'),{title:x.title,year:x.publish_date?.match(/\d{4}/)?.[0],pages:x.number_of_pages,series:first(x.series),description:x.description?.value||x.description,binding:/hard/i.test(fmt)?'hard':/paper|soft/i.test(fmt)?'soft':'',cover:cover>0?'https://covers.openlibrary.org/b/id/'+cover+'-L.jpg?default=false':''})
   update()
  }).catch(()=>{}))
  for(let mode of [isbn?'isbn':'',title?'title':''].filter(Boolean)){
   const byId=mode==='isbn',query=enc(byId?isbn:title)
   function accept(name,ids,values){
    const same=isbn&&Array.isArray(ids)&&ids.some(x=>clean(x)===isbn)
    if(!same&&(!title||norm(values.title)!==norm(title)))return
    if(!same&&author&&values.author&&!norm(values.author).includes(norm(author.split(' ').pop())))return
    offer(name,same?exact:weak+' · '+[values.author,values.year].filter(Boolean).join(' '),values)
    update()
   }
   tasks.push(json('https://api.finna.fi/v1/search?limit=6&type='+(byId?'ISN':'Title')+'&lookfor='+query+['id','title','isbns','images','series','genres','nonPresenterAuthors','summary','year','physicalDescriptions'].map(x=>'&field[]='+x).join('')).then(r=>{
    for(let x of r.records||[]){
     let s=first(x.series),phys=(x.physicalDescriptions||[]).join(' '),g=first(x.genres)
     accept('Finna',x.isbns||[],{title:x.title,author:first(x.nonPresenterAuthors)?.name,year:x.year,description:first(x.summary),pages:phys.match(/(\d+) s/)?.[1],...seriesInfo(x),genre:first(g),binding:/kovakant|sidottu/i.test(phys)?'hard':/pehmeäkant|nidottu/i.test(phys)?'soft':'',cover:x.images?.[0]?.startsWith?.('/Cover/')?'https://api.finna.fi'+x.images[0]:x.id?'https://api.finna.fi/Cover/Show?id='+enc(x.id)+'&size=large&index=0':''})
    }
   }))
   tasks.push(json('https://www.googleapis.com/books/v1/volumes?maxResults=5&q='+enc(byId?'isbn:'+isbn:'intitle:'+title+(author?' inauthor:'+author:''))).then(r=>{
    for(let item of r.items||[]){
     let x=item.volumeInfo,url=x.imageLinks?.thumbnail?.replace(/^http:/,'https:')
     accept('Google Books',(x.industryIdentifiers||[]).map(i=>i.identifier),{title:x.title,author:x.authors?.join(', '),genre:first(x.categories),pages:x.pageCount,description:x.description,year:x.publishedDate?.slice(0,4),cover:/^https:\/\/books\.google\.com\//.test(url)?url:''})
    }
   }))
  }
  if(title)tasks.push(json('https://openlibrary.org/search.json?limit=6&fields=title,author_name,cover_i,subject&title='+enc(title)+(author?'&author='+enc(author):'')).then(r=>{
   for(let x of r.docs||[])accept('Open Library',[],{title:x.title,author:x.author_name?.join(', '),genre:first(x.subject),cover:Number(x.cover_i)?'https://covers.openlibrary.org/b/id/'+Number(x.cover_i)+'-L.jpg?default=false':''})
  }))
  update()
  const settled=await Promise.allSettled(tasks)
  if(token!==run)return
  failed=settled.some(r=>r.status==='rejected');done=true;button.disabled=false;update()
 }
 return async(data,next)=>{
  for(let {check,k,old,v,source,match} of choices){
   if(!check.checked||check.disabled||current(k)!==old||(k==='cover'&&(field(k).files.length||field(k).dataset.cropped)))continue
   if(k==='cover'){
    delete next.cover;delete next.coverPath;delete next.coverUrl
    try{
     let r=await fetch(v,{signal:AbortSignal.timeout(6000),referrerPolicy:'no-referrer'})
     if(!r.ok)throw Error()
     next.cover=await photo(await r.blob());next.coverFmt=1
    }catch{next.coverUrl=v}
   }else data[k]=v
   next.sources={...next.sources,[k]:{source,match}}
  }
 }
}
