// 0.9.8.5. All collection changes use the existing versioned shelf save.
function tools985(){
 const style=document.createElement('style')
 style.textContent='dialog label:has(>input[type=checkbox]){display:flex!important;align-items:center;gap:10px;min-height:44px;cursor:pointer;overflow-wrap:anywhere}dialog label>input[type=checkbox]{width:20px!important;height:20px;flex:none;margin:0;accent-color:#145140}.annual985{padding:12px 0;border-bottom:1px solid #ccc}.annual985 progress{width:100%;height:8px}.annual985 h3{margin:4px 0 10px}.bar985{display:flex;justify-content:space-between;gap:8px;align-items:center}.bar985 span{overflow-wrap:anywhere}.pick985{max-height:42dvh;overflow:auto}'
 document.head.append(style)
}
tools985()
function hasPrice987(v){
 return v!=null&&String(v).trim()!==''&&Number.isFinite(+v)&&+v>=0
}
function splitPrice987(b){
 if(!hasPrice987(b.estimate)||b.priceSource&&b.priceSource!=='manual')return b
 const {estimate,priceSource,priceDate,...book}=b
 return {...book,manualPrice:hasPrice987(book.manualPrice)?book.manualPrice:estimate}
}
function picker985(prices=false,single=null){
 const base=books, owner=uid, selected=new Set()
 const pool=books.filter(b=>!b.nook&&!b.decor&&!b.decoration&&(prices||!b.wish))
 const initial=rooms.some(r=>r.id===room)?room:rooms[0].id
 const all='<option value="">'+t('Koko kirjasto','Whole library')+'</option>'
 modal(prices?t('Hintahaku','Price lookup'):t('Lisää omasta kirjastosta','Add from library'),
 (prices?'<p>'+t('Hae vertailuhintoja euroina. ISBN lähetetään Google Booksille ja Apple Booksille. Etenkin painetuista kirjoista hinta voi puuttua. Käsin asetetut hinnat säilyvät.','Compare EUR prices. ISBNs go to Google Books and Apple Books. Prices may be unavailable, especially for print. Manual prices are preserved.')+'</p>':'<label>'+t('Kohdehylly','Destination')+'<select id="dest985">'+roomOpts(initial)+'</select></label>')+
 '<div '+(single?'hidden':'')+'><label>'+t('Valitse kirjoja','Select books')+'<select id="from985">'+all+roomOpts('')+options(smartShelves(),'')+'</select></label><input id="query985" type="search" placeholder="'+t('Nimi, tekijä tai ISBN','Title, author or ISBN')+'"><label><input type="checkbox" id="all985">'+t('Valitse kaikki näkyvät','Select all visible')+'</label><button id="none985" class="plain">'+t('Poista kaikki valinnat','Clear selection')+'</button><div class="pick985"></div></div><button class="wide primary" id="run985"></button><div id="output985"></div>')
 const dest=$('#dest985'),source=$('#from985'),q=$('#query985'),allBox=$('#all985'),list=$('.pick985'),run=$('#run985'),out=$('#output985')
 const live=()=>run.isConnected&&dialog.open&&owner===uid&&base===books
 function render(){
  const rows=pool.filter(b=>(!source.value||onShelf(b,source.value))&&coverNorm([b.title,b.author,b.isbn].join(' ')).includes(coverNorm(q.value)))
  const reason=b=>prices?(!photoISBN(b.isbn)?t('ISBN puuttuu tai virheellinen','Missing or invalid ISBN'):''):onShelf(b,dest.value)?t('Jo hyllyssä','Already added'):''
  const allowed=rows.filter(b=>!reason(b))
  list.replaceChildren()
  function count(){
   const n=allowed.filter(b=>selected.has(b)).length
   allBox.disabled=!allowed.length;allBox.checked=!!n&&n===allowed.length;allBox.indeterminate=!!n&&!allBox.checked
   run.textContent=(prices?t('Hae hinnat','Find prices'):t('Lisää valitut','Add selected'))+' · '+selected.size
   run.disabled=!selected.size
  }
  for(const b of rows){
   const label=document.createElement('label'),x=document.createElement('input')
   x.type='checkbox';x.disabled=!!reason(b);x.checked=selected.has(b)
   label.append(x,[b.title,b.author,b.isbn,reason(b)].filter(Boolean).join(' · '))
   x.onchange=()=>{x.checked?selected.add(b):selected.delete(b);count()}
   list.append(label)
  }
  if(!rows.length)list.textContent=t('Ei osumia','No matches')
  allBox.onchange=()=>{for(const b of allowed)allBox.checked?selected.add(b):selected.delete(b);render()}
  count()
 }
 if(dest)dest.onchange=()=>{for(const b of selected)if(onShelf(b,dest.value))selected.delete(b);render()}
 source.onchange=q.oninput=render
 $('#none985').onclick=()=>{selected.clear();render()}
 if(single)selected.add(single)
 render()
 run.onclick=async()=>{
  if(!live())return
  if(!prices){
   const target=dest.value
   if(await save(base.map(b=>selected.has(b)&&!onShelf(b,target)?{...b,shelfIds:[...new Set([...(b.shelfIds||[]),target])]}:b)))selectRoom(target)
   return
  }
  const queue=[...selected],choices=new Map(),progress=document.createElement('p'),apply=document.createElement('button')
  out.replaceChildren(progress,apply);run.disabled=true
  apply.className='wide';apply.disabled=true;apply.textContent=t('Tallenna valitut hinnat','Save selected prices')
  apply.onclick=async()=>{
   if(!live())return
   if(await save(base.map(b=>choices.has(b)?{...b,...choices.get(b)}:b))&&single&&!dialog.open)show(books.find(b=>b.id===single.id))
  }
  let n=0
  for(const b of queue){
   if(!live())return
   progress.textContent=(++n)+' / '+queue.length
   const code=photoISBN(b.isbn)
   if(!code)continue
   const label=document.createElement('label'),sel=document.createElement('select')
   label.textContent=b.title+(hasPrice987(b.manualPrice)?t(' · Oma hinta ',' · My price ')+b.manualPrice+' €':'');out.append(label)
   const offers=[],errors=[]
   await Promise.all(['Google Books','Apple Books'].map(async(name,i)=>{
    try{
     const r=await fetch(i?'https://itunes.apple.com/lookup?isbn='+code+'&country=fi':'https://www.googleapis.com/books/v1/volumes?q=isbn:'+code,{signal:AbortSignal.timeout(12000),referrerPolicy:'no-referrer'})
     if(!r.ok)throw Error()
     const data=await r.json()
     for(const row of (i?data.results:data.items)||[]){
      const p=i?row.price:row.saleInfo?.retailPrice?.amount
      if((i?row.currency:row.saleInfo?.retailPrice?.currencyCode)!=='EUR'||!Number.isFinite(p)||p<0)continue
      if(i?b.format!=='ebook'||row.kind!=='ebook'||coverNorm(row.trackName)!==coverNorm(b.title):!row.volumeInfo?.industryIdentifiers?.some(x=>photoISBN(x.identifier)===code)||row.saleInfo?.isEbook&&b.format!=='ebook')continue
      offers.push({estimate:p.toFixed(2),priceSource:name,priceDate:today()})
     }
    }catch{errors.push(name)}
   }))
   if(!live())return
   sel.add(new Option(t('Ohita','Skip'),''))
   offers.forEach((v,j)=>sel.add(new Option(v.priceSource+' · '+v.estimate+' €',j)))
   let manual=null
   function updateChoice(){
    const patch=sel.value===''?{}:{...offers[+sel.value]}
    if(manual?.value&&manual.validity.valid)patch.manualPrice=manual.value
    if(Object.keys(patch).length)choices.set(b,patch)
    else choices.delete(b)
    apply.disabled=!choices.size||!!out.querySelector('input:invalid')
   }
   sel.onchange=updateChoice
   label.append(offers.length?sel:t(' · Hintaa ei löytynyt',' · No price found'))
   if(b.format!=='ebook'&&b.format!=='audio'){
    const link=document.createElement('a')
    link.href='https://www.google.com/search?q='+code+'+hinta'
    link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='display:block;color:inherit;padding:10px 0'
    link.textContent=t('Tarkista painetun kirjan hinta verkosta ↗','Check print prices online ↗')
    const input=document.createElement('input')
    input.type='number';input.min='0';input.step='0.01';input.inputMode='decimal'
    input.placeholder=t('Oma vertailuhinta €','Manual comparison €')
    input.setAttribute('aria-label',b.title+' · '+input.placeholder)
    manual=input
    input.oninput=updateChoice
    label.after(link)
    if(!hasPrice987(b.manualPrice))link.after(input)
   }
   if(errors.length)label.append(t(' · Haku epäonnistui – ',' · Failed – ')+errors.join(', '))
   if(n<queue.length)await new Promise(ok=>setTimeout(ok,3100))
  }
  run.disabled=false
 }
}
function acquisitions985(){
 return {'':'–',purchase:t('Ostettu','Purchased'),library:t('Kirjastolaina','Library loan'),borrow:t('Muu laina','Other loan'),gift:t('Lahja','Gift'),other:t('Muu','Other')}
}
function priceFields985(form,b){
 const method=b.acquisition??(b.goodreads&&grNames(b.goodreads).some(x=>/^(kirjasto|kirjastolaina|library-loan)$/i.test(x))?'library':'')
 const extra='min="0" step="0.01" inputmode="decimal"'
 form.elements.acquired.closest('label').insertAdjacentHTML('afterend','<label>'+t('Hankintatapa','Acquisition')+'<select name="acquisition">'+options(acquisitions985(),method)+'</select></label>'+field('paid',t('Hankintahinta €','Paid €'),b.paid,'number',extra)+field('manualPrice',t('Oma vertailuhinta €','My comparison price €'),b.manualPrice,'number',extra)+(hasPrice987(b.estimate)?field('estimateDisplay',t('Arvioitu hinta €','Estimated price €'),b.estimate,'number','disabled'):''))
 form.elements.acquisition.onchange=()=>{if(form.elements.acquisition.value==='library'){form.elements.holding.value='borrowed';form.elements.holding.onchange()}}
}
function bookPrices985(b){
 const parts=[acquisitions985()[b.acquisition],hasPrice987(b.paid)&&t('Maksettu ','Paid ')+b.paid+' €',hasPrice987(b.manualPrice)&&t('Oma vertailuhinta ','My comparison price ')+b.manualPrice+' €',hasPrice987(b.estimate)&&[t('Arvioitu hinta ','Estimated price ')+b.estimate+' €',b.priceSource,b.priceDate].filter(Boolean).join(' · ')]
 return parts.filter(Boolean).map(x=>'<div>'+esc(x)+'</div>').join('')+(photoISBN(b.isbn)?btn('priceOne',t('Hae hinta','Find price'),'wide'):'')
}
function metrics985(){
 return {pages:t('Luetut sivut','Pages read'),genres:t('Genret','Genres'),languages:t('Lukukielet','Languages'),library:t('Kirjastolainat','Library loans'),saving:t('Arvioitu säästö','Estimated savings'),rating:t('Tähtien keskiarvo','Mean rating'),value:t('Kokoelman arvioitu arvo','Estimated collection value')}
}
function prefs985(){
 const keys=Object.keys(metrics985()),p=rooms[0].dashboard||{}
 return {order:[...new Set([...(Array.isArray(p.order)?p.order:[]),...keys])].filter(k=>keys.includes(k)),hide:new Set(Array.isArray(p.hide)?p.hide:[])}
}
function settings985(){
 const {order,hide}=prefs985()
 modal(t('Muokkaa kotisivua','Customise Home'),'<div id="widgets985"></div><button id="save985" class="primary wide">'+t('Tallenna','Save')+'</button>')
 const root=$('#widgets985')
 function paint(){
  root.replaceChildren()
  order.forEach((k,i)=>{
   const row=document.createElement('div')
   row.className='bar985'
   row.innerHTML='<label><input type="checkbox">'+metrics985()[k]+'</label><div style="display:flex"><button>↑</button><button>↓</button></div>'
   const x=row.querySelector('input');x.checked=!hide.has(k);x.onchange=()=>x.checked?hide.delete(k):hide.add(k)
   row.querySelectorAll('button').forEach((el,j)=>{
    const dest=i+(j?1:-1);el.disabled=!order[dest];el.onclick=()=>{order.splice(i,1);order.splice(dest,0,k);paint()}
   })
   root.append(row)
  })
 }
 paint()
 $('#save985').onclick=()=>save(books,page,rooms.map((r,i)=>i?r:{...r,dashboard:{order,hide:[...hide]}}))
}
function annual985(done,only){
 const {order,hide}=prefs985(),names=metrics985(),read=done.map(x=>x.b)
 const paper=read.filter(b=>b.format!=='audio'),known=paper.filter(b=>+b.pages>0)
 const loans=read.filter(b=>b.acquisition==='library'),ratings=read.filter(b=>+b.rating>0)
 function price(b){return hasPrice987(b.manualPrice)?+b.manualPrice:hasPrice987(b.estimate)?+b.estimate:b.acquisition==='purchase'&&hasPrice987(b.paid)?+b.paid:NaN}
 function total(set,mult){
  const found=set.filter(b=>Number.isFinite(price(b)))
  return (found.length?found.reduce((s,b)=>s+price(b)*mult(b),0).toLocaleString(en?'en-IE':'fi-FI',{style:'currency',currency:'EUR'}):'–')+' · '+found.length+'/'+set.length
 }
 function split(k){
  const map=new Map()
  for(const b of read){
   const values=k==='genre'?[...new Set(String(b.genre||'').split(/[,;]/).map(v=>v.trim()).filter(Boolean))]:[langCode(b.language)].filter(Boolean)
   if(!values.length)values.push(t('Tuntematon','Unknown'))
   for(const v of values)map.set(v,(map.get(v)||0)+1/values.length)
  }
  return [...map].sort((a,b)=>b[1]-a[1]).map(([v,n])=>{
   const p=Math.round(1000*n/read.length)/10
   if(k==='language'&&/^[a-z]{2,3}$/.test(v))try{v=new Intl.DisplayNames([en?'en':'fi'],{type:'language'}).of(v)}catch{}
   return '<div class="bar985"><span>'+esc(v)+'</span><b>'+p+' %</b></div><progress value="'+p+'" max="100"></progress>'
  }).join('')||'–'
 }
 const values={pages:known.reduce((n,b)=>n+Number(b.pages),0)+' · '+known.length+'/'+paper.length,genres:split('genre'),languages:split('language'),library:loans.length,saving:total([...new Set(loans)],()=>1),rating:ratings.length?(ratings.reduce((n,b)=>n+Number(b.rating),0)/ratings.length).toFixed(2):'–',value:total(books.filter(b=>!b.nook&&!b.wish&&copiesOf(b)>0),copiesOf)}
 if(only)return '<p><strong>'+esc(values[only])+'</strong></p>'
 return btn('dashboard985',t('Muokkaa kotisivua','Customise Home'),'wide')+order.filter(k=>!hide.has(k)).map(k=>'<div class="annual985"><h3>'+names[k]+'</h3>'+values[k]+'</div>').join('')
}

// Keep DOM references in memory only. Browser history contains no library data.
const routes985=[];let session985=Math.random().toString(36)
let pos985=-1,restoring985=false,dirty985=false
function state985(){return {page,room,term,tagFilter,languageFilter,readFilter,sort,spine,searchOpen,y:scrollY}}
function route985(isModal=false){
 if(restoring985||!document.body.classList.contains('library'))return
 const s=state985(),prev=routes985[pos985]
 if(prev?.dialog&&dialog.open){
  prev.nodes=Array.from(dialog.childNodes);prev.top=dialog.scrollTop;prev.results=results;prev.dirty=dirty985
 }
 if(!isModal&&prev&&!prev.dialog&&s.page===prev.page&&s.room===prev.room){Object.assign(prev,s);return}
 const first=pos985<0
 pos985++
 routes985.length=pos985
 routes985.push({...s,dialog:isModal,user:uid,book:isModal?active:null})
 if(pos985>30)routes985[pos985-31]=null
 history[first?'replaceState':'pushState']({ko:session985,i:pos985},'')
 history.scrollRestoration='manual'
 dirty985=false
}
function remember985(){
 const r=routes985[pos985]
 if(!r)return
 if(!r.dialog)Object.assign(r,state985())
 else if(dialog.open){r.top=dialog.scrollTop;r.nodes=Array.from(dialog.childNodes);r.results=results;r.dirty=dirty985}
}
function safe985(){return !saving&&(!dirty985||confirm(t('Hylätäänkö tallentamattomat muutokset?','Discard unsaved changes?')))}
function close985(){
 if(!safe985())return
 let i=pos985
 while(i>0&&routes985[i]?.dialog)i--
 if(i!==pos985)history.go(i-pos985)
 else dialog.close()
}
function heading985(){
 const r=routes985[pos985]
 if(!r?.dialog)return
 r.card=!!dialog.querySelector('.hero')
 if(!routes985[pos985-1]?.dialog||dialog.querySelector('#guideBack'))return
 const back=document.createElement('button')
 back.type='button';back.className='plain';back.textContent='← '+t('Takaisin','Back')
 back.onclick=()=>history.back()
 dialog.firstElementChild.after(back)
}
function reset985(){
 session985=Math.random().toString(36)
 routes985.length=0;pos985=-1;dirty985=false
}
window.addEventListener('scroll',()=>{if(!dialog.open&&!restoring985)remember985()})
document.addEventListener('click',remember985,true)
document.addEventListener('input',e=>{
 if(e.target.closest('#edit,#journal,#pilot,#prop,#roomForm,#widgets985'))dirty985=true
 if(e.target.id==='search')queueMicrotask(remember985)
})
window.addEventListener('beforeunload',e=>{if(dirty985){e.preventDefault();e.returnValue=''}})
window.addEventListener('popstate',e=>{
 const dest=e.state?.ko===session985?e.state.i:-1
 if(dest===pos985)return
 if(!safe985()&&dest>=0){history.go(pos985-dest);return}
 remember985()
 const r=routes985[dest]
 restoring985=true
 try{
  stop()
  for(const layer of document.querySelectorAll('dialog[open]'))if(layer!==dialog)layer.close()
  dirty985=false
  if(!r||r.user!==uid){dialog.close();return}
  pos985=dest
  ;({page,room,term,tagFilter,languageFilter,readFilter,sort,spine,searchOpen}=r)
  localStorage['koRoom:'+(uid||'demo')]=room
  if(r.dialog&&r.nodes){
   active=r.book;results=r.results;dirty985=!!r.dirty
   dialog.replaceChildren(...r.nodes)
   dialog.querySelector('#more988')?.refresh988?.()
   if(!dialog.open)dialog.showModal()
   dialog.scrollTop=r.top
  }else{dialog.close();draw();scrollTo(0,r.y)}
 }finally{restoring985=false}
})
function selectText985(box,image,recognise){
 const c=box.querySelector('canvas'),ctx=c.getContext('2d')
 const s=Math.min(1,1800/Math.max(image.width,image.height))
 c.width=Math.round(image.width*s);c.height=Math.round(image.height*s)
 ctx.drawImage(image,0,0,c.width,c.height)
 image.close()
 const original=ctx.getImageData(0,0,c.width,c.height)
 let start,area
 const point=e=>{
  const r=c.getBoundingClientRect()
  return [Math.max(0,Math.min(c.width,(e.clientX-r.left)*c.width/r.width)),Math.max(0,Math.min(c.height,(e.clientY-r.top)*c.height/r.height))]
 }
 c.onpointerdown=e=>{if(!e.isPrimary)return;start=point(e);c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{
  if(!start)return
  const [x,y]=point(e),[a,b]=start
  area=[Math.min(a,x),Math.min(b,y),Math.abs(x-a),Math.abs(y-b)]
  ctx.putImageData(original,0,0)
  ctx.strokeStyle='#ffae18';ctx.lineWidth=c.width/100;ctx.strokeRect(...area)
 }
 c.onpointercancel=()=>{start=null;ctx.putImageData(original,0,0)}
 c.onpointerup=e=>{
  if(!start)return
  c.onpointermove(e);start=null
  if(area[2]<30||area[3]<15)return
  const crop=document.createElement('canvas')
  crop.width=area[2];crop.height=area[3]
  const out=crop.getContext('2d')
  out.putImageData(original,-area[0],-area[1])
  const pixels=out.getImageData(0,0,crop.width,crop.height),data=pixels.data
  let sum=0
  for(let i=0;i<data.length;i+=4)sum+=data[i+1]
  const dark=sum*4/data.length<128
  for(let i=0;i<data.length;i+=4){
   const gray=(data[i]+2*data[i+1]+data[i+2])/4
   data[i]=data[i+1]=data[i+2]=((dark?255-gray:gray)-128)*1.4+128
  }
  out.putImageData(pixels,0,0)
  crop.toBlob(blob=>recognise(blob,true))
 }
}

function ratingPanel986(b){
 const code=photoISBN(b.isbn)
 const score=+b.rating?Number(b.rating).toLocaleString(en?'en':'fi')+' / 5':'–'
 return '<section id="scores986" style="margin:12px 0;line-height:1.55"><strong style="font-size:1.15em">'+t('Oma arvosana','My rating')+' · ★ '+score+'</strong>'+
 (code?'<div style="font-size:.88em" aria-live="polite">'+['Kokoaite','Open Library','Google Books'].map((name,i)=>'<div class="bar985"><b>'+name+'</b><span id="score986'+i+'">–</span></div>').join('')+'</div><div id="vote986"></div><button type="button" class="wide" id="fetch986">'+t('Hae arvosanat ISBN:llä','Look up ratings by ISBN')+'</button><small>'+t('Haku lähettää ISBN:n Open Libraryyn ja Google Booksiin.','Lookup sends the ISBN to Open Library and Google Books.')+'</small>':'<br><small>'+t('Vertailuun tarvitaan kelvollinen ISBN.','A valid ISBN is required to compare ratings.')+'</small>')+'</section>'
}
function bindRating986(b){
 const code=photoISBN(b.isbn),root=$('#scores986'),owner=uid
 if(!root||!code)return
 const rows=root.querySelectorAll('span'),vote=$('#vote986'),fetchBtn=$('#fetch986')
 const fmt=n=>Number(n).toLocaleString(en?'en':'fi',{maximumFractionDigits:2})
 const failed=t('Ei yhteyttä','Unavailable'),none=t('Ei arvioita','No ratings')
 function display(i,n,count){
  rows[i].textContent=n>0&&n<=5?fmt(n)+' / 5 · '+(count>0?fmt(count):'?')+' '+(Number(count)===1?t('arvio','rating'):t('arviota','ratings')):none
 }
 async function community(q=null){
  if(!owner||owner!==uid||!db){rows[0].textContent=t('Kirjaudu sisään','Sign in');return}
  vote.querySelectorAll('button').forEach(x=>x.disabled=true)
  rows[0].textContent='…'
  try{
   const {data,error}=await db.rpc('ko_rating',{p_isbn:code,p_quarters:q})
   if(error||!data)throw Error()
   display(0,data.average,data.count)
   vote.replaceChildren()
   function action(label,value){
    const button=document.createElement('button')
    button.type='button';button.textContent=label;button.onclick=()=>community(value);vote.append(button)
   }
   const current=Math.round(Number(b.rating)*4)
   if(current>0&&current!==data.mine)action(t('Jaa arvosana yhteisölle','Share rating with community')+' · '+fmt(current/4),current)
   if(data.mine)action(t('Peru jako','Unshare')+' · '+fmt(data.mine/4),0)
  }catch{
   rows[0].textContent=q===null?t('Ei saatavilla','Unavailable'):t('Tallennus epäonnistui','Save failed')
   vote.querySelectorAll('button').forEach(x=>x.disabled=false)
  }
 }
 community()
 fetchBtn.onclick=async()=>{
  fetchBtn.disabled=true
  await Promise.all(['https://openlibrary.org/search.json?q=isbn:'+code+'&fields=isbn,ratings_average,ratings_count&limit=1','https://www.googleapis.com/books/v1/volumes?q=isbn:'+code].map(async(url,i)=>{
   rows[i+1].textContent='…'
   try{
    const r=await fetch(url,{signal:AbortSignal.timeout(12000),referrerPolicy:'no-referrer'})
    if(!r.ok)throw Error()
    const json=await r.json()
    if(i){
     const x=json.items?.map(v=>v.volumeInfo).find(v=>v?.industryIdentifiers?.some(k=>photoISBN(k.identifier)===code))
     display(2,x?.averageRating,x?.ratingsCount)
    }else{
     const x=json.docs?.find(v=>v.isbn?.some(k=>photoISBN(k)===code))
     display(1,x?.ratings_average,x?.ratings_count)
    }
   }catch{rows[i+1].textContent=failed}
  }))
  fetchBtn.disabled=false
 }
}
