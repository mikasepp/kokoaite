// VIZ English print editions, main volumes 1–30. Volume 0 is supplementary.
const viz106=["9781974710027","9781974710034","9781974710041","9781974714803","9781974714810","9781974714827","9781974717118","9781974718719","9781974718726","9781974720750","9781974722846","9781974722853","9781974723423","9781974725328","9781974727100","9781974728985","9781974732333","9781974734399","9781974736270","9781974738748","9781974741229","9781974743414","9781974746293","9781974749485","9781974751884","9781974754977","9781974755592","9781974758906","9781974762019","9781974763405"]
const manga61=[
 {name:'Jujutsu Kaisen',jp:'呪術廻戦',author:'Gege Akutami',slug:'jujutsu-kaisen',ja:["978-4-08-881516-9","978-4-08-881608-1","978-4-08-881666-1","978-4-08-881756-9","978-4-08-881828-3","978-4-08-881876-4","978-4-08-882076-7","978-4-08-882168-9","978-4-08-882218-1","978-4-08-882274-7","978-4-08-882296-9","978-4-08-882381-2","978-4-08-882429-1","978-4-08-882534-2","978-4-08-882581-6","978-4-08-882688-2","978-4-08-882736-0","978-4-08-882848-0","978-4-08-883068-1","978-4-08-883201-2","978-4-08-883311-8","978-4-08-883434-4","978-4-08-883628-7","978-4-08-883670-6","978-4-08-883799-4","978-4-08-883884-7","978-4-08-884115-1","978-4-08-884211-0","978-4-08-884377-3","978-4-08-884378-0"],en:viz106},
 {name:'Demon Slayer',jp:'鬼滅の刃',author:'Koyoharu Gotouge',slug:'demon-slayer-kimetsu-no-yaiba',aliases:['Kimetsu no Yaiba','Demon Slayer: Kimetsu no Yaiba'],ja:["978-4-08-880723-2","978-4-08-880755-3","978-4-08-880795-9","978-4-08-880826-0","978-4-08-881026-3","978-4-08-881076-8","978-4-08-881193-2","978-4-08-881212-0","978-4-08-881283-0","978-4-08-881355-4","978-4-08-881399-8","978-4-08-881540-4","978-4-08-881626-5","978-4-08-881695-1","978-4-08-881799-6","978-4-08-881867-2","978-4-08-882080-4","978-4-08-882141-2","978-4-08-882204-4","978-4-08-882282-2","978-4-08-882349-2","978-4-08-882424-6","978-4-08-882495-6"],en:["9781974700523","9781974700530","9781974700547","9781974700554","9781974700561","9781974700578","9781974704415","9781974704422","9781974704439","9781974704552","9781974706488","9781974711123","9781974711130","9781974711147","9781974714780","9781974714773","9781974710614","9781974717606","9781974718115","9781974720972","9781974721207","9781974723416","9781974723638"]},
 {name:'One Piece',jp:'ワンピース'},
 {name:'Naruto',jp:'ナルト',aliases:['NARUTO -ナルト-']},
 {name:'Chainsaw Man',jp:'チェンソーマン'}
]
const byISBN61=new Map(),names61=new Map()
function init61(){
for(const m of manga61){
 for(const label of [m.name,m.jp,...m.aliases||[]])names61.set(normSeries(label),m)
 for(const lang of ['ja','en'])m[lang]?.forEach((isbn,i)=>byISBN61.set(isbnKey(isbn),{m,lang,part:String(i+1)}))
}
}
// Explicit volume markers are strong evidence. A plain number requires context.
function parse62(value,context=false){
 const title=String(value||'').normalize('NFKC').trim()
 if(!title||title.length>300)return
 const marked=title.match(mark62)
 const m=marked||(context&&title.match(plain62))
 if(!m)return
 const series=m[1].replace(/[\s,:・#-]+$/u,'').trim()
 const part=m[2].replace(',','.').replace(/\s/g,'').replace(/^0+(?=\d)/,'')
 if(!series||!parts106(part).length||/^\d+$/.test(series))return
 return {series,part}
}
const mark62=/^(.+?)(?:[\s,:・-]+(?:vol(?:ume)?\.?|osa|tome|band|part|nro\.?)\s*|\s*(?:第|#)\s*|\s*(?=\d{1,3}[巻권]$))(\d{1,3}(?:[.,]\d{1,2})?(?:\s*[-–]\s*\d{1,3})?)(?:巻|권)?$/iu
const plain62=/^(.+?)(?:\s+|\s*\()(\d{1,3}(?:[.,]\d{1,2})?)\)?$/u
function detect61(b){
 if(!names61.size)init61()
 const explicit=String(b.series||'').normalize('NFKC').trim()
 const entry=byISBN61.get(isbnKey(b.isbn))
 const title=String(b.title||'').normalize('NFKC').trim()
 const marker=parse62(title)
 const parsed=marker||parse62(title,true)
 const base=parsed?.series||title
 const known=names61.get(normSeries(base))
 const m=explicit?names61.get(normSeries(explicit)):entry?.m||known
 if(explicit&&!m&&normSeries(explicit)!==normSeries(base))return
 if(!m&&!marker&&!(parsed&&(explicit||/manga|manhwa|manhua|漫画|light novel/i.test(b.genre||''))))return
 return {series:m?.name||explicit||base,part:(entry&&entry.m===m?entry.part:known===m?parsed?.part:'')||''}
}
async function wiki62(params,signal){
 const url='https://www.wikidata.org/w/api.php?'+new URLSearchParams({origin:'*',format:'json',...params})
 const res=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer',headers:{'Api-User-Agent':'Kokoaite/0.10.6.2 (https://mikasepp.github.io/kokoaite/)'}})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(data.error)throw Error()
 return data
}
function picker62(form){
 const fields=form.elements
 const box=document.createElement('details')
 box.className='picker62'
 fields.series.closest('label').parentNode.after(box)
 const heading=el54(box,'summary',t('Tunnista sarja','Identify series'))
 el54(box,'small',t('Nimihaku lähettää hakusanan Wikidataan. ISBN-haku lähettää tunnuksen Open Libraryyn. Valinta täyttää vain tyhjät kentät.','Title search sends the query to Wikidata. ISBN search sends the code to Open Library. Only empty fields are filled.'))
 const query=el54(box,'input')
 query.setAttribute('aria-label',t('Sarjan hakusana','Series query'))
 function button(parent,label,click){
  const b=el54(parent,'button',label,'result')
  b.type='button';b.onclick=click;return b
 }
 const search=button(box,t('Hae nimivaihtoehtoja','Find alternative titles'),()=>run(false))
 const isbn=button(box,t('Hae ISBN:llä','Look up ISBN'),()=>run(true))
 const msg=el54(box,'small');msg.setAttribute('role','status')
 const out=el54(box,'div')
 let ctrl
 function candidate(name,part,source){
  if(!name)return
  const label=[name,part,source].filter(Boolean).join(' · ')
  button(out,label,()=>{
   const saved=fields.series.value.trim()
   if(saved&&normSeries(saved)!==normSeries(name)){
    msg.textContent=t('Tyhjennä Sarja ensin, jos haluat vaihtaa sen.','Clear Series first to replace it.');return
   }
   for(const [key,value] of [['series',name],['part',part]])if(value&&!fields[key].value.trim()){
    fields[key].value=value
    fields[key].dispatchEvent(new Event('input',{bubbles:true}))
   }
   msg.textContent=t('Tarkista sarja ja osa ennen tallennusta.','Check series and volume before saving.')
  })
 }
 function reset(){
  ctrl?.abort();ctrl=null;out.replaceChildren();msg.textContent=''
  const title=fields.title.value
  const parsed=parse62(title,true)
  const detected=detect61({title,series:fields.series.value,isbn:fields.isbn.value,genre:fields.genre.value})
  query.value=detected?.series||parsed?.series||fields.series.value||title
  isbn.hidden=!/^97[89]\d{10}$/.test(isbnKey(fields.isbn.value))
  const row=detected||parsed
  if(row)candidate(row.series,row.part,t('Ehdotus','Suggestion'))
  heading.textContent=t('Tunnista sarja','Identify series')+(row&&!fields.series.value?' · '+row.series+' '+row.part:'')
 }
 for(const field of [fields.title,fields.isbn,fields.series,fields.genre])field.addEventListener('input',reset)
 query.oninput=()=>{ctrl?.abort();ctrl=null;out.replaceChildren();msg.textContent=''}
 query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search.click()}}
 box.ontoggle=()=>{if(box.open)reset()}
 reset()
 async function run(byCode){
  ctrl?.abort()
  const request=ctrl=new AbortController(),timer=setTimeout(()=>request.abort(),12000)
  const q=query.value.trim(),part=parse62(fields.title.value,true)?.part
  out.replaceChildren()
  msg.textContent=t('Haetaan…','Searching…')
  const none=t('Sarjaa ei löytynyt. Voit syöttää tiedot itse.','No series found. Enter details manually.')
  try{
   if(byCode){
    const code=isbnKey(fields.isbn.value)
    if(!/^97[89]\d{10}$/.test(code)){msg.textContent=none;return}
    const res=await fetch('https://openlibrary.org/isbn/'+code+'.json',{signal:request.signal,referrerPolicy:'no-referrer'})
    if(res.status===404){msg.textContent=none;return}
    if(!res.ok)throw Error()
    const data=await res.json()
    if(ctrl!==request||!form.isConnected)return
    if([...(data.isbn_13||[]),...(data.isbn_10||[])].some(x=>isbnKey(x)===code)){
     const seen=new Set()
     for(const label of [...(Array.isArray(data.series)?data.series:[]),data.title]){
      if(typeof label!=='string')continue
      const parsed=parse62(label,label!==data.title||/manga|manhwa|manhua/i.test(fields.genre.value))
      if(!parsed&&label===data.title)continue
      const name=parsed?.series||label
      if(!seen.has(name))candidate(name,parsed?.part,'Open Library')
      seen.add(name)
     }
    }
   }else{
    if(!q||q.length>200){msg.textContent=none;return}
    const language=/[ぁ-龯]/u.test(q)?'ja':en?'en':'fi'
    const lookup=lang=>wiki62({action:'wbsearchentities',language:lang,uselang:language,search:q,limit:8},request.signal)
    let result=await lookup(language)
    if(!result.search?.length&&language!=='en')result=await lookup('en')
    if(ctrl!==request||!form.isConnected)return
    const ids=result.search.map(x=>x.id).filter(id=>/^Q\d+$/.test(id))
    if(!ids.length){msg.textContent=none;return}
    const data=await wiki62({action:'wbgetentities',ids:ids.join('|'),props:'labels|descriptions|aliases|claims',languages:'fi|en|ja'},request.signal)
    if(ctrl!==request||!form.isConnected)return
    const familiar=new Set(books.filter(valid106).map(b=>normSeries(b.series)).filter(Boolean))
    for(const id of ids){
     const x=data.entities[id]
     if(!x?.labels)continue
     const desc=x.descriptions?.en?.value||''
     if(!x.claims?.P31?.some(v=>v.mainsnak?.datavalue?.value?.id==='Q21198342')&&!/manga series|comic book series|manhwa|manhua|light novel series|book series|novel series/i.test(desc))continue
     const names=[...new Set([x.labels.fi?.value,x.labels.en?.value,x.labels.ja?.value,...(x.aliases?.en||[]).slice(0,2).map(a=>a.value)].filter(Boolean))]
     names.sort((a,b)=>Number(familiar.has(normSeries(b)))-Number(familiar.has(normSeries(a))))
     if(!names.length)continue
     const link=el54(out,'a',desc||id)
     link.href='https://www.wikidata.org/wiki/'+id;link.target='_blank';link.rel='noreferrer'
     for(const name of names)candidate(name,part,familiar.has(normSeries(name))?t('Oma sarja · Wikidata','My series · Wikidata'):'Wikidata')
    }
   }
   msg.textContent=out.children.length?t('Valitse sarjan nimi. Tarkista tekijä ja osa.','Choose a series name. Check author and volume.'):none
  }catch{if(ctrl===request)msg.textContent=t('Haku epäonnistui. Voit jatkaa käsin.','Search failed. You can continue manually.')}
  finally{clearTimeout(timer)}
 }
}
function editions61(sources,origin,m,load,info,out){
 const select=el54(sources,'select')
 select.setAttribute('aria-label',t('Painos','Edition'))
 select.add(new Option(t('Englanti','English')+' · VIZ Media','en'))
 select.add(new Option(t('Japani','Japanese')+' · 集英社 Shueisha','ja'))
 select.value=byISBN61.get(isbnKey(origin.isbn))?.lang||(/^[ぁ-龯]/u.test(origin.title)||langCode(origin.language)==='ja'?'ja':'en')
 sources.insertBefore(select,load)
 const grid=dialog.querySelector('.sagaShelf')
 grid.addEventListener('click',e=>{
  const button=e.target.closest('button[data-a^="gap"]')
  if(!button||load.hidden===false)return
  const n=Number(button.dataset.a.split('-').pop())
  const choice=out.querySelector('button[data-part="'+n+'"]')
  if(choice){e.stopPropagation();choice.click()}
 })
 function reset(){
  out.replaceChildren()
  load.hidden=false
  info.textContent=t('Kannet · Open Library. Tarkista painos ennen tallentamista.','Covers · Open Library. Check the edition before saving.')
  for(const node of grid.querySelectorAll('.sagaGhost')){
   node.querySelector('img')?.remove()
   node.classList.remove('pictured106')
  }
 }
 select.onchange=reset
 reset()
 load.onclick=()=>{
  reset()
  const lang=select.value,ja=lang==='ja'
  const ghosts=new Map([...grid.querySelectorAll('.sagaGhost')].map(node=>[Number(node.querySelector('b').textContent),node]))
  m[lang].forEach((code,i)=>{
   const isbn=isbnKey(code),n=i+1
   const data={isbn,part:String(n),language:lang,author:m.author,publisher:ja?'Shueisha':'VIZ Media',title:ja?m.jp+' '+n:(m.aliases?.[1]||m.name)+', Vol. '+n,coverUrl:'https://covers.openlibrary.org/b/isbn/'+isbn+'-M.jpg?default=false'}
   const node=ghosts.get(n)
   if(node){
    const img=new Image()
    img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer'
    img.onload=()=>{if(img.parentNode===node)node.classList.add('pictured106')}
    img.onerror=()=>img.remove()
    img.src=data.coverUrl
    node.prepend(img)
   }
   offer106(out,origin,data)
   if(ja){
    const link=el54(out,'a','Shueisha · '+m.jp+' '+n+' ↗','source61')
    link.href='https://books.shueisha.co.jp/items/contents.html?isbn='+code
    link.target='_blank';link.rel='noreferrer'
   }
  })
  load.hidden=true
 }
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
 const viz=names61.get(normSeries(seriesLabel(items[0]||{}).series))?.ja?.length||0
 let last=viz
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
 const manga=names61.get(key)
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
 (viz?'<a target="_blank" rel="noreferrer" href="https://www.viz.com/manga-books/manga/'+manga.slug+'/all">VIZ Media · 1–'+viz+'</a>':guide?'<a target="_blank" rel="noreferrer" href="'+guide.source+'">'+t('Lähde','Source')+'</a>':t('Aukot päätellään osanumeroista. Sarja voi jatkua.','Gaps are inferred from volume numbers. The series may continue.'))+'</small>'+
 '<div class="sagaShelf">'+html+'</div>'+
 (!guide&&!viz&&last&&last<500?btn('gap'+origin.id+'-'+(last+1),t('Lisää seuraava osa toiveisiin','Wishlist next volume')+' · '+(last+1),'wide'):'')+
 '<section id="sources106"></section>'+
 btn('volumes'+origin.id,t('Hae sarjan muita osia Finnasta','Find other volumes in Finna'),'wide')+'<div aria-live="polite"></div>')
 filters106()
 const sources=$('#sources106')
 const batch1177=button104(sources,t('Täydennä sarjan kannet ja kuvaukset','Fill series covers and descriptions'),()=>bulk1177(members,name),'wide')
 document.querySelector('.sagaShelf').before(batch1177)
 const slug=new Map([['one piece','one-piece'],['naruto','naruto'],['chainsaw man','chainsaw-man'],['demon slayer','demon-slayer-kimetsu-no-yaiba'],['demon slayer kimetsu no yaiba','demon-slayer-kimetsu-no-yaiba']]).get(key)
 if(slug&&!viz){
  const link=el54(sources,'a',t('Katso painokset · VIZ Media','Browse editions · VIZ Media'))
  link.href='https://www.viz.com/manga-books/manga/'+slug+'/all';link.target='_blank';link.rel='noreferrer'
 }
 const load=el54(sources,'button',t('Hae osia ja kansia','Find volumes and covers'),'wide primary')
 const info=el54(sources,'small',viz?t('Englanninkieliset VIZ-painokset · kannet Open Librarysta','English VIZ editions · covers from Open Library'):t('Open Library · tarkista sarja, tekijä ja painos','Open Library · check series, author and edition'))
 const out=el54(sources,'div')
 if(viz)editions61(sources,origin,manga,load,info,out)
 else load.onclick=async()=>{
  load.disabled=true
  try{
    info.textContent=t('Haetaan…','Searching…')
    const params=new URLSearchParams({title:name,fields:'title,author_name,cover_i,first_publish_year',limit:50})
    const res=await fetch('https://openlibrary.org/search.json?'+params,{signal:AbortSignal.timeout(12000)})
    if(!res.ok)throw Error()
    const {docs}=await res.json()
    if(!out.isConnected)return
    for(const d of docs.filter(d=>d.title).sort((a,b)=>Number(!!b.cover_i)-Number(!!a.cover_i))){
     const part=detect61({title:d.title,series:name})?.part||String(d.title).match(/(?:vol(?:ume)?\.?|osa|#|第)\s*(\d{1,3})\b/i)?.[1]||''
     const choice=offer106(out,origin,{title:d.title,author:d.author_name?.[0]||'',part,coverUrl:Number.isSafeInteger(d.cover_i)?'https://covers.openlibrary.org/b/id/'+d.cover_i+'-M.jpg?default=false':''})
     const detected=detect61({title:d.title})
     if(manga&&detected?.series===name&&Number.isSafeInteger(d.cover_i)&&/^\d+$/.test(part)){
      const ghost=sources.parentNode.querySelector('.sagaGhost[data-a$="-'+Number(part)+'"]')
      if(ghost&&!ghost.querySelector('img')){
       const img=new Image()
       img.referrerPolicy='no-referrer';img.alt='';img.loading='lazy'
       img.onload=()=>{
        ghost.classList.add('pictured106')
        ghost.onclick=e=>{e.stopPropagation();choice.click()}
       }
       img.onerror=()=>img.remove()
       img.src=choice.querySelector('img').src
       ghost.prepend(img)
      }
     }
    }
    info.textContent=out.children.length?t('Open Library · tarkista tekijä, osa ja painos','Open Library · check author, volume and edition'):t('Ei osumia','No results')
   load.hidden=true
  }catch{load.disabled=false;info.textContent=t('Haku epäonnistui. Yritä uudelleen.','Search failed. Retry.')}
 }
 const physical=members.filter(b=>!b.wish&&!['audio','ebook'].includes(b.format)&&+b.w&&+b.h)
 if(physical.length>1)control101(dialog,t('Yhtenäistä mitat','Match dimensions'),()=>seriesSizes12(origin,physical))
}
function offer106(out,origin,data){
 const row=el54(out,'button',null,'result offer106')
 row.dataset.part=data.part||''
 const existing=books.find(b=>data.isbn?isbnKey(b.isbn)===data.isbn:normSeries(b.title)===normSeries(data.title)&&author103(b.author)===author103(data.author))
 if(data.coverUrl){
  const img=el54(row,'img');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer'
  img.onerror=()=>{img.hidden=true;data.coverUrl=''}
  img.src=data.coverUrl
 }
 el54(row,'span',[data.title,data.author,data.isbn,existing?t('Avaa','Open'):t('Lisää toive','Add wish')].filter(Boolean).join(' · '))
 row.onclick=()=>existing?show(existing):edit({...fresh(),...data,series:seriesLabel(origin).series,wish:true})
 return row
}
