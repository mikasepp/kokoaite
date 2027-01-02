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
// One insertion, deletion, substitution or adjacent transposition.
// Never use spelling similarity as evidence of work identity.
function near104(a,b){
 if(a.length<4||b.length<3||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false
 if(a.length>b.length)[a,b]=[b,a]
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length!==b.length)return a.slice(i)===b.slice(i+1)
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
const workId104=x=>ol103(x.b.work)||(x.b.work?workKey(x.b):'')
const titles104=x=>[norm103(x.b.title),norm103(x.b.originalTitle)].filter(Boolean)
function editionKeys104(rows){
 const links=new Map(),parts=new Map(),series=new Map(),ids=new Map()
 function add(map,k,v){
  if(v)map.set(k,map.has(k)&&map.get(k)!==v?null:v)
 }
 const name=(x,n)=>JSON.stringify([x.author,n])
 for(const [x] of rows){
  const [title,original]=titles104(x)
  if(x.author&&original&&title!==original)add(links,name(x,title),original)
 }
 function base(x){
  const [title,original]=titles104(x)
  return name(x,original||links.get(name(x,title))||title)
 }
 for(const [x] of rows){
  const k=base(x)
  add(parts,k,String(x.series.part||''))
  if(!x.b.originalTitle&&!links.has(name(x,norm103(x.b.title))))add(series,k,norm103(x.series.series))
 }
 function key(x){
  const k=base(x)
  if(!x.author||!x.title||links.get(name(x,norm103(x.b.title)))===null&&!x.b.originalTitle)return x
  return JSON.stringify([k,parts.get(k)===null?String(x.series.part||''):'',series.get(k)===null?norm103(x.series.series):''])
 }
 for(const [x] of rows)add(ids,key(x),workId104(x))
 return x=>{
  if(!x.b.work&&works71.has(x.isbn))return 'catalog:'+works71.get(x.isbn)
  const k=key(x),id=workId104(x)||ids.get(k)
  return id?'work:'+id:k
 }
}
function controls104(root,paint){
 const panel=document.createElement('section'),fields={},toggle=document.createElement('button')
 panel.className='refine104';panel.hidden=true;panel.id='refine104'
 toggle.className='refineButton104';toggle.type='button';toggle.setAttribute('aria-controls',panel.id)
 toggle.setAttribute('aria-expanded','false')
 toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden))}
 root.querySelector('.meta104').before(toggle,panel)
 const all=t('Kaikki','All')
 function field(k,title,values){
  const label=document.createElement('label'),select=document.createElement('select')
  label.textContent=title;select.name=k;fields[k]=select
  for(const [v,s] of Object.entries(values))select.add(new Option(s,v))
  select.onchange=paint;label.append(select);panel.append(label)
 }
 field('order',t('Järjestä','Sort by'),{'':t('Osuvuus','Relevance'),title:t('Nimi A–Ö','Title A–Z'),author:t('Kirjailija','Author'),new:t('Uusimmat','Newest'),old:t('Vanhimmat','Oldest')})
 field('language',t('Kieli','Language'),{'':all,fi:t('Suomi','Finnish'),en:t('Englanti','English'),sv:t('Ruotsi','Swedish')})
 field('format',t('Formaatti','Format'),{'':all,...formats()})
 field('source',t('Lähde','Source'),{'':all,mine:t('Oma kirjasto','My library')})
 field('status',t('Oma lukutila','My reading status'),{'':all,unread:t('Lukematta','Unread'),reading:t('Kesken','Reading'),paused:t('Keskeytetty','Paused'),read:t('Luettu','Read')})
 field('shelf',t('Kokoelma','Collection'),{'':all,owned:t('Omistetut','Owned'),borrowed:t('Lainatut','Borrowed'),wish:t('Toiveet','Wishlist'),fav:t('Suosikit','Favourites')})
 function reset(){for(const f of Object.values(fields))f.selectedIndex=0;paint()}
 button104(panel,t('Tyhjennä rajaukset','Reset filters'),reset,'plain')
 button104(panel,t('Näytä tulokset','Show results'),()=>toggle.click(),'primary')
 function sync(tab,items,hide,local){
  toggle.hidden=hide;panel.hidden=hide||toggle.getAttribute('aria-expanded')!=='true'
  const names=['authors','series'].includes(tab)
  fields.order.parentElement.hidden=names
  const web=['all','web'].includes(tab)
  fields.source.parentElement.hidden=!web
  const mine=fields.source.options[1]
  mine.hidden=mine.disabled=tab==='web'
  if(mine.disabled&&mine.selected)fields.source.selectedIndex=0
  for(const k of ['status','shelf'])fields[k].parentElement.hidden=tab==='web'
  for(const k of ['language','source']){
   const f=fields[k],seen=new Set(Array.from(f.options,o=>o.value))
   for(const x of items){
    const value=k==='language'?langCode(x.b.language):local.has(x)?'':x.b.source
    if(value&&!seen.has(value)){seen.add(value);f.add(new Option(value,value))}
   }
  }
  const filters=Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f.parentElement.hidden?'':f.value]))
  const n=Object.values(filters).filter(Boolean).length
  toggle.textContent=t('Rajaa ja järjestä','Filter and sort')+(n?' · '+n:'')
  toggle.classList.toggle('active',!!n)
  return filters
 }
 return {sync,reset}
}
function same104(a,x){
 if(a.isbn&&x.isbn===a.isbn)return true
 if(!a.b.work&&!x.b.work&&works71.has(a.isbn)&&works71.has(x.isbn))return works71.get(a.isbn)===works71.get(x.isbn)
 if(a.b.work&&x.b.work)return workId104(a)===workId104(x)
 if(a.series.part&&x.series.part&&String(a.series.part)!==String(x.series.part))return false
 return a.author&&x.author===a.author&&titles104(a).some(n=>titles104(x).includes(n))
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
 const owner=uid
 let local=books992().map(index104)
 const tabs={all:t('Kaikki','All'),mine:t('Oma kirjasto','My library'),web:t('Kirjat','Books'),authors:t('Kirjailijat','Authors'),series:t('Sarjat','Series'),wish:t('Toiveet','Wishlist')}
 modal(t('Haku','Search'),'<section id="s104"><form><label>'+svg104('search')+'<input aria-label="'+t('Hakusana','Search term')+'" type="search" autocomplete="off" enterkeyhint="search" placeholder="'+t('Kirja, tekijä tai ISBN','Book, author or ISBN')+'"></label></form><div class="tabs104"></div><div class="camera104" hidden></div><div class="meta104"></div><div class="hits104"></div></section>')
 const root=$('#s104'),get=s=>root.querySelector(s),field=get('input'),hits=get('.hits104'),bar=get('.meta104'),cam=get('.camera104')
 let tab='all',timer,ctrl,query='',online=[],failed=false,pending=false,group=localStorage[pref104('group')]!=='0',limit=24,revision=0
 let localSet=new Set(local),localRows=local.map(x=>[x]),localKey=editionKeys104(localRows)
 root.refresh42=()=>{
  local=books992().map(index104);localSet=new Set(local);localRows=local.map(x=>[x]);localKey=editionKeys104(localRows);paint()
 }
 const controls=controls104(root,()=>{limit=24;paint()})
 const live=()=>root.isConnected&&dialog.open&&owner===uid
 const remember=()=>{if(query)history104('queries',query)}
 const jump=fn=>()=>{remember();return fn()}
 function scanNow(){
  stop();cam.hidden=false;cam.innerHTML='<video playsinline muted></video><div></div>'
  button104(cam,t('Sulje kamera','Close camera'),()=>{stop();cam.hidden=true;cam.replaceChildren()})
  scan(get('video'),code=>{stop();cam.hidden=true;cam.replaceChildren();controls.reset();choose('all',code,true)},get('.camera104 div'))
 }
 button104(get('form'),t('Lue viivakoodi','Scan barcode'),scanNow,'icon104','scan')
 button104(get('form'),t('Haun asetukset','Search settings'),searchSettings104,'icon104','filter')
 for(const [k,v] of Object.entries(tabs))button104(get('.tabs104'),v,()=>choose(k,field.value)).dataset.tab=k
 function choose(k,value,now=false){if(!cam.hidden){stop();cam.hidden=true;cam.replaceChildren()}tab=k;field.value=value;update(now)}
 function start(){
  const quick=document.createElement('div');quick.className='quick104';hits.append(quick)
  if(page!=='stats')button104(quick,t('Hae tästä hyllystä','Search this shelf'),()=>{dialog.close();searchOpen=true;$('#search').hidden=false;$('#search').focus()},'','search')
  if(uid)button104(quick,t('Yhteinen luettelo','Shared catalogue'),()=>catalog107(),'','library')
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
 function card(container,x,remote,close=false){
  const b=x.b,matched=remote?local.filter(y=>same104(y,x)).sort((a,c)=>Number(c.isbn===x.isbn&&!!x.isbn)-Number(a.isbn===x.isbn&&!!x.isbn)||copiesOf(c.b)-copiesOf(a.b)):[x]
  const own=matched[0]?.b,exact=!!own&&(!remote||!!x.isbn&&matched[0].isbn===x.isbn)
  const el=document.createElement('article')
  const meta=[b.language,formats()[b.format],b.year,b.isbn].filter(Boolean).join(' · ')
  const series=[x.series.series,x.series.part&&'#'+x.series.part].filter(Boolean).join(' ')
  const state=close?[t('Lähiosuma','Close match')]:[]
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
  if(remote&&b.source==='Google Books')el.querySelector('.info104').insertAdjacentHTML('afterend',google1179(b.isbn||b.title))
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
   modal(b.title,'<section id="preview104">'+(b.source==='Google Books'?google1179(b.isbn||b.title):'')+tile104(b)+'<h3>'+esc(byline(b.author))+'</h3><p>'+esc([series,meta,b.publisher,b.genre,b.source].filter(Boolean).join(' · '))+'</p><p>'+esc(b.description)+'</p></section>')
   const panel=$('#preview104')
   editions71(panel,b)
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
  if(own&&exact)button104(actions,t('Hyllyt','Shelves'),jump(()=>membership105(own)),'icon104','library')
  else if(own)more(t('Oman painoksen hyllyt','My edition shelves'),()=>membership105(own),'library')
  const toggle=button104(actions,t('Muut toiminnot','More actions'),()=>{extra.hidden=!extra.hidden;toggle.setAttribute('aria-expanded',!extra.hidden)},'icon104','more')
  toggle.setAttribute('aria-expanded','false')
 }

 function paint(){
  if(!live())return
  const code=photoISBN(query),words=norm104(query).split(' ').filter(Boolean),digits=query.replace(/[\s-]/g,'')
  const remote=['all','web'].includes(tab)
  const f=controls.sync(tab,remote?[...local,...online]:local,!query&&remote,localSet)
  function include(x,web){
   const b=x.b
   if(f.language&&langCode(b.language)!==f.language||f.format&&(b.format||(web?'unknown':'print'))!==f.format)return false
   if(f.source&&(web?b.source:'mine')!==f.source)return false
   if(web)return !f.status&&!f.shelf
   if(f.status&&stateOf(b)!==f.status)return false
   return !f.shelf||(f.shelf==='wish'?b.wish:f.shelf==='fav'?b.favorite1031:holdingOf(b)===f.shelf)
  }
  const normalized=norm104(query),approx=new Set()
  function matches(x){
   if(code)return x.isbn===code
   if(/^\d{4,}$/.test(digits))return x.isbn.includes(digits)||x.text.includes(digits)
   const missing=words.filter(w=>!x.text.includes(w))
   if(!missing.length)return true
   if(missing.length!==1||missing[0].length<4)return false
   const tokens=norm104([x.b.title,x.b.originalTitle,x.b.series,x.b.author].join(' ')).split(' ')
   if(!tokens.some(v=>near104(missing[0],v)))return false
   approx.add(x);return true
  }
  const eligible=local.filter(x=>include(x,false)&&(tab!=='wish'||x.b.wish))
  const own=eligible.filter(matches)
  if(remote&&!code&&query&&online.length){
   const verified=new Set(online.filter(x=>x.b.source==='Kokoaite').map(x=>x.isbn))
   const present=new Set(own)
   for(const x of eligible)if(!present.has(x)&&verified.has(x.isbn))own.push(x)
  }
  if(query&&!code&&!/^[\d\s-]+$/.test(query)&&['all','mine','wish'].includes(tab)){
   const direct=new Set(own),keys=new Set(own.filter(x=>!approx.has(x)).map(localKey))
   for(const x of eligible)if(!direct.has(x)&&keys.has(localKey(x)))own.push(x)
  }
  const rank=x=>approx.has(x)?3:x.title===normalized?0:x.title.startsWith(normalized)?1:2
  if(!query)own.sort((a,b)=>String(b.b.added||'').localeCompare(String(a.b.added||'')))
  function compare([a],[b]){
   const order=f.order
   if(order==='new'||order==='old'){
    const y=parseInt(a.b.year)||0,z=parseInt(b.b.year)||0
    if(y!==z)return !y?1:!z?-1:order==='new'?z-y:y-z
   }
   if(order==='author'){
    const x=byline(a.b.author)||'',y=byline(b.b.author)||''
    if(x!==y)return !x?1:!y?-1:x.localeCompare(y,en?'en':'fi')
   }
   return order?String(a.b.title||'').localeCompare(String(b.b.title||''),en?'en':'fi',{numeric:true}):rank(a)-rank(b)
  }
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
  const rows=tab==='web'?[]:own.map(x=>[x,false])
  const isbns=new Set(rows.map(([x])=>x.isbn).filter(Boolean))
  if(remote)for(const x of online){
   if(!include(x,true)||code&&code!==x.isbn||x.isbn&&isbns.has(x.isbn))continue
   if(x.isbn)isbns.add(x.isbn)
   rows.push([x,true])
  }
  rows.sort(compare)
  const grouped=new Map(),keyOf=group&&!code?(remote&&online.length?editionKeys104([...localRows,...rows.filter(pair=>pair[1])]):localKey):x=>x
  for(const [x,web] of rows){
   const key=keyOf(x)
   if(!grouped.has(key))grouped.set(key,[])
   grouped.get(key).push([x,web])
  }
  const caption=document.createElement('span')
  caption.role='status'
  caption.textContent=(grouped.size?t('Tuloksia · ','Results · ')+grouped.size:pending?'':t('Ei osumia','No results'))+(pending?t('  Haetaan…','  Searching…'):failed?t('  Osa lähteistä ei vastannut','  Some sources unavailable'):'')
  bar.append(caption)
  if(approx.size&&tab!=='web')bar.append(t('Mukana lähiosumia','Includes close matches'))
  if(!grouped.size&&Object.values(f).some(Boolean))button104(bar,t('Poista rajaukset','Clear filters'),controls.reset,'plain')
  if(!code)button104(bar,group?t('Kaikki painokset','All editions'):t('Ryhmittele','Group'),()=>{group=!group;paint()},'plain')
  if(remote&&words.length&&query.length<3)bar.append(t('Verkkohaku alkaa kolmesta merkistä.','Type three characters to search online.'))
  for(const entries of [...grouped.values()].slice(0,limit)){
   card(hits,...entries[0],approx.has(entries[0][0]))
   if(entries.length>1){
    const details=document.createElement('details')
    details.innerHTML='<summary>'+t('Muut osumat ja painokset','Other matches and editions')+' · '+(entries.length-1)+'</summary>'
    details.ontoggle=()=>{if(details.open&&details.childElementCount===1)for(const pair of entries.slice(1))card(details,...pair,approx.has(pair[0]))}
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
