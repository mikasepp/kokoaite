// Only the legacy default tuple and our estimates are eligible for automatic sizing.
function auto97(b){
 return !b.nook&&!['audio','ebook'].includes(b.format)&&(b.sizeSource==='estimate'||(!b.sizeSource&&+b.w===145&&+b.h===215&&+b.d===32))
}
function size97(b){
 if(!auto97(b))return b
 const hard=b.binding==='hard',soft=b.binding==='soft'
 const w=hard?153:soft?129:145,h=hard?230:soft?198:215
 const d=Math.min(110,Math.round((+b.pages>0?+b.pages:320)*.052+(hard?7:3)))
 const m=b.measurements||{}
 return estimate993({...b,w:m.w?.value||w,h:m.h?.value||h,d:m.d?.value||d,sizeSource:'estimate'})
}
function dimensions97(raw){
 const m=String(raw).match(/^([\d.]+)\s*[x×]\s*([\d.]+)\s*[x×]\s*([\d.]+)\s*(mm|cm|inches|in)$/i)
 if(!m)return
 const [d,w,h]=m.slice(1,4).map(n=>Math.round(n*({mm:1,cm:10}[m[4].toLowerCase()]||25.4))).sort((a,b)=>a-b)
 if(d>=2&&d< w&&d<=120&&w>=70&&h<=500)return {w,h,d,sizeSource:'Open Library'}
}
function fields97(){
 return {title:t('Nimi','Title'),author:t('Tekijä','Author'),year:t('Vuosi','Year'),published:t('Julkaistu','Published'),publisher:t('Kustantaja','Publisher'),language:t('Kieli','Language'),pages:t('Sivuja','Pages'),binding:t('Sidos','Binding'),series:t('Sarja','Series'),part:t('Osa','Part'),genre:'Genre',description:t('Kuvaus','Description'),format:t('Muoto','Format')}
}
function record97(x,isbn){
 const b={source:x.source,isbn}
 for(const k in fields97()){
  if(k==='description')continue // select only through the rights confirmation in descriptions1172
  const v=x[k]
  if(v&&['number','string'].includes(typeof v))b[k]=String(v).trim()
 }
 if(!/^\d{4}-\d\d-\d\d$/.test(b.published))delete b.published
 if(!/^[1-9]\d{0,4}$/.test(b.pages))delete b.pages
 if(b.language)b.language=langCode(b.language)
 if(onlineCover(x.url))b.coverUrl=x.url
 if(x.finnaId&&x.url&&onlineCover(x.url)&&x.url.includes('/Cover/'))b.fallback993='https://api.finna.fi/Cover/Show?id='+encodeURIComponent(x.finnaId)+'&size=medium&index=0'
 if(isbn&&!['audio','ebook'].includes(b.format)){
  const m=measure971(x)
  if(Object.keys(m).length)Object.assign(b,size97({...b,w:145,h:215,d:32,measurements:m,sizeSource:Object.keys(m).length===3?'verified':'estimate',...Object.fromEntries(Object.entries(m).map(([k,v])=>[k,v.value]))}))
 }
 b.sources=Object.fromEntries(Object.keys(fields97()).filter(k=>b[k]).map(k=>[k,{source:x.source,match:isbn?'ISBN':'title'}]))
 return b
}
async function photos97(isbn,side){
 if(!uid||!photoISBN(isbn))return []
 try{
  const {data}=await db.rpc('ko_photos',{p_op:'list',p_isbn:isbn,p_side:side}).abortSignal(AbortSignal.timeout(5000))
  return (data||[]).filter(r=>!r.hidden&&r.isbn===isbn&&r.side===side&&r.data).map(r=>({id:r.id,mine:r.mine,url:'data:image/jpeg;base64,'+r.data.replace(/\s/g,'')}))
 }catch{return []}
}
async function find97(q,signal=new AbortController().signal,images=true){
 const isbn=photoISBN(q), rows=[]
 const [shared,failed,photos]=await Promise.all([sharedBooks(q),coverLookup({isbn,title:q},signal,'',rows),images?photos97(isbn,'cover'):[]])
 rows.unshift(...(shared||[]).filter(b=>!isbn||b.isbn===isbn))
 for(const p of photos)rows.push({source:'Kokoaite',isbn,title:rows[0]?.title||isbn,cover:p.url,coverFmt:1,sources:{cover:{source:'Kokoaite',match:'ISBN'}}})
 if(images){
  const tested=new Map()
  await Promise.all(rows.map(async x=>{
   if(!x.coverUrl)return
   if(!tested.has(x.coverUrl))tested.set(x.coverUrl,usable11(x.coverUrl,signal))
   if(!await tested.get(x.coverUrl)){
    const fallback=x.fallback993
    delete x.coverUrl
    if(fallback&&await usable11(fallback,signal))x.coverUrl=fallback
   }
   delete x.fallback993
  }))
  if(isbn&&rows.length&&!signal.aborted&&!rows.some(x=>x.cover||x.coverUrl)){
   const url='https://covers.openlibrary.org/b/isbn/'+isbn+'-L.jpg?default=false'
   if(await usable11(url,signal))rows.push({title:rows[0].title,isbn,source:'Open Library',coverUrl:url})
  }
 }
 rows.failed=failed||!!uid&&!shared
 return rows
}
function merge97(base,rows){
 const code=photoISBN(base.isbn),patch={},conflicts=[],sources={...base.sources}
 if(!code)return {patch,conflicts}
 const exact=rows.filter(x=>photoISBN(x.isbn)===code)
 const same=exact.filter(x=>(!base.title||!x.title||wrong993(base,exact)||coverNorm(base.title.split(':')[0])===coverNorm(x.title.split(':')[0]))&&(!base.language||!x.language||langCode(base.language)===langCode(x.language))&&(!base.format||base.format==='unknown'||!x.format||base.format===x.format))
 for(const k in fields97()){
  if(k==='description')continue
  if(base[k]&&!(k==='format'&&base[k]==='unknown'))continue
  if(k==='part'&&base.series&&same.some(x=>x.part&&x.series&&coverNorm(x.series)!==coverNorm(base.series)))continue
  const options=new Map()
  for(const x of same)if(x[k]&&!(k==='title'&&wrong993(x,exact))&&!(k==='author'&&coverNorm(x[k])===coverNorm(x.title)))options.set(k==='author'?coverNorm(byline(x[k])):k==='language'?langCode(x[k]):String(x[k]).trim().toLowerCase(),x)
  if(options.size>1){conflicts.push(k);continue}
  const x=options.values().next().value
  if(!x||k==='year'&&base.published&&String(x.year)!==base.published.slice(0,4)||k==='published'&&(conflicts.includes('year')||String(base.year||patch.year||x.published.slice(0,4))!==x.published.slice(0,4)))continue
  patch[k]=x[k];sources[k]={source:[...new Set(same.filter(r=>r[k]).map(r=>r.source))].join(' + '),match:'ISBN'}
 }
 if(conflicts.includes('series')&&patch.part){delete patch.part;delete sources.part}
 if(auto97({...base,...patch})){
  const measurements={...base.measurements}
  for(const k of ['w','h','d']){
   if(measurements[k])continue
   const values=same.map(x=>x.measurements?.[k]).filter(Boolean)
   if(!values.length)continue
   if(new Set(values.map(v=>v.value)).size>1){conflicts.push(k);continue}
   measurements[k]={value:values[0].value,source:[...new Set(values.map(v=>v.source))].join(' + ')}
   patch[k]=values[0].value
  }
  if(patch.w||patch.h||patch.d)Object.assign(patch,{measurements,sizeSource:Object.keys(measurements).length===3?'verified':'estimate'})
 }
 if(Object.keys(patch).length)patch.sources=sources
 return {patch,conflicts}
}
function describe97(x){
 return Object.entries(fields97()).filter(([k])=>x[k]).map(([k,label])=>'<p style="margin:5px 0"><b>'+label+'</b> · '+esc(x[k])+(x.sources?.[k]?' · '+esc(x.sources[k].source):'')+'</p>').join('')+(x.measurements?'<p>'+esc(sizeLabel971(x))+'</p>':'')
}
function render97(el,q=""){
 el.innerHTML=google1179(q)+'<label><input id="only97" style="width:auto" type="checkbox"> '+t('Vain kannelliset','With cover only')+'</label><small>'+t('Tarkista painos. Yhdistäminen täydentää vain puuttuvat tiedot samalla ISBN:llä.','Check edition. Merge fills gaps only for the same ISBN.')+'</small><div id="rows97"></div>'
 if(results.issues)el.querySelector('small').append(' · '+String(results.issues).replace(/HTTP 429/g,t('hakuraja saavutettu','rate limit reached')))
 const isbn=photoISBN(q)
 const first=isbn&&results.find(b=>photoISBN(b.isbn)===isbn&&b.title&&b.author)
 const extend=first&&!results.some(b=>photoISBN(b.isbn)===isbn&&(b.cover||b.coverUrl))
 if(extend){
  const host=el54(el,'div',null,'alt1176')
  el.insertBefore(host,el.querySelector('#rows97'))
  el54(host,'strong',first.title+' · '+isbn)
  alternatives1176(host,first)
 }
 const list=$('#rows97'),filter=$('#only97')
 function paint(){
  list.replaceChildren()
  // Keep the original result index for the edition selection buttons.
  const ordered=results.map((b,i)=>({b,i,cover:!!(b.cover||b.coverUrl)}))
  ordered.sort((a,b)=>Number(b.cover)-Number(a.cover))
  ordered.forEach(({b,i})=>{
   const src=b.cover||b.coverUrl
   if(filter.checked&&!src)return
   const item=document.createElement('details')
   item.style.cssText='padding:12px 0;border-bottom:1px solid #aaa8;overflow-wrap:anywhere'
   item.innerHTML='<summary style="cursor:pointer;min-height:74px">'+(src?'<img referrerpolicy="no-referrer" style="float:left;width:48px;height:70px;object-fit:contain;margin-right:10px" alt="" src="'+esc(src)+'">':'')+'<b>'+esc(b.title)+'</b><br><small>'+esc([byline(b.author),b.year,b.isbn,b.source,src?'':t('Ei kantta tästä lähteestä','No cover from this source'),ownership(b)].filter(Boolean).join(' · '))+'</small></summary>'+describe97(b)+btn('hit'+i,t('Valitse tämä','Select this'),'wide')
   if(src)item.querySelector('img').onerror=()=>{if(filter.checked)item.remove();else item.querySelector('img').replaceWith(t('Kuva puuttuu · ','Unavailable · '))}
   list.append(item)
   if(!src&&!extend){
    const more=el54(item,'button',t('Etsi muiden painosten kansia','Find covers of other editions'),'wide')
    more.type='button'
    more.onclick=()=>{more.remove();alternatives1176(el54(item,'div',null,'alt1176'),b)}
   }
   if(!photoISBN(b.isbn))return
   const combine=document.createElement('button')
   combine.className='wide primary';combine.textContent=t('Yhdistä parhaat vahvistetut tiedot','Merge verified details')
   item.append(combine)
   combine.onclick=async()=>{
    combine.disabled=true
    const rows=await find97(b.isbn)
    if(!item.isConnected||!dialog.open)return
    combine.disabled=false
    const base={...fresh(),...b}
    const matching=rows.filter(x=>photoISBN(x.isbn)===photoISBN(b.isbn))
    if(wrong993(base,matching))delete base.title
    if(coverNorm(b.title)===coverNorm(b.author))delete base.author
    const {patch,conflicts}=merge97(base,matching)
    const warnings=issues993({...base,...patch},matching)
    const image=matching.find(x=>(!x.title||coverNorm(x.title)===coverNorm(base.title||patch.title))&&(x.cover||x.coverUrl))
    const preview=document.createElement('div')
    preview.innerHTML=(describe97(patch)||t('Ei uusia tietoja.','No additional fields.'))+'<p>'+esc(warnings.join(' · '))+'</p>'
    if(image&&!src){
     const label=document.createElement('label')
     label.innerHTML='<input type="checkbox" style="width:auto"> '+t('Lisää kansi','Include cover')+' · '+esc(image.source)+'<img style="display:block;width:90px" referrerpolicy="no-referrer" src="'+esc(image.cover||image.coverUrl)+'">'
     label.firstChild.onchange=e=>{
      patch.sources??={...base.sources}
      if(e.target.checked){
       Object.assign(patch,image.cover?{cover:image.cover,coverFmt:1}:{coverUrl:image.coverUrl})
       patch.sources.cover={source:image.source,match:'ISBN'}
      }else{delete patch.cover;delete patch.coverFmt;delete patch.coverUrl;delete patch.sources.cover}
     }
     preview.append(label)
    }
    for(const k of conflicts.filter(k=>fields97()[k])){
     const select=document.createElement('select')
     select.add(new Option(fields97()[k]+' —',''))
     for(const x of rows)if(matching.includes(x)&&x[k]&&!(k==='title'&&wrong993(x,matching)))select.add(new Option(x[k]+' · '+x.source,String(rows.indexOf(x))))
     select.onchange=()=>{
      const x=rows[select.value]
      patch.sources??={...base.sources}
      if(x){patch[k]=x[k];patch.sources[k]={source:x.source,match:'ISBN'}}
      else{delete patch[k];delete patch.sources[k]}
     }
     preview.append(select)
    }
    const pick=document.createElement('button')
    pick.className='wide primary';pick.textContent=t('Tarkista ja muokkaa','Review and edit')
    pick.onclick=()=>edit(size97({...base,...patch}))
    preview.append(pick);combine.replaceWith(preview)
   }
  })
  if(!list.children.length)list.textContent=extend?t('Omalla ISBN:llä ei löytynyt kantta.','No cover for this ISBN.'):t('Ei tuloksia. Kokeile toista hakua.','No results. Try another search.')
 }
 filter.onchange=paint;paint()
}
function menu97(){
 return btn('fill97',t('Täydennä ISBN-tiedot','Fill edition details'),'wide')+(uid?btn('news97',t('Painospäivitykset','Edition updates')+' · '+unread97(),'wide'):'')+(!uid||protectedShelf?btn('clear97',t('Tyhjennä oma kirjasto','Clear my library'),'wide'):'')
}
function measure971(x){
 const m={}
 function put(k,v){
  const n=Math.round(v)
  if(n>=(k==='d'?2:60)&&n<=(k==='d'?120:500))m[k]={value:n,source:x.source}
 }
 const ol=dimensions97(String(x.dimensions).replaceAll(',','.'))
 if(ol)for(const k of ['w','h','d'])put(k,ol[k])
 for(const [k,name] of [['w','width'],['h','height'],['d','thickness']]){
  const g=String(x.googleSize?.[name]).replace(',','.').match(/^([\d.]+)\s*(mm|cm|inches|in)$/i)
  if(g)put(k,+g[1]*({mm:1,cm:10}[g[2].toLowerCase()]||25.4))
 }
 for(const raw of x.physical||[]){
  const f=String(raw).replaceAll(',','.').match(/(?:^|[;:])\s*(\d+(?:\.\d+)?)(?:\s*[x×]\s*(\d+(?:\.\d+)?))?(?:\s*[x×]\s*(\d+(?:\.\d+)?))?\s*(cm|mm)\b/i)
  if(!f)continue
  const factor=f[4].toLowerCase()==='cm'?10:1
  put('h',f[1]*factor);put('w',f[2]*factor);put('d',f[3]*factor)
  break
 }
 return m
}
function sizeLabel971(x){
 return ' · '+['w','h','d'].map((k,i)=>{
  const v=x.measurements?.[k]
  return v?([t('Leveys','Width'),t('Korkeus','Height'),t('Paksuus','Thickness')][i]+' '+measure11(v.value)+' ('+v.source+')'):''
 }).filter(Boolean).join(' · ')+(x.sizeSource==='estimate'?t(' · Muut mitat arvioita',' · Remaining dimensions estimated'):'')
}
function fill97(dimensionsOnly=false,fieldOnly=null,subset=null){
 const scopes=[['',t('Kaikki hyllyt','All shelves')],...rooms.map(r=>[r.id,roomName(r)]),...Object.entries(smartShelves())]
 modal(fieldOnly?(fieldOnly==='genre'?t('Täydennä genret','Fill genres'):t('Täydennä lukukielet','Fill languages')):dimensionsOnly?t('Täydennä kirjojen mitat','Fill book dimensions'):t('Täydennä ISBN-tiedot','Fill edition details'),'<p>'+t('Haku lähettää ISBN:t Finnaan, Google Booksiin ja Open Libraryyn. Vain puuttuvia tietoja ja arvioituja mittoja täydennetään.','Search sends ISBNs to Finna, Google Books and Open Library. Only missing fields and estimated dimensions are updated.')+'</p><label>'+t('Hylly','Shelf')+'<select id="scope971">'+scopes.map(([id,name])=>'<option value="'+esc(id)+'">'+esc(name)+'</option>').join('')+'</select></label><button id="run97" class="wide"></button><p id="progress97" role="status"></p><label style="display:flex;align-items:center;gap:8px;min-height:44px"><input id="all971" type="checkbox" style="width:20px;height:20px">'+t('Valitse kaikki myös haun edetessä','Select all including incoming results')+'</label><button class="primary wide" disabled id="apply97"></button><div id="changes97"></div><details id="rest971" hidden><summary></summary></details>')
 const out=$('#changes97'),status=$('#progress97'),apply=$('#apply97'),run=$('#run97'),selected=new Map(),initial=books
 out.insertAdjacentHTML('beforebegin',google1179())
 const scope=$('#scope971'),all=$('#all971'),rest=$('#rest971'),boxes=new Map()
 let batch=[],codes=[],controller,other=0,follow=false
 function update(){
  apply.disabled=!selected.size
  apply.textContent=t('Tallenna valitut','Save selected')+' · '+selected.size
  all.indeterminate=selected.size>0&&selected.size<boxes.size
  all.checked=follow||!!boxes.size&&selected.size===boxes.size
 }
 all.onchange=()=>{
  follow=all.checked
  for(const [b,{box,patch}] of boxes){
   box.checked=follow
   if(follow)selected.set(b,patch);else selected.delete(b)
  }
  update()
 }
 scope.value=!subset&&scopes.some(([id])=>id===room)?room:''
 if(!fieldOnly&&!dimensionsOnly&&!subset)run.before(button104(run.parentElement,t('Täydennä hyllyn kannet ja kuvaukset','Fill shelf covers and descriptions'),()=>bulk1177(null,'',scope.value),'wide'))
 scope.onchange=()=>{
  batch=(subset||initial).filter(b=>(!fieldOnly||!String(b[fieldOnly]||"").trim())&&(!dimensionsOnly||auto97(b))&&!b.nook&&!b.decor&&!b.decoration&&(!scope.value||onShelf(b,scope.value)))
  codes=[...new Set(batch.map(b=>photoISBN(b.isbn)).filter(Boolean))]
  run.disabled=!codes.length
  run.textContent=t('Hae','Search')+' · '+codes.length+' ISBN'
  status.textContent=t('Ilman kelvollista ISBN:ää','Without valid ISBN')+' · '+batch.filter(b=>!photoISBN(b.isbn)).length
 }
 scope.onchange();update()
 apply.onclick=()=>{if(books===initial){controller?.abort();save(initial.map(b=>selected.has(b)?{...b,...selected.get(b)}:b))}}
 run.onclick=async()=>{
  if(controller){controller.abort();return}
  controller=new AbortController()
  const {signal}=controller
  scope.disabled=true;run.textContent=t('Keskeytä','Stop')
  let n=0,failed=0
  dialog.addEventListener('close',()=>controller.abort(),{once:true})
  const progress=()=>status.textContent=n+' / '+codes.length+' ISBN · '+t('Ehdotuksia','Suggestions')+' '+boxes.size+' · '+t('Osittaisia hakuja','Partial searches')+' '+failed
  progress()
  for(const code of codes){
   if(signal.aborted||!out.isConnected||!dialog.open||books!==initial)break
   const rows=await find97(code,signal,false)
   if(signal.aborted||!out.isConnected||!dialog.open||books!==initial)break
   if(rows.failed)failed++
   const exact=rows.filter(x=>photoISBN(x.isbn)===code)
   for(const b of batch.filter(x=>photoISBN(x.isbn)===code)){
    const {patch,conflicts}=merge97(b,dimensionsOnly?exact.map(({isbn,language,format,measurements})=>({isbn,language,measurements,format:b.format?format:undefined})):exact)
    if(fieldOnly){
     for(const k of Object.keys(patch))if(k!==fieldOnly&&k!=='sources')delete patch[k]
     if(patch[fieldOnly])patch.sources={...b.sources,[fieldOnly]:patch.sources[fieldOnly]}
     else delete patch.sources
     for(let i=conflicts.length-1;i>=0;i--)if(conflicts[i]!==fieldOnly)conflicts.splice(i,1)
    }
    if(dimensionsOnly){
     for(const k of Object.keys(patch))if(!['w','h','d','measurements','sizeSource'].includes(k))delete patch[k]
    }
    const has=!!Object.keys(patch).length
    const card=document.createElement('article')
    card.style.cssText='padding:14px 0;border-bottom:1px solid #8886;overflow-wrap:anywhere'
    const names=[...new Set(exact.map(x=>x.source))]
    const title=esc(b.title)+' · '+code
    card.innerHTML=(has?'<label style="display:flex;align-items:center;gap:8px;min-height:44px"><input style="width:20px;height:20px;flex:none" type="checkbox"><b>'+title+'</b></label>':'<b>'+title+'</b>')+describe97(patch)
    if(conflicts.length){
     const note=document.createElement('p')
     note.textContent=t('Ristiriita, ohitettu · ','Conflicting values skipped · ')+conflicts.map(k=>fields97()[k]||t('Mitat','Dimensions')).join(', ')
     card.append(note)
    }
    const detail=document.createElement('details')
    detail.innerHTML='<summary style="cursor:pointer;padding:8px 0">'+t('Lähteet','Sources')+' · '+(esc(names.join(', '))||t('Ei tarkkaa osumaa','No exact match'))+'</summary>'+exact.map(x=>'<hr><b>'+esc(x.source)+'</b>'+describe97(x)).join('')
    card.append(detail)
    if(!has){
     rest.hidden=false;rest.append(card)
     rest.firstChild.textContent=t('Ei täydennettävää','No additions')+' · '+(++other)
     continue
    }
    const box=card.querySelector('input')
    boxes.set(b,{box,patch});box.checked=follow
    if(follow)selected.set(b,patch)
    box.onchange=()=>{
     follow=false
     if(box.checked)selected.set(b,patch);else selected.delete(b)
     update()
    }
    out.append(card)
   }
   n++;progress();update()
   if(n<codes.length)await new Promise(resolve=>setTimeout(resolve,300))
  }
  run.hidden=true
  scope.disabled=false
  const reset=scope.onchange
  scope.onchange=()=>{
   controller=null;run.hidden=false;other=0;follow=false
   rest.hidden=true;rest.innerHTML='<summary></summary>';out.replaceChildren()
   boxes.clear();selected.clear();update();reset()
   scope.onchange=reset
  }
  if(signal.aborted)status.textContent+=t(' · Keskeytetty',' · Stopped')
 }
}
const newsKey97=()=> 'koEdition97:'+uid
function state97(){
 try{return JSON.parse(localStorage[newsKey97()]||'{}')}catch{return {}}
}
function unread97(){return Object.values(state97().items||{}).filter(x=>!x.read).length}
let polling97=false
async function poll97(manual=false,status){
 if(!uid||polling97)return
 const owner=uid,s=state97()
 if(!manual&&(!s.auto||Date.now()-s.last<3600000))return
 const codes=[...new Set(books.filter(b=>!b.nook).map(b=>photoISBN(b.isbn)).filter(Boolean))]
 if(!codes.length){if(status)news97();return}
 polling97=true
 try{
  const count=manual?codes.length:Math.min(10,codes.length)
  for(let i=0;i<count;i++){
   if(owner!==uid||manual&&(!status.isConnected||!dialog.open)||!manual&&!state97().auto)return
   if(status)status.textContent=(i+1)+' / '+count
   const index=((s.cursor||0)+i)%codes.length,code=codes[index]
   const [rows,covers,backs]=await Promise.all([sharedBooks(code),photos97(code,'cover'),photos97(code,'back')])
   const list=books.filter(b=>photoISBN(b.isbn)===code)
   if(!list.length||uid!==owner)return
   const state=state97()
   state.items??={}
   const keys=new Set()
   for(const b of list){
    for(const k of Object.keys(merge97(b,rows||[]).patch))if(k!=='sources')keys.add(k)
    for(const [side,images] of [['cover',covers],['back',backs]])if(!b[side]&&!b[side+'Path']&&!(side==='cover'&&b.coverUrl))for(const x of images)if(!x.mine)keys.add(side+':'+x.id)
   }
   if(keys.size){
    const signature=JSON.stringify([[...keys],rows?.map(x=>[...keys].map(k=>x[k]))])
    if(state.items[code]?.signature!==signature)state.items[code]={signature,keys:[...keys],read:false}
   }else if(rows)delete state.items[code]
   state.cursor=index+1;state.last=Date.now()
   localStorage[newsKey97()]=JSON.stringify(state)
   await new Promise(resolve=>setTimeout(resolve,250))
  }
 }finally{polling97=false;bell12();if($("#inbox12"))messages12()}
 if(status?.isConnected&&dialog.open)news97()
}
function news97(){
 const s=state97()
 modal(t('Painospäivitykset','Edition updates'),'<label><input id="auto97" type="checkbox" style="width:auto"> '+autoLabel21()+'</label><small>'+autoHint21()+'</small>'+'<button class="wide" id="check97">'+t('Tarkista kaikki Kokoaitesta','Check all in Kokoaite')+'</button><p id="status97"></p><div id="updates97"></div>')
 $('#auto97').checked=!!s.auto
 $('#auto97').onchange=e=>localStorage[newsKey97()]=JSON.stringify({...state97(),auto:e.target.checked})
 $('#check97').onclick=e=>{if(!polling97){e.target.disabled=true;void poll97(true,$('#status97'))}}
 const out=$('#updates97')
 for(const b of books){
  const code=photoISBN(b.isbn),x=s.items?.[code]
  if(!x)continue
  const p=document.createElement('p');out.append(p)
  p.textContent=(x.read?'':'● ')+b.title
  const actions=new Set(x.keys.map(k=>k.includes(':')?k.split(':')[0]:'details'))
  for(const key of [...actions,'read']){
   if(key==='read'&&x.read)continue
   const button=document.createElement('button')
   button.textContent={cover:t('Kansi','Cover'),back:t('Selkämys','Spine'),details:t('Vertaa tietoja','Compare details'),read:t('Merkitse luetuksi','Mark read')}[key]
   button.onclick=()=>{
    const now=state97()
    if(now.items?.[code])now.items[code].read=true
    localStorage[newsKey97()]=JSON.stringify(now)
    bell12();if(key==='read')news97()
    else if(key==='details')edit(b,true)
    else communityPhotos(b,key)
   }
   out.append(button)
  }
 }
 if(!out.children.length)out.textContent=t('Ei päivityksiä.','No updates.')
}
function clear97(){
 const owner=uid,rev=version,initial=books
 modal(t('Tyhjennä oma kirjasto','Clear my library'),'<p>'+esc(owner?pilotUser?.email||owner:'Demo')+' · '+books.length+'</p><p>'+t('Poistat omat kirjat, hyllyt, koristeet, toiveet ja lukumerkinnät. Jaetut kuvat, muiden kirjastot ja pilven versiohistoria säilyvät. Lataa ensin varmuuskopio.','Removes your books, shelves, decorations, wishes and reading records. Shared photos, other libraries and cloud version history remain. Download a backup first.')+'</p>'+btn('backup',t('Lataa varmuuskopio','Download backup'),'wide')+'<label>'+t('Kirjoita TYHJENNÄ','Type TYHJENNÄ')+'<input autocomplete="off" id="confirm97"></label><button disabled class="wide" style="color:#a22" id="erase97">'+t('Tyhjennä oma kirjasto','Clear my library')+'</button><p role="status" id="error97"></p>')
 const input=$('#confirm97'),button=$('#erase97'),error=$('#error97')
 input.oninput=()=>button.disabled=input.value!=='TYHJENNÄ'
 button.onclick=async()=>{
  if(input.value!=='TYHJENNÄ'||saving||uid!==owner||version!==rev||books!==initial)return
  const base=[{id:'base',name:''}]
  if(!owner){if(!config.url&&await save([],'home',base))localStorage.removeItem(invKey());return}
  if(!protectedShelf)return
  saving=true;dialog.inert=true
  try{
   const {data,error:err}=await db.rpc('ko_clear_library',{p_owner:owner,p_rev:rev,p_confirm:input.value})
   if(err||Number(data)!==Number(rev)+1)throw err||Error()
   localStorage.removeItem(invKey());localStorage.removeItem(newsKey97())
   localStorage.removeItem('koRoom:'+owner)
   location.reload()
  }catch{error.textContent=t('Tyhjennystä ei vahvistettu. Lataa sivu uudelleen ja tarkista 0.9.7 SQL-asennus.','Clear not confirmed. Reload and verify SQL 0.9.7.')}
  finally{saving=false;dialog.inert=false}
 }
}
