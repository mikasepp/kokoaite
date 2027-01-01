// User-initiated work lookup. Only store links to Open Library covers.
let next117=0
// Short-lived, per-account memory. Only the edition endpoint writes to the shared cache.
const pending1175=new Map(),recent1175=new Map()
let owner1175
function memo1175(key,load,ttl){
 const owner=uid||''
 if(owner!==owner1175){recent1175.clear();pending1175.clear();owner1175=owner}
 const old=recent1175.get(key)
 if(old?.until>Date.now())return Promise.resolve(old.value)
 recent1175.delete(key)
 if(pending1175.has(key))return pending1175.get(key)
 const job=Promise.resolve().then(load).then(value=>{
  const ms=ttl(value)
  if(ms>0&&owner===(uid||'')&&pending1175.get(key)===job){
   if(recent1175.size>=32)recent1175.delete(recent1175.keys().next().value)
   recent1175.set(key,{value,until:Date.now()+ms})
  }
  return value
 }).finally(()=>{if(pending1175.get(key)===job)pending1175.delete(key)})
 pending1175.set(key,job)
 return job
}
async function edition1175(code){
 if(!uid||!db?.functions||!code||photoISBN(code)!==code||!books.some(x=>valid106(x)&&photoISBN(x.isbn)===code))return
 const owner=uid
 const hit=await memo1175('edition:'+code,async()=>{
  try{
   const {data,error}=await db.functions.invoke('edition-cache-1175',{body:{isbn:code},signal:AbortSignal.timeout(14500)})
   if(error||!data||data.state==='skip')return
   if(data.state==='later')return {pause:true}
   if(data.state==='hit'&&data.data&&typeof data.data==='object')return data
  }catch{}
 },x=>x?.pause?30000:x?Math.min(300000,Math.max(0,+x.ttl*1000)):0)
 if(uid!==owner)throw Error('stale')
 if(hit?.pause)throw Error('busy')
 return hit?.data
}
async function get117(path,valid){
 if(!valid())throw Error('stale')
 const match=path.match(/^\/isbn\/(97[89]\d{10})\.json$/)
 if(match){
  const cached=await edition1175(match[1])
  if(!valid())throw Error('stale')
  if(cached)return cached
 }
 const result=await memo1175('ol:'+path,()=>direct1175(path),x=>x.ms)
 if(!valid())throw Error('stale')
 return result.value
}

async function direct1175(path){
 const wait=Math.max(0,next117-Date.now())
 if(wait>8000)throw Error('busy')
 next117=Date.now()+wait+1100
 if(wait)await new Promise(r=>setTimeout(r,wait))
 const r=await fetch('https://openlibrary.org'+path,{signal:AbortSignal.timeout(8500),referrerPolicy:'no-referrer'})
 const cc=r.headers.get('cache-control')||''
 const age=Number(r.headers.get('age')||0)
 const seconds=Number(cc.match(/(?:^|,|\s)max-age=(\d+)/i)?.[1]??300)
 const ms=/no-store|no-cache|private/i.test(cc)?0:Math.min(300000,Math.max(0,seconds-age)*1000)
 if(r.status===404)return {value:{},ms:Math.min(60000,ms)}
 if(!r.ok)throw Error('source')
 return {value:await r.json(),ms}
}
function work117(panel,form,b,reset,add){
 const f=k=>form.elements.namedItem(k)?.value.trim()||''
 const host=el54(panel,'div')
 host.id='work117';host.style.cssText='display:grid;grid-template-columns:100%;gap:8px;margin-top:8px'
 const go=el54(host,'button',t('Hae muut painokset ja kielet','Find other editions and languages'),'wide')
 go.type='button'
 el54(host,'small',t('Haku lähettää ISBN:n tai nimen ja tekijän Open Libraryyn ja tarvittaessa Finnaan. Kansi säilyy verkkolinkkinä. Oman kirjalistan ISBN-hauissa voidaan käyttää yhteistä tunnistevälimuistia.','Sends ISBN or title and author to Open Library and optionally Finna. Covers are saved as links. ISBN lookups for listed books may use a shared identifier cache.'))
 const world=world1174(host,form,link,go)
 domestic1173(host,form,link)
 const links=el54(host,'details')
 el54(links,'summary',t('Etsi kansia ja kuvauksia verkosta','Search the web for covers and descriptions'))
 const group=el54(links,'div')
 const media=el54(host,'div')
 function link(parent,title,url){
  const a=el54(parent,'a',title)
  a.href=url;a.rel='noopener noreferrer';a.target='_blank';a.style.cssText='display:block;padding:10px 0;text-decoration:underline'
 }
 function refresh(){
  group.replaceChildren()
  media.replaceChildren()
  images1176(media,{title:f('title'),author:f('author'),isbn:f('isbn'),year:f('year'),publisher:f('publisher'),originalTitle:f('originalTitle')})
  const q=[f('title'),byline(f('author'))].filter(Boolean).join(' ')||photoISBN(f('isbn'))
  if(!q)return el54(group,'small',t('Anna kirjan nimi tai ISBN.','Enter a title or ISBN.'))
  const e=encodeURIComponent(q)
  el54(group,'small',t('Haku avautuu uuteen välilehteen. Tarkista aineiston käyttöoikeudet.','Opens in a new tab. Check reuse rights.')+' · '+q)
  link(group,t('Google-kuvahaku','Google Images'),'https://www.google.com/search?udm=2&q='+e)
  link(group,'Bing Images','https://www.bing.com/images/search?q='+e)
  link(group,t('Google · kirjan kuvaus','Google · description'),'https://www.google.com/search?q='+e+'%20'+t('esittely','synopsis'))
  link(group,'Finna','https://www.finna.fi/Search/Results?lookfor='+e+'&type=AllFields')
  link(group,'Open Library','https://openlibrary.org/search?q='+e)
  link(group,'Goodreads','https://www.goodreads.com/search?q='+e)
 }
 refresh()
 for(const k of ['isbn','title','author','part','publisher','year','originalTitle'])form.elements.namedItem(k)?.addEventListener('input',refresh)
 go.onclick=async()=>{
  go.disabled=true
  try{await query1177(b,f,world,link,add,reset())}finally{go.disabled=false}
 }
}
async function query1177(b,f,world,link,add,{out,valid,descriptions,cover=true,batch=false}){

  const title=f('title'),author=byline(f('author')),isbn=photoISBN(f('isbn'))
  const unchanged=title===String(b.title||'').trim()&&author===byline(b.author||'')&&isbn===photoISBN(b.isbn)
  const {part,forced,m,conflict,volume}=world.get()
  if(conflict){out.textContent=t('Tarkista ristiriitainen sarja tai osanumero.','Check the conflicting series or volume.');return}
  const code=forced?(forced.code||(forced.name===title?isbn:'')):isbn
  const writer=author||m?.author
  if(!code&&(!(forced?.name||title)||!writer)){out.textContent=t('Anna ISBN tai nimi ja tekijä.','Enter ISBN or title and author.');return}
  const status=el54(out,'p',t('Etsitään painoksia…','Looking for editions…'))
  let id=!forced&&unchanged&&ol103(b.work),failed=false
  const get=async path=>{try{return await get117(path,valid)}catch{failed=true;return {}}}
  const lookup=async name=>{
   if(!valid()||!name||!writer)return
   const params=new URLSearchParams({title:name.replace(/^the (?=.+ .+)/i,''),author:writer,fields:'key,title,author_name,first_publish_year',limit:12})
   const res=await get('/search.json?'+params)
   const matches=(res.docs||[]).filter(x=>match103({author:writer,part},[name],x.title,x.author_name)&&ol103(x.key))
   if(matches.length===1)return ol103(matches[0].key)
  }
  {
   if(!id&&code){
    const ed=await get('/isbn/'+code+'.json')
    if(ed.works?.length===1)id=ol103(ed.works[0].key)
   }
   if(!valid())return
   let original=forced?.name||f('originalTitle')
   if(!id&&!forced&&!original&&!volume&&title&&author){
    try{original=await original1174(title,author,isbn,valid)}catch{failed=true}
    if(!valid())return
    if(original){
     world.original(original)
     el54(out,'strong',t('Alkuteos · Finna · ','Original · Finna · ')+original)
    }
   }
   if(!id&&original&&(!volume||!part||volume1174(original,true)?.part===part))id=await lookup(original)
   if(!id&&!forced&&m&&part&&m.en?.[+part-1]&&(!author||!m.author||author103(author)===author103(m.author))&&valid()){
    const alt=photoISBN(m.en[+part-1])
    if(alt&&alt!==code){
     const ed=await get('/isbn/'+alt+'.json')
     if(ed.works?.length===1)id=ol103(ed.works[0].key)
    }
   }
   if(!id&&!forced&&title!==original&&(!m||!part||volume1174(title,true)?.part===part))id=await lookup(title)
   if(!valid())return
   if(!id){status.textContent=failed?t('Lähde ei vastannut. Kokeile verkkohakua.','Source unavailable. Try web search.'):t('Teosta ei tunnistettu varmasti. Kokeile verkkohakua.','No unique match. Try web search.');return}
   link(out,t('Teoksen tiedot ja kuvaus · Open Library','Work details and description · Open Library'),'https://openlibrary.org/works/'+id)
   const result=await get('/works/'+id+'/editions.json?limit=100')
   if(!valid())return
   const seen=new Set(),rows=[]
   const entries=result.entries||[]
   let extra=[]
   if(!forced&&!volume&&!entries.some(x=>x.covers?.some(n=>n>0))){
    try{extra=await more1176({title,author,isbn,part,originalTitle:original},id,entries,valid,get,name=>{
     world.original(name);el54(out,'strong',t('Alkuteos · ','Original · ')+name)
    })}catch{failed=true}
   }
   if(!valid())return
   for(const ed of [...entries,...extra]){
    const no=volume1174(ed.title,volume)?.part
    if(part&&no&&String(part)!==String(no))continue
    const code=[...ed.isbn_13||[],...ed.isbn_10||[]].map(photoISBN).filter(Boolean)
    const same=isbn&&code.includes(isbn)
    const lang=ed.languages?.[0]?.key?.split('/').pop()||''
    const rank=same?3:lang&&langCode(lang)===langCode(f('language')||t('fi','en'))?2:langCode(lang)==='en'?1:0
    descriptions.add(ed.description,'Open Library',same?t('Sama ISBN','Same ISBN'):t('Painos · tarkista','Edition · verify'),lang,ed.title,ed.publish_date,same)
    for(const n of ed.covers||[])if(Number.isSafeInteger(n)&&n>0)rows.push({ed,n,same,lang,rank,code})
   }
   const details=descriptions.enabled===false?null:get('/works/'+id+'.json').then(work=>{
    if(valid())descriptions.add(work.description,'Open Library',t('Teos','Work'),'',work.title,work.first_publish_date)
   })
   if(batch)await details
   if(!valid())return
   if(!cover){
    status.textContent=descriptions.found()?t('Tarkista kuvaus.','Check description.'):t('Ei kuvausta.','No description.')
    return
   }
   const show=gallery1171(out,b,f('language'))
   const loading=[]
   let count=0,pending=0
   function paint(){
    status.textContent=count?t('Tarkista painos ja osanumero ennen kannen valintaa.','Check the edition and volume before choosing a cover.'):pending?t('Tarkistetaan kuvia…','Checking images…'):failed?t('Lähde ei vastannut.','Source unavailable.'):t('Ei käyttökelpoisia kansia.','No usable covers.')
   }
   for(const {ed,n,same,lang,code} of rows.sort((a,b)=>b.rank-a.rank)){
    if(seen.has(n))continue
    seen.add(n)
    const url='https://covers.openlibrary.org/b/id/'+n+'-L.jpg?default=false'
    if(url===b.coverUrl)continue
    const check=document.createElement('input');check.type='checkbox'
    const img=new Image();img.referrerPolicy='no-referrer'
    const match=same?t('Sama ISBN','Same ISBN'):code.length?t('Muu painos · tarkista','Other edition · verify'):t('Painos epävarma','Edition uncertain')
    pending++
    let finish
    if(batch)loading.push(new Promise(resolve=>{finish=resolve}))
    const timer=batch?setTimeout(()=>{if(img.onerror)img.onerror()},8000):null
    img.onload=img.onerror=()=>{
     clearTimeout(timer);finish?.()
     img.onload=img.onerror=null
     if(!valid())return
     pending--
     if(img.naturalWidth>35&&img.naturalHeight>50){
      check.exact1177=!!same&&new Set(code).size===1&&(!lang||!f('language')||langCode(lang)===langCode(f('language')))
      count++;add(check,url,match)
      show({img,check,same,lang,source:'Open Library',match,title:ed.title||title,publisher:ed.publishers?.[0],date:ed.publish_date,code:code[0]})
     }
     paint()
    }
    img.src=url
    if(seen.size>=(batch?6:12))break
   }
   paint()
   if(batch)await Promise.all(loading)
  }
}

function gallery1171(out,book,language){
 const host=el54(out,'section')
 host.className='covers1171'
 host.hidden=true
 const heading=el54(host,'strong')
 const filter=el54(host,'select')
 filter.setAttribute('aria-label',t('Rajaa kansia','Filter covers'))
 const labels=[t('Kaikki kannet','All covers'),t('Sama ISBN','Same ISBN'),t('Muut ja epävarmat painokset','Other and uncertain editions'),t('Muut kielet','Other languages')]
 labels.forEach((v,i)=>filter.add(new Option(v,i)))
 const info=el54(host,'small')
 const grid=el54(host,'div',null,'tiles1171')
 const preview=el54(host,'div',null,'preview1171')
 const items=[]
 let opened=null
 const selected=()=>items.find(x=>x.check.checked)
 const current=book.cover||book.coverUrl
 function paint(){
  const k=+filter.value
  let shown=0
  for(const x of items){
   x.tile.hidden=!(k===0||k===1&&x.same||k===2&&!x.same||k===3&&x.other)
   if(!x.tile.hidden)shown++
   x.tile.setAttribute('aria-pressed',String(x.check.checked))
   x.caption.textContent=x.check.checked?t('Valittu','Selected'):x.short
  }
  heading.textContent=t('Kansikuvat','Covers')+' · '+shown+'/'+items.length
  info.textContent=(!shown?t('Ei osumia tällä rajauksella. ','No matching covers. '):'')+(selected()?t('Kansi valittu. Tallenna kirja lopuksi.','Cover selected. Save the book to finish.'):t('Napauta kantta nähdäksesi tiedot.','Tap a cover for details.'))
 }
 filter.onchange=paint
 function close(){
  const x=opened
  opened=null;preview.replaceChildren();grid.hidden=filter.hidden=false
  paint();x.tile.focus({preventScroll:true});x.tile.scrollIntoView({block:'nearest'})
 }
 function open(x){
  opened=x;grid.hidden=filter.hidden=true
  const back=button104(preview,t('Takaisin kansiin','Back to covers'),close,'wide')
  const pic=x.img.cloneNode();pic.alt=x.title;preview.append(pic)
  el54(preview,'strong',x.title)
  el54(preview,'div',[x.match,x.lang.toUpperCase(),x.publisher,x.date,x.code].filter(Boolean).join(' · '))
  el54(preview,'small',[x.source,x.size,x.quality].join(' · '))
  if(current&&(current.startsWith('data:image/')||onlineCover(current))){
   const d=el54(preview,'details')
   el54(d,'summary',t('Vertaa nykyiseen kanteen','Compare current cover'))
   const original=el54(d,'img');original.referrerPolicy='no-referrer';original.alt=t('Nykyinen kansi','Current cover');original.src=current
  }
  button104(preview,x.check.checked?t('Peru valinta','Deselect'):t('Käytä tätä kantta','Use this cover'),()=>{
   x.check.checked=!x.check.checked;x.check.onchange()
   close()
  },'wide primary')
  back.focus({preventScroll:true});back.scrollIntoView({block:'start'})
 }
 return x=>{
  const w=x.img.naturalWidth,h=x.img.naturalHeight
  const ratio=w/h,portrait=ratio>=.48&&ratio<=.86
  x.lang=x.lang||''
  x.title=x.title||book.title||x.source
  x.size=w+' × '+h+' px'
  x.quality=w>=400&&h>=550?t('Suuri kuva','Large image'):w>=200&&h>=280?t('Keskikokoinen','Medium image'):t('Pieni kuva','Small image')
  const local=langCode(language),lang=langCode(x.lang)
  x.other=!!(lang&&local&&lang!==local)
  x.short=x.same?labels[1]:x.lang.toUpperCase()||x.source
  x.score=(x.same?10000:0)+(lang&&lang===local?2000:0)+(portrait?300:0)+Math.min(1400,Math.sqrt(w*h))
  const tile=x.tile=button104(grid,x.title+' · '+x.short+' · '+x.size,()=>open(x),'tile1171')
  tile.replaceChildren(x.img)
  x.img.alt=''
  x.caption=el54(tile,'strong')
  el54(tile,'small',w+' px')
  x.check.repaint=paint
  items.push(x)
  items.sort((a,b)=>b.score-a.score)
  items.forEach((item,i)=>item.tile.style.order=i)
  host.hidden=false;paint()
 }
}

function descriptions1172(panel,form,notify=()=>{}){
 const field=form.elements.description
 const host=el54(panel,'div')
 host.className='desc1172';host.hidden=true
 const heading=el54(host,'strong')
 const old=el54(host,'details')
 el54(old,'summary',t('Vertaa omaan kuvaukseen','Compare with my description'))
 const before=el54(old,'p')
 const editor=el54(host,'div')
 editor.hidden=true
 const label=el54(editor,'label',t('Muokkaa valittua kuvausta','Edit selected description'))
 const draft=el54(label,'textarea');draft.rows=7
 const note=el54(editor,'small')
 const list=el54(host,'div')
 list.className='list1172'
 const items=new Map()
 let selected=null
 const key=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu,' ').trim()
 function clean(raw){
  if(typeof raw!=='string')return ''
  const tmp=document.createElement('template')
  tmp.innerHTML=raw.replace(/<\/?(?:br|p|div|li|h[1-6])\b[^>]*>/gi,'\n')
  tmp.content.querySelectorAll('script,style,iframe,noscript,svg').forEach(x=>x.remove())
  return tmp.content.textContent.replace(/\r/g,'').replace(/[^\S\n]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim()
 }
 function paint(){
  host.hidden=!items.size
  heading.textContent=t('Kuvaukset','Descriptions')+' · '+items.size
  before.textContent=field.value||t('Ei omaa kuvausta','No current description')
  for(const entry of items.values()){
   const active=selected===entry
   entry.btn.textContent=active?t('Valittu','Selected'):t('Valitse kuvaus','Choose description')
   entry.btn.disabled=active
  }
  editor.hidden=!selected;notify()
 }
 function cancel(){
  selected=null;draft.value='';draft.required=false;draft.setCustomValidity('');paint()
 }
 button104(editor,t('Peru valinta','Cancel selection'),cancel,'wide')
 draft.oninput=()=>draft.setCustomValidity(draft.value.trim()?'':t('Kirjoita kuvaus tai peru valinta.','Enter a description or cancel selection.'))
 field.addEventListener('input',cancel)
 function clear(){items.clear();list.replaceChildren();cancel()}
 function add(raw,source,match,lang='',title='',year='',same=false){
  const text=clean(raw?.value??raw),id=key(text)
  if(!id||id===key(field.value))return
  const language=langCode(lang),preferred=langCode(form.elements.language?.value)
  const rank=(same?10:0)+(language&&language===preferred?4:language&&language===t('fi','en')?2:0)
  const detail=[source,match,language.toUpperCase(),title,year].filter(Boolean).join(' · ')
  let entry=items.get(id)
  if(!entry){
   const card=el54(list,'details'),summary=el54(card,'summary')
   const meta=el54(summary,'strong')
   el54(summary,'span',text.length>130?text.slice(0,130)+'…':text)
   el54(card,'p',text)
   const rights=el54(card,'label')
   const consent=el54(rights,'input');consent.type='checkbox'
   rights.append(document.createTextNode(t('Minulla on oikeus käyttää tätä tekstiä.','I have permission to use this text.')))
   entry={card,meta,text,rank:-1,consent}
   items.set(id,entry)
   entry.btn=button104(card,t('Valitse kuvaus','Choose description'),()=>{
    if(!consent.checked){consent.focus();notice101(t('Vahvista ensin tekstin käyttöoikeus.','Confirm permission to use the text first.'));return}
    if(selected&&draft.value!==selected.text&&!confirm(t('Hylätäänkö luonnoksen muutokset?','Discard draft edits?')))return
    selected=entry;entry.previous=field.value
    draft.value=entry.text;draft.required=true;draft.setCustomValidity('')
    note.textContent=entry.meta.textContent+' · '+t('Korvaa kuvauksen vasta tallentaessa. Oman kuvauskentän muokkaus peruu valinnan.','Replaces the description only on save. Editing the original field cancels this choice.')
    paint();draft.focus();editor.scrollIntoView({block:'nearest'})
   },'wide')
   consent.onchange=()=>{if(!consent.checked&&selected===entry)cancel()}
  }
  if(rank>entry.rank&&entry!==selected){
   Object.assign(entry,{rank,source,match})
   entry.meta.textContent=detail
   entry.card.style.order=-rank
  }
  paint()
 }
 function apply(data,next){
  if(!selected||!selected.consent.checked||field.value!==selected.previous||!draft.value.trim())return
  data.description=draft.value.trim()
  next.sources={...next.sources,description:{source:selected.source,match:selected.match,edited:data.description!==selected.text}}
 }
 return {host,add,clear,apply,chosen:()=>!!selected,found:()=>!!items.size}
}

function domestic1173(host,form,link){
 const f=k=>form.elements.namedItem(k)?.value.trim()||''
 const publishers=[
 ['Otava','otava.fi',/\botava\b/],
 ['WSOY','wsoy.fi',/\bwsoy\b|werner s[oö]derstr[oö]m/],
 ['Tammi','tammi.fi',/\btammi\b/],
 ['Gummerus','gummerus.fi',/\bgummerus\b/,'https://gummerus.fi/search?type=product&q='],
 ['Like','like.fi',/\blike\b/],
 ['Bazar','bazarkustannus.fi',/\bbazar\b/],
 ['Into','intokustannus.fi',/\binto\b/],
 ['Siltala','siltala.fi',/\bsiltala\b/,'https://siltala.fi/sivu/tuotehaku/?action=search&search='],
 ['SKS','kirjat.finlit.fi',/\bsks\b|suomalaisen kirjallisuuden seura/,'https://kirjat.finlit.fi/sivu/tuotehaku/?action=search&search='],
 ['Sangatsu Manga / Punainen jättiläinen','sangatsumanga.fi',/sangatsu|punainen jättiläinen/]
 ]
 const identify=s=>publishers.find(x=>x[2].test(s.toLowerCase()))
 const root=el54(host,'details');root.id='domestic1173'
 el54(root,'summary',t('Suomalaiset lähteet ja vanhat painokset','Finnish sources and older editions'))
 el54(root,'small',t('Finna-haku lähettää ISBN:n tai nimen ja tekijän. Muut haut avautuvat linkistä uuteen välilehteen. Tarkista käyttöoikeudet.','Finna receives the ISBN or title and author. Other searches open in a new tab on request. Check reuse rights.'))
 const lookup=el54(root,'button',t('Etsi painoksia Finnasta','Find editions in Finna'),'wide')
 lookup.type='button'
 const result=el54(root,'div');result.setAttribute('aria-live','polite')
 const mode=el54(el54(root,'label',t('Verkkohakujen rajaus','Web search scope')),'select')
 const destinations=el54(root,'div')
 let request,detected=''
 function draw(){
  destinations.replaceChildren()
  const q=mode.value
  if(!q)return
  const e=encodeURIComponent(q)
  el54(destinations,'small',t('Hakusanat · ','Search terms · ')+q)
  function site(parent,name,domain){
   link(parent,name+' · Google','https://www.google.com/search?q='+encodeURIComponent('site:'+domain+' '+q))
  }
  function show(parent,p){
   if(p[3])link(parent,p[0],p[3]+e)
   else site(parent,p[0],p[1])
  }
  const own=f('publisher'),known=identify(own)||identify(detected)
  if(known){
   el54(destinations,'strong',identify(own)?t('Oma kustantajatieto','Publisher on file'):t('Kustantaja ISBN:n perusteella','Publisher by ISBN'))
   show(destinations,known)
  }
  if(own&&!identify(own))link(destinations,own+' · Google','https://www.google.com/search?q='+encodeURIComponent(own+' '+q))
  const section=name=>{const d=el54(destinations,'details');el54(d,'summary',name);return d}
  const old=section(t('Antikvariaatit','Second-hand books'))
  link(old,'Finlandia Kirja','https://www.finlandiakirja.fi/fi/catalogsearch/result/?q='+e)
  site(old,'Antikvaari.fi','antikvaari.fi')
  site(old,'Antikka','antikka.net')
  const lib=section(t('Kirjastot ja Kirjasampo','Libraries and Kirjasampo'))
  for(const [name,domain] of [['Finna','www'],['Helmet','helmet'],['Kansalliskirjasto','kansalliskirjasto']])link(lib,name,'https://'+domain+'.finna.fi/Search/Results?lookfor='+e+'&type=AllFields')
  site(lib,'Kirjasampo','kirjasampo.fi')
  const more=section(t('Kustantajat','Publishers'))
  for(const p of publishers)if(p!==known)show(more,p)
 }
 mode.onchange=draw
 function reset(){
  request?.abort();request=null;detected='';result.replaceChildren();mode.replaceChildren()
  const title=f('title'),author=byline(f('author')),isbn=photoISBN(f('isbn')),year=f('year')
  const base=[title,author].filter(Boolean).join(' ')
  if(title&&author)mode.add(new Option(t('Nimi ja tekijä','Title and author'),base))
  if(title)mode.add(new Option(t('Vain nimi','Title only'),title))
  if(title&&year)mode.add(new Option(t('Nimi ja vuosi','Title and year')+' · '+year,title+' '+year))
  if(isbn)mode.add(new Option('ISBN · '+isbn,isbn))
  lookup.disabled=mode.disabled=!mode.length
  if(!mode.length)result.textContent=t('Anna kirjan nimi tai ISBN.','Enter a title or ISBN.')
  draw()
 }
 for(const k of ['isbn','title','author','year','publisher','part'])form.elements.namedItem(k)?.addEventListener('input',reset)
 reset()
 lookup.onclick=async()=>{
  const controller=request=new AbortController()
  const title=f('title'),author=byline(f('author')),isbn=photoISBN(f('isbn')),part=f('part')
  lookup.disabled=true;result.textContent=t('Haetaan…','Searching…')
  const fetchRows=async(type,lookfor)=>{
   const params=new URLSearchParams({type,lookfor,limit:30,lng:t('fi','en')})
   for(const k of ['id','title','nonPresenterAuthors','isbns','publishers','year','languages','formats'])params.append('field[]',k)
   const r=await fetch('https://api.finna.fi/v1/search?'+params,{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)]),referrerPolicy:'no-referrer'})
   if(!r.ok)throw Error()
   const data=await r.json()
   if(!Array.isArray(data.records))throw Error()
   return data.records
  }
  const queries=[]
  if(isbn)queries.push(fetchRows('ISN',isbn))
  if(title)queries.push(fetchRows(author?'AllFields':'Title',[title,author].filter(Boolean).join(' ')))
  const all=await Promise.allSettled(queries)
  if(request!==controller||!root.isConnected)return
  lookup.disabled=false;result.replaceChildren()
  const seen=new Set(),hits=[],names=new Set()
  for(const x of all.flatMap(a=>a.value||[])){
   if(!x.id||!x.title)continue
   const codes=(x.isbns||[]).map(photoISBN).filter(Boolean)
   const same=!!isbn&&codes.includes(isbn)
   const n=x.title.match(/(?:osa|vol(?:ume)?\.?|#)\s*(\d+)/i)?.[1]
   if(!same&&part&&n&&+part!==+n)continue
   const pub=x.publishers?.[0]||'',year=String(x.year||''),lang=x.languages?.[0]||''
   if(same&&pub)names.add(pub)
   const key=JSON.stringify([x.title,year,pub,codes.slice().sort(),lang,x.formats?.at(-1)?.value,x.nonPresenterAuthors?.[0]?.name])
   if(seen.has(key))continue
   seen.add(key)
   hits.push({x,pub,year,lang,same,code:same?isbn:codes[0]})
  }
  detected=names.size===1?[...names][0]:''
  draw()
  if(all.some(a=>a.status==='rejected'))el54(result,'small',t('Kaikki haut eivät onnistuneet. Yritä uudelleen.','Some searches failed. Try again.'))
  if(!hits.length){el54(result,'small',t('Ei painoksia näytettäväksi. Kokeile alla olevia linkkejä.','No editions to show. Try the links below.'));return}
  const score=r=>r.same?3:r.year&&r.year===f('year')?2:0
  hits.sort((a,b)=>score(b)-score(a)||a.year.localeCompare(b.year))
  const list=el54(result,'details');list.open=true
  el54(list,'summary',t('Finna · osumia ','Finna · matches ')+hits.length)
  let pos=0
  const cards=el54(list,'div')
  const more=el54(list,'button',t('Näytä lisää','Show more'),'wide');more.type='button'
  function page(){
   for(const r of hits.slice(pos,pos+4)){
    const card=el54(cards,'div')
    el54(card,'strong',r.same?t('Sama ISBN','Same ISBN'):t('Tarkista osuma','Verify match'))
    el54(card,'small',[r.x.title,r.x.nonPresenterAuthors?.[0]?.name,r.pub,r.year,r.x.formats?.at(-1)?.translated,r.lang,r.code].filter(Boolean).join(' · '))
    link(card,t('Avaa Finnassa','Open in Finna'),'https://www.finna.fi/Record/'+encodeURIComponent(r.x.id))
   }
   pos+=4;more.hidden=pos>=hits.length
  }
  more.onclick=page;page()
 }
}

function volume1174(title,context=false){
 const s=String(title||'').normalize('NFKC').trim()
 const parsed=parse62(s,context)
 if(parsed)return parsed
 const m=s.match(/^(.+?)[\s,:-]*(?:第|vol(?:ume)?\.?\s*|osa\s+|#)(\d{1,3})(?:巻)?(?:\s*[:–-]|$)/i)
 return m?{series:m[1],part:String(+m[2])}:null
}
async function original1174(title,author,isbn,valid){
 const value=await memo1175('fin:'+JSON.stringify([title,author,isbn]),()=>finna1175(title,author,isbn,()=>true),x=>x?300000:60000)
 if(valid())return value
}
async function finna1175(title,author,isbn,valid){
 const find=async(type,lookfor)=>{
  const params=new URLSearchParams({limit:6,type,lookfor})
  for(const name of ['title','nonPresenterAuthors','fullRecord'])params.append('field[]',name)
  const r=await fetch('https://api.finna.fi/v1/search?'+params,{signal:AbortSignal.timeout(7000),referrerPolicy:'no-referrer'})
  if(!r.ok)throw Error()
  const results=new Map()
  for(const rec of (await r.json()).records||[]){
   if(!match103({author},[title],rec.title,rec.nonPresenterAuthors?.map(a=>a.name))||typeof rec.fullRecord!=='string')continue
   const xml=new DOMParser().parseFromString(rec.fullRecord,'application/xml')
   for(const node of xml.querySelectorAll('datafield[tag="240"]')){
    if(node.querySelector('subfield[code="n"],subfield[code="p"]'))continue
    const name=node.querySelector('subfield[code="a"]')?.textContent?.trim().replace(/[. ]+$/,'')
    if(name&&name.length<300&&norm103(name)!==norm103(title))results.set(norm103(name),name)
   }
  }
  return results
 }
 let hits=isbn?await find('ISN',isbn):new Map()
 if(valid()&&!hits.size)hits=await find('Title',title)
 if(hits.size===1)return [...hits.values()][0]
}
function world1174(host,form,link,go){
 const f=k=>form.elements.namedItem(k)?.value.trim()||''
 const root=el54(host,'details');root.id='world1174'
 el54(root,'summary',t('Alkuteos, manga ja kansainväliset lähteet','Original title, manga and international sources'))
 const note=el54(root,'small',t('Wikidata-haku lähettää nimen. Tarkista tekijä ja osa. Google-linkit rajaavat haun kustantajan sivustolle.','Wikidata receives the title. Check author and volume. Google links search a publisher’s site.'))
 const search=el54(root,'button',t('Hae nimivaihtoehtoja Wikidatasta','Find alternative titles on Wikidata'),'wide')
 search.type='button'
 const msg=el54(root,'small');msg.setAttribute('role','status')
 const select=el54(el54(root,'label',t('Hakuvaihtoehto','Search variant')),'select')
 const use=el54(root,'button',t('Hae tällä nimellä','Search this title'),'wide');use.type='button'
 const links=el54(root,'div')
 let ctrl,context,variants=[],forced
 function add(title,src,series=false,code=''){
  if(!title)return
  const p=context.part
  const jp=/[ぁ-龯]/u.test(title)
  const name=series&&p?title+(jp?' 第'+p+'巻':', Vol. '+p):title
  if(variants.some(x=>x.name===name&&x.code===code))return
  variants.push({name,code})
  select.add(new Option([name,src,code].filter(Boolean).join(' · '),String(variants.length-1)))
 }
 function draw(){
  links.replaceChildren()
  use.disabled=!variants.length||context.conflict
  const choice=variants[select.selectedIndex]
  if(!choice)return
  const q=choice.name
  el54(links,'strong',q)
  const e=encodeURIComponent(q)
  link(links,'Open Library','https://openlibrary.org/search?q='+e)
  link(links,'Google Books','https://books.google.com/books?q='+e)
  link(links,'WorldCat','https://search.worldcat.org/search?q='+e)
  const pubs=el54(links,'details')
  el54(pubs,'summary',t('Mangakustantajat · Google','Manga publishers · Google'))
  for(const [name,site] of [['VIZ Media','viz.com'],['Kodansha USA','kodansha.us'],['Yen Press','yenpress.com'],['Seven Seas','sevenseasentertainment.com'],['Shueisha','shueisha.co.jp'],['Shogakukan','shogakukan.co.jp'],['Kadokawa','kadokawa.co.jp']]){
   link(pubs,name,'https://www.google.com/search?q='+encodeURIComponent('site:'+site+' '+q))
  }
 }
 function update(){
  ctrl?.abort();ctrl=null;search.disabled=false;msg.textContent='';select.replaceChildren();variants=[]
  context=context1177(f)
  const {base,part,m,conflict,parsed}=context,title=f('title')
  add(title,t('Oma nimi','Your title'))
  if(conflict)msg.textContent=t('Osanumero tai sarja on ristiriidassa. Tarkista tiedot.','Conflicting series or volume. Check details.')
  else{
   add(f('originalTitle'),t('Alkuteos','Original title'),!!part&&!!(parsed||m)&&!volume1174(f('originalTitle'),true))
   if(m){
    const idx=Number(part)-1
    add(m.name,'EN',true,photoISBN(m.en?.[idx]))
    add(m.jp,'JA',true,photoISBN(m.ja?.[idx]))
    for(const a of m.aliases||[])add(a,t('Nimivaihtoehto','Alias'),true)
   }
  }
  search.disabled=!base||conflict
  draw()
 }
 select.onchange=draw
 use.onclick=()=>{
  if(go.disabled||context.conflict)return
  forced=variants[select.selectedIndex]
  go.click();forced=null
 }
 search.onclick=async()=>{
  const request=ctrl=new AbortController(),signal=AbortSignal.any([request.signal,AbortSignal.timeout(12000)])
  search.disabled=true;msg.textContent=t('Haetaan…','Searching…')
  try{
   const q=context.base
   const lookup=language=>wiki62({action:'wbsearchentities',language,search:q,limit:8},signal)
   const lang=/[ぁ-龯]/u.test(q)?'ja':t('fi','en')
   let res=await lookup(lang)
   if(!res.search?.length&&lang!=='en')res=await lookup('en')
   const ids=res.search?.map(x=>x.id).filter(id=>/^Q\d+$/.test(id))||[]
   const data=ids.length?await wiki62({action:'wbgetentities',ids:ids.join('|'),props:'labels|descriptions|aliases|claims',languages:'fi|en|ja'},signal):{}
   if(ctrl!==request||!root.isConnected)return
   const start=variants.length
   for(const id of ids){
    const x=data.entities?.[id],desc=x?.descriptions?.en?.value||''
    const series=/manga|comic book series|manhwa|manhua|novel series|book series/i.test(desc)
    if(!series&&!/\b(novel|book|literary work)\b/i.test(desc))continue
    if(context.volume&&context.part&&!series)continue
    const names=[x.labels?.ja?.value,x.labels?.en?.value,x.labels?.fi?.value,...(x.aliases?.en||[]).slice(0,3).map(a=>a.value)].filter(Boolean)
    if(!names.some(n=>normSeries(n)===normSeries(q)))continue
    for(const n of names)add(n,'Wikidata · '+id,series)
   }
   msg.textContent=variants.length===start?t('Ei uusia nimivaihtoehtoja.','No additional titles.'):t('Tarkista nimivaihtoehdot valikosta.','Check the title choices.')
   draw()
  }catch{if(ctrl===request)msg.textContent=t('Wikidata ei vastannut.','Wikidata unavailable.')}
  finally{if(ctrl===request)search.disabled=false}
 }
 for(const k of ['isbn','title','author','series','part','genre','originalTitle'])form.elements.namedItem(k)?.addEventListener('input',update)
 update()
 return {get:()=>({...context,forced}),original:name=>{add(name,'Finna');draw()}}
}

function images1176(parent,b){
 const box=el54(parent,'details',null,'images1176')
 el54(box,'summary',t('Etsi kansi tai selkämys verkosta','Find cover or spine online'))
 const controls=el54(box,'div')
 const select=(label,options)=>{
  const s=el54(el54(controls,'label',label),'select')
  for(const [text,value] of options)if(value)s.add(new Option(text,value))
  return s
 }
 const title=b.title?.trim(),author=byline(b.author),isbn=photoISBN(b.isbn)
 const full=[title,author].filter(Boolean).join(' ')
 const scope=select(t('Hakusanat','Search terms'),[[t('Nimi ja tekijä','Title and author'),full],[t('Painos','Edition'),(b.year||b.publisher)&&[full,b.publisher,b.year].filter(Boolean).join(' ')],['ISBN',isbn],[t('Alkuteos','Original title'),b.originalTitle&&[b.originalTitle,author].join(' ')],[t('Vain nimi','Title only'),title]])
 const side=select(t('Kuva','Image'),[[t('Etukansi','Front cover'),'kansi'],[t('Selkämys','Spine'),'selkämys'],[t('Takakansi','Back cover'),'takakansi']])
 const links=el54(box,'div')
 function draw(){
  links.replaceChildren()
  const term=scope.value
  if(!term)return
  const fi=term+' '+side.value,other=term+' '+['book cover','book spine','back cover'][side.selectedIndex]
  const add=(name,url)=>{const a=el54(links,'a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
  const enc=encodeURIComponent
  el54(links,'small',t('Avaa haku uudessa välilehdessä. Tarkista käyttöoikeudet.','Open search in a new tab. Check reuse rights.'))
  el54(links,'strong',fi)
  add('Google Images · FI','https://www.google.com/search?udm=2&q='+enc(fi))
  add('Google Images · EN','https://www.google.com/search?udm=2&q='+enc(other))
  add('Bing Images','https://www.bing.com/images/search?q='+enc(en?other:fi))
  add('DuckDuckGo Images','https://duckduckgo.com/?ia=images&iax=images&q='+enc(other))
  add('Antikvaari.fi · Google','https://www.google.com/search?udm=2&q='+enc('site:antikvaari.fi '+term))
  add('Finlandia Kirja','https://www.finlandiakirja.fi/fi/catalogsearch/result/?q='+enc(term))
 }
 scope.onchange=side.onchange=draw;draw()
 return name=>{if(name&&!b.originalTitle)scope.add(new Option(t('Alkuteos','Original title'),name+' '+author))}
}

async function more1176(b,id,entries,valid,get,notify){
 const title=b.title,author=byline(b.author),isbn=photoISBN(b.isbn)
 if(!title||!author||!valid()||volume1174(title,!!b.part))return []
 const names=new Set()
 for(const ed of entries){
  if(isbn&&![...ed.isbn_13||[],...ed.isbn_10||[]].some(i=>photoISBN(i)===isbn))continue
  if(title32(ed.title)!==title32(title))continue
  for(const n of ed.work_titles||[])if(typeof n==='string'&&n.length<300)names.add(n)
 }
 const original=b.originalTitle||(names.size===1?[...names][0]:await original1174(title,author,isbn,valid))
 if(!valid())return []
 if(original)notify(original)
 const name=original||title
 const params=new URLSearchParams({title:name.replace(/^the (?=.+ .+)/i,''),author,fields:'key,title,author_name,first_publish_year',limit:12})
 const res=await get('/search.json?'+params)
 const hits=(res.docs||[]).filter(x=>ol103(x.key)&&match103({author,part:b.part},[name],x.title,x.author_name))
 if(!valid()||hits.length!==1||ol103(hits[0].key)===id)return []
 const extra=await get('/works/'+ol103(hits[0].key)+'/editions.json?limit=100')
 return extra.entries||[]
}
async function alternatives1176(host,b){
 const valid=()=>host.isConnected&&dialog.open
 const isbn=photoISBN(b.isbn)
 const status=el54(host,'small',t('Etsitään muiden painosten kansia…','Finding other editions…'))
 const alt=images1176(host,b)
 const get=path=>get117(path,valid)
 try{
  const ed=isbn?await get('/isbn/'+isbn+'.json'):{}
  const id=ed.works?.length===1&&ol103(ed.works[0].key)
  const entries=id?(await get('/works/'+id+'/editions.json?limit=100')).entries||[]:[]
  if(!valid())return
  const part=b.part||volume1174(b.title)?.part
  const seen=new Set()
  const show=gallery1171(host,b,b.language||t('fi','en'))
  let count=0
  async function load(rows){
   const ranked=[]
   for(const x of rows){
    const no=volume1174(x.title,!!part)?.part
    if(part&&no&&String(part)!==no)continue
    const code=[...x.isbn_13||[],...x.isbn_10||[]].map(photoISBN).filter(Boolean)
    const lang=x.languages?.[0]?.key?.split('/').pop()||''
    const same=!!isbn&&code.includes(isbn)
    const rank=same?4:langCode(lang)===langCode(b.language||t('fi','en'))?3:langCode(lang)==='en'?2:1
    for(const n of x.covers||[])if(Number.isSafeInteger(n)&&n>0)ranked.push({x,code,lang,same,rank,n})
   }
   const tasks=[]
   for(const {x,code,lang,same,n} of ranked.sort((a,b)=>b.rank-a.rank)){
    if(seen.has(n))continue
    seen.add(n)
    const url='https://covers.openlibrary.org/b/id/'+n+'-L.jpg?default=false'
    tasks.push(new Promise(resolve=>{
     const img=new Image()
     const timer=setTimeout(()=>finish(false),8500)
     function finish(ok){
      clearTimeout(timer);img.onload=img.onerror=null
      if(ok&&valid()&&img.naturalWidth>35&&img.naturalHeight>50){
       const match=same?t('Sama ISBN','Same ISBN'):t('Muu painos · tarkista','Other edition · verify')
       const check={checked:false,onchange(){
        if(!valid())return
        edit(size97({...fresh(),...b,coverUrl:url,sources:{...b.sources,cover:{source:'Open Library',match}}}))
       }}
       show({img,check,same,lang,source:'Open Library',match,title:x.title||b.title,publisher:x.publishers?.[0],date:x.publish_date,code:code[0]})
       count++
      }
      resolve()
     }
     img.onload=()=>finish(true);img.onerror=()=>finish(false);img.referrerPolicy='no-referrer';img.src=url
    }))
    if(tasks.length>=9)break
   }
   await Promise.all(tasks)
  }
  await load(entries)
  if(!count&&valid()){
   const extra=await more1176(b,id,entries,valid,get,name=>{alt(name);el54(host,'strong',t('Alkuteos · ','Original · ')+name)})
   if(valid())await load(extra)
  }
  status.textContent=count?t('Tarkista painos. Kannen valinta avaa kirjan muokattavaksi alkuperäisillä tiedoilla.','Check edition. Choosing a cover opens the original book for editing.'):t('Kansia ei löytynyt. Kokeile verkkohakua.','No covers found. Try web search.')
 }catch{status.textContent=t('Painoshaku keskeytyi. Kokeile verkkohakua tai yritä myöhemmin.','Edition search interrupted. Try web search or retry later.')}
}

function context1177(f){
  const title=f('title'),isbn=photoISBN(f('isbn')),series=f('series')
  const detected=detect61({title,series,isbn,genre:f('genre')})
  const parsed=volume1174(title,!!(detected||series||f('part')))
  const entry=byISBN61.get(isbn)
  const part=f('part').normalize('NFKC').replace(/^0+(?=\d)/,'')||parsed?.part||entry?.part||''
  const base=parsed?.series||series||detected?.series||title
  const m=names61.get(normSeries(base))||entry?.m
  const conflict=[parsed?.part,entry?.part].some(n=>n&&n!==part)||!!(entry&&m&&entry.m!==m)
  return {base,part,m,conflict,parsed,volume:!!parsed||!!m}
}

function bulk1177(series=null,name='',initial=room){
 const owner=uid,base=books
 modal(t('Täydennä kannet ja kuvaukset','Fill covers and descriptions'),'<section id="bulk1177"></section>')
 const root=$('#bulk1177')
 const live=()=>root.isConnected&&dialog.open&&owner===uid&&base===books
 const scope=el54(el54(root,'label',t('Hylly','Shelf')),'select')
 if(series){
  scope.parentElement.hidden=true
  el54(root,'strong',name)
 }else{
  scope.add(new Option(t('Kaikki hyllyt','All shelves'),''))
  for(const [id,title] of [...rooms.map(r=>[r.id,roomName(r)]),...Object.entries(smartShelves())])scope.add(new Option(title,id))
  scope.value=initial||''
  if(scope.selectedIndex<0)scope.selectedIndex=0
 }
 const mode=el54(el54(root,'label',t('Puuttuvat tiedot','Missing fields')),'select')
 for(const [k,v] of [['both',t('Kannet ja kuvaukset','Covers and descriptions')],['cover',t('Vain kannet','Covers only')],['text',t('Vain kuvaukset','Descriptions only')]])mode.add(new Option(v,k))
 el54(root,'small',t('Open Library ja Finna saavat ISBN:n tai nimen ja tekijän. Haku etenee enintään 8 kirjaa kerrallaan. Tarkista painos ja osanumero. Vain valitut tiedot tallennetaan.','Open Library and Finna receive ISBN or title and author. Search up to 8 books at a time. Check editions and volumes. Only selected fields are saved.'))
 const bar=el54(root,'div',null,'bar1177')
 const status=el54(bar,'small');status.setAttribute('role','status')
 const btn=(p,label,fn,cls='wide')=>{const x=el54(p,'button',label,cls);x.type='button';x.onclick=fn;return x}
 const run=btn(bar,'',start)
 const exact=btn(root,t('Valitse tarkat ISBN-kannet','Select exact ISBN covers'),()=>{
  for(const row of rows){
   const hit=row.candidates.find(x=>x.exact)
   if(!row.pick&&hit){hit.check.checked=true;hit.check.onchange();hit.check.repaint?.()}
  }
  update()
 })
 const commit=btn(bar,'',apply,'wide primary')
 const list=el54(root,'div')
 const bottom=btn(root,'',start)
 let queue=[],rows=[],index=0,running=false,pause=false
 const cover=b=>mode.value!=='text'&&needsCover(b)
 const text=b=>mode.value!=='cover'&&!String(b.description||'').trim()
 function update(){
  const n=rows.filter(x=>x.pick||x.desc?.chosen()).length
  status.textContent=t('Käsitelty ','Checked ')+index+' / '+queue.length
  run.textContent=running?(pause?t('Pysähtyy kirjan jälkeen','Pausing after this book'):t('Tauko','Pause')):index<queue.length?(index?t('Jatka hakua','Continue'):t('Aloita haku','Start search')):index?t('Haku valmis','Search finished'):t('Ei puuttuvia tietoja','Nothing missing')
  run.disabled=running?pause:index>=queue.length
  bottom.textContent=run.textContent;bottom.hidden=!index||running||run.disabled
  exact.hidden=!rows.some(r=>r.candidates.some(x=>x.exact))
  commit.disabled=!n||running;commit.textContent=t('Tallenna valitut kirjat','Save selected books')+' · '+n
  scope.disabled=mode.disabled=running
 }
 function reset(){
  if(rows.some(x=>x.pick||x.desc?.chosen())&&!confirm(t('Hylätäänkö nykyiset valinnat?','Discard current choices?'))){
   scope.value=scope.dataset.last;mode.value=mode.dataset.last;return
  }
  scope.dataset.last=scope.value;mode.dataset.last=mode.value
  queue=(series||base).filter(b=>valid106(b)&&(series||!scope.value||onShelf(b,scope.value))&&(cover(b)||text(b)))
  if(series)queue.sort((a,b)=>String(seriesLabel(a).part||'').localeCompare(String(seriesLabel(b).part||''),'fi',{numeric:true}))
  rows=[];index=0;list.replaceChildren();update()
 }
 scope.onchange=mode.onchange=reset;reset()
 async function scan(b){
  const node=el54(list,'article'),row={b,candidates:[]}
  rows.push(row)
  const valid=()=>live()&&node.isConnected
  el54(node,'h3',b.title)
  const label=seriesLabel(b)
  el54(node,'small',[byline(b.author),label.part?t('Osa ','Part ')+label.part:'',b.isbn,b.language].filter(Boolean).join(' · '))
  const out=el54(node,'div')
  const f=k=>String(b[k]??'').trim()
  const context=context1177(f)
  const part=context.part||String(label.part||'')
  const world={get:()=>({...context,part}),original:title=>el54(out,'small',t('Alkuteos · ','Original · ')+title)}
  const link=(p,title,url)=>{const a=el54(p,'a',title);a.href=url;a.rel='noreferrer';a.target='_blank'}
  const form={elements:{description:document.createElement('textarea'),language:{value:f('language')}}}
  if(text(b))row.desc=descriptions1172(node,form,update)
  function add(check,url,match){
   const entry={check,url,match,exact:check.exact1177}
   row.candidates.push(entry)
   check.onchange=()=>{
    for(const c of row.candidates)if(c!==entry)c.check.checked=false
    row.pick=check.checked?entry:null;update()
   }
  }
  try{
   await query1177(b,f,world,link,add,{out,valid,descriptions:row.desc||{enabled:false,add(){}},cover:cover(b),batch:true})
   if(!valid())return
   if(row.desc&&!row.desc.found())el54(node,'small',t('Kuvausta ei löytynyt.','No description found.'))
  }catch{if(valid())el54(node,'small',t('Haku epäonnistui. Muut kirjat käsitellään silti.','Lookup failed. Continuing with other books.'))}
  if(valid()&&cover(b))images1176(node,b)
 }
 async function start(){
  if(!live())return
  if(running){pause=true;update();return}
  running=true;pause=false;update()
  const end=Math.min(queue.length,index+8)
  try{
   while(live()&&!pause&&index<end){
    await scan(queue[index])
    if(!live())break
    index++;update()
   }
  }finally{running=false;if(live())update()}
 }
 async function apply(){
  if(!live()||saving||running)return
  const changes=new Map()
  for(const r of rows){
   const b=r.b,patch={sources:{...b.sources}}
   if(r.pick&&cover(b)){
    Object.assign(patch,replace993(b,'cover','search'),{coverUrl:r.pick.url})
    patch.sources.cover={source:'Open Library',match:r.pick.match}
   }
   if(r.desc?.chosen()&&text(b)){
    r.desc.apply(patch,patch)
    if(!patch.description){r.desc.host.querySelector('textarea').reportValidity();return}
   }
   if(patch.coverUrl||patch.description)changes.set(b,{...b,...patch})
  }
  if(!changes.size)return
  dialog.inert=true
  try{await save(base.map(b=>changes.get(b)||b))}finally{dialog.inert=false}
 }
}
