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
async function query107(q='',sid=null,offset107=0){
 const owner=uid
 if(!owner||!db)throw Error()
 const {data,error}=await db.rpc('ko_catalog107',{q:photoISBN(q)||q.trim().slice(0,160),sid,offset107}).abortSignal(AbortSignal.timeout(6000))
 if(error||owner!==uid||!Array.isArray(data))throw Error()
 return data
}
function catalog107(initial='',seriesId=null){
 const owner=uid
 if(!owner)return
 modal(t('Yhteinen luettelo','Shared catalogue'),'<section id="catalog107"></section>')
 const root=$('#catalog107')
 const form=el54(root,'form')
 const input=el54(form,'input')
 input.type='search';input.maxLength=160;input.value=initial
 input.placeholder=t('Nimi, kirjailija, sarja tai ISBN','Title, author, series or ISBN')
 input.setAttribute('aria-label',input.placeholder)
 el54(form,'button',t('Hae','Search'),'primary')
 el54(root,'small',t('Hyväksytyt painokset. Oma hyllysi ja lukutietosi pysyvät yksityisinä.','Reviewed editions. Your shelf and reading history stay private.'))
 const status=el54(root,'p');status.setAttribute('role','status')
 const list=el54(root,'div')
 const next=button104(root,t('Näytä lisää','Show more'),()=>load(false),'wide')
 let cursor=0,term=initial,sid=seriesId,seq=0
 function render(row){
  const b=book107(row),card=el54(list,'article')
  const copies=books.filter(x=>valid106(x)&&photoISBN(x.isbn)===b.isbn)
  el54(card,'strong',b.title)
  el54(card,'small',[b.author,b.publisher,b.language,b.year,b.isbn].filter(Boolean).join(' · '))
  if(row.series_id)button104(card,[b.series,b.part].filter(Boolean).join(' · ')+' ›',()=>catalog107('',row.series_id),'sagaLink')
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
  if(reset){list.replaceChildren();cursor=0}
  next.hidden=true
  status.textContent=t('Haetaan…','Searching…')
  try{
   const rows=await query107(term,sid,cursor)
   if(seq!==id||!root.isConnected||owner!==uid)return
   for(const row of rows.slice(0,30))render(row)
   cursor+=Math.min(rows.length,30)
   next.hidden=rows.length<=30
   status.textContent=cursor?(sid!=null?(rows[0]?.series||'')+' · ':t('Painoksia näkyvissä · ','Editions shown · '))+cursor:t('Ei osumia. Kokeile toista nimeä tai ISBN:ää.','No results. Try another name or ISBN.')
  }catch{
   if(seq!==id)return
   status.textContent=t('Luettelo ei vastaa. Yritä uudelleen.','Catalogue unavailable. Please retry.')
   next.hidden=!cursor
  }
 }
 form.onsubmit=e=>{e.preventDefault();term=input.value;sid=null;load(true)}
 load(true)
}
