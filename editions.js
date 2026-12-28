// Only the legacy default tuple and our estimates are eligible for automatic sizing.
function auto97(b){
 return !b.nook&&!['audio','ebook'].includes(b.format)&&(b.sizeSource==='estimate'||(!b.sizeSource&&+b.w===145&&+b.h===215&&+b.d===32))
}
function size97(b){
 if(!auto97(b))return b
 const hard=b.binding==='hard',soft=b.binding==='soft'
 const w=hard?153:soft?129:145,h=hard?230:soft?198:215
 const d=Math.min(110,Math.round((+b.pages>0?+b.pages:320)*.052+(hard?7:3)))
 return {...b,w,h,d,sizeSource:'estimate'}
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
  const v=x[k]
  if(v&&['number','string'].includes(typeof v))b[k]=String(v).trim()
 }
 if(!/^\d{4}-\d\d-\d\d$/.test(b.published))delete b.published
 if(!/^[1-9]\d{0,4}$/.test(b.pages))delete b.pages
 if(b.language)b.language=langCode(b.language)
 if(onlineCover(x.url))b.coverUrl=x.url
 if(isbn)Object.assign(b,dimensions97(x.dimensions))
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
 rows.failed=failed||!!uid&&!shared
 return rows
}
function merge97(base,rows){
 const code=photoISBN(base.isbn),patch={},conflicts=[],sources={...base.sources}
 if(!code)return {patch,conflicts}
 const same=rows.filter(x=>photoISBN(x.isbn)===code&&(!base.language||!x.language||langCode(base.language)===langCode(x.language))&&(!base.format||base.format==='unknown'||!x.format||base.format===x.format))
 for(const k in fields97()){
  if(base[k]&&!(k==='format'&&base[k]==='unknown'))continue
  const options=new Map()
  for(const x of same)if(x[k])options.set(String(x[k]).trim().toLowerCase(),x)
  if(options.size>1){conflicts.push(k);continue}
  const x=options.values().next().value
  if(!x||k==='year'&&base.published&&String(x.year)!==base.published.slice(0,4)||k==='published'&&(conflicts.includes('year')||String(base.year||patch.year||x.published.slice(0,4))!==x.published.slice(0,4)))continue
  patch[k]=x[k];sources[k]={source:x.source,match:'ISBN'}
 }
 const measured=same.find(x=>x.sizeSource==='Open Library')
 if(measured&&auto97({...base,...patch}))Object.assign(patch,{w:measured.w,h:measured.h,d:measured.d,sizeSource:measured.sizeSource})
 if(Object.keys(patch).length)patch.sources=sources
 return {patch,conflicts}
}
function describe97(x){
 return Object.entries(fields97()).filter(([k])=>x[k]).map(([k,label])=>'<p style="margin:5px 0"><b>'+label+'</b> · '+esc(x[k])+(x.sources?.[k]?' · '+esc(x.sources[k].source):'')+'</p>').join('')+(x.sizeSource==='Open Library'?'<p>'+[x.w,x.h,x.d].join(' × ')+' mm · Open Library</p>':'')
}
function render97(el){
 el.innerHTML='<label><input id="only97" style="width:auto" type="checkbox"> '+t('Vain kannelliset','With cover only')+'</label><small>'+t('Tarkista painos. Yhdistäminen täydentää vain puuttuvat tiedot samalla ISBN:llä.','Check edition. Merge fills gaps only for the same ISBN.')+'</small><div id="rows97"></div>'
 const list=$('#rows97'),filter=$('#only97')
 function paint(){
  list.replaceChildren()
  results.forEach((b,i)=>{
   const src=b.cover||b.coverUrl
   if(filter.checked&&!src)return
   const item=document.createElement('details')
   item.style.cssText='padding:12px 0;border-bottom:1px solid #aaa8;overflow-wrap:anywhere'
   item.innerHTML='<summary style="cursor:pointer;min-height:74px">'+(src?'<img referrerpolicy="no-referrer" style="float:left;width:48px;height:70px;object-fit:contain;margin-right:10px" alt="" src="'+esc(src)+'">':'')+'<b>'+esc(b.title)+'</b><br><small>'+esc([byline(b.author),b.year,b.isbn,b.source,src?'':t('Ei kantta','No cover'),ownership(b)].filter(Boolean).join(' · '))+'</small></summary>'+describe97(b)+btn('hit'+i,t('Valitse tämä','Select this'),'wide')
   if(src)item.querySelector('img').onerror=()=>{if(filter.checked)item.remove();else item.querySelector('img').replaceWith(t('Kuva puuttuu · ','Unavailable · '))}
   list.append(item)
   if(!photoISBN(b.isbn))return
   const combine=document.createElement('button')
   combine.className='wide primary';combine.textContent=t('Yhdistä parhaat vahvistetut tiedot','Merge verified details')
   item.append(combine)
   combine.onclick=async()=>{
    combine.disabled=true
    const rows=await find97(b.isbn)
    if(!item.isConnected||!dialog.open)return
    combine.disabled=false
    const base={...fresh(),...b}, {patch,conflicts}=merge97(base,rows)
    const image=rows.find(x=>x.isbn===b.isbn&&(x.cover||x.coverUrl))
    const preview=document.createElement('div')
    preview.innerHTML=describe97(patch)||t('Ei uusia tietoja.','No additional fields.')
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
    for(const k of conflicts){
     const select=document.createElement('select')
     select.add(new Option(fields97()[k]+' —',''))
     for(const x of rows)if(x.isbn===b.isbn&&x[k])select.add(new Option(x[k]+' · '+x.source,String(rows.indexOf(x))))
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
  if(!list.children.length)list.textContent=t('Ei tuloksia. Kokeile toista hakua.','No results. Try another search.')
 }
 filter.onchange=paint;paint()
}
function menu97(){
 return btn('fill97',t('Täydennä ISBN-tiedot','Fill edition details'),'wide')+(uid?btn('news97',t('Painospäivitykset','Edition updates')+' · '+unread97(),'wide'):'')+(!uid||protectedShelf?btn('clear97',t('Tyhjennä oma kirjasto','Clear my library'),'wide'):'')
}
function fill97(){
 modal(t('Täydennä ISBN-tiedot','Fill edition details'),'<p>'+t('ISBN:t lähetetään Finnaan, Google Booksiin ja Open Libraryyn. Tarkista ehdotukset ennen tallennusta.','ISBNs are sent to Finna, Google Books and Open Library. Review suggestions before saving.')+'</p><button id="run97" class="wide">'+t('Hae','Search')+'</button><p id="progress97"></p><button class="primary wide" disabled id="apply97"></button><div id="changes97"></div>')
 const out=$('#changes97'),status=$('#progress97'),apply=$('#apply97'),run=$('#run97'),selected=new Map(),initial=books
 const update=()=>{apply.disabled=!selected.size;apply.textContent=t('Tallenna valitut','Save selected')+' · '+selected.size}
 update()
 apply.onclick=()=>{if(books===initial)save(books.map(b=>selected.has(b)?{...b,...selected.get(b)}:b))}
 run.onclick=async()=>{
  run.disabled=true
  const codes=[...new Set(books.filter(b=>!b.nook).map(b=>photoISBN(b.isbn)).filter(Boolean))]
  let n=0,failed=0
  const controller=new AbortController()
  dialog.addEventListener('close',()=>controller.abort(),{once:true})
  for(const code of codes){
   if(!out.isConnected||!dialog.open||books!==initial)return
   status.textContent=(++n)+' / '+codes.length
   const rows=await find97(code,controller.signal,false)
   if(rows.failed)failed++
   for(const b of initial.filter(x=>photoISBN(x.isbn)===code)){
    const {patch}=merge97(b,rows)
    if(!Object.keys(patch).length)continue
    const label=document.createElement('label')
    label.innerHTML='<input style="width:auto" type="checkbox"> <b>'+esc(b.title)+'</b>'+describe97(patch)
    label.firstChild.onchange=e=>{if(e.target.checked)selected.set(b,patch);else selected.delete(b);update()}
    out.append(label)
   }
   await new Promise(resolve=>setTimeout(resolve,300))
  }
  status.textContent=t('Tarkistettuja ISBN-tunnuksia','ISBNs checked')+' · '+n+' · '+t('Puutteellisia hakuja','Partial searches')+' · '+failed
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
  const count=manual?codes.length:Math.min(5,codes.length)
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
 }finally{polling97=false}
 if(status?.isConnected&&dialog.open)news97()
}
function news97(){
 const s=state97()
 modal(t('Painospäivitykset','Edition updates'),'<label><input id="auto97" type="checkbox" style="width:auto"> '+t('Tarkista avattaessa 5 painosta vuorollaan, enintään kerran tunnissa','Check 5 rotating editions on launch, at most hourly')+'</label><button class="wide" id="check97">'+t('Tarkista kaikki Kokoaitesta','Check all in Kokoaite')+'</button><p id="status97"></p><div id="updates97"></div>')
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
    if(key==='read')news97()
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
  if(!owner){if(!config.url)await save([],'home',base);return}
  if(!protectedShelf)return
  saving=true;dialog.inert=true
  try{
   const {data,error:err}=await db.rpc('ko_clear_library',{p_owner:owner,p_rev:rev,p_confirm:input.value})
   if(err||Number(data)!==Number(rev)+1)throw err||Error()
   localStorage.removeItem(newsKey97())
   localStorage.removeItem('koRoom:'+owner)
   location.reload()
  }catch{error.textContent=t('Tyhjennystä ei vahvistettu. Lataa sivu uudelleen ja tarkista 0.9.7 SQL-asennus.','Clear not confirmed. Reload and verify SQL 0.9.7.')}
  finally{saving=false;dialog.inert=false}
 }
}
