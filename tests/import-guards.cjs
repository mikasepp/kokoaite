// Run with node --test tests/import-guards.cjs. Synthetic records only.
const test=require('node:test')
const assert=require('node:assert/strict')
const code=require('node:fs').readFileSync(require('node:path').join(__dirname,'../import118.js'),'utf8')
const api=Function('current103',code+'\nreturn import118')(b=>b.reviews103?.find(r=>r.key==='book')||{})
test('manual fields stay marked after clearing and reloading',()=>{
 const first=[{id:1,title:'A'}]
 const edited=api.trackEdits(first,[{...first[0],pages:42,review:'text',reviews103:[{key:'book',pace:'slow'}]}])
 const cleared=api.trackEdits(edited,first)
 assert.deepEqual(JSON.parse(JSON.stringify(cleared))[0].manual118.sort(),['pages','review','review.pace'])
})
test('successive imports preserve named and manual orders, append only and reject loss',()=>{
 const orders=[{scope:'a',ids:[3,1,4,2]},{scope:'a',name:'saved',ids:[4,3,2,1]}]
 const rows=ids=>ids.map(id=>({id}))
 let prior=[{id:'a',orders}],books=rows([1,2,3,4])
 for(const ids of [[4,3,6,2,1,5],[5,4,2,1,7,3,6]]){
  const r=api.preserveOrder(books,prior,rows(ids),[{id:'a',orders:[{scope:'a',ids}]}])
  assert.deepEqual(r.set[0].orders,orders)
  assert.deepEqual(r.next.map(b=>b.id),[1,2,3,4,6,5,7].slice(0,ids.length))
  books=r.next;prior=r.set
 }
 for(const ids of [[1],[1,1]])assert.throws(()=>api.preserveOrder(books,prior,rows(ids),prior))
})
