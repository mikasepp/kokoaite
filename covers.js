function ten11(s){
 if(!/^978\d{10}$/.test(s))return ''
 const stem=s.slice(3,12),d=(11-[...stem].reduce((n,c,i)=>n+(10-i)*Number(c),0)%11)%11
 return stem+(d===10?'X':d)
}
function source11(x){
 return ({'Apple Books':'apple',Finna:'finna','Google Books':'google','Open Library':'openlibrary',Kokoaite:'community','Project Gutenberg':'gutendex'})[x.source]||'publisher'
}
function usable11(url,signal){
 return new Promise(resolve=>{
  const img=new Image(),finish=ok=>{clearTimeout(timer);img.onload=img.onerror=null;resolve(ok)}
  const timer=setTimeout(()=>finish(false),4000)
  img.referrerPolicy='no-referrer'
  img.onload=()=>finish(img.naturalWidth>=30&&img.naturalHeight>=40)
  img.onerror=()=>finish(false)
  if(signal.aborted)finish(false);else img.src=url
 })
}
const coverWait985=Object.create(null)
let languageFilter=''
function langCode(value){
 const s=String(value||'').trim().toLowerCase().split(/[-_]/)[0]
 const aliases='fi fin suomi finnish|en eng english englanti|sv swe svenska ruotsi swedish|de deu ger deutsch saksa german|fr fra fre français ranska french|es spa español espanja spanish|ja jpn 日本語 japani japanese|zh chi zho 中文 kiina chinese|ru rus русский venäjä russian|et est eesti viro|it ita italiano italia|pt por português portugali|no nor norsk norja|da dan dansk tanska|ko kor 한국어 korea|ar ara العربية arabia|pl pol polski puola|nl nld dut hollanti|uk ukr ukraina|is isl ice islanti|tr tur turkki'
 return aliases.split('|').find(x=>x.split(' ').includes(s))?.split(' ')[0]||s
}
function languageMenu(){
 const codes=[...new Set(books.filter(b=>!b.nook).map(b=>langCode(b.language)||'?'))].sort()
 const names=new Intl.DisplayNames([en?'en':'fi'],{type:'language'})
 return '<label>'+t('Julkaisukieli','Publication language')+'<select id="langFilter"><option value="">'+t('Kaikki kielet','All languages')+'</option>'+codes.map(c=>{
  let label=c==='?'?t('Tuntematon','Unknown'):c
  try{if(/^[a-z]{2,3}$/.test(c))label=names.of(c)}catch{}
  return '<option value="'+esc(c)+'" '+(c===languageFilter?'selected':'')+'>'+esc(label)+'</option>'
 }).join('')+'</select></label>'
}
const needsCover=b=>!b.nook&&!b.cover&&!b.coverUrl&&!b.coverPath&&b.art==null
const coverNorm=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
async function coverLookup(b,signal,manual='',records=null){
 const enc=encodeURIComponent, code=isbnKey(b.isbn), isbn=!manual&&/^97[89]\d{10}$/.test(code)?code:''
 const query=manual?manual.title:b.title, rawAuthor=manual?manual.author:b.author, author=byline(rawAuthor), hits=[]
 let editionWork='',fromLanguage=''
 const finnish=langCode(b.language)==='fi'||/^97895[12]/.test(code)
 const issues=new Map()
 const get=async url=>{
  const host=new URL(url).hostname
  const name=host==='itunes.apple.com'?'Apple Books':host==='gutendex.com'?'Gutendex':host==='api.finna.fi'?'Finna':host==='openlibrary.org'?'Open Library':'Google Books'
  for(let n=0;n<2;n++){
   const ctrl=new AbortController(),abort=()=>ctrl.abort()
   if(signal.aborted)throw Error()
   signal.addEventListener('abort',abort,{once:true})
   const timer=setTimeout(abort,13000)
   let retry=true,reason=''
   try{
    if((coverWait985[host]||0)>Date.now()){retry=false;reason=t('hakuraja','rate limit');throw Error()}
    const start=performance.now()
    const r=await fetch(url,{signal:ctrl.signal,referrerPolicy:'no-referrer'})
    if(r.status===404)return {}
    if(!r.ok){
     reason='HTTP '+r.status;retry=r.status>=500||r.status===408
     if(r.status===429)coverWait985[host]=Date.now()+1000*Math.max(15,Number(r.headers.get('Retry-After'))||60)
     throw Error()
    }
    const data=await r.json()
    track11(source11({source:name==='Gutendex'?'Project Gutenberg':name}),'request',1,performance.now()-start)
    issues.delete(name)
    return data
   }catch(e){
    if(signal.aborted)throw e
    if(n||!retry){
     issues.set(name,reason||(ctrl.signal.aborted?t('aikakatkaisu','timeout'):t('yhteys tai vastausvirhe','connection or response error')))
     throw e
    }
   }finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
   await new Promise(ok=>setTimeout(ok,850))
  }
 }
 function offer(x){
  const exact=!!isbn&&x.ids.some(i=>isbnKey(i)===isbn)
  if(records){
   const ids=[...new Set(x.ids.map(photoISBN).filter(Boolean))]
   if(x.title&&(!isbn||exact)){
    const row=record97(x,exact?isbn:ids.length===1?ids[0]:'')
    if(records.notify104){
     if(x.score104>0&&x.score104<=5)row.score104=x.score104
     if(ol103(x.work))row.work=x.work
    }
    records.push(row);records.notify104?.()
   }
   return
  }
  if(!exact&&!manual&&coverNorm(x.title)!==coverNorm(b.title)){
   const clean=s=>coverNorm(String(s||'').split(/\s*[:(]/)[0])
   if(!clean(b.title)||clean(x.title)!==clean(b.title)||!b.author||!coverNorm(x.author).includes(coverNorm(authorParts(b.author)[0])))return
  }
  if(!onlineCover(x.url))return
  const language=langCode(x.language),expected=langCode(b.language)
  const conflict=!!(expected&&language&&expected!==language)
  const formatConflict=!!(x.format&&b.format&&b.format!=='unknown'&&x.format!==b.format)
  const authorMatch=b.author&&x.author&&coverNorm(x.author).includes(coverNorm(authorParts(b.author)[0]))
  const score=(exact?100:0)+(expected&&expected===language?20:0)+(authorMatch?5:0)+(b.publisher&&coverNorm(x.publisher)===coverNorm(b.publisher)?4:0)+(x.format&&x.format===b.format?3:0)+(x.year&&String(x.year)===String(b.year)?2:0)-(conflict?200:0)-(formatConflict?50:0)
  hits.push({...x,language,exact,conflict,formatConflict,score,safe:exact&&!conflict&&!formatConflict&&new Set(x.ids.map(isbnKey)).size===1})
 }
 async function search(byId,alternate=""){
  const q=enc(byId?isbn:query)
  const finnaType=byId?'ISN':records?.notify104?'AllFields':manual&&author?(query?'AllFields':'Author'):'Title'
  const finnaQuery=manual&&author?enc([query,author].filter(Boolean).join(' ')):q
  const googleQuery=byId?'isbn:'+isbn:records?.notify104?query:[query&&'intitle:'+query,author&&'inauthor:'+author].filter(Boolean).join(' ')
  const tasks=[
   get('https://api.finna.fi/v1/search?limit=24&type='+(alternate?(byId?'ISN':'AllFields'):finnaType)+'&lookfor='+(alternate?enc(alternate):finnaQuery)+['id','title','images','isbns','languages','publishers','year','nonPresenterAuthors','formats','summary','series','genres','physicalDescriptions'].map(k=>'&field[]='+k).join('')).then(data=>{
    for(const r of data.records||[]){
     const f=JSON.stringify(r.formats)
     offer({source:'Finna',finnaId:r.id,genre:typeof r.genres?.[0]==='string'?r.genres[0]:r.genres?.[0]?.value,physical:Array.isArray(r.physicalDescriptions)?r.physicalDescriptions:[r.physicalDescriptions], ...seriesInfo(r),description:r.summary?.[0],pages:r.physicalDescriptions?.[0]?.match(/(\d+)\s+(?:sivua|s\b|pages|p\b)/i)?.[1],ids:(r.isbns||[]).map(v=>photoISBN(String(v).match(/(?:97[89][ -]*)?(?:\d[ -]*){9}[\dX]/i)?.[0]||v)).filter(Boolean),title:r.title,author:r.nonPresenterAuthors?.[0]?.name,language:r.languages?.length===1?r.languages[0]:'',publisher:r.publishers?.[0],year:r.year,format:/audiobook|äänikirja/i.test(f)?'audio':/ebook|e-kirja/i.test(f)?'ebook':'',url:typeof r.images?.[0]==='string'&&r.images[0].startsWith('/Cover/')?'https://api.finna.fi'+r.images[0]:r.images?.[0]||(r.id?'https://api.finna.fi/Cover/Show?id='+enc(r.id)+'&size=large&index=0':'')})
    }
   }),
   alternate?Promise.resolve():get('https://www.googleapis.com/books/v1/volumes?maxResults=5&q='+enc(googleQuery)).then(async data=>{
    let checked=false
    for(const item of data.items||[]){
     let r=item.volumeInfo||{}
     if(records&&byId&&!checked&&!r.dimensions&&/^[\w-]+$/.test(item.id)&&r.industryIdentifiers?.some(i=>photoISBN(i.identifier)===isbn)){
      checked=true
      try{
       const detail=(await get('https://www.googleapis.com/books/v1/volumes/'+item.id)).volumeInfo
       if(detail?.industryIdentifiers?.some(i=>photoISBN(i.identifier)===isbn))r={...r,...detail}
      }catch{}
     }
     offer({source:'Google Books',score104:r.averageRating,googleSize:r.dimensions,genre:r.categories?.[0],description:r.description,pages:r.pageCount,published:r.publishedDate,ids:(r.industryIdentifiers||[]).map(i=>i.identifier),title:r.title,author:r.authors?.join(', '),language:r.language,publisher:r.publisher,year:r.publishedDate?.slice(0,4),url:r.imageLinks?.thumbnail?.replace(/^http:/,'https:')})
    }
   })]
  if(alternate)return (await Promise.allSettled(tasks))[0].status==="rejected"
  if(byId)tasks.push((async()=>{
   const cached=records?null:await edition1175(isbn)
   if(signal.aborted)throw Error('cancelled')
   return cached||get('https://openlibrary.org/isbn/'+isbn+'.json')
  })().then(async r=>{
   const work=r.works?.[0]?.key
   if([...(r.isbn_13||[]),...(r.isbn_10||[])].some(i=>isbnKey(i)===isbn)){
    if(/^\/works\/OL\d+W$/.test(work))editionWork=work
    if(r.translated_from?.length===1)fromLanguage=langCode(r.translated_from[0]?.key?.split('/').pop())
   }
   const key=r.authors?.[0]?.key
   let author=r.authors?.[0]?.name
   if(records&&!author&&/^\/authors\/OL\d+A$/.test(key))try{author=(await get('https://openlibrary.org'+key+'.json')).name}catch{}
   for(const id of (r.covers?.length?r.covers:[0]).slice(0,3))if(records||id>0)offer({source:'Open Library',author,dimensions:r.physical_dimensions,description:typeof r.description==='string'?r.description:r.description?.value,binding:/hardcover|hardback/i.test(r.physical_format)?'hard':/paperback/i.test(r.physical_format)?'soft':'',genre:typeof r.genres?.[0]==='string'?r.genres[0]:'',pages:r.number_of_pages,year:String(r.publish_date||'').match(/[12][0-9]{3}/)?.[0],ids:[...(r.isbn_13||[]),...(r.isbn_10||[])],title:r.title,language:r.languages?.length===1?r.languages[0].key?.split('/').pop():'',publisher:r.publishers?.[0],work:/^\/works\/OL\d+W$/.test(work)?work:'',url:id>0&&'https://covers.openlibrary.org/b/id/'+Number(id)+'-L.jpg?default=false'})
  }))
  else tasks.push(get('https://openlibrary.org/search.json?limit=5&fields=title,author_name,cover_i,key,ratings_average,first_publish_year'+(query?(records?.notify104?'&q=':'&title=')+q:'')+(author?'&author='+enc(author):'')).then(data=>{
   for(const r of data.docs||[])if(records||r.cover_i>0)offer({source:'Open Library',score104:r.ratings_average,work:r.key,year:r.first_publish_year,ids:[],title:r.title,author:r.author_name?.join(', '),url:r.cover_i>0&&'https://covers.openlibrary.org/b/id/'+Number(r.cover_i)+'-L.jpg?default=false'})
  }))
  if(manual&&!records&&query)tasks.push(get('https://gutendex.com/books/?search='+enc(query)).then(data=>{
   for(const r of (data.results||[]).slice(0,5)){
    const url=r.formats?.['image/jpeg']
    if(!/^https:\/\/(www\.)?gutenberg\.org\//.test(url))continue
    offer({url,ids:[],source:'Project Gutenberg',format:'ebook',language:r.languages?.[0],title:r.title,author:r.authors?.map(a=>a.name).join(', ')})
   }
  }))
  const settled=await Promise.allSettled(tasks)
  settled.forEach((v,i)=>{const name=['Finna','Google Books','Open Library','Gutendex'][i];if(v.status==='rejected'&&!issues.has(name))issues.set(name,t('vastausvirhe','response error'))})
  return issues.size>0
 }
 const photos=!records&&isbn?photos97(isbn,'cover'):[]
 let failed=await search(!!isbn)
 if(finnish&&isbn&&!signal.aborted&&ten11(isbn)&&!(records||hits).some(x=>x.source==='Finna'&&(x.url||x.coverUrl)))failed=await search(true,ten11(isbn))||failed
 if(records){records.issues=[...issues].map(([k,v])=>k+' · '+v).join(', ');return failed}
 for(const row of await photos)hits.push({source:'Kokoaite',title:b.title,url:row.url,exact:true,safe:true,score:115,community:true})
 const verified=hits.filter(x=>x.safe&&!x.community).slice(0,4)
 const usable=hits.some(x=>x.community)||(await Promise.all(verified.map(x=>usable11(x.url,signal)))).some(Boolean)
 if(isbn&&query&&!signal.aborted&&!usable)failed=await search(false)||failed
 if(finnish&&query&&author&&!signal.aborted&&!usable)failed=await search(false,query.split(/[:(]/)[0].trim()+' '+authorParts(rawAuthor)[0])||failed
 if(isbn&&!hits.some(x=>x.source==='Open Library'&&x.exact)){
  hits.push({source:'Open Library',title:b.title,url:'https://covers.openlibrary.org/b/isbn/'+isbn+'-L.jpg?default=false',score:1,safe:false})
 }
 const known=new Set(hits.filter(x=>x.exact&&x.language).map(x=>x.language))
 const work=editionWork||hits.find(x=>x.safe&&x.work)?.work
 for(const x of hits){
  if(x.exact&&known.size>1)x.safe=false
  if(x.safe&&work)x.work=work
  if(x.safe&&fromLanguage)x.originalLanguage=fromLanguage
 }
 const seen=new Set()
 return {failed:[...issues].map(([k,v])=>k+' · '+v).join(', '),hits:hits.sort((a,b)=>b.score-a.score).filter(x=>!seen.has(x.url)&&seen.add(x.url))}
}
function coverBatch(single=null){
 const owner=uid,base=books,key='koCoverSkip:'+(owner||'demo')
 const pending=base.filter(needsCover)
 let skipped=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(id=>pending.some(b=>b.id===id)))
 let queue=pending.filter(b=>!skipped.has(b.id)),index=0,running=false,paused=true,busy=0
 const cursor=key+':last',last=queue.findIndex(b=>String(b.id)===localStorage.getItem(cursor))
 if(last>=0)queue=[...queue.slice(last),...queue.slice(0,last)]
 const rows=[],controller=new AbortController()
 modal(t('Puuttuvat kannet','Missing covers'),
 '<p>'+t('Haku lähettää ISBN:n tai nimen ja tekijän Finnalle, Google Booksille ja Open Librarylle. Käsihaku lähettää nimen myös Gutendexiin. Tarkista kuvan käyttöoikeus. Kannet tallennetaan verkkolinkkeinä. Hyväksyntä täydentää myös puuttuvan kielen ja kustantajan tarkalla ISBN-osumalla.','Search sends ISBN or title and author to Finna, Google Books and Open Library. Manual search also sends the title to Gutendex. Check image rights. Covers are saved as links. Exact matches can fill missing language and publisher.')+'</p>'+
 google1179()+'<p id="cvCount" role="status"></p><button class="wide" id="cvRun"></button><button class="wide" id="cvReset">'+t('Palauta ohitetut jonoon','Restore skipped')+'</button>'+
 '<button class="wide" id="cvExact">'+t('Valitse tarkat ISBN-osumat','Select exact ISBN matches')+'</button><button class="wide primary" id="cvSave" style="position:sticky;top:56px;z-index:2"></button><section id="cvRows"></section>')
 const root=$('#cvRows'),run=$('#cvRun'),reset=$('#cvReset'),exact=$('#cvExact'),commit=$('#cvSave'),counter=$('#cvCount')
 if(!single)counter.before(button104(counter.parentElement,t('Täydennä hyllyn kannet ja kuvaukset','Fill shelf covers and descriptions'),()=>bulk1177(),'wide'))
 const live=()=>root.isConnected&&dialog.open&&owner===uid&&base===books
 const watch=new MutationObserver(()=>{if(!live()){controller.abort();watch.disconnect()}})
 watch.observe(dialog,{attributes:true,attributeFilter:['open'],childList:true})
 function update(){
  if(!live())return
  const n=rows.filter(r=>r.selected&&!r.cards[r.i].disabled).length
  counter.textContent=index+' / '+queue.length+' · '+t('Ohitettu','Skipped')+' '+skipped.size
  run.textContent=running&&!paused?t('Tauko','Pause'):index?t('Jatka hakua','Resume'):t('Hae puuttuvat kannet','Find missing covers')
  run.disabled=index>=queue.length||running&&paused
  reset.hidden=!!single||!skipped.size||running
  exact.disabled=!rows.some(r=>!r.skip&&r.hits.some((x,i)=>x.safe&&!r.cards[i].disabled))
  commit.disabled=!n||!!busy
  commit.textContent=t('Tallenna valitut','Save selected')+' · '+n
 }
 function paint(r){
  const {b,el,hits}=r
  const previous=r.selected?r.choice?.url:null
  r.selected=false
  el.style.overflowWrap='anywhere'
  el.innerHTML='<strong>'+esc(b.title)+'</strong><br><small>'+esc([b.author,b.isbn,b.language,b.publisher,b.year,formats()[b.format]].filter(Boolean).join(' · '))+'</small>'+
   (hits.length?'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,46%),1fr));gap:8px;margin:10px 0"></div>':'<p>'+t('Ei kansiehdotusta','No cover found')+'</p>')+
   (r.failed?'<small>'+esc(r.failed)+'</small>':'')+
   '<div class="row"><button>'+t('Ohita','Skip')+'</button><button>'+t('Hae käsin','Manual search')+'</button></div>'
  const [skip,find]=el.querySelectorAll('button')
  const link=document.createElement('a')
  link.textContent=t('Google-kuvahaku ↗','Google Images ↗')
  link.href='https://www.google.com/search?tbm=isch&q='+encodeURIComponent([b.title,b.author,b.isbn].filter(Boolean).join(' '))
  link.target='_blank';link.rel='noopener noreferrer';el.append(link)
  let reported=false
  const report=outcome=>{
   if(reported||!el.isConnected)return
   reported=true
   track11(langCode(b.language)==='fi'||/^97895[12]/.test(isbnKey(b.isbn))?'coverFi':'coverOther',outcome,1,r.elapsed||0)
  }
  if(!hits.length&&r.elapsed)report('empty')
  const grid=el.querySelector('div'),cards=[]
  r.mark=on=>{
   r.selected=on
   cards.forEach((card,i)=>{
    const active=on&&r.i===i
    card.setAttribute('aria-pressed',String(active))
    card.style.borderColor=active?'#137351':'#d6cfbf'
    card.className=active?'primary':''
    card.lastChild.textContent=active?t('✓ Valittu','✓ Selected'):t('Valitse','Select')
   })
  }
  hits.forEach((x,i)=>{
   const card=document.createElement('button')
   card.disabled=true
   card.style.cssText='display:flex;flex-direction:column;align-items:center;gap:5px;border:2px solid #d6cfbf;padding:6px;min-width:0;overflow-wrap:anywhere;font-size:13px'
   card.innerHTML='<img referrerpolicy="no-referrer" alt="" style="width:100%;height:clamp(128px,19vh,175px);object-fit:contain"><b>'+t('Tarkistetaan…','Checking…')+'</b><small style="color:inherit">'+esc([x.source,x.language||t('Kieli tuntematon','Language unknown'),x.publisher,x.year,x.format].filter(Boolean).join(' · '))+'</small><small style="color:inherit">'+esc([x.title,x.author].filter(Boolean).join(' · '))+'</small><strong style="margin-top:auto"></strong>'
   grid.append(card);cards.push(card)
   const img=card.firstChild,label=card.querySelector('b')
   img.onload=()=>{
    if(!card.isConnected)return
    if(img.naturalWidth<30||img.naturalHeight<40)return img.onerror()
    report('ok');track11(source11(x),'ok');card.disabled=false
    label.textContent=x.conflict?t('Eri kieli','Different language'):x.formatConflict?t('Eri formaatti','Different format'):x.safe?'ISBN ✓':t('Tarkista painos','Check edition')
    update()
   }
   img.onerror=()=>{
    track11(source11(x),'error');card.hidden=true;card.style.display='none'
    if(cards.length===hits.length&&cards.every(c=>c.hidden))report('empty')
    if(cards.length===hits.length&&cards.every(c=>c.hidden))grid.textContent=t('Ei toimivia kansikuvia. Kokeile käsihakua.','No usable covers. Try manual search.')
   }
   img.src=x.url
   card.onclick=()=>{
    const on=!r.selected||r.i!==i
    r.i=i;r.choice=x;r.mark(on);update()
   }
  })
  r.cards=cards
  r.i=hits.findIndex(x=>x.url===previous)
  r.choice=hits[r.i]
  r.mark(r.i>=0)
  update()
  skip.onclick=()=>{r.skip=true;r.selected=false;el.remove();skipped.add(b.id);localStorage.setItem(key,JSON.stringify([...skipped]));update()}
  find.onclick=()=>{
   const existing=el.querySelector('form')
   if(existing){existing.remove();return}
   const form=document.createElement('form')
   form.innerHTML=field('title',t('Kirjan nimi','Book title'),r.query?.title??b.title)+
    field('author',t('Kirjailija','Author'),r.query?.author??b.author)+
    '<small>'+t('Voit jättää toisen kentän tyhjäksi. Haku ei muuta kirjan tietoja.','Either field can be left blank. Search does not edit your book.')+'</small><button class="wide primary">'+t('Hae kansia','Search covers')+'</button><p role="status"></p>'
   el.append(form)
   const status=form.querySelector('p')
   form.onsubmit=async e=>{
    e.preventDefault()
    const title=form.elements.title.value.trim(),author=form.elements.author.value.trim()
    if(!title&&!author){status.textContent=t('Anna nimi tai kirjailija.','Enter a title or author.');return}
    r.query={title,author}
    busy++;el.inert=true;update()
    status.textContent=t('Haetaan…','Searching…')
    try{
     const result=await coverLookup(b,controller.signal,r.query)
     if(!live())return
     if(result.hits.length){
      const urls=new Set(result.hits.map(x=>x.url))
      r.hits=[...result.hits,...r.hits.filter(x=>!urls.has(x.url))]
      r.failed=result.failed;r.i=0;paint(r)
     }else status.textContent=result.failed?result.failed:t('Ei osumia. Kokeile toista hakua.','No results. Try another search.')
    }finally{busy--;el.inert=false;update()}
   }
  }
  if(single){skip.hidden=true;if(!r.query)find.click()}
  update()
 }
 reset.onclick=()=>{queue.push(...pending.filter(b=>skipped.has(b.id)));skipped.clear();localStorage.removeItem(key);update()}
 exact.onclick=()=>{for(const r of rows){
   if(r.skip||r.selected)continue
   const i=r.hits.findIndex((x,j)=>x.safe&&!r.cards[j].disabled)
   if(i>=0){r.i=i;r.choice=r.hits[i];r.mark(true)}
  }
  update()}
 run.onclick=async()=>{
  if(running){paused=true;update();return}
  running=true;paused=false;update()
  try{
   while(live()&&!paused&&index<queue.length){
    const b=queue[index],start=performance.now(),result=await coverLookup(b,controller.signal)
    result.elapsed=performance.now()-start
    if(!live())break
    const el=document.createElement('article')
    el.style.cssText='padding:16px 0;overflow-wrap:anywhere;border-bottom:1px solid #ccc'
    const r={b,el,...result,i:0}
    root.append(el);rows.push(r);index++;paint(r)
    if(queue[index])localStorage.setItem(cursor,String(queue[index].id));else localStorage.removeItem(cursor)
    await new Promise(resolve=>setTimeout(resolve,1100))
   }
  }finally{running=false;update()}
 }
 commit.onclick=async()=>{
  if(!live()||saving)return
  paused=true
  const accepted=new Map(rows.filter(r=>r.selected&&!r.cards[r.i].disabled&&!r.skip).map(r=>[r.b,r.choice]))
  const next=books.map(b=>{
   const x=accepted.get(b)
   if(!x||!needsCover(b))return b
   const patch={...(x.community?{cover:x.url,coverFmt:1}:{coverUrl:x.url}),sources:{...b.sources,cover:{source:x.source,match:x.safe?'ISBN':'manual'}}}
   if(x.safe){
    if(!b.language&&x.language)patch.language=x.language
    if(!b.publisher&&typeof x.publisher==='string')patch.publisher=x.publisher
    if(!b.originalLanguage&&x.originalLanguage)patch.originalLanguage=x.originalLanguage
    if(!b.work&&x.work)patch.work=x.work
   }
   return {...b,...replace993(b,'cover',x.community?'community':'search'),...patch}
  })
  if(!accepted.size)return
  dialog.inert=true
  try{if(await save(next))for(const x of accepted.values())track11(source11(x),'accepted')}
  finally{dialog.inert=false;update()}
 }
 if(single){
  const el=document.createElement('article')
  root.append(el)
  const r={b:single,el,hits:[],i:0}
  rows.push(r);paint(r)
  run.hidden=exact.hidden=counter.hidden=true
 }
 update()
}

function google1179(q=''){
 const query=encodeURIComponent(String(q||''))
 return '<a href="https://books.google.com/books?q='+query+'" target="_blank" rel="noreferrer" style="display:inline-flex;align-items:center;gap:6px;background:white;color:#163d34;font-size:13px;padding:3px 6px;border-radius:4px"><img width="62" height="30" alt="Powered by Google" src="data:image/png;base64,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">Google Books</a>'
}
