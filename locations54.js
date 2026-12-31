strokes104.location54='M12 22S4.5 14.4 4.5 9.5a7.5 7.5 0 1 1 15 0C19.5 14.4 12 22 12 22ZM15 9.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
const keys54=['placeRoom','placeCase','placeLevel']
const labels54=()=>[t('Huone','Room'),t('Kirjahylly','Bookcase'),t('Taso','Level')]
const val54=(b,k)=>String(b[k]??'').trim()
const eligible54=b=>!b.nook&&!b.decor&&!b.decoration&&(invEligible(b)||keys54.some(k=>val54(b,k)))
const order54=(a,b)=>a.localeCompare(b,en?'en':'fi',{numeric:true,sensitivity:'base'})
const names54=(items,k)=>[...new Set(items.map(b=>val54(b,k)).filter(Boolean))].sort(order54)
function el54(parent,tag,text,cls){
 const node=document.createElement(tag);if(cls)node.className=cls
 if(text!=null)node.textContent=text
 parent.append(node);return node
}
function hints54(root){
 const pool=books.filter(eligible54)
 const inputs=keys54.map(k=>root.querySelector('input[name="'+k+'"]'))
 if(inputs.some(x=>!x))return
 inputs.forEach((input,i)=>{
  const list=el54(root,'datalist')
  list.id=root.id+'-loc-'+i;input.setAttribute('list',list.id)
  input.autocomplete='off'
  const fill=()=>{
   const limit=pool.filter(b=>inputs.slice(0,i).every((x,j)=>!x.value.trim()||val54(b,keys54[j])===x.value.trim()))
   list.replaceChildren(...names54(limit,keys54[i]).map(v=>new Option(v,v)))
  }
  input.addEventListener('focus',fill)
  fill()
 })
}
function locations54(){
 const base=books,owner=uid,all=books.filter(eligible54),chosen=new Set()
 const missing=t('Sijainti puuttuu','No location')
 modal(t('Kirjojen sijainnit','Book locations'),'<section id="locations54"></section>')
 const root=$('#locations54')
 const search=el54(root,'input');search.type='search';search.placeholder=t('Kirja, tekijä, ISBN tai sijainti','Title, author, ISBN or location');search.setAttribute('aria-label',search.placeholder)
 const selects=el54(root,'div',null,'selectors54')
 const state=el54(selects,'select');state.setAttribute('aria-label',t('Sijaintitiedot','Location details'))
 for(const [id,title] of [['',t('Kaikki','All')],['none',missing],['some',t('Osittainen','Partial')],['full',t('Täydellinen','Complete')]])state.add(new Option(title,id))
 const boxes=labels54().map((name,i)=>{
  const sel=el54(selects,'select');sel.setAttribute('aria-label',name)
  sel.onchange=()=>{fill(i+1);render()};return sel
 })
 function fill(start){
  let pool=all
  boxes.forEach((sel,i)=>{
   const key=keys54[i]
   if(i>=start)sel.replaceChildren(new Option(labels54()[i],''),...names54(pool,key).map(v=>new Option(v,v)))
   if(sel.value)pool=pool.filter(b=>val54(b,key)===sel.value)
  })
 }
 fill(0)
 const stats=el54(root,'p');stats.role='status'
 const actions=el54(root,'div',null,'pick54')
 let matches=[]
 const toggle=button104(actions,t('Valitse osumat','Select matches'),()=>{matches.forEach(b=>chosen.add(b));render()},'plain')
 button104(actions,t('Tyhjennä valinta','Clear selection'),()=>{chosen.clear();render()},'plain')
 const apply=el54(root,'button','','wide primary')
 apply.onclick=()=>{if(base===books&&owner===uid&&chosen.size)move54([...chosen]);else notice101(t('Avaa sijainnit uudelleen.','Reopen locations.'))}
 const out=el54(root,'div')
 const index=all.map(b=>({b,text:norm104([b.title,byline(b.author),b.isbn,b.series,...keys54.map(k=>val54(b,k))].join(' ')),n:keys54.filter(k=>val54(b,k)).length}))
 index.sort((a,b)=>{for(const k of [...keys54,'title']){const d=order54(val54(a.b,k),val54(b.b,k));if(d)return d}return 0})
 function count(){
  const hidden=chosen.size-matches.filter(b=>chosen.has(b)).length
  apply.disabled=!chosen.size
  apply.textContent=t('Muuta sijaintia','Change location')+' · '+chosen.size+(hidden?t(' (rajauksen ulkopuolella ',' (outside filter ')+hidden+')':'')
 }
 function render(){
  const words=norm104(search.value).split(/\s+/).filter(Boolean)
  matches=index.filter(({b,text,n})=>(!state.value||state.value===(n===0?'none':n===3?'full':'some'))&&boxes.every((s,i)=>!s.value||s.value===val54(b,keys54[i]))&&words.every(w=>text.includes(w))).map(x=>x.b)
  stats.textContent=t('Kirjoja ','Books ')+matches.length+' / '+all.length+' · '+t('Ilman sijaintia ','Unplaced ')+matches.filter(b=>!invName(b)).length
  count();toggle.disabled=!matches.length;out.replaceChildren()
  if(!matches.length)el54(out,'p',t('Ei osumia. Kokeile toista rajausta.','No matches. Try another filter.'))
  let i=0,last=''
  function next(){
   const end=Math.min(matches.length,i+40)
   for(;i<end;i++){
    const b=matches[i],path=keys54.map(k=>val54(b,k)||'–').join(' › '),loc=invName(b)?path:missing
    if(loc!==last){last=loc;el54(out,'h3',loc)}
    const row=el54(out,'div',null,'row54')
    const check=el54(row,'input');check.type='checkbox';check.checked=chosen.has(b);check.setAttribute('aria-label',t('Valitse ','Select ')+b.title)
    check.onchange=()=>{check.checked?chosen.add(b):chosen.delete(b);count()}
    const card=el54(row,'button',b.title,'plain')
    el54(card,'small',[byline(b.author),b.isbn,b.loan?t('Lainassa','Lent out'):''].filter(Boolean).join(' · '))
    card.onclick=()=>{if(books.includes(b))show(b)}
   }
   if(i<matches.length){const more=button104(out,t('Näytä lisää','Show more'),()=>{more.remove();next()},'wide')}
  }
  next()
 }
 search.oninput=state.onchange=render;render()
}
function move54(selected){
 const base=books,owner=uid,items=selected.filter(b=>books.includes(b)&&eligible54(b))
 if(!items.length)return
 const chosen=new Set(items),labels=labels54()
 modal(t('Fyysinen sijainti','Physical location'),'<form id="move54"></form>')
 const form=$('#move54')
 el54(form,'strong',items.length+' / '+selected.length+t(' valittua kirjaa',' selected books'))
 if(items.length!==selected.length)el54(form,'p',t('Sijainnittomat toiveet, digikirjat ja muut kuin omat painetut kirjat ohitetaan.','Unplaced wishes, digital books and other non-owned print items are skipped.'))
 el54(form,'small',t('Yksi sijainti painosta kohti. Muutos koskee kaikkia kappaleita. Virtuaalihyllyt säilyvät.','One location per edition, shared by all copies. Virtual shelves stay unchanged.'))
 const presets=new Map()
 for(const b of books.filter(eligible54))if(invName(b))presets.set(JSON.stringify(keys54.map(k=>val54(b,k))),b)
 const preset=el54(form,'select');preset.setAttribute('aria-label',t('Käytössä oleva sijainti','Existing location'))
 preset.add(new Option(t('Valitse käytössä oleva sijainti…','Choose an existing location…'),''))
 for(const [key,b] of [...presets].sort((a,b)=>order54(invName(a[1]),invName(b[1]))))preset.add(new Option(JSON.parse(key).map(v=>v||'–').join(' › '),key))
 const inputs=keys54.map((k,i)=>{
  const values=new Set(items.map(b=>val54(b,k)))
  const input=el54(el54(form,'label',labels[i]),'input')
  input.name=k;input.maxLength=80;input.value=values.size===1?[...values][0]:''
  input.placeholder=values.size===1?'':t('Eri arvoja · säilytä','Mixed · keep')
  input.oninput=()=>{input.dataset.changed='1';preset.value='';preview()}
  return input
 })
 hints54(form)
 function set(values){inputs.forEach((x,i)=>{x.value=values[i];x.dataset.changed='1'});preview()}
 preset.onchange=()=>{if(preset.value)set(JSON.parse(preset.value))}
 button104(form,t('Tyhjennä sijainti','Clear location'),()=>{preset.value='';set(['','',''])},'plain')
 const summary=el54(form,'details'),head=el54(summary,'summary'),list=el54(summary,'div')
 const submit=el54(form,'button',t('Tallenna sijainti','Save location'),'primary wide');submit.type='submit'
 let changes
 function preview(){
  const patch=Object.fromEntries(inputs.filter(x=>x.dataset.changed).map(x=>[x.name,x.value.trim()]))
  changes=items.filter(b=>Object.entries(patch).some(([k,v])=>val54(b,k)!==v))
  list.replaceChildren();head.textContent=t('Tarkista muutokset','Review changes')+' · '+changes.length
  if(summary.open)for(const b of changes)el54(list,'p',b.title+' · '+(invName(b)||'–')+' → '+(invName({...b,...patch})||'–'))
  submit.disabled=!changes.length
  return patch
 }
 summary.ontoggle=preview;preview()
 form.onsubmit=async e=>{
  e.preventDefault()
  const patch=preview()
  if(!changes.length||saving)return
  if((items.length>1||Object.values(patch).includes(''))&&!await confirm101(t('Päivitetäänkö sijainti? Kirjoja: ','Update location? Books: ')+changes.length))return
  if(base!==books||owner!==uid||!form.isConnected||!dialog.open)return
  submit.disabled=true
  try{
   if(await save(books.map(b=>chosen.has(b)?{...b,...patch}:b),page)){
    exit52();toast993(t('Sijainti päivitetty · ','Location updated · ')+changes.length)
   }
  }finally{submit.disabled=false}
 }
}
