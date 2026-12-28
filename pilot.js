let pilotUser, pilotAdmin=false
const pilotButton=(a,f,e)=>btn(a,t(f,e),'wide')
const pilotPrivacy=()=>pilotButton('privacy','Tietosuojaseloste','Privacy notice')
const pilotLabel='BETA · 0.9.3.13'
function pilotMenu(){
 return uid?pilotButton('account','Oma tili','My account')+pilotButton('feedback','Palaute ja virheilmoitus','Feedback and bugs')+(pilotAdmin?pilotButton('manage','Pilotin hallinta','Pilot admin'):''):''
}
async function pilotRpc(op,val='',category='other'){
 const {data,error}=await db.rpc('ko_pilot',{op,val,category})
 if(error)throw error
 return data
}
function welcome(){
 localStorage['welcome:'+uid]='1'
 modal(t('Tervetuloa Kokoaitteeseen','Welcome to Kokoaite'),'<p>'+pilotLabel+'</p><p>'+t('1. Lisää ensimmäinen kirja pluspainikkeella. Skannaa viivakoodi tai hae nimellä.','1. Tap + to scan a barcode or search by title.')+'</p><p>'+t('2. Avaa kirja napauttamalla kantta ja seuraa lukemista lukupäiväkirjassa.','2. Tap a cover to open the reading journal.')+'</p><p>'+t('3. Löydät tilisi ja palautelomakkeen Lisää-valikosta.','3. Find account settings and feedback under More.')+'</p>'+pilotPrivacy()+btn('close',t('Aloita','Start'),'primary wide'))
}
async function privacy(){
 modal(t('Pilotin tietosuoja','Pilot privacy'),'<p id="contact"></p>'+[
 t('Käsittelemme sähköpostia, tunnistetta, kirjahyllyä, kuvia ja lukutietoja palvelun tarjoamiseksi pilottisopimuksen perusteella. Ilman tiliä palvelua ei voi käyttää.','We use email, account ID, shelves, photos and reading data to provide the pilot under our agreement. An account is required.'),
 t('Supabase tallentaa tiedot. Selain säilyttää istunnon ja asetukset. GitHub Pages ja käytetyt jakeluverkot saavat teknisiä yhteystietoja. Kirjahaku voi välittää ISBN:n, nimen ja tekijän Finnalle, Open Librarylle ja Google Booksille. Verkkokannet latautuvat lähdepalveluista.','Supabase stores data. Your browser keeps session and settings. GitHub Pages and CDNs receive connection data. Searches may send ISBN, title and author to Finna, Open Library and Google Books. Online covers load from their providers.'),
 t('Muut testaajat eivät saa pääsyä omaan hyllyysi. Ylläpito käsittelee vapaaehtoiset palautteet kehittämistä varten oikeutetun edun perusteella. Hyväksytyt luetteloehdotukset näkyvät muille. Älä lisää arkaluonteisia tietoja.','Shelves are private. Admins use optional feedback to improve the app based on legitimate interest. Approved catalog suggestions are shared. Avoid sensitive data.'),
 t('Säilytämme tilitiedot ja palautteen pilotin ajan ja arvioimme poistotarpeen sen päättyessä. Hyllyn versiohistoria on käytettävissä 30 päivää.','Accounts and feedback are retained for the pilot and reviewed for deletion at its end. Shelf history is available for 30 days.'),
 t('Voit pyytää tietojen tarkastusta, oikaisua, poistoa, rajoitusta tai siirtoa sekä vastustaa käsittelyä ottamalla yhteyttä rekisterinpitäjään. Voit kannella tietosuojavaltuutetulle.','Contact the controller for access, correction, erasure, restriction, portability or objections. You can complain to the Finnish Data Protection Ombudsman.')
 ].map(s=>'<p>'+s+'</p>').join(''))
 const el=$('#contact')
 el.textContent=t('Rekisterinpitäjän tiedot eivät ole saatavilla. Ota yhteys kutsujaan.','Controller unavailable. Contact your inviter.')
 const {data}=await db.rpc('ko_contact')
 if(data)el.textContent=t('Rekisterinpitäjä · ','Controller · ')+data
}
function pilotForm(title,fields,label,send){
 modal(title,'<form id="pilot">'+fields+'<p role="status"></p><button class="primary wide">'+label+'</button></form>')
 const form=$('#pilot'),msg=form.querySelector('p[role]'),button=form.querySelector('button')
 form.onsubmit=async e=>{
  e.preventDefault()
  if(button.disabled)return
  button.disabled=true;msg.textContent='…'
  try{
   const result=await send(Object.fromEntries(new FormData(form)),form)
   if(result&&form.isConnected)modal(title,'<p>'+result+'</p>'+btn('close','OK','wide'))
  }catch(err){
   msg.textContent=typeof err==='string'?err:t('Toiminto epäonnistui. Tarkista tiedot ja yritä myöhemmin uudelleen.','Unable to complete. Check details and try again later.')
  }finally{button.disabled=false}
 }
}
function forgot(){
 pilotForm(t('Salasanan palautus','Reset password'),field('email',t('Tilin sähköposti','Account email'),'','email','required autocomplete="email"'),t('Lähetä palautuslinkki','Send reset link'),async ({email})=>{
  const {error}=await db.auth.resetPasswordForEmail(email.trim(),{redirectTo:location.origin+location.pathname})
  if(error&&error.status!==400)throw error
  return t('Jos osoitteella on tili, saat palautuslinkin sähköpostiin. Tarkista myös roskaposti.','If the account exists, check your inbox and spam folder for a reset link.')
 })
}
function passwordForm(link=false){
 const title=t('Aseta salasana','Set password')
 pilotForm(title,'<p>'+esc(pilotUser.email)+'</p>'+(link?'':field('old',t('Nykyinen salasana','Current password'),'','password','required autocomplete="current-password"'))+
 field('next',t('Uusi salasana (vähintään 12 merkkiä)','New password (12+ characters)'),'','password','required minlength="12" autocomplete="new-password"')+
 field('again',t('Toista salasana','Repeat password'),'','password','required autocomplete="new-password"'),t('Tallenna','Save'),async ({old,next,again})=>{
  if(next!==again)throw t('Salasanat eivät täsmää.','Passwords do not match.')
  if(!link){
   const check=supabase.createClient(config.url,config.key,{auth:{storageKey:'ko-pass-check',persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
   const result=await check.auth.signInWithPassword({email:pilotUser.email,password:old})
   if(result.error||result.data.user?.id!==pilotUser.id)throw t('Tarkista nykyinen salasana.','Check your current password.')
   await check.auth.signOut({scope:'local'})
  }
  const {data:{user}}=await db.auth.getUser()
  if(user?.id!==pilotUser.id)throw t('Kirjaudu uudelleen.','Sign in again.')
  const {error}=await db.auth.updateUser({password:next,...(link?{}:{current_password:old})})
  if(error)throw t('Tarkista salasana tai pyydä uusi palautuslinkki.','Check your password or request a new link.')
  if(link){await db.auth.signOut({scope:'local'}).catch(()=>{});main.innerHTML='<div class="pad"><p>'+t('Salasana tallennettu.','Password saved.')+'</p>'+pilotButton('resume','Jatka','Continue')+'</div>'}
  return t('Salasana tallennettu.','Password saved.')
 })
}
const noteTypes=()=>({bug:t('Virheilmoitus','Bug'),idea:t('Kehitysidea','Idea'),other:t('Palaute','Feedback')})
function feedback(){
 pilotForm(t('Lähetä palautetta','Send feedback'),'<select name="kind">'+Object.entries(noteTypes()).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><label>'+t('Viesti ylläpidolle (3–2000 merkkiä)','Message for admins (3–2000 characters)')+'<textarea required minlength="3" maxlength="2000" name="body"></textarea></label><small>'+t('Älä kirjoita salasanoja tai henkilötietoja. Viestiin liitetään käyttäjätunniste ja versio.','No passwords or personal details. Account ID and version are included.')+'</small>',t('Lähetä','Send'),async ({kind,body})=>{
  if(body.trim().length<3)throw t('Kirjoita pidempi viesti.','Please add details.')
  await pilotRpc('send',body.trim(),kind)
  return t('Kiitos palautteesta!','Thank you!')
 })
}
async function pilotManage(op='list',val=''){
 const title=t('Pilotin hallinta','Pilot admin')
 modal(title,'<section id="waiting">…</section>')
 const root=$('#waiting')
 try{
  const {passes,notes}=await pilotRpc(op,val)
  if(!root.isConnected)return
  pilotForm(title,'<p>'+t('Salli uuden tilin luonti 24 tunniksi. Lähetä kutsu erikseen Supabasen Users-näkymästä. Peruuttaminen poistaa vain käyttämättömän luvan.','Allow account creation for 24 hours. Invite separately from Supabase Users. Cancellation removes unused permission only.')+'</p>'+field('email',t('Sähköposti','Email'),'','email','required'),t('Salli tilin luonti','Allow account'),({email})=>pilotManage('allow',email))
  $('#pilot').insertAdjacentHTML('afterend',passes.map((p,i)=>'<p>'+esc(p)+'</p>'+btn('cancelPass'+i,t('Peru lupa','Cancel permission'),'wide')).join('')+pilotButton('reviewProps','Tarkistusjono','Review queue')+'<h3>'+t('Avoimet palautteet','Open feedback')+' · '+notes.length+'</h3>'+notes.map((n,i)=>'<article style="overflow-wrap:anywhere"><strong>'+noteTypes()[n.kind]+' · '+esc(n.created.slice(0,10))+' · '+esc(n.version)+'</strong><p>'+esc(n.body)+'</p>'+btn('doneNote'+i,t('Merkitse käsitellyksi','Resolve'),'wide')+'</article>').join(''))
  passes.forEach((v,i)=>$('[data-a=cancelPass'+i+']').onclick=()=>pilotManage('cancel',v))
  notes.forEach((v,i)=>$('[data-a=doneNote'+i+']').onclick=()=>pilotManage('done',v.id))
 }catch(err){root.textContent=t('Tarkista käyttöoikeudet ja sähköpostiosoite. Tili saattaa olla jo olemassa.','Check access and email. Account may already exist.')}
}
function pilotAction(a){
 switch(a){
 case 'account':modal(t('Oma tili','My account'),'<p style="overflow-wrap:anywhere">'+esc(pilotUser.email)+'</p>'+btn('visibleShelves',t('Näkyvät hyllyt','Visible shelves'),'wide')+pilotButton('password','Vaihda salasana','Change password')+pilotButton('language','Kieli · English','Language · Suomi')+pilotButton('welcome','Aloitusohje','Quick start')+pilotPrivacy()+pilotButton('logout','Kirjaudu ulos','Sign out'));break
 case 'privacy':privacy();break
 case 'forgot':forgot();break
 case 'welcome':welcome();break
 case 'password':passwordForm();break
 case 'feedback':feedback();break
 case 'manage':pilotManage();break
 case 'resume':location.reload();break
 default:return false
 }
 return true
}

// Add the newest release first. Dates are local calendar dates in Finland.
const releaseDays=[
 ['2026-12-28',[
  ['0.9.3.13','Näet sovelluksen päivitykset kohdasta Lisää → Muutoshistoria.','Find app updates under More → Release notes.'],
  ['0.9.3.12','Lukupäiväkirja näyttää lukutilan. Pienemmät tähdet ovat sen vieressä.','The reading journal shows your reading status alongside smaller stars.'],
  ['0.9.3.11','Voit valita arvosanan suoraan tähdistä. Näet arvon ennen kuin päästät irti.','Tap or drag across the stars to preview a rating before releasing.'],
  ['0.9.3.10','Voit antaa neljännestähtiä. Kirjakortti näyttää enemmän tietoja ilman muokkaustilaa.','Give quarter stars and see more book details without opening the editor.'],
  ['0.9.3.9','Goodreads-tuonnin tiedot näkyvät kirjan omissa kentissä. ISBN-tunnuksista poistettiin ylimääräiset merkit.','Goodreads imports now use standard book fields and clean ISBNs.'],
  ['0.9.3.8','Lisättiin Luettu- ja Lukematon-hyllyt. Voit piilottaa hyllyjä ja tallentaa nimettyjä järjestyksiä koristeineen.','New Read and Unread shelves. Hide shelves and save named layouts including decorations.']
 ]],
 ['2026-12-27',[
  ['0.9.3.7','Lajittele kirjat luku-, hankinta- tai julkaisupäivän mukaan kumpaan tahansa suuntaan.','Sort by completion, acquisition or publication date in either direction.'],
  ['0.9.3.6','Hae kansia kirjan nimellä ja kirjailijalla kirjakortilta tai puuttuvien kansien listalta.','Search by title and author from a book or the missing covers list.'],
  ['0.9.3.5','Voit valita useita puuttuvia kansia kerralla ja suodattaa kirjoja julkaisukielen mukaan.','Review missing covers in batches and filter books by publication language.'],
  ['0.9.3.3','E-kirjat ja äänikirjat saivat omat hyllyt. Kirja voi kuulua useaan hyllyyn. Omistus- ja painostiedot tarkentuivat.','New e-book and audiobook shelves. Add books to multiple shelves and record ownership and edition details.'],
  ['0.9.3.2','Tuo Goodreads-kirjasto CSV-tiedostosta. Esikatselussa näet mahdolliset kaksoiskappaleet.','Import a Goodreads CSV and preview possible duplicates.'],
  ['0.9.3.1','Suljettu pilotti alkoi. Lisättiin kutsut, aloitusopastus, tiliasetukset, salasanan palautus ja palaute.','The closed pilot introduced invitations, onboarding, account settings, password recovery and feedback.'],
  ['0.9.3','Voit ehdottaa painostietoja yhteiseen luetteloon tarkistettavaksi. Sovellus sai uuden Lehto-kuvakkeen.','Submit edition details for review in the shared catalog. The app got a new Lehto icon.'],
  ['0.9.2','Kirjahaku hyödyntää yhteistä luetteloa ja täydentää hakua muista lähteistä.','Book searches use the shared catalog and fall back to other sources.'],
  ['0.9.1','Sarjahaku tunnistaa osat aiempaa paremmin ja ehdottaa myös tulevia osia.','Series search better identifies volumes and suggests announced releases.'],
  ['0.9.0','Lisättiin lukupäiväkirja, lukutavoitteet, lukutilastot ja työkalut puuttuvien kirjojen ja kaksoiskappaleiden etsimiseen.','Added a reading journal, goals, reading stats and tools to find missing books and duplicates.']
 ]]
]
function showReleaseNotes(){
 const date=new Intl.DateTimeFormat(en?'en-GB':'fi-FI',{day:'numeric',month:en?'long':'numeric',year:'numeric'})
 modal(t('Muutoshistoria','Release notes'),releaseDays.map(([day,entries])=>
  '<section class="releaseDay"><h3 style="margin:18px 0 6px">'+date.format(new Date(day+'T12:00:00'))+'</h3>'+
  entries.map(([version,fi,english])=>'<article style="border-top:1px solid #d9d3c6;padding:12px 0;line-height:1.45"><strong>'+esc(version)+'</strong><p style="margin:4px 0 0">'+esc(t(fi,english))+'</p></article>').join('')+'</section>'
 ).join('')+btn('backToMore',t('Takaisin Lisää-valikkoon','Back to More'),'wide'))
}
