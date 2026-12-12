import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import worker from '../dist/server/index.js'

const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_tracker.sql','utf8'))
const DB={prepare(sql){const stmt=db.prepare(sql);return {bind(...a){return {first:()=>stmt.get(...a),run:()=>({meta:stmt.run(...a)})}}}}}
const call=(owner,path='/data',body)=>worker.fetch(new Request('https://example.org'+path,{method:body?'PUT':'GET',body:body&&JSON.stringify(body),headers:{'Content-Type':'application/json',...(owner?{'oai-authenticated-user-id':owner}:{})}}),{DB})
assert.equal((await call('')).status,401)
assert.equal((await call('one','/')).status,200)

const nodes={},handlers={},store=new Map()
const document={body:{classList:{add(){},remove(){}}},querySelector(s){return nodes[s]??={innerHTML:'',showModal(){this.open=true},close(){this.open=false},querySelector(){return null},insertAdjacentHTML(p,str){throw Error(str)}}},addEventListener(k,h){handlers[k]=h}}
const ctx=vm.createContext({document,atob,crypto,structuredClone,location:{protocol:'file:'},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},window:{addEventListener(){}},setTimeout(){},clearTimeout(){},FormData:class{constructor(f){return f.fd}}})
const run=s=>vm.runInContext(s,ctx)
const script=fs.readFileSync('dist/Runway.html','utf8').split('<script>')[1].split('</script>')[0]
run(script)
assert.equal(run('candidate'),null)
assert.equal(run('originalResume'),null)
assert.equal(run('filtered().length'),0)
run('page=2;reset();render()')
assert.equal((nodes['#results'].innerHTML.match(/class="point"/g)||[]).length,12)
run('region="IL";mapResults()')
assert.match(nodes['#results'].innerHTML,/HackIllinois/)
run('page=0;reset();render();edit();eventForm(evt("event2"));close()')
const save=(key,id,v)=>{const fd=new FormData();for(const [k,z] of Object.entries(v))fd.append(k,z);return handlers.submit({preventDefault(){},target:{fd,id:key,dataset:{id}}})}
await save('job','',{company:'Example',role:'Engineer',status:'Applied',tags:'3',due:'2099-01-01',link:'https://example.org/posting?id=4&foo=test',verification:'Verified employer posting'})
const id=run('data.jobs[0].id')
assert.equal(run('filtered().length'),1)
run('detail(data.jobs[0])')
assert.doesNotMatch(nodes.dialog.innerHTML,/Download PDF/)
run('close()')
await save('outreach',id,{follow:run('today'),date:run('today'),entry:'Sent a message',channel:'LinkedIn'})
run('view=2;results()')
assert.match(nodes['#results'].innerHTML,/Example/)
await run('start()')
assert.equal(run('filtered()[0].history.length'),1)
assert.equal(run('filtered()[0].link'),'https://example.org/posting?id=4&foo=test')
await run('modify(data.jobs[0].id,{status:"Rejected"})')
assert.equal(run('view=4;filtered().length'),1)
await save('create','',{season:'Fall 2028'})
assert.equal(run('jobs().length'),0)
run('setSeason(baseSeason)')
assert.equal(run('jobs().length'),1)
const data=JSON.parse(store.get('runway-v1')).data
assert.equal((await call('one','/data',{data,version:0})).status,200)
assert.equal((await call('one','/data',{data,version:0})).status,409)
assert.equal((await call('one','/data',{data,version:1})).status,200)
assert.equal((await (await call('two')).json()).data,null)
assert.deepEqual((await (await call('one')).json()).data,data)

Object.assign(ctx,{URL,AbortController,fetch:async()=>{throw Error('offline')}})
run('page=3;reset();render()')
await run('refreshSearch()')
assert.match(nodes['#results'].innerHTML,/unavailable/)
assert.equal(run('shownLeads.length'),7)
await run('trackLead(shownLeads[0])')
assert.equal(run('shownLeads.length'),6)
assert.equal(run('jobs()[0].status'),'Saved')
assert.equal(run('jobs()[0].verification'),'Verified employer posting')
assert.equal(run("canonical('javascript:alert(1)')"),'')

const fixture=vm.createContext({atob})
const originalResume={version:'test',slots:[{text:'Git, Python',offset:5,limit:400}],
 glyphs:Object.fromEntries([...new Set('Git, Python')].map((c,i)=>[c,i+1])),
 widths:Array(16).fill(500),bytes:Buffer.from('START'+' '.repeat(1024)+'END').toString('base64')}
fixture.originalResume=originalResume
vm.runInContext(fs.readFileSync('src/resume.js','utf8'),fixture)
const packet=vm.runInContext("makePacket({role:'Python intern',jobText:'CATIA'})",fixture)
assert.equal(packet.resumeRows,'["Python, Git"]')
assert.match(packet.resumeGaps,/CATIA/)
fixture.packet=packet
const pdf=Buffer.from(vm.runInContext('pdfOf(packet)',fixture))
assert.equal(pdf.subarray(0,5).toString(),'START')
assert.equal(pdf.subarray(-3).toString(),'END')
assert.equal(pdf.length,1032)

class Entry{
 constructor(name,type='text',value=''){this.name=name;this.type=type;this.value=value}
 get value(){return this.v}
 set value(v){this.v=v}
 getAttribute(){return ''}
 getClientRects(){return [1]}
 closest(){return null}
 dispatchEvent(){}
}
const inputs=[new Entry('first_name'),new Entry('lastName'),new Entry('email','email'),new Entry('password','password'),new Entry('phone','tel','old'),new Entry('work_authorization'),new Entry('gpa'),new Entry('submit','submit')]
const testCtx=vm.createContext({document:{querySelectorAll:()=>inputs},HTMLInputElement:Entry,Event,getComputedStyle:()=>({visibility:'visible'})})
const popup=fs.readFileSync('extension/popup.js','utf8')
vm.runInContext(popup.slice(popup.indexOf('function fillForm'),popup.indexOf('async function invoke'))+"\nfillForm({name:'Test User',grad:'',email:'test@example.org'},null)",testCtx)
assert.deepEqual(inputs.map(v=>v.value),['Test','User','test@example.org','','old','','',''])
console.log('Passed tracker, map, database, offline search, PDF slot and form checks.')
