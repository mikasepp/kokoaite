// Classify normalized library records, never import-provider fields.
function unreadGroups1031(){
 return {
  owned:t('Omat kirjat','Owned books'),
  library:t('Kirjastosta lainatut','Library loans'),
  borrowed:t('Muilta lainatut','Borrowed from others'),
  former:t('Aiemmin omistetut','Previously owned'),
  other:t('Muut ei-omistetut ja omistukseltaan tuntemattomat','Other unowned or unspecified'),
  wish:t('Ostoslista','Wishlist')
 }
}
function unreadGroup1031(b){
 if(b.wish)return 'wish'
 if(copiesOf(b)>0)return 'owned'
 if(b.holding==='borrowed')return b.acquisition==='library'?'library':'borrowed'
 return b.holding==='former'?'former':'other'
}
function unread1031(b){
 if(stateOf(b)!=='unread')return false
 const p=rooms[0]?.unread1031
 if(p?.mode==='all')return true
 const group=unreadGroup1031(b)
 if(p?.mode==='owned')return group==='owned'
 return Array.isArray(p?.groups)?p.groups.includes(group):group!=='wish'
}
function unreadSettings1031(){
 const groups=unreadGroups1031(),p=rooms[0].unread1031||{}
 const modes={all:t('Kaikki lukemattomat, myös ostoslista','All unread, including wishlist'),owned:t('Vain omistetut lukemattomat','Owned unread only'),custom:t('Valitsen itse','Choose groups')}
 modal(t('Lukematta-hylly','Unread shelf'),'<p>'+t('Mukana ovat vain aloittamattomat kirjat. Kesken ja Keskeytetyt ovat omilla hyllyillään. Valinnat koskevat myös tuotuja kirjoja.','Only books not started. Reading and paused books have separate shelves. Imported books follow the same rules.')+'</p><label>'+t('Näytä','Show')+'<select id="scope1031">'+options(modes,p.mode||'custom')+'</select></label><div id="groups1031"></div><p id="count1031" role="status"></p><button id="save1031" class="wide primary">'+t('Tallenna','Save')+'</button>')
 const scope=$('#scope1031'),box=$('#groups1031'),saveBtn=$('#save1031')
 const counts={}
 for(const b of books992())if(stateOf(b)==='unread'){
  const group=unreadGroup1031(b)
  counts[group]=(counts[group]||0)+1
 }
 const checks=Object.entries(groups).map(([k,label])=>[k,check101(box,label+' · '+(counts[k]||0),Array.isArray(p.groups)?p.groups.includes(k):k!=='wish')])
 function selected(){return checks.filter(([k,x])=>scope.value==='all'||(scope.value==='owned'?k==='owned':x.checked)).map(([k])=>k)}
 function update(){
  box.hidden=scope.value!=='custom'
  const keys=selected()
  saveBtn.disabled=!keys.length
  $('#count1031').textContent=keys.length?t('Kirjoja hyllyllä · ','Books on shelf · ')+keys.reduce((n,k)=>n+(counts[k]||0),0):t('Valitse vähintään yksi ryhmä.','Select at least one group.')
 }
 scope.onchange=box.onchange=update;update()
 saveBtn.onclick=()=>{
  const unread1031={mode:scope.value,groups:checks.filter(([,x])=>x.checked).map(([k])=>k)}
  return save(books,page,rooms.map((r,i)=>i?r:{...r,unread1031}))
 }
}
function lookupSettings1031(){
 const key='koAuto103:'+(uid||'demo')
 modal(t('Arvosanahaku','Rating lookup'),'<section id="prefs1031"></section><p>'+t('Kun avaat listallasi olevan kirjan, haku voi lähettää ISBN:n, teostunnisteen, nimen ja tekijän Finnalle, Open Librarylle ja Google Booksille. Supabase tarkistaa ISBN:n omalta listaltasi. Open Libraryn julkinen teostunniste, nimi, ensijulkaisuvuosi ja arvosanat voidaan jakaa välimuistista seitsemäksi päiväksi. Arvosanaton tulos tarkistetaan uudelleen 12 tunnin kuluttua. Google Booksin tuloksia ei jaeta. Päivityspainike tarkistaa uusimman saatavilla olevan tuloksen.','Opening a listed book may send its ISBN, work ID, title and author to Finna, Open Library and Google Books. Supabase checks the ISBN against your list. Public Open Library work IDs, titles, first publication years and ratings may be reused across accounts for seven days. Unrated results are checked again after 12 hours. Google Books results are not shared. Refresh checks the latest available result.')+'</p><small>'+t('Asetus tallentuu heti tälle tilille tässä selaimessa.','Saved immediately for this account in this browser.')+'</small>')
 const box=check101($('#prefs1031'),t('Hae arvosanat automaattisesti','Look up ratings automatically'),localStorage[key]!=='0')
 box.onchange=()=>{localStorage[key]=box.checked?'1':'0'}
}
