// VIZ English print editions, main volumes 1–30. Volume 0 is supplementary.
const viz106=["9781974710027","9781974710034","9781974710041","9781974714803","9781974714810","9781974714827","9781974717118","9781974718719","9781974718726","9781974720750","9781974722846","9781974722853","9781974723423","9781974725328","9781974727100","9781974728985","9781974732333","9781974734399","9781974736270","9781974738748","9781974741229","9781974743414","9781974746293","9781974749485","9781974751884","9781974754977","9781974755592","9781974758906","9781974762019","9781974763405"]
function jj106(b){
 return /^(jujutsu kaisen|呪術廻戦)$/i.test(String(b.series||'').trim())&&/akutami|芥見/i.test(b.author||'')
}
function parts106(value){
 const raw=String(value??'').trim().replace(',','.')
 const m=raw.match(/^(\d+)\s*[-–]\s*(\d+)$/)
 if(m&&+m[1]<=+m[2]&&+m[2]<=500)return Array.from({length:1+Number(m[2])-Number(m[1])},(_,i)=>+m[1]+i)
 return /^\d+(?:\.\d+)?$/.test(raw)&&+raw<=500?[+raw]:[]
}
const done106=b=>!!b.read||logs(b).length>0
const valid106=b=>!b.nook&&!b.decor&&!b.decoration
function volumes106(items){
 const slots=new Map(),unknown=[]
 const viz=items.some(jj106)
 let last=viz?30:0
 for(const b of items){
  last=Math.max(last,guideFor(b)?.titles.length||0)
  const parts=parts106(seriesLabel(b).part)
  if(!parts.length)unknown.push(b)
  for(const n of parts){
   if(!slots.has(n))slots.set(n,[])
   slots.get(n).push(b)
   if(Number.isInteger(n))last=Math.max(last,n)
  }
 }
 let owned=0,read=0
 for(let n=1;n<=last;n++){
  if(!slots.has(n))slots.set(n,[])
  const row=slots.get(n)
  if(row.some(b=>copiesOf(b)>0))owned++
  if(row.some(done106))read++
 }
 return {slots,unknown,last,owned,read,viz}
}
function summary106({last,owned,read},series=true){
 if(!last)return '<p>'+t('Pääosien numeroita ei tiedossa','No main volume numbers known')+'</p>'
 const label=t('Luettu','Read')+' '+read+' / '+last
 return '<section class="summary106"><b>'+label+'</b> · '+t('Omistan','Owned')+' '+owned+(series?' · '+t('Puuttuu omasta hyllystä','Not owned')+' '+(last-owned):'')+
 '<progress aria-label="'+label+'" value="'+read+'" max="'+last+'"></progress></section>'
}
function tile106(b,label){
 const state=[copiesOf(b)>0?t('Omistan','Owned'):t('En omista','Not owned'),b.wish?t('Toive','Wish'):'',progressOf(b)].filter(Boolean)
 const flags=[copiesOf(b)>0?'owned':'missing',b.wish?'wish':'',done106(b)?'read':stateOf(b)==='unread'?'unread':''].join(' ')
 return '<div class="sagaTile" data-status="'+flags+'"><div>'+book(b,Math.min(76/(+b.w||145),113/(+b.h||215)),false)+'</div>'+btn('show'+b.id,'<b>'+esc(label)+'</b><span>'+esc(b.title)+'</span><small>'+esc(state.join(' · '))+'</small>','sagaCaption')+'</div>'
}
function filters106(){
 const grid=dialog.querySelector('.sagaShelf')
 const bar=el54(grid.parentNode,'div',null,'bar106')
 grid.before(bar)
 const empty=document.createElement('p')
 empty.textContent=t('Ei osumia tällä rajauksella.','No matches for this filter.')
 empty.hidden=true;grid.after(empty)
 for(const [key,name] of [['',t('Kaikki','All')],['owned',t('Omistan','Owned')],['missing',t('En omista','Not owned')],['read',t('Luettu','Read')],['unread',t('Lukematta','Unread')],['wish',t('Toiveet','Wishes')]]){
  const button=el54(bar,'button',name)
  button.setAttribute('aria-pressed',String(!key))
  button.onclick=()=>{
   for(const c of bar.children)c.setAttribute('aria-pressed',String(c===button))
   for(const c of grid.children)c.hidden=!!key&&!c.dataset.status.split(' ').includes(key)
   empty.hidden=!!grid.querySelector(':scope > :not([hidden])')
  }
 }
}
function author106(name,items,origin){
 const groups=new Map()
 for(const b of items.filter(valid106)){
  const s=seriesLabel(b).series,k=normSeries(s)
  if(!groups.has(k))groups.set(k,{name:s,rows:[]})
  groups.get(k).rows.push(b)
 }
 const html=[...groups.values()].sort((a,b)=>order54(a.name,b.name)).map(g=>{
  g.rows.sort((a,b)=>order54(String(seriesLabel(a).part||'~'),String(seriesLabel(b).part||'~'))||order54(a.title,b.title))
  return g.rows.map((b,i)=>tile106(b,[g.name,seriesLabel(b).part].filter(Boolean).join(' · ')||b.year||'')).join('')
 }).join('')
 modal(name,(origin?btn('show'+origin.id,'‹ '+esc(origin.title),'sagaLink'):'')+
 summary106({last:items.length,read:items.filter(done106).length,owned:items.filter(b=>copiesOf(b)>0).length},false)+
 [...groups.values()].filter(g=>g.name).map(g=>btn('saga'+g.rows[0].id,esc(g.name)+' ›','sagaLink')).join(' ')+
 '<div class="sagaShelf">'+html+'</div>')
 filters106()
}
function seriesView(){
 const groups=new Map()
 for(const b of books.filter(valid106)){
  const name=seriesLabel(b).series,key=normSeries(name)
  if(!key)continue
  if(!groups.has(key))groups.set(key,{name,items:[]})
  groups.get(key).items.push(b)
 }
 modal(t('Kirjasarjat','Series'),'<p>'+t('Luvut koskevat tunnettuja pääosia. Avaa sarja nähdäksesi kannet ja puuttuvat osat.','Counts cover known main volumes. Open a series to view covers and gaps.')+'</p>'+
 ([...groups.values()].sort((a,b)=>order54(a.name,b.name)).map(({name,items})=>btn('saga'+items[0].id,esc(name)+' ›','sagaLink')+summary106(volumes106(items))).join('')||t('Lisää kirjalle sarja ja osanumero.','Enter a series and part number.')))
}
function seriesShelf(origin){
 const name=seriesLabel(origin).series,key=normSeries(name)
 if(!key)return
 const members=books.filter(b=>valid106(b)&&normSeries(seriesLabel(b).series)===key)
 const guide=guideFor(origin),stats=volumes106(members)
 const {slots,unknown,viz,last}=stats
 let html=''
 for(const [n,items] of [...slots].sort(([a],[b])=>a-b)){
  const label=t('Osa ','Part ')+String(n).replace('.',en?'.':',')
  if(items.length){html+=items.map(b=>tile106(b,label)).join('');continue}
  const action='gap'+origin.id+'-'+n
  const future=guide?.release&&n===2&&today()<guide.release
  html+='<div class="sagaTile" data-status="missing"><div>'+btn(action,'<b>'+n+'</b><span>'+svg104('heart')+' +</span>','sagaGhost')+'</div>'+btn(action,'<b>'+label+'</b><span>'+esc(guide?.titles[n-1]||'')+'</span><small>'+(future?t('Tulossa','Upcoming'):t('Lisää toive','Add wish'))+'</small>','sagaCaption')+'</div>'
 }
 html+=unknown.map(b=>tile106(b,seriesLabel(b).part||t('Numero puuttuu','Unnumbered'))).join('')
 modal(name,btn('show'+origin.id,'‹ '+esc(origin.title),'sagaLink')+summary106(stats)+
 '<small>'+t('Pääosat lasketaan kerran numeron mukaan. Katkoviivasta voit lisätä toiveen.','Main volumes count once per number. Tap a dashed outline to add a wish.')+' '+
 (viz?'<a target="_blank" rel="noreferrer" href="https://www.viz.com/manga-books/manga/jujutsu-kaisen/all">VIZ Media · 1–30</a>':guide?'<a target="_blank" rel="noreferrer" href="'+guide.source+'">'+t('Lähde','Source')+'</a>':t('Aukot päätellään osanumeroista. Sarja voi jatkua.','Gaps are inferred from volume numbers. The series may continue.'))+'</small>'+
 '<div class="sagaShelf">'+html+'</div>'+
 (!guide&&!viz&&last&&last<500?btn('gap'+origin.id+'-'+(last+1),t('Lisää seuraava osa toiveisiin','Wishlist next volume')+' · '+(last+1),'wide'):'')+
 '<section id="sources106"></section>'+
 btn('volumes'+origin.id,t('Hae sarjan muita osia Finnasta','Find other volumes in Finna'),'wide')+'<div aria-live="polite"></div>')
 filters106()
 const sources=$('#sources106')
 const slug=new Map([['one piece','one-piece'],['naruto','naruto'],['chainsaw man','chainsaw-man'],['demon slayer','demon-slayer-kimetsu-no-yaiba'],['demon slayer kimetsu no yaiba','demon-slayer-kimetsu-no-yaiba']]).get(key)
 if(slug){
  const link=el54(sources,'a',t('Katso painokset · VIZ Media','Browse editions · VIZ Media'))
  link.href='https://www.viz.com/manga-books/manga/'+slug+'/all';link.target='_blank';link.rel='noreferrer'
 }
 const load=el54(sources,'button',t('Hae osia ja kansia','Find volumes and covers'),'wide primary')
 const info=el54(sources,'small',viz?t('Englanninkieliset VIZ-painokset · kannet Open Librarysta','English VIZ editions · covers from Open Library'):t('Open Library · tarkista sarja, tekijä ja painos','Open Library · check series, author and edition'))
 const out=el54(sources,'div')
 load.onclick=async()=>{
  load.disabled=true
  try{
   if(viz){
    for(const node of dialog.querySelectorAll('.sagaGhost')){
     const n=Number(node.querySelector('b').textContent)
     if(!viz106[n-1])continue
     const img=new Image()
     img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer'
     img.onload=()=>{node.classList.add('pictured106')}
     img.onerror=()=>img.remove()
     img.src='https://covers.openlibrary.org/b/isbn/'+viz106[n-1]+'-M.jpg?default=false'
     node.prepend(img)
    }
    viz106.forEach((isbn,i)=>offer106(out,origin,{isbn,title:'Jujutsu Kaisen, Vol. '+(i+1),author:'Gege Akutami',publisher:'VIZ Media',language:'en',part:String(i+1),coverUrl:'https://covers.openlibrary.org/b/isbn/'+isbn+'-M.jpg?default=false'}))
   }else{
    info.textContent=t('Haetaan…','Searching…')
    const params=new URLSearchParams({title:name,fields:'title,author_name,cover_i,first_publish_year',limit:50})
    const res=await fetch('https://openlibrary.org/search.json?'+params,{signal:AbortSignal.timeout(12000)})
    if(!res.ok)throw Error()
    const {docs}=await res.json()
    if(!out.isConnected)return
    for(const d of docs.filter(d=>d.title).sort((a,b)=>Number(!!b.cover_i)-Number(!!a.cover_i))){
     const part=String(d.title).match(/(?:vol(?:ume)?\.?|osa|#|第)\s*(\d{1,3})\b/i)?.[1]||''
     offer106(out,origin,{title:d.title,author:d.author_name?.[0]||'',part,coverUrl:Number.isSafeInteger(d.cover_i)?'https://covers.openlibrary.org/b/id/'+d.cover_i+'-M.jpg?default=false':''})
    }
    info.textContent=out.children.length?t('Open Library · tarkista tekijä, osa ja painos','Open Library · check author, volume and edition'):t('Ei osumia','No results')
   }
   load.hidden=true
  }catch{load.disabled=false;info.textContent=t('Haku epäonnistui. Yritä uudelleen.','Search failed. Retry.')}
 }
 const physical=members.filter(b=>!b.wish&&!['audio','ebook'].includes(b.format)&&+b.w&&+b.h)
 if(physical.length>1)control101(dialog,t('Yhtenäistä mitat','Match dimensions'),()=>seriesSizes12(origin,physical))
}
function offer106(out,origin,data){
 const row=el54(out,'button',null,'result offer106')
 const existing=books.find(b=>data.isbn?isbnKey(b.isbn)===data.isbn:normSeries(b.title)===normSeries(data.title)&&author103(b.author)===author103(data.author))
 if(data.coverUrl){
  const img=el54(row,'img');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer'
  img.onerror=()=>{img.hidden=true;data.coverUrl=''}
  img.src=data.coverUrl
 }
 el54(row,'span',[data.title,data.author,data.isbn,existing?t('Avaa','Open'):t('Lisää toive','Add wish')].filter(Boolean).join(' · '))
 row.onclick=()=>existing?show(existing):edit({...fresh(),...data,series:seriesLabel(origin).series,wish:true})
}
