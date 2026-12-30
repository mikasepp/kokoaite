// Line icons share a 24-unit grid, rounded joins and open counters.
const strokes104={
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5.2 5.2',
 scan:'M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M7 8v8m3-8v8m4-8v8m3-8v8',
 bell:'M5.7 10a6.3 6.3 0 0 1 12.6 0c0 3 .9 4.6 2 6a.9.9 0 0 1-.7 1.5H4.4a.9.9 0 0 1-.7-1.5c1.1-1.4 2-3 2-6ZM9.7 20a2.8 2.8 0 0 0 4.6 0M12 2v1.5',
 book:'M12 6Q7 3 2.5 5v13Q7 16 12 19q5-3 9.5-1V5Q17 3 12 6Zm0 0v13M17 4v6l1.5-1 1.5 1V5',
 library:'M3 4h4v16H3zM7 7h4v13H7zM13 5l4-1 4 15-4 1zM3 8h4m9 8 4-1',
 heart:'M12 20.5 4 13C-2 6.8 6 0 12 7c6-7 14-.2 8 6Z',
 time:'M4 8a9 9 0 1 1-.6 6M3 3v6h6m3-2v5l3 2',
 more:'M5 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2m7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2m7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
 close:'M6 6l12 12M18 6 6 18',
 star:'m12 2 3 6.5 7 .9-5.2 5 1.4 7-6.2-3.5-6.2 3.5 1.4-7-5.2-5 7-.9Z',
 up:'M7 10H3v10h4zm0 0c3-2 4-5 5-8 3 0 3 3 2 6h5q3 0 2 4l-2 6q-.6 2-3 2H7',
 cart:'M2 4h3l3 12h11l2-9H6M9 20h.1m8.9 0h.1',
 check:'m4 12 5 5L20 6',
 filter:'M3 7h5m5 0h8M3 17h9m5 0h4M8 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0m4 10a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0'
}
function svg104(name,solid=false){
 return '<svg aria-hidden="true" class="i104" viewBox="0 0 24 24" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path '+(name==='down'?'transform="rotate(180 12 12)"':'')+' d="'+strokes104[name==='down'?'up':name]+'"/></svg>'
}
function mast104(title){
 const label=t('Hae kirjoja, tekijää tai ISBN:ää','Search books, authors or ISBN')
 return '<div class="mast mast104"><h1>'+esc(title)+'</h1><button type="button" aria-haspopup="dialog" id="start104" aria-label="'+label+'">'+svg104('search')+'</button><button type="button" aria-label="'+t('Skannaa','Scan')+'" id="barcode104">'+svg104('scan')+'</button>'+(page==='stats'?'':'<button aria-label="'+t('Suodata','Filter')+'" data-a="filters" class="'+(readFilter||tagFilter||languageFilter?'on':'plain')+'">'+svg104('filter')+'</button>')+'</div>'
}
function bindMast104(){
 const field=$('#start104')
 field.onclick=()=>search104('')
 $('#barcode104').onclick=e=>{e.preventDefault();search104('',true)}
}
const norm104=s=>norm103(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const pref104=k=>'ko104:'+(uid||'demo')+':'+k
function history104(key,value){
 try{
  if(localStorage[pref104('off')])return []
  const k=pref104(key)
  let a=JSON.parse(localStorage[k]||'[]')
  if(!Array.isArray(a))a=[]
  if(value){a=[value,...a.filter(x=>x!==value)].slice(0,10);localStorage[k]=JSON.stringify(a)}
  return a
 }catch{return []}
}
function searchSettings104(){
 modal(t('Haku ja pikatoiminnot','Search and shortcuts'),'<section id="prefs104"><label>'+t('Uuden kirjan ensisijainen toiminto','Primary action for new books')+'<select>'+options({own:t('Lisää kokoelmaan','Add to library'),wish:t('Lisää toiveisiin','Add to wishlist')},localStorage[pref104('action')]||'own')+'</select></label></section><small>'+t('Asetukset ja historia ovat tilikohtaisia tässä selaimessa. Historiaan tallentuvat valitut haut ja viimeksi avattujen omien kirjojen tunnisteet.','Settings and history are per account in this browser. History stores selected searches and recently opened library book IDs.')+'</small>')
 const box=$('#prefs104')
 box.firstChild.querySelector('select').onchange=e=>localStorage[pref104('action')]=e.target.value
 const group=check101(box,t('Ryhmittele painokset teoksittain','Group editions by work'),localStorage[pref104('group')]!=='0')
 group.onchange=()=>localStorage[pref104('group')]=group.checked?'1':'0'
 const keep=check101(box,t('Muista haut ja katsotut kirjat','Remember searches and viewed books'),!localStorage[pref104('off')])
 function clear(){for(const k of ['queries','recent'])localStorage.removeItem(pref104(k))}
 keep.onchange=()=>{if(keep.checked)localStorage.removeItem(pref104('off'));else{clear();localStorage[pref104('off')]='1'}}
 control101(box,t('Tyhjennä historia','Clear history'),()=>{clear();toast993(t('Historia tyhjennetty','History cleared'))})
}
function index104(b){
 const author=author103(b.author),title=norm104(b.title),series=seriesLabel(b)
 return {b,author,title,series,isbn:photoISBN(b.isbn||b.isbn10),text:norm104([b.title,b.originalTitle,b.author,b.series,b.genre,b.publisher,b.contributors,b.isbn,b.isbn10,...(b.tags||[])].join(' '))}
}
function work104(x){
 const b=x.b
 if(!x.author)return 'id:'+(x.isbn||b.id||[x.title,b.source,b.year,b.publisher].join('|'))
 return [x.author,norm104(b.originalTitle||b.title),norm104(x.series.series),String(x.series.part||'')].join('|')
}
function same104(a,x){
 if(a.isbn&&x.isbn===a.isbn)return true
 if(a.series.part&&x.series.part&&String(a.series.part)!==String(x.series.part))return false
 if(a.b.work&&x.b.work)return workKey(a.b)===workKey(x.b)
 return a.author&&x.author===a.author&&[a.title,norm104(a.b.originalTitle)].some(n=>n&&[x.title,norm104(x.b.originalTitle)].includes(n))
}
function tile104(b){
 const url=b.cover||b.coverUrl
 return '<span class="jacket104" style="--jacket:' + (/^#[0-9a-f]{6}$/i.test(b.color)?b.color:'#426352')+'">'+svg104('book')+(url&&(onlineCover(url)||/^data:image\//.test(url))?'<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="'+esc(url)+'" onerror="this.remove()">':'')+'</span>'
}
function button104(root,label,fn,kind='',icon=''){
 const e=document.createElement('button');e.type='button';e.className=kind;e.setAttribute('aria-label',label)
 e.innerHTML=(icon?svg104(icon):'')+(kind==='icon104'?'':esc(label))
 e.onclick=async()=>{if(e.disabled)return;e.disabled=true;try{await fn(e)}catch{notice101(error101())}finally{e.disabled=false}}
 root.append(e);return e
}
function search104(initial='',camera=false){
 const owner=uid,local=books992().map(index104)
 const tabs={all:t('Kaikki','All'),mine:t('Oma kirjasto','My library'),web:t('Kirjat','Books'),authors:t('Kirjailijat','Authors'),series:t('Sarjat','Series'),wish:t('Toiveet','Wishlist')}
 modal(t('Haku','Search'),'<section id="s104"><form><label>'+svg104('search')+'<input aria-label="'+t('Hakusana','Search term')+'" type="search" autocomplete="off" enterkeyhint="search" placeholder="'+t('Kirja, tekijä tai ISBN','Book, author or ISBN')+'"></label></form><div class="tabs104"></div><div class="camera104" hidden></div><div class="meta104"></div><div class="hits104"></div></section>')
 const root=$('#s104'),get=s=>root.querySelector(s),field=get('input'),hits=get('.hits104'),bar=get('.meta104'),cam=get('.camera104')
 let tab='all',timer,ctrl,query='',online=[],failed=false,pending=false,group=localStorage[pref104('group')]!=='0',limit=24,revision=0
 const live=()=>root.isConnected&&dialog.open&&owner===uid
 const remember=()=>{if(query)history104('queries',query)}
 const jump=fn=>()=>{remember();return fn()}
 function scanNow(){
  stop();cam.hidden=false;cam.innerHTML='<video playsinline muted></video><div></div>'
  button104(cam,t('Sulje kamera','Close camera'),()=>{stop();cam.hidden=true;cam.replaceChildren()})
  scan(get('video'),code=>{stop();cam.hidden=true;cam.replaceChildren();choose('all',code,true)},get('.camera104 div'))
 }
 button104(get('form'),t('Lue viivakoodi','Scan barcode'),scanNow,'icon104','scan')
 button104(get('form'),t('Haun asetukset','Search settings'),searchSettings104,'icon104','filter')
 for(const [k,v] of Object.entries(tabs))button104(get('.tabs104'),v,()=>choose(k,field.value)).dataset.tab=k
 function choose(k,value,now=false){if(!cam.hidden){stop();cam.hidden=true;cam.replaceChildren()}tab=k;field.value=value;update(now)}
 function start(){
  const quick=document.createElement('div');quick.className='quick104';hits.append(quick)
  if(page!=='stats')button104(quick,t('Hae tästä hyllystä','Search this shelf'),()=>{dialog.close();searchOpen=true;$('#search').hidden=false;$('#search').focus()},'','search')
  button104(quick,t('Kirjakauppatila','Bookshop'),()=>multiScan(true),'','cart')
  button104(quick,t('Puuttuvat osat','Missing volumes'),seriesView,'','library')
  button104(quick,t('Viimeksi lisätyt','Recently added'),()=>choose('mine',''),'','time')
  const recent=history104('recent').map(id=>local.find(x=>x.b.id===id)).filter(Boolean)
  if(recent.length){
   hits.insertAdjacentHTML('beforeend','<h3>'+t('Viimeksi katsotut','Recently viewed')+'</h3><div class="recent104"></div>')
   for(const {b} of recent)button104(get('.recent104'),b.title,()=>show(b)).innerHTML=tile104(b)+'<small>'+esc(b.title)+'</small>'
  }
  const queries=history104('queries')
  if(queries.length)hits.insertAdjacentHTML('beforeend','<h3>'+t('Viimeisimmät haut','Recent searches')+'</h3>')
  for(const q of queries)button104(hits,q,()=>choose('all',q,true),'past104','time')
  if(queries.length||recent.length)button104(hits,t('Tyhjennä historia','Clear history'),()=>{for(const k of ['queries','recent'])localStorage.removeItem(pref104(k));paint()},'plain')
 }
 function card(container,x,remote){
  const b=x.b,matched=remote?local.filter(y=>same104(y,x)).sort((a,c)=>Number(c.isbn===x.isbn&&!!x.isbn)-Number(a.isbn===x.isbn&&!!x.isbn)||copiesOf(c.b)-copiesOf(a.b)):[x]
  const own=matched[0]?.b,exact=!!own&&(!remote||!!x.isbn&&matched[0].isbn===x.isbn)
  const el=document.createElement('article')
  const meta=[b.language,formats()[b.format],b.year,b.isbn].filter(Boolean).join(' · ')
  const series=[x.series.series,x.series.part&&'#'+x.series.part].filter(Boolean).join(' ')
  const state=[]
  if(own){
   if(!exact){
    const type=own.language&&b.language&&langCode(own.language)!==langCode(b.language)?t('Toinen kieli','Different language'):own.format&&b.format&&own.format!==b.format?t('Toinen formaatti','Different format'):t('Mahdollinen toinen painos','Possible other edition')
    state.push([type,own.title,own.language,formats()[own.format]].filter(Boolean).join(' · '))
   }else if(remote&&copiesOf(own))state.push(t('Sama ISBN','Same ISBN'))
   state.push(own.wish?t('Toiveissa','On wishlist'):holdingLabels()[holdingOf(own)],progressOf(own))
   if(own.loan)state.push(t('Lainassa toisella','Lent out'))
   if(invName(own))state.push(invName(own))
   if(own.rating)state.push(t('Oma arvio ','My rating ')+num103(own.rating)+'/5')
  }else if(series&&x.series.part&&local.some(y=>y.series.series&&norm104(y.series.series)===norm104(x.series.series)&&y.author===x.author&&copiesOf(y.b)>0))state.push(t('Oman sarjasi osa','Part of your series'))
  if(remote&&b.source)state.push(b.source+(b.score104?' · '+num103(b.score104)+'/5':''))
  el.innerHTML='<button class="info104">'+tile104(b)+'<span><strong>'+esc(b.title)+'</strong><span>'+esc(byline(b.author))+'</span><small>'+esc(series)+'</small><small>'+esc(meta)+'</small><em>'+esc(state.filter(Boolean).join(' · '))+'</em></span></button><div class="actions104"></div><div class="extra104" hidden></div>'
  container.append(el)
  const actions=el.querySelector('.actions104'),extra=el.lastChild
  function draft(type){
   const {score104,...data}=b
   const owned=type==='own'
   const d={...fresh(),format:'print',...data,id:Date.now(),room:rooms[0].id,wish:type==='wish',copies:owned?1:0,holding:owned?'owned':type==='library'?'borrowed':'other'}
   if(type==='library')d.acquisition='library'
   if(type==='read'){d.read=true;d.status='read';d.sessions=[{start:'',end:''}]}
   edit(size97(d))
  }
  function preview(){
   modal(b.title,'<section id="preview104">'+tile104(b)+'<h3>'+esc(byline(b.author))+'</h3><p>'+esc([series,meta,b.publisher,b.genre,b.source].filter(Boolean).join(' · '))+'</p><p>'+esc(b.description)+'</p></section>')
   const panel=$('#preview104')
   if(own)control101(panel,t('Näytä oma kirja','View my copy'),()=>show(own))
   control101(panel,t('Lisää kokoelmaan','Add to library'),()=>draft('own'),true)
   control101(panel,t('Lisää toiveisiin','Add to wishlist'),()=>draft('wish'))
  }
  el.firstChild.onclick=jump(remote?preview:()=>show(b))
  const more=(label,fn,icon)=>button104(extra,label,jump(fn),'',icon)
  const mainAction=(label,fn)=>button104(actions,label,jump(fn),'primary')
  async function modify(changes){
   if(!live()||!books.includes(own))return
   if(await save(books.map(y=>y===own?{...y,...changes}:y),page))toast993(t('Tallennettu','Saved'))
  }
  function reading(done=false){
   journal(own)
   const status=$('#journal').elements.status
   if(done||stateOf(own)!=='reading'){status.value=done?'read':'reading';status.onchange()}
  }
  if(own){
   if(!exact)mainAction(t('Näytä oma painos','View my edition'),()=>show(own))
   else if(own.wish)mainAction(t('Merkitse hankituksi','Mark acquired'),()=>edit({...own,wish:false,copies:1,holding:'owned'}))
   else if(own.loan)mainAction(t('Näytä laina','View loan'),()=>show(own))
   else if(stateOf(own)==='reading')mainAction(t('Päivitä edistymistä','Update progress'),()=>reading())
   else if(own.read)mainAction(t('Lukukokemus','My review'),()=>review103(own))
   else mainAction(t('Avaa oma kirja','Open my book'),()=>show(own))
   more(t('Avaa oma kirja','Open my book'),()=>show(own),'book')
   if(!own.read&&!own.wish){
    more(t('Lukupäiväkirja','Reading journal'),()=>reading(),'book')
    more(t('Merkitse luetuksi','Mark read'),()=>reading(true),'check')
   }
   more(own.favorite1031?t('Poista suosikeista','Remove favourite'):t('Lisää suosikiksi','Add favourite'),()=>modify({favorite1031:!own.favorite1031}),'star')
   more(t('Lisää tunniste','Add tag'),()=>{show(own);$('#addTag').click()})
   if(!copiesOf(own)&&!own.wish&&holdingOf(own)!=='borrowed')more(t('Lisää toiveisiin','Add to wishlist'),()=>edit({...own,wish:true}),'heart')
   if(!copiesOf(own)&&!own.wish)more(t('Merkitse kirjastolainaksi','Mark library loan'),()=>edit({...own,acquisition:'library',holding:'borrowed'}))
   if(!remote)more(t('Lisää toinen painos','Add another edition'),()=>edit({...fresh(),title:own.title,author:own.author,series:own.series,part:own.part,work:workKey(own),copies:1,wish:false,holding:'owned'}),'library')
   if(own.series)more(t('Näytä sarja','Show series'),()=>seriesShelf(own))
   if(uid)more(t('Suosittele kaverille','Recommend to friend'),()=>recommend102(own))
  }else{
   const wish=localStorage[pref104('action')]==='wish'
   mainAction(wish?t('Lisää toiveisiin','Add to wishlist'):t('Lisää kokoelmaan','Add to library'),()=>draft(wish?'wish':'own'))
  }
  if(remote){
   more(own?t('Lisää toinen painos','Add another edition'):t('Lisää kokoelmaan','Add to library'),()=>draft('own'),'library')
   if(!own&&uid)more(t('Suosittele kaverille','Recommend to friend'),()=>recommend102(b))
   if(!own){more(t('Lisää toiveisiin','Add to wishlist'),()=>draft('wish'),'heart');more(t('Merkitse luetuksi','Mark read'),()=>draft('read'),'check');more(t('Kirjastolaina','Library loan'),()=>draft('library'),'book')}
  }
  if(b.author)more(t('Kirjailijan kirjat','Books by author'),()=>choose('all',byline(b.author),true))
  more(t('Etsi muita painoksia','Find other editions'),()=>choose('web',b.title,true),'search')
  more(t('Jaa tiedot','Share details'),async()=>{const text=[b.title,byline(b.author),b.isbn].filter(Boolean).join(' · ');if(navigator.share){try{await navigator.share({text})}catch(e){if(e.name!=='AbortError')throw e}}else{await navigator.clipboard.writeText(text);toast993(t('Kopioitu','Copied'))}})
  const toggle=button104(actions,t('Muut toiminnot','More actions'),()=>{extra.hidden=!extra.hidden;toggle.setAttribute('aria-expanded',!extra.hidden)},'icon104','more')
  toggle.setAttribute('aria-expanded','false')
 }

 function paint(){
  if(!live())return
  const code=photoISBN(query),words=norm104(query).split(' ').filter(Boolean),digits=query.replace(/[\s-]/g,'')
  const matches=x=>code?x.isbn===code:words.every(w=>x.text.includes(w))||(/^\d{4,}$/.test(digits)&&x.isbn.includes(digits))
  const own=local.filter(x=>matches(x)&&(tab!=='wish'||x.b.wish))
  const normalized=norm104(query),rank=x=>x.title===normalized?0:x.title.startsWith(normalized)?1:2
  if(query)own.sort((a,b)=>rank(a)-rank(b))
  else own.sort((a,b)=>String(b.b.added||'').localeCompare(String(a.b.added||'')))
  for(const a of get('.tabs104').children)a.setAttribute('aria-pressed',String(tab===a.dataset.tab))
  hits.replaceChildren();bar.replaceChildren()
  if(!query&&['all','web'].includes(tab)){
   bar.textContent=t('Haku myös Finnasta, Open Librarysta ja Google Booksista.','Also searches Finna, Open Library and Google Books.')
   start();return
  }
  if(['authors','series'].includes(tab)){
   const groups=new Map()
   for(const x of own){
    const name=tab==='authors'?byline(x.b.author):x.series.series
    if(!name)continue
    if(!groups.has(name))groups.set(name,[])
    groups.get(name).push(x)
   }
   bar.textContent=t('Omasta kirjastosta · ','In my library · ')+groups.size
   for(const [name,xs] of [...groups].sort(([a],[b])=>a.localeCompare(b)).slice(0,limit)){
    button104(hits,name+' · '+xs.length,()=>tab==='series'?seriesShelf(xs[0].b):choose('mine',name),'past104',tab==='series'?'library':'book')
   }
   if(groups.size>limit)button104(hits,t('Näytä lisää','Show more'),()=>{limit+=24;paint()},'wide')
   return
  }
  const remote=['all','web'].includes(tab)
  const rows=tab==='web'?[]:own.map(x=>[x,false])
  const isbns=new Set(rows.map(([x])=>x.isbn).filter(Boolean))
  if(remote)for(const x of online){
   if(code&&code!==x.isbn||x.isbn&&isbns.has(x.isbn))continue
   if(x.isbn)isbns.add(x.isbn)
   rows.push([x,true])
  }
  const grouped=new Map(),alias=new Map()
  for(const [x] of rows)if(x.b.work){
   const k=work104(x),id=workKey(x.b)
   alias.set(k,alias.has(k)&&alias.get(k)!==id?null:id)
  }
  for(const [x,web] of rows){
   const work=x.b.work?workKey(x.b):alias.get(work104(x))
   const key=group&&!code?(work?'work:'+work:work104(x)):x
   if(!grouped.has(key))grouped.set(key,[])
   grouped.get(key).push([x,web])
  }
  const caption=document.createElement('span')
  caption.role='status'
  caption.textContent=(grouped.size?t('Tuloksia · ','Results · ')+grouped.size:pending?'':t('Ei osumia','No results'))+(pending?t('  Haetaan…','  Searching…'):failed?t('  Osa lähteistä ei vastannut','  Some sources unavailable'):'')
  bar.append(caption)
  if(!code)button104(bar,group?t('Kaikki painokset','All editions'):t('Ryhmittele','Group'),()=>{group=!group;paint()},'plain')
  if(remote&&words.length&&query.length<3)bar.append(t('Verkkohaku alkaa kolmesta merkistä.','Type three characters to search online.'))
  for(const entries of [...grouped.values()].slice(0,limit)){
   card(hits,...entries[0])
   if(entries.length>1){
    const details=document.createElement('details')
    details.innerHTML='<summary>'+t('Muut osumat ja painokset','Other matches and editions')+' · '+(entries.length-1)+'</summary>'
    details.ontoggle=()=>{if(details.open&&details.childElementCount===1)for(const pair of entries.slice(1))card(details,...pair)}
    hits.lastChild.append(details)
   }
  }
  if(grouped.size>limit)button104(hits,t('Näytä lisää','Show more'),()=>{limit+=24;paint()},'wide')
 }
 function update(now=false){
  clearTimeout(timer);ctrl?.abort()
  const run=++revision
  query=field.value.trim().slice(0,180);online=[];limit=24;failed=false
  pending=['all','web'].includes(tab)&&query.length>=3&&!(/^[-\d\s]+$/.test(query)&&!photoISBN(query))
  dialog.scrollTop=0;paint()
  if(!pending)return
  timer=setTimeout(async()=>{
   if(!live()||run!==revision){if(run===revision){pending=false;bar.replaceChildren();button104(bar,t('Jatka hakua','Resume search'),()=>update(true),'plain')}return}
   ctrl=new AbortController()
   const signal=ctrl.signal,buffer=[],code=photoISBN(query)
   let frame
   function refresh(){
    if(signal.aborted||run!==revision||!live())return
    const seen=new Set()
    online=buffer.filter(b=>{
     const k=[b.source,b.title,b.author,b.isbn,b.language,b.year,b.format].join('|')
     if(!b.title||seen.has(k))return false
     seen.add(k);return true
    }).map(index104)
    if(!hits.querySelector('details[open],.extra104:not([hidden])'))paint()
    else {bar.replaceChildren();button104(bar,t('Näytä päivitetyt tulokset','Show updated results'),paint,'plain')}
   }
   buffer.notify104=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(refresh)}
   const monitor=setInterval(()=>{if(!live()||revision!==run){clearInterval(monitor);signal.aborted||controller.abort()}},350)
   const controller=ctrl
   try{
    await Promise.allSettled([sharedBooks(query).then(rows=>{if(rows){buffer.push(...rows);buffer.notify104()}}),coverLookup({title:query,isbn:code},signal,'',buffer).then(v=>{if(revision===run)failed=v},()=>{if(revision===run)failed=true})])
   }finally{
    clearInterval(monitor);cancelAnimationFrame(frame)
    if(revision===run){pending=false;if(live())refresh();else{bar.replaceChildren();button104(bar,t('Jatka hakua','Resume search'),()=>update(true),'plain')}}
   }
  },now?0:400)
 }
 field.oninput=e=>{if(!e.isComposing)update()}
 field.oncompositionend=()=>update()
 get('form').onsubmit=e=>{e.preventDefault();field.blur();remember();if(!pending&&!online.length)update(true)}
 field.value=initial
 update()
 if(camera)scanNow();else field.focus({preventScroll:true})
}
