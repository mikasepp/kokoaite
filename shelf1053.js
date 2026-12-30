// Use the same ordered set as the rack, including smart rules and active filters.
function overview53(){
 const items=$('#rack').items53.filter(b=>!b.nook&&!b.decor&&!b.decoration)
 const total=items.length, locale=en?'en':'fi', fmt=n=>n.toLocaleString(locale,{maximumFractionDigits:2})
 const pct=n=>total?Math.round(n*100/total)+' %':'–'
 const title=$('#rooms span')?.textContent||t('Hylly','Shelf')
 const filtered=term||tagFilter||languageFilter||readFilter
 modal(title,'<section id="overview53"><div class="tabs53"></div><div class="body53"></div></section>')
 const root=$('#overview53'),tabs=root.firstChild,body=root.lastChild
 function node(parent,tag,text,cls){
  const el=document.createElement(tag);if(cls)el.className=cls
  if(text!=null)el.textContent=text
  parent.append(el);return el
 }
 function action(parent,label,fn,cls){
  const el=node(parent,'button',label,cls);el.type='button';el.onclick=fn;return el
 }
 const stats=action(tabs,t('Tilastot','Statistics'),()=>overview())
 const list=action(tabs,t('Kirjalista','Book list')+' · '+fmt(total),()=>listing(items))
 function reset(tab){
  for(const el of [stats,list])el.setAttribute('aria-pressed',String(tab===el))
  body.replaceChildren();dialog.scrollTop=0
  if(filtered)node(body,'p',t('Rajattu näkymä · Hyllyn haku ja suodattimet ovat mukana.','Filtered view · Shelf search and filters apply.'),'note53')
  if(!total)node(body,'p',t('Tässä näkymässä ei ole kirjoja.','No books in this view.'))
  return total
 }
 const statuses=states()
 function listing(rows,label){
  if(!reset(list))return
  if(!rows.length){
   node(body,'h3',label);node(body,'p',t('Ei kirjoja tässä ryhmässä.','No books in this group.'))
   action(body,t('Näytä kaikki','Show all'),()=>listing(items),'wide');return
  }
  if(label){
   node(body,'h3',label+' · '+fmt(rows.length))
   action(body,t('Näytä kaikki','Show all'),()=>listing(items),'plain')
  }
  const input=node(body,'input');input.type='search'
  input.placeholder=t('Hae listasta','Search this list');input.setAttribute('aria-label',input.placeholder)
  const count=node(body,'small');count.role='status'
  const out=node(body,'div')
  function render(){
   const q=norm104(input.value),shown=q?rows.filter(b=>norm104([b.title,b.originalTitle,byline(b.author),b.series,b.isbn].join(' ')).includes(q)):rows
   out.replaceChildren();count.textContent=fmt(shown.length)+' / '+fmt(rows.length)
   let i=0
   function next(){
    const end=Math.min(i+50,shown.length)
    for(;i<end;i++){
     const b=shown[i],el=action(out,'',()=>{if(books.includes(b))show(b);else notice101(t('Avaa hylly uudelleen.','Reopen the shelf.'))},'entry53')
     node(el,'strong',b.title)
     node(el,'span',[byline(b.author),b.year,b.wish?t('Toive','Wish'):'',statuses[stateOf(b)],+b.pages>0?fmt(+b.pages)+t(' s.',' pp.'):''].filter(Boolean).join(' · '))
    }
    if(i<shown.length){
     const more=action(out,t('Näytä lisää','Show more'),()=>{more.remove();next()},'wide')
    }
   }
   next()
  }
  input.oninput=render;render()
 }
 function overview(){
  if(!reset(stats))return
  const read=items.filter(b=>stateOf(b)==='read')
  const hero=action(body,'',()=>listing(items),'hero53')
  node(hero,'strong',fmt(total)+t(total===1?' kirja':' kirjaa',total===1?' book':' books'))
  node(hero,'span',t('Luettu ','Read ')+fmt(read.length)+' / '+fmt(total)+' · '+pct(read.length))
  const progress=node(hero,'progress');progress.max=total;progress.value=read.length;progress.setAttribute('aria-label',t('Luettu','Read'))
  const grid=node(body,'div',null,'grid53')
  function metric(label,value,rows,hint){
   const el=action(grid,'',()=>listing(rows,label),'metric53')
   node(el,'span',label);node(el,'strong',value)
   if(hint)node(el,'small',hint)
  }
  const sum=(rows,fn)=>rows.reduce((n,b)=>n+fn(b),0)
  const coverage=rows=>fmt(rows.length)+' / '+fmt(total)+t(' kirjasta',' books')
  const owned=items.filter(b=>copiesOf(b)>0),pages=items.filter(b=>+b.pages>0),rated=items.filter(b=>+b.rating>0&&+b.rating<=5)
  metric(t('Omistettuja','Owned'),fmt(owned.length),owned,fmt(sum(owned,b=>+copiesOf(b)))+t(' kpl',' copies'))
  metric(t('Sivuja','Pages'),pages.length?fmt(sum(pages,b=>+b.pages)):'–',pages,coverage(pages))
  metric(t('Oma keskiarvo','My average'),rated.length?fmt(sum(rated,b=>+b.rating)/rated.length)+' / 5':'–',rated,coverage(rated))
  const print=owned.filter(b=>(b.format||'print')==='print'&&+b.d>0)
  const length=sum(print,b=>copiesOf(b)*b.d)
  metric(t('Hyllytilaa','Shelf space'),print.length?'≈ '+fmt(length/(imperial11()?304.8:1000))+(imperial11()?' ft':' m'):'–',print,t('Omat painetut','Owned print copies'))
  for(const [label,rows] of [[t('Toiveissa','Wishlist'),items.filter(b=>b.wish)],[t('Lainassa muilla','Lent out'),items.filter(b=>b.loan)]]){
   if(rows.length)metric(label,fmt(rows.length),rows)
  }
  function chart(title,pairs){
   node(body,'h3',title)
   const block=node(body,'div')
   const draw=([label,rows])=>{
    const row=action(block,'',()=>listing(rows,label),'bar53')
    node(row,'span',label);node(row,'b',fmt(rows.length)+' · '+pct(rows.length))
    row.style.setProperty('--share',rows.length/total*100+'%')
   }
   pairs.slice(0,5).forEach(draw)
   if(pairs.length>5){
    const more=action(block,t('Näytä kaikki','Show all')+' ('+pairs.length+')',()=>{more.remove();pairs.slice(5).forEach(draw)},'wide plain')
   }
  }
  chart(t('Lukutilanne','Reading status'),Object.entries(statuses).map(([key,label])=>[label,items.filter(b=>stateOf(b)===key)]))
  const unknown=t('Ei tietoa','Unknown')
  function group(label,fn){
   const map=new Map()
   for(const b of items){
    const name=String(fn(b)||'').trim()||unknown,key=name.toLocaleLowerCase(locale)
    if(!map.has(key))map.set(key,[name,[]])
    map.get(key)[1].push(b)
   }
   chart(label,[...map.values()].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],locale)))
  }
  const names=new Intl.DisplayNames([locale],{type:'language'}),languages=new Map()
  group(t('Kielet','Languages'),b=>{const code=langCode(b.language);try{if(code&&!languages.has(code))languages.set(code,names.of(code));return languages.get(code)}catch{return b.language}})
  group(t('Genret','Genres'),b=>b.genre)
  group(t('Kirjailijat','Authors'),b=>byline(b.author))
  group(t('Sarjat','Series'),b=>seriesLabel(b).series||t('Ei sarjatietoa','No series listed'))
  node(body,'p',t('Jokainen kirja lasketaan kerran. Sivumäärä ja keskiarvo perustuvat annettuihin tietoihin. Hyllytila huomioi kappalemäärät ja voi sisältää arvioituja mittoja.','Each entry counts once. Pages and ratings use available data. Shelf space includes multiple copies and may use estimated dimensions.'),'note53')
 }
 overview()
}
