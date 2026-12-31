// Only verified ISBN links from the active session. Never overwrite manual work keys.
const works71=new Map()
function editions71(parent,b){
 const code=photoISBN(b.isbn)
 if(uid&&code)button104(parent,t('Kielet ja painokset','Languages and editions'),()=>catalog107('',null,code),'wide')
}
// The shared catalogue contains reviewed bibliographic data only.
// Shelf matching stays on this device.
function book107(row){
 const b={title:row.title,isbn:row.isbn,source:'Kokoaite'}
 for(const key of ['author','series','part','genre','binding','pages','publisher','language']){
  if(row[key]!=null)b[key]=row[key]
 }
 if(row.published){b.published=row.published;b.year=row.published.slice(0,4)}
 return b
}
async function query107(q='',sid=null,offset107=0,related_isbn=null){
 const owner=uid
 if(!owner||!db)throw Error()
 const {data,error}=await db.rpc('ko_catalog1071',{related_isbn,q:photoISBN(q)||q.trim().slice(0,160),sid,offset107}).abortSignal(AbortSignal.timeout(6000))
 if(error||owner!==uid||!Array.isArray(data))throw Error()
 for(const row of data)if(row.work_id&&photoISBN(row.isbn))works71.set(row.isbn,row.work_id)
 return data
}
function catalog107(initial='',seriesId=null,related=null){
 const owner=uid
 if(!owner)return
 modal(related?t('Kielet ja painokset','Languages and editions'):t('Yhteinen luettelo','Shared catalogue'),'<section id="catalog107"></section>')
 const root=$('#catalog107')
 const form=el54(root,'form')
 const input=el54(form,'input')
 input.type='search';input.maxLength=160;input.value=initial
 input.placeholder=t('Nimi, kirjailija, sarja tai ISBN','Title, author, series or ISBN')
 input.setAttribute('aria-label',input.placeholder)
 el54(form,'button',t('Hae','Search'),'primary')
 el54(root,'small',related?t('Saman teoksen vahvistetut painokset. Valitse painos ISBN:n ja kielen perusteella.','Verified editions of this work. Check language and ISBN before choosing.'):t('Hyväksytyt painokset. Oma hyllysi ja lukutietosi pysyvät yksityisinä.','Reviewed editions. Your shelf and reading history stay private.'))
 button104(root,t('Omat ehdotukset','My proposals'),()=>proposals(false),'wide')
 const status=el54(root,'p');status.setAttribute('role','status')
 const list=el54(root,'div')
 if(related){
  const covers=button104(root,t('Hae painosten kannet','Find edition covers'),()=>{
   for(const fn of loaders.splice(0))fn()
   covers.hidden=true
  },'wide')
  const loaders=[]
  list.loaders=loaders
  list.coverButton=covers
  covers.hidden=true
  covers.title='Open Library'
 }
 const next=button104(root,t('Näytä lisää','Show more'),()=>load(false),'wide')
 let cursor=0,term=initial,sid=seriesId,seq=0
 function render(row){
  const b=book107(row),card=el54(list,'article')
  const copies=books.filter(x=>valid106(x)&&photoISBN(x.isbn)===b.isbn)
  if(related){
   const image=el54(card,'img')
   image.alt='';image.referrerPolicy='no-referrer';image.hidden=true
   image.style.cssText='max-width:90px;max-height:135px'
   image.onload=()=>{image.hidden=false}
   const local=copies.find(x=>x.cover||onlineCover(x.coverUrl))
   if(local?.cover)image.src=local.cover
   else list.loaders.push(()=>{
    const url=local?.coverUrl||'https://covers.openlibrary.org/b/isbn/'+b.isbn+'-M.jpg?default=false'
    image.onerror=()=>el54(card,'small',t('Kantta ei löytynyt','No cover available'))
    image.onload=()=>{image.hidden=false;b.coverUrl=url}
    image.src=url
   })
  }
  el54(card,'strong',b.title)
  const language=({fi:t('Suomi','Finnish'),en:t('Englanti','English'),ja:t('Japani','Japanese')})[b.language]||b.language
  el54(card,'small',[language,b.author,b.publisher,b.year,b.binding&&catalogValue('binding',b.binding),b.isbn].filter(Boolean).join(' · '))
  if(!related&&row.editions>1)button104(card,t('Kielet ja painokset','Languages and editions')+' · '+row.editions,()=>catalog107('',null,b.isbn),'wide')

  if(row.series_id)button104(card,[b.series,b.part].filter(Boolean).join(' · ')+' ›',()=>catalog107('',row.series_id),'sagaLink')
  const info=el54(card,'details')
  el54(info,'summary',t('Tiedot ja korjaukset','Details and corrections'))
  for(const [key,label] of Object.entries(proposalLabels())){
   const line=el54(info,'p')
   line.innerHTML=esc(label)+' · '+catalogValue(key,b[key])
  }
  button104(info,t('Ehdota korjausta','Suggest a correction'),()=>propose(b,true),'wide')
  const actions=el54(card,'div')
  for(const copy of copies)button104(actions,copy.wish?t('Avaa toive','Open wish'):t('Avaa oma kirja','Open my book'),()=>show(copy))
  if(!copies.length){
   const draft=wish=>edit(size97({...fresh(),...b,room:rooms[0].id,format:'print',wish,copies:wish?0:1,holding:wish?'other':'owned'}))
   button104(actions,t('Lisää hyllyyn','Add to shelf'),()=>draft(false),'primary')
   button104(actions,t('Toiveisiin','Wishlist'),()=>draft(true))
  }
 }
 async function load(reset){
  const id=++seq
  if(reset){list.replaceChildren();cursor=0;if(related)list.loaders.length=0}
  next.hidden=true
  status.textContent=t('Haetaan…','Searching…')
  try{
   const rows=await query107(term,sid,cursor,related)
   if(seq!==id||!root.isConnected||owner!==uid)return
   for(const row of rows.slice(0,30))render(row)
   if(related)list.coverButton.hidden=!list.loaders.length
   cursor+=Math.min(rows.length,30)
   next.hidden=rows.length<=30
   status.textContent=cursor?(sid!=null?(rows[0]?.series||'')+' · ':t('Painoksia näkyvissä · ','Editions shown · '))+cursor:related?t('Tätä ISBN-tunnusta ei vielä ole yhteisessä luettelossa.','This ISBN is not yet in the shared catalogue.'):t('Ei osumia. Kokeile toista nimeä tai ISBN:ää.','No results. Try another name or ISBN.')
  }catch{
   if(seq!==id)return
   status.textContent=t('Luettelo ei vastaa. Yritä uudelleen.','Catalogue unavailable. Please retry.')
   next.hidden=!cursor
  }
 }
 if(related){
  form.hidden=true
  button104(root,t('Selaa koko luetteloa','Browse full catalogue'),()=>catalog107(),'wide')
 }
 form.onsubmit=e=>{e.preventDefault();term=input.value;sid=null;load(true)}
 load(true)
}
