// Score lines, not raw string length. Keep short lines when supported by neighbours.
function clean993(data){
 const rows=(data.lines?.length?data.lines:(data.text||'').split('\n').map(text=>({text,confidence:70}))).map(l=>{
  let text=l.text.trim().replace(/^[*•~|]+\s*/,'').replace(/^["“”]\s*(?=\p{Lu})/u,x=>/["”]$/.test(l.text.trim())?x:'')
  const good=text.match(/\p{L}{2,}/gu)||[],letters=good.join('').length
  const confidence=l.confidence??60
  const real=letters>=4&&letters>=text.replace(/\s/g,'').length*.6&&(confidence>=43||letters>=13&&confidence>=28)
  return {text,real,confidence,letters,box:l.bbox}
 })
 const kept=rows.filter((r,i)=>r.real||r.confidence>=65&&/\p{L}/u.test(r.text)&&/^[\p{L}\d.,!? -]+$/u.test(r.text)&&(rows[i-1]?.real||rows[i+1]?.real))
 // Line boxes overlap on tilted photos. Measure baseline spacing instead.
 const steps=kept.slice(1).map((r,i)=>r.box?.y1-kept[i].box?.y1).filter(x=>x>0).sort((a,b)=>a-b)
 const pitch=steps.length>=4?steps[Math.floor((steps.length-1)/2)]:0
 const lines=kept.map((r,i)=>{
  const prev=kept[i-1],a=prev?.box,b=r.box
  const gap=a&&b&&(b.y0-a.y1>1.8*(a.y1-a.y0)||pitch&&b.y1-a.y1>pitch*1.48&&b.y0>a.y1&&/[.!?…”»"]$/u.test(prev.text))
  return (gap?'\n':'')+r.text
 })
 return {lines,text:lines.join('\n'),score:kept.reduce((n,r)=>n+(r.confidence-30)*r.letters,0),boxes:kept.filter(r=>r.real&&r.box).map(r=>r.box)}
}
async function read993(worker,canvas,first,live,crop){
 const candidates=[clean993(first)]
 async function pass(box,mode){
  if(!live())return
  const {x,y,w,h}=box,pad=30,c=document.createElement('canvas'),s=Math.min(2.4,2200/Math.max(w,h))
  c.width=w*s+pad*2;c.height=h*s+pad*2
  const g=c.getContext('2d')
  g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
  g.drawImage(canvas,x,y,w,h,pad,pad,c.width-pad*2,c.height-pad*2)
  const im=g.getImageData(pad,pad,c.width-pad*2,c.height-pad*2),d=im.data
  let sum=0
  for(let i=0;i<d.length;i+=4)sum+=d[i+1]
  const dark=sum*4/d.length<128
  for(let i=0;i<d.length;i+=4){
   const gray=(d[i]+2*d[i+1]+d[i+2])/4
   d[i]=d[i+1]=d[i+2]=((dark?255-gray:gray)-128)*1.65+128
  }
  g.putImageData(im,pad,pad)
  await worker.setParameters({tessedit_pageseg_mode:mode})
  candidates.push(clean993((await worker.recognize(c)).data))
 }
 const w=canvas.width,h=canvas.height
 await pass({x:0,y:0,w,h},crop?'6':'11')
 const best=()=>candidates.reduce((a,b)=>a.score>=b.score?a:b)
 const boxes=candidates[0].boxes
 if(!crop&&boxes.length&&live()){
  const x=Math.max(0,Math.min(...boxes.map(b=>b.x0))-w*.045),y=Math.max(0,Math.min(...boxes.map(b=>b.y0))-h*.02)
  const width=Math.min(w,Math.max(...boxes.map(b=>b.x1))+w*.045)-x,height=Math.min(h,Math.max(...boxes.map(b=>b.y1))+h*.02)-y
  if(height<h*.8)await pass({x,y,w:width,h:height},'6')
 }
 const chosen=candidates[0].score>=best().score*.96?candidates[0]:best()
 // A single intact heading can beat several overlapping fragments.
 const key=s=>s.toLowerCase().replace(/[^\p{L}]/gu,'')
 for(const {lines} of candidates){
  const title=lines[0]?.trim(),anchor=key(lines[1]||'')
  if(!title||!/^\p{Lu}[\p{Lu}\d .,!?–—:'’-]{7,}$/u.test(title)||anchor.length<15)continue
  const start=chosen.lines.findIndex(s=>key(s)===anchor)
  if(start<0||start>8)continue
  const prefix=key(chosen.lines.slice(0,start).join(''))
  if(prefix&&!prefix.includes(key(title).slice(-6))&&!prefix.includes(key(title).slice(0,6)))continue
  return title+'\n\n'+chosen.lines.slice(start).join('\n').trim()
 }
 return chosen.text
}
let picker993=null
function pick993(input){
 const token=picker993={}
 const finish=()=>{if(token===picker993)picker993=null}
 const resume=()=>setTimeout(finish,850)
 window.addEventListener('focus',resume,{once:true})
 input.addEventListener('cancel',resume,{once:true})
 input.addEventListener('change',resume,{once:true})
 setTimeout(finish,120000)
 input.click()
}
function toast993(text){
 const note=document.createElement('div')
 note.setAttribute('role','status');note.textContent=text
 note.style.cssText='position:fixed;bottom:15%;left:10%;width:80%;background:#133d34;color:white;text-align:center;padding:12px;border-radius:14px;z-index:9999;pointer-events:none'
 ;(dialog.open?dialog:document.body).append(note)
 setTimeout(()=>note.remove(),2600)
}
const draftKey993=()=> 'ko993:'+ (uid||'demo')+':'
function draft993(form,b,images,restore){
 const key=draftKey993()+b.id,owner=uid
 const inputs=()=>Array.from(form.elements).filter(el=>el.name&&el.type!=='file'&&el.type!=='button')
 const saveDraft=()=>{
  if(!form.isConnected||!dialog.open||owner!==uid||form.done993)return
  const values=inputs().map(x=>[x.name,x.value,x.checked])
  const data={values,base:books.some(x=>x.id===b.id)?{id:b.id,title:b.title}:b,existing:books.some(x=>x.id===b.id),pending:images.pending,meta:images.meta,removed:[...images.removed],measured:form.measured993}
  try{localStorage[key]=JSON.stringify(data)}catch{toast993(t('Luonnos ei mahdu laitteelle. Älä sulje sivua.','Draft storage full. Keep this page open.'))}
 }
 form.keep993=saveDraft
 if(restore){
  const values=restore.values
  for(const x of inputs()){
   const row=values.find(([name,value])=>name===x.name&&(!['checkbox','radio'].includes(x.type)||value===x.value))
   if(row){if(['checkbox','radio'].includes(x.type))x.checked=row[2];else x.value=row[1]}
  }
  form.measured993=restore.measured;dirty985=true
 }
 for(const evt of ['input','change'])form.addEventListener(evt,saveDraft)
 const submit=form.querySelector(':scope > button.primary')
 submit.type='submit'
 submit.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()})
 submit.onclick=e=>{e.preventDefault();if(!submit.disabled)form.requestSubmit()}
 form.addEventListener('invalid',e=>{
  for(let n=e.target;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true
  e.target.scrollIntoView({block:'center'})
 },true)
 form.drop993=()=>{form.done993=true;localStorage.removeItem(key)}
}
function offerDraft993(){
 const root=$('#lookup')
 for(const k of Object.keys(localStorage).filter(k=>k.startsWith(draftKey993()))){
  let d
  try{d=JSON.parse(localStorage[k])}catch{continue}
  const item=books.find(b=>b.id===d.base.id)
  if(d.existing&&!item)continue
  const row=document.createElement('div'),load=document.createElement('button'),remove=document.createElement('button')
  load.textContent=t('Jatka luonnosta · ','Resume draft · ')+(d.values.find(x=>x[0]==='title')?.[1]||'…')
  load.onclick=()=>edit(item||d.base,false,d)
  remove.textContent=t('Hylkää','Discard')
  remove.onclick=async ()=>{if((await confirm101(t('Poistetaanko luonnos?','Delete draft?')))){localStorage.removeItem(k);row.remove()}}
  row.append(load,remove);root.after(row)
 }
}
function ratio993(src,points){
 const dist=(i,j)=>Math.hypot((points[i][0]-points[j][0])*src.width,(points[i][1]-points[j][1])*src.height)
 return Math.max(.008,Math.min(5,(dist(0,1)+dist(3,2))/(dist(0,3)+dist(1,2))))
}
function estimate993(b){
 if(!auto97(b))return b
 const m=b.measurements||{},r=b.imageRatio993||{}
 const width=r.cover,depth=r.back
 let {w,h,d}=b
 if(!m.h){
  if(m.w&&width)h=Math.round(w/width)
  else if(m.d&&depth)h=Math.round(d/depth)
 }
 if(h<65||h>550)return b
 if(width&&!m.w)w=Math.round(h*width)
 if(depth&&!m.d)d=Math.round(h*depth)
 if(w<40||w>550||d<1||d>140)return b
 return {...b,w,h,d}
}
function wrong993(b,rows){
 const title=coverNorm(b.title)
 return !title||!!photoISBN(b.title)||rows.some(x=>x.author&&[x.author,byline(x.author),authorParts(x.author)[0]].some(n=>coverNorm(n)===title))
}
function issues993(b,list){
 const a=[]
 if(!b.author?.trim())a.push(t('Tekijä puuttuu','Missing author'))
 if(wrong993(b,list))a.push(t('Tarkista nimi ja tekijä','Check title and author'))
 if(b.isbn&&!photoISBN(b.isbn))a.push(t('Tarkista ISBN','Check ISBN'))
 if(photoISBN(b.isbn)&&list.some(x=>x!==b&&photoISBN(x.isbn)===photoISBN(b.isbn)&&coverNorm(x.title)!==coverNorm(b.title)))a.push(t('Samalla ISBN:llä eri nimi','Different title for same ISBN'))
 if(!['ebook','audio'].includes(b.format)&&!(b.w>0&&b.d>0&&b.h>0))a.push(t('Tarkista mitat','Check dimensions'))
 if(/(?:\b\w\b\s+){5}/.test(b.description||''))a.push(t('Tarkista kuvaus','Check description'))
 return a
}
function replace993(b,k,origin){
 const photo993={...b.photo993,[k]:{origin}},imageRatio993={...b.imageRatio993},undo993={...b.undo993}
 delete imageRatio993[k];delete undo993[k]
 return {photo993,imageRatio993,undo993}
}
function audit993(ratio=false){
 modal(ratio?t('Tarkista mittasuhteet','Check proportions'):t('Tarkista kirjatiedot','Check book details'),'<select id="scope993"></select><p id="count993"></p><div id="list993"></div>')
 const scope=$('#scope993'),list=$('#list993')
 scope.add(new Option(t('Kaikki hyllyt','All shelves'),''))
 for(const r of rooms)scope.add(new Option(r.name||t('Kirjahylly','Bookshelf'),r.id))
 const all=books.filter(b=>!b.nook&&!b.decor&&!b.decoration)
 scope.onchange=()=>{
  list.replaceChildren()
  for(const b of all){
   if(scope.value&&!onShelf(b,scope.value))continue
   const add=label=>{
    const row=document.createElement('article')
    row.style.cssText='padding:14px 0;border-top:1px solid #9996'
    row.innerHTML='<strong>'+esc(b.title)+'</strong><p>'+esc(label)+'</p>'
    list.append(row)
    return row
   }
   if(!ratio){
    const warnings=issues993(b,all)
    if(!warnings.length)continue
    const row=add(warnings.join(' · ')),btn=document.createElement('button')
    btn.textContent=t('Tarkista ja muokkaa','Review and edit');btn.onclick=()=>edit(b);row.append(btn)
    continue
   }
   for(const k of ['cover','back']){
    const spine=k==='back',axis=spine?'d':'w',origin=b.photo993?.[k]?.origin,old=b.undo993?.[k]
    if(!/^data:image\/jpeg;base64,/.test(b[k])||b.sources?.[k]||!spine&&b.coverUrl||origin&&!['camera','unknown'].includes(origin)||!auto97(b)||b.measurements?.[axis])continue
    const row=add(spine?t('Selkämys','Spine'):t('Kansi','Cover'))
    const image=new Image(),after=new Image()
    image.src=after.src=b[k]
    image.style.cssText=after.style.cssText='height:140px;max-width:none;margin:5px'
    const box=document.createElement('div')
    box.style.cssText='display:flex;overflow:auto;align-items:center'
    box.append(image,' → ',after)
    row.append(box)
    const input=document.createElement('input'),status=document.createElement('p'),ok=document.createElement('button')
    input.type='number';input.step='any';input.placeholder=t('Leveys jaettuna korkeudella','Width divided by height')
    if(origin==='camera')input.value=b.photo993[k].ratio||''
    const apply=async change=>{ok.disabled=true;try{await save(books.map(x=>x===b?{...b,...change}:x))}finally{ok.disabled=false}}
    const refresh=()=>{
     const r=Number(input.value)
     ok.disabled=!(r>=(spine?.01:.2)&&r<=(spine?.6:2)&&Math.round(b.h*r)<=(spine?140:550)&&Math.round(b.h*r)>=(spine?1:40))
     after.style.width=140*(ok.disabled?b[axis]/b.h:r)+'px'
     status.textContent=ok.disabled?t('Anna alkuperäisen kuvan suhde, esim. 0,7.','Enter the original ratio, e.g. 0.7.'):'≈ '+Math.round(b.h*r)+' × '+b.h+' mm'
    }
    input.oninput=refresh;refresh()
    ok.textContent=t('Käytä arviota','Apply estimate')
    ok.onclick=async ()=>{
     if(origin!=='camera'&&!(await confirm101(t('Vahvistatko, että otit kuvan itse kameralla?','Did you take this photo yourself?'))))return
     const r=Number(input.value)
     apply({undo993:{...b.undo993,[k]:old||{photo:b.photo993?.[k],ratio:b.imageRatio993?.[k]}},photo993:{...b.photo993,[k]:{origin:'camera',ratio:r}},imageRatio993:{...b.imageRatio993,[k]:r}})
    }
    row.append(input,status,ok)
    if(old){
     const undo=document.createElement('button');undo.textContent=t('Kumoa korjaus','Undo correction')
     undo.onclick=()=>apply({photo993:{...b.photo993,[k]:old.photo},imageRatio993:{...b.imageRatio993,[k]:old.ratio},undo993:{...b.undo993,[k]:null}})
     row.append(undo)
    }
   }
  }
  $('#count993').textContent=(ratio?t('Korjaa vain itse kuvaamiasi kuvia. Alkuperäinen tiedosto säilyy. ','Only adjust your own camera photos. Original files are preserved. '):'')+t('Tarkistettavia · ','To review · ')+list.childElementCount
 }
 scope.onchange()
}
