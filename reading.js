// Dated activity is optional. Allocate only unlogged pages to a completion.
const date99=d=>new Date(d).toISOString().slice(0,10)
const shift99=(d,n)=>date99(Date.parse(d)+86400000*n)
const amount99=n=>fmt989(Math.round(n*10)/10)
function days99(list=books){
 const days=new Map()
 for(const b of list){
  if(b.nook)continue
  function add(day,p,m,a,done=0,paired=false){
   if(!/^\d{4}-\d\d-\d\d$/.test(day)||day>today())return
   if(!days.has(day))days.set(day,{p:0,m:0,a:0,done:0,paired:0,time:0,titles:new Set()})
   const x=days.get(day)
   x.p+=p;x.m+=m;x.a+=a;x.done+=done;x.titles.add(b.title)
   if(paired&&p&&m){x.paired+=p;x.time+=m}
  }
  let used=0
  const rows=[...(b.activity99||[]),...logs(b).filter(x=>x.end).map(x=>({day:x.end,end:true,start:x.start}))]
  rows.sort((a,b)=>a.day.localeCompare(b.day)||Number(!!a.end)-Number(!!b.end))
  for(const r of rows){
   if(r.end){
    add(r.day,b.format==='audio'?0:Math.max(0,(+b.pages||0)-used),0,0,1)
    used=0
   }else{
    used+=r.pages
    add(r.day,r.pages,r.minutes,r.audio,0,true)
   }
  }
 }
 return days
}
function totals99(days,prefix){
 const sum={p:0,m:0,a:0,done:0,paired:0,time:0,days:0,longest:0}
 let prev='',run=0
 for(const d of [...days.keys()].sort()){
  if(!d.startsWith(prefix))continue
  for(const k of ['p','m','a','done','paired','time'])sum[k]+=days.get(d)[k]
  sum.days++;run=prev&&shift99(prev,1)===d?run+1:1;prev=d
  sum.longest=Math.max(sum.longest,run)
 }
 return sum
}
function years99(){
 return [...Object.keys(rooms[0].targets99||{}),...Object.keys(rooms[0].goals||{}),...books.flatMap(b=>(b.activity99||[]).map(r=>r.day.slice(0,4)))].map(Number)
}
function logPanel99(b){
 const audio=b.format==='audio'
 return '<details id="entry99"><summary>'+t('Kirjaa lukutuokio','Log a session')+'</summary><p>'+t('Valitse päivä ja lisää halutessasi aika. Tallenna lopuksi päiväkirja.','Choose the date and optionally enter time. Save the journal when done.')+'</p>'+
 field('day99',t('Päivä','Date'),today(),'date','max="'+today()+'" min="1000-01-01" required')+
 (audio?field('h99',t('Kuuntelutunnit','Listening hours'),'','number','min="0" max="24"'):(b.format==='ebook'?'':'<label><input type="checkbox" name="manual116"> '+t('Kirjaa määrä käsin tai korjaa lukukohtaa','Enter count manually or correct position')+'</label>')+field('p99',t('Luettuja sivuja','Pages this session'),'','number','min="0" max="'+(+b.pages||99999)+'"'))+
 field('m99',t('Minuutit','Minutes'),'','number','min="0" max="'+(audio?59:1440)+'"')+
 '<button type="button" class="wide" id="clock99">'+t('Käynnistä ajastin','Start timer')+'</button><small>'+t('Pysäytä ennen tallennusta. Ajastin toimii niin kauan kuin päiväkirja on auki.','Stop before saving. Keep the journal open.')+'</small><div id="rows99"></div></details>'
}
function bind99(b,f,restart){
 const list=[...(b.activity99||[])],audio=b.format==='audio',clock=$('#clock99'),box=$('#rows99'),e=f.elements
 const base=restart||b.read?0:Number(b.position)||0
 const automatic=()=>e.position&&!e.position.disabled&&!e.manual116.checked
 const delta=()=>Math.max(0,+e.position.value-base)
 if(e.position){
  const preview=f.preview116=()=>{
   const auto=automatic()
   e.p99.disabled=e.p99.parentElement.hidden=!!auto
   document.getElementById('delta116').textContent=auto?
    (e.position.value!==''&&+e.position.value<base?t('Lukukohdan korjaus. Ei uusia sivuja.','Position correction. No new pages.'):
    t('Edellinen sivu ','Previous page ')+base+t(' · Tuokioon +',' · Session +')+delta()+t(' s.',' pp.')):
    e.manual116.checked?t('Vain käsin annettu määrä kirjataan.','Only the manual count is logged.'):''
  }
  e.position.oninput=e.manual116.onchange=preview
 }
 function paint(){
  box.innerHTML=list.map((r,i)=>'<div class="row"><small>'+esc(dateText(r.day))+' · '+(r.pages?r.pages+t(' s. · ',' pp. · '):'')+(r.minutes+r.audio)+' min</small><button type="button" data-remove="'+i+'">'+t('Poista','Remove')+'</button></div>').reverse().join('')
 }
 paint()
 box.onclick=event=>{const i=event.target.dataset.remove;if(i!=null){list.splice(+i,1);paint()}}
 let start=0,timer,elapsed=0,shown=0,shownMinutes=0
 clock.onclick=()=>{
  if(start){
   clearInterval(timer)
   const prior=+e.m99.value+(audio?60*e.h99.value:0)
   if(prior!==shown){elapsed=0;shownMinutes=0}
   elapsed+=Date.now()-start
   const n=prior-shownMinutes+Math.ceil(elapsed/60000)
   shown=n;shownMinutes=Math.ceil(elapsed/60000)
   if(audio)e.h99.value=Math.floor(n/60)
   e.m99.value=audio?n%60:n;start=0;clock.textContent=t('Jatka ajastinta','Resume timer')
  }else{
   start=Date.now()
   const tick=()=>{
    if(!clock.isConnected||!dialog.open){clearInterval(timer);return}
    const s=Math.floor((Date.now()-start)/1000)
    clock.textContent=t('Pysäytä','Stop')+' · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
   }
   tick();timer=setInterval(tick,1000)
  }
 }
 return ()=>{
  if(start){clock.click();if(!f.reportValidity())return}
  const pages=automatic()?delta():+e.p99?.value||0,n=+e.m99.value+(audio?60*e.h99.value:0)
  if(n>1440){notice101(t('Enintään 24 tuntia.','Maximum 24 hours.'));return}
  const day=e.day99.value
  return pages||n?[...list,{day,pages,minutes:audio?0:n,audio:audio?n:0}]:list
 }
}
function targets99(y){
 const prev=rooms[0].targets99?.[y]||{}
 modal(t('Lukutavoitteet','Reading goals')+' · '+y,'<form id="targets99">'+
 field('count',t('Loppuun luettuja kirjoja','Completed books'),rooms[0].goals?.[y]||'','number','min="0" max="9999"')+
 field('pages',t('Sivuja vuodessa','Pages per year'),prev.pages||'','number','min="0" max="9999999"')+
 field('hours',t('Kuuntelutunteja vuodessa','Listening hours per year'),prev.hours||'','number','min="0" max="8784" step="0.1"')+
 field('daily',t('Lukemista tai kuuntelua, min/päivä','Reading or listening, min/day'),prev.daily||'','number','min="0" max="1440"')+
 '<p>'+t('Tyhjä tai nolla poistaa tavoitteen.','Leave blank or enter zero to remove a goal.')+'</p><button class="primary wide">'+t('Tallenna','Save')+'</button></form>')
 $('#targets99').onsubmit=event=>{
  event.preventDefault()
  const e=event.target.elements
  year989=+y
  save(books,page,rooms.map((r,i)=>i?r:{...r,goals:{...r.goals,[y]:+e.count.value},targets99:{...r.targets99,[y]:{pages:+e.pages.value,hours:+e.hours.value,daily:+e.daily.value}}}))
 }
}
function overview99(y){
 const days=days99(),s=totals99(days,String(y)),g=rooms[0].targets99?.[y]||{},now=today(),current=+now.slice(0,4)===y
 const elapsed=current?1+(Date.parse(now)-Date.parse(y+'-01-01'))/86400000:0
 const length=(Date.parse((y+1)+'-01-01')-Date.parse(y+'-01-01'))/86400000
 let streak=0
 if(current)for(let d=days.has(now)?now:shift99(now,-1);days.has(d);d=shift99(d,-1))streak++
 function progress(n,target,label,unit){
  if(!target)return ''
  const left=target-n
  return '<p><b>'+label+' · '+fmt989(n)+' / '+fmt989(target)+'</b><progress style="width:100%" value="'+Math.min(n,target)+'" max="'+target+'"></progress><small>'+
   (left<=0?t('Tavoite saavutettu','Goal met'):current?t('Ennuste ','Forecast ')+amount99(n*length/elapsed)+' · '+t('tarvitaan ','needed ')+fmt989(Math.ceil(left/(length-elapsed+1)*100)/100)+' '+unit+t('/päivä','/day'):t('Jäljellä ','Remaining ')+fmt989(left))+'</small></p>'
 }
 const daily=[...days].filter(([d,r])=>d.startsWith(y+'-')&&r.m+r.a>=g.daily).length
 const hit=days.get(now)
 return '<section class="year99"><h3>'+t('Lukukalenteri','Reading calendar')+'</h3><div class="tiles99">'+
 [[s.p,t('sivua','pages')],[amount99(s.a/60),t('kuuntelutuntia','hours listened')],[s.time?amount99(60*s.paired/s.time):'–',t('sivua tunnissa','pages per hour')],[s.days,t('lukupäivää','active days')]].map(([v,k])=>'<div><strong>'+v+'</strong><small>'+k+'</small></div>').join('')+'</div><p>'+
 (current?t('Nykyinen putki ','Current streak ')+streak+' · ':'')+t('Vuoden pisin ','Year best ')+s.longest+t(' pv',' days')+'</p>'+
 progress(s.done,+rooms[0].goals?.[y],t('Kirjat','Books'),t('kirjaa','books'))+
 progress(s.p,g.pages,t('Sivut','Pages'),t('s.','pp.'))+progress(s.a,g.hours*60,t('Kuuntelu (min)','Listening (min)'),'min')+
 (g.daily?'<p>'+t('Päivätavoite','Daily goal')+' · '+(current?((hit?.m||0)+(hit?.a||0))+' / ':'')+g.daily+' min · '+daily+t(' päivänä saavutettu',' days met')+'</p>':'')+
 btn('calendar99',t('Avaa kalenteri ja vertailut','Calendar and comparisons'),'primary wide')+
 '<small>'+t('Sivut sisältävät keskeneräisten kirjojen kirjaukset. Puuttuvat sivut lasketaan valmistumispäivälle. Nopeus perustuu yhdessä kirjattuihin sivuihin ja minuutteihin.','Includes unfinished books. Remaining pages count on completion. Speed uses paired pages and minutes.')+'</small></section>'
}
function calendar99(y){
 const days=days99(),locale=en?'en-GB':'fi-FI',pop=[...days.keys()].sort().filter(d=>d.startsWith(y+'-'))
 let m=y===+today().slice(0,4)?+today().slice(5,7):+(pop.at(-1)?.slice(5,7)||1)
 const pad=n=>String(n).padStart(2,'0')
 modal(t('Lukukalenteri','Reading calendar')+' · '+y,'<div id="cal99"></div>')
 const root=$('#cal99')
  const brief=d=>d.p+t(' s.',' pp.')+' · '+d.m+t(' min lukua',' min reading')+' · '+d.a+t(' min kuuntelua',' min listening')+' · '+d.done+t(' valmista',' finished')
 function drawMonth(){
  const key=y+'-'+pad(m),first=key+'-01',offset=(new Date(first).getUTCDay()+6)%7
  const label=i=>new Date(Date.UTC(y,i-1,1)).toLocaleString(locale,{month:'short',timeZone:'UTC'})
  const total=d=>d.m+d.a
  const row=(name,d)=>'<tr><th>'+name+'</th><td>'+d.done+'</td><td>'+d.p+'</td><td>'+amount99(d.a/60)+'</td><td>'+d.days+'</td></tr>'
  let cells=''
  for(let i=1;i<=new Date(Date.UTC(y,m,0)).getUTCDate();i++){
   const k=key+'-'+pad(i),d=days.get(k)
   cells+='<button type="button" class="tone'+(!d?0:total(d)>=60||d.p>=50?3:total(d)>=20||d.p>=15?2:1)+'" data-day="'+k+'" '+(!d?'disabled':'')+' aria-label="'+dateText(k)+(d?' · '+brief(d):'')+'">'+i+'</button>'
  }
  root.innerHTML='<div class="months99">'+Array.from({length:12},(_,i)=>'<button data-month="'+(i+1)+'" aria-pressed="'+(m===i+1)+'">'+label(i+1)+'</button>').join('')+'</div><div class="days99">'+
   (en?'Mo Tu We Th Fr Sa Su':'Ma Ti Ke To Pe La Su').split(' ').map(n=>'<small>'+n+'</small>').join('')+'<i></i>'.repeat(offset)+cells+'</div><small>'+
   t('Tummempi väri tarkoittaa enemmän sivuja tai minuutteja. Valitse lukupäivä.','Darker means more pages or minutes. Select an active day.')+'</small><p id="one99" aria-live="polite">'+brief(totals99(days,key))+'</p>'+
   '<h3>'+t('Vertailu','Comparison')+'</h3><table style="width:100%;text-align:right;font-size:.88rem"><thead><tr><th></th><th>'+t('Kirjat','Books')+'</th><th>'+t('Sivut','Pages')+'</th><th>'+t('Ääni h','Audio h')+'</th><th>'+t('Päivät','Days')+'</th></tr></thead><tbody>'+
   [y,y-1].map(v=>row(label(m)+' '+v,totals99(days,v+'-'+pad(m)))).join('')+[y,y-1].map(v=>row(v,totals99(days,String(v)))).join('')+'</tbody></table>'+
   '<details><summary>'+t('Kaikki kuukaudet','All months')+'</summary><table style="width:100%;text-align:right">'+Array.from({length:12},(_,i)=>row(label(i+1),totals99(days,y+'-'+pad(i+1)))).join('')+'</table></details>'
 }
 root.onclick=e=>{
  const {month,day}=e.target.dataset
  if(month){m=+month;drawMonth()}
  if(day){
   const d=days.get(day)
   $('#one99').textContent=dateText(day)+' · '+brief(d)+' — '+[...d.titles].join(', ')
   root.querySelectorAll('[data-day]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.day===day)))
  }
 }
 drawMonth()
}
