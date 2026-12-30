// Private journal data lives in the versioned library, never the public catalog.
function entries992(b){
 return (Array.isArray(b.entries992)?b.entries992:[]).filter(r=>r&&typeof r.text==='string').map(r=>({
  quote:r.quote===true,spoiler:r.spoiler===true,text:r.text,where:typeof r.where==='string'?r.where:'',
  mood:typeof r.mood==='string'?r.mood:'',day:/^\d{4}-\d\d-\d\d$/.test(r.day)?r.day:today()
 }))
}
function notes992(b){
 return '<label><input type="checkbox" name="spoiler992" '+(b.spoiler?'checked':'')+'>'+t('Arvio sisältää juonipaljastuksia','Review contains spoilers')+'</label><details id="extras992"><summary>'+t('Lainaukset, muistiinpanot ja tunnelmat','Quotes, notes and moods')+'</summary><p>'+t('Yksityiset merkinnät tallentuvat päiväkirjan mukana.','Private entries are saved with the journal.')+'</p><div id="entries992"></div><button type="button" class="wide" id="new992">'+t('+ Lisää merkintä','+ Add entry')+'</button></details>'
}
function bind992(b){
 const root=$('#entries992')
 function append(r,fresh=false){
  const row=document.createElement('details')
  row.open=fresh
  row.innerHTML='<summary>'+esc(dateText(r.day))+' · '+(r.spoiler?t('Juonipaljastus','Spoiler'):r.quote?t('Lainaus','Quote'):t('Merkintä','Entry'))+'</summary>'+
   '<label>'+t('Tyyppi','Type')+'<select class="kind">'+options({note:t('Muistiinpano','Note'),quote:t('Lainaus','Quote')},r.quote?'quote':'note')+'</select></label>'+
   field('entryDay',t('Päivä','Date'),r.day,'date','required max="'+today()+'"')+
   field('entryWhere',t('Sivu, luku tai aikakohta','Page, chapter or time'),r.where)+
   '<label>'+t('Teksti','Text')+'<textarea>'+esc(r.text||'')+'</textarea></label>'+
   field('entryMood',t('Tunnelma','Mood'),r.mood,'text','maxlength="100" placeholder="'+t('esim. jännittävä','e.g. suspenseful')+'"')+
   '<label><input type="checkbox" '+(r.spoiler?'checked':'')+'>'+t('Sisältää juonipaljastuksia','Contains spoilers')+'</label><button type="button">'+t('Poista merkintä','Remove entry')+'</button>'
  row.querySelector('button').onclick=()=>row.remove()
  root.append(row)
  if(fresh)row.querySelector('select').focus()
 }
 entries992(b).forEach(r=>append(r))
 $('#new992').onclick=()=>append({day:today()},true)
 return ()=>Array.from(root.children,row=>{
  const get=q=>row.querySelector(q)
  return {quote:get('select').value==='quote',day:get('[name=entryDay]').value,where:get('[name=entryWhere]').value.trim(),text:get('textarea').value.trim(),mood:get('[name=entryMood]').value.trim(),spoiler:get('[type=checkbox]').checked}
 }).filter(r=>r.text||r.mood||r.where)
}
function private992(b){
 const rows=entries992(b)
 if(!rows.length)return ''
 return '<details><summary>'+t('Omat merkinnät','My entries')+' · '+rows.length+'</summary>'+rows.map(r=>{
  const content='<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc([r.where,r.mood].filter(Boolean).join(' · '))+'\n'+esc(r.quote?'“'+r.text+'”':r.text)+'</p>'
  return '<small>'+esc(dateText(r.day))+'</small>'+(r.spoiler?'<details><summary>'+t('Näytä juonipaljastus','Reveal spoiler')+'</summary>'+content+'</details>':content)
 }).join('')+'</details>'
}
function books992(){return books.filter(b=>!b.nook&&!b.decor&&!b.decoration)}
function authors992(){
 const all=books992(),years=all.flatMap(b=>logs(b).map(r=>r.end.slice(0,4))).filter(y=>/^\d{4}$/.test(y))
 modal(t('Kirjailijatilastot','Author statistics'),'<select id="year992" aria-label="'+t('Vuosi','Year')+'"><option value="">'+t('Kaikki vuodet','All years')+'</option>'+[...new Set(years)].sort().reverse().map(y=>'<option>'+y+'</option>').join('')+'</select><p>'+t('Päätekijä · lukukerrat, myös uudelleenluvut · valmistuneiden kirjojen tunnetut sivut ilman äänikirjoja · oma keskiarvo eri kirjoista.','Primary author · completions including rereads · known pages excluding audio · your average across rated books.')+'</p><div id="list992"></div>')
 const el=$('#year992')
 el.onchange=()=>{
  const groups=new Map()
  for(const b of all){
   const n=logs(b).filter(x=>!el.value||x.end.startsWith(el.value+'-')).length
   if(!n)continue
   const name=byline(b.author)||t('Tuntematon','Unknown'),key=name.toLowerCase()
   if(!groups.has(key))groups.set(key,{name,n:0,p:0,count:0,stars:0,items:[]})
   const g=groups.get(key)
   g.n+=n;g.items.push(b)
   if(b.format!=='audio'&&+b.pages>0)g.p+=n*b.pages
   if(+b.rating>0){g.stars+=+b.rating;g.count++}
  }
  $('#list992').innerHTML=[...groups.values()].sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name)).map(g=>'<details><summary>'+esc(g.name)+' · '+g.n+'</summary><p>'+g.items.length+t(' kirjaa',' books')+' · '+g.p+t(' s.',' pp.')+' · '+svg104('star',true)+' '+(g.count?fmt989(Math.round(g.stars/g.count*100)/100):'–')+'</p>'+g.items.map(b=>btn('show'+b.id,esc(b.title),'result')).join('')+'</details>').join('')||t('Ei lukukertoja','No completed reads')
 }
 el.onchange()
}
function draw992(){
 const list=books992().filter(b=>!b.wish&&stateOf(b)==='unread'&&!logs(b).length)
 modal(t('Arvo seuraava kirja','Pick my next book'),'<p>'+t('Lukemattomia omassa kirjastossa','Unread in your library')+' · '+list.length+'</p><div id="pick992" aria-live="polite"></div><button class="wide" id="reroll992">'+t('Arvo uudelleen','Pick again')+'</button>')
 const again=$('#reroll992')
 again.hidden=list.length<2
 let last
 again.onclick=()=>{
  const pool=list.filter(b=>b!==last)
  last=pool[Math.floor(Math.random()*pool.length)]
  $('#pick992').innerHTML=last?'<h2>'+esc(last.title)+'</h2><p>'+esc(byline(last.author))+'</p>'+btn('show'+last.id,t('Avaa kirja','Open book'),'primary wide'):t('Ei lukemattomia kirjoja.','No unread books.')
 }
 again.onclick()
}
function budget992(){
 const purchases=books992().filter(b=>!b.wish&&b.acquisition==='purchase')
 const now=today().slice(0,4),plans=rooms[0].budgets992||{}
 const years=[...new Set([now,String(+now+1),...Object.keys(plans),...purchases.map(b=>String(b.acquired||'').slice(0,4))])].filter(y=>/^\d{4}$/.test(y)).sort().reverse()
 modal(t('Kirjabudjetti','Book budget'),'<label>'+t('Vuosi','Year')+'<select id="budgetYear">'+years.map(y=>'<option '+(y===now?'selected':'')+'>'+y+'</option>').join('')+'</select></label><div id="budget992"></div>')
 const year=$('#budgetYear')
 year.onchange=()=>{
  const y=year.value,plan=plans[y],currency=currencies11.includes(plan?.currency)?plan.currency:cur11(),price=n=>price11(n,currency)
  const rows=purchases.filter(b=>String(b.acquired||'').startsWith(y+'-')),missing=purchases.filter(b=>!b.acquired)
  const rates=rates11().rates
  let sum=0
  const lines=rows.map(b=>{
   const from=b.paidCurrency||'EUR',v=hasPrice987(b.paid)?+b.paid*(from===currency?1:rates[currency]/rates[from]):NaN
   if(!Number.isFinite(v)){missing.push(b);return ''}
   sum+=v
   return btn('show'+b.id,esc(b.title)+' · '+price(v),'result')
  }).join('')
  const limit=+plan?.amount||0
  sum=Math.round(sum*100)/100
  $('#budget992').innerHTML='<h3>'+t('Käytetty','Spent')+' · '+price(sum)+'</h3>'+
   (limit?'<progress style="width:100%" max="'+limit+'" value="'+Math.min(sum,limit)+'"></progress><p>'+(sum>limit?t('Ylitys','Over budget'):t('Jäljellä','Remaining'))+' · '+price(Math.abs(limit-sum))+'</p>':'')+
   '<form id="budgetForm">'+field('amount',t('Vuosibudjetti','Annual budget')+' · '+currency,limit||'','number','min="0" step="0.01"')+'<button class="primary wide">'+t('Tallenna budjetti','Save budget')+'</button></form><p>'+t('Nolla poistaa tavoitteen. Mukana ovat ostot hankintapäivän ja maksetun hinnan mukaan. Muunnos käyttää tallennettuja viitekursseja.','Zero removes the target. Purchases use acquisition date, actual price and saved exchange rates.')+'</p>'+
   (missing.length?'<details><summary>'+t('Puuttuva päivä, hinta tai kurssi','Missing date, price or rate')+' · '+missing.length+'</summary>'+missing.map(b=>btn('show'+b.id,esc(b.title),'result')).join('')+'</details>':'')+lines
  $('#budgetForm').onsubmit=e=>{
   e.preventDefault()
   const amount=+e.target.elements.amount.value,next={...plans}
   if(amount)next[y]={amount,currency};else delete next[y]
   save(books,page,rooms.map((r,i)=>i?r:{...r,budgets992:next}))
  }
 }
 year.onchange()
}
