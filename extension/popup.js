'use strict'
const el=id=>document.getElementById(id),read=()=>JSON.parse(localStorage.getItem('runway-v1')||'null')
let state=read(),tab
const say=t=>el('notice').textContent=t
const chosen=()=>state?.data.jobs.find(j=>j.id===el('jobs').value)
function save(fields){
 const latest=read(),job=chosen()
 if(!job||latest?.version!==state.version)throw Error('Data changed. Reopen Runway to refresh.')
 const updated={...job,...fields,updated:Date.now()}
 const next={version:state.version+1,data:{...state.data,jobs:state.data.jobs.map(j=>j.id===job.id?updated:j)}}
 localStorage.setItem('runway-v1',JSON.stringify(next))
 state=next;update()
}
function update(){
 const j=chosen()
 el('actions').hidden=!j
 el('personal').hidden=!candidate
 el('attach').checked=false
 el('match').textContent=''
 if(!j)return
 upgradePacket(j)
 const ready=tab?.url?.startsWith('https://')
 let sameHost=false
 try{sameHost=ready&&new URL(j.link).hostname===new URL(tab.url).hostname}catch{}
 el('match').textContent=!ready?'Open the employer’s HTTPS page first.':!sameHost?'This host differs from the saved link. Verify the company and role before filling.':''
 if(candidate)el('profile').textContent=[candidate.name,candidate.email,candidate.phone,candidate.city,candidate.state,candidate.linkedin,candidate.school,candidate.major,candidate.grad,'PDF · '+(j.resumeBasis||'Saved summary')].filter(Boolean).join('\n')
 el('mark').disabled=j.status!=='Saved'
 el('mark').textContent=j.status==='Saved'?'I submitted':j.status
 el('fill').disabled=el('capture').disabled=!ready
}
function fillForm(person,attachment){
 const first=person.name.split(' ')[0],last=person.name.includes(' ')?person.name.split(' ').at(-1):''
 const year=person.grad.match(/\d{4}$/)?.[0]
 const defs={
 'first name':first,'given name':first,'last name':last,'family name':last,'full name':person.name,
 'email':person.email,'email address':person.email,'phone':person.phone,'phone number':person.phone,'mobile phone':person.phone,'mobile phone number':person.phone,
 'linkedin':person.linkedin,'linkedin url':person.linkedin,'linkedin profile':person.linkedin,'linkedin profile url':person.linkedin,
 'city':person.city,'current city':person.city,'school':person.school,'university':person.school,'school name':person.school,'college or university':person.school,
 'major':person.major,'field of study':person.major,'graduation year':year,'expected graduation year':year
 }
 const normalize=t=>String(t||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/\b(required|optional)\b/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(candidate|applicant|application|job application|personal information) /,'')
 const result=[],seen=new Set()
 for(const input of document.querySelectorAll('input')){
 if(input.disabled||input.readOnly||input.value||input.closest('[hidden],[inert],[aria-hidden="true"]'))continue
 if(input.form?.querySelector('input[type="password"]')||input.autocomplete==='one-time-code'||input.getAttribute('role')==='combobox')continue
 const label=normalize(input.labels?.[0]?.innerText||input.getAttribute('aria-label')||input.placeholder)
 if(input.type==='file'){
 if(!attachment||seen.has('resume')||input.files?.length)continue
 const meta=[label,normalize(input.name),normalize(input.id)].join(' ')
 if(!/\b(resume|cv|curriculum vitae)\b/.test(meta)||/cover letter|transcript|other document/.test(meta))continue
 if(input.accept&&!/pdf|application\/\*|\*\/\*/i.test(input.accept))continue
 const transfer=new DataTransfer()
 transfer.items.add(new File([new Uint8Array(attachment.body)],attachment.name,{type:'application/pdf'}))
 input.files=transfer.files
 input.dispatchEvent(new Event('change',{bubbles:true}));seen.add('resume');result.push('PDF selected');continue
 }
 if(!['text','email','tel','url','number'].includes(input.type)||!input.getClientRects().length||getComputedStyle(input).visibility!=='visible')continue
 const key=label||(normalize(input.name)||normalize(input.id))
 if(!Object.hasOwn(defs,key)||seen.has(key))continue
 if(input.type==='number'&&!key.includes('graduation'))continue
 const value=defs[key]
 if(!value||input.maxLength>0&&value.length>input.maxLength)continue
 Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,value)
 input.dispatchEvent(new Event('input',{bubbles:true}))
 input.dispatchEvent(new Event('change',{bubbles:true}))
 if(input.value){seen.add(key);result.push(key)}
 }
 return result
}
async function invoke(func,args=[]){
 const current=(await chrome.tabs.query({active:true,currentWindow:true}))[0]
 if(!tab?.url?.startsWith('https://')||tab.id!==current?.id||current.url!==tab.url)throw Error('The page changed. Reopen the extension on the application page.')
 const [r]=await chrome.scripting.executeScript({target:{tabId:tab.id},func,args})
 return r.result
}
function task(id,fn){
 el(id).onclick=async()=>{
  try{await fn()}catch(e){say(e.message||'Could not read this form. Fill it manually.')}
 }
}
task('open',()=>chrome.tabs.create({url:chrome.runtime.getURL('Runway.html')}))
task('fill',async()=>{
 const j=chosen()
 const a=el('attach').checked?{name:pdfName(j),body:Array.from(pdfOf(j))}:null
 const fields=await invoke(fillForm,[candidate,a])
 say((fields?.length?'Updated '+fields.join(', ')+'. ':'No compatible blank fields found. ')+(a&&!fields?.includes('PDF selected')?'Attach your PDF manually. ':'')+'Check every field before submitting.')
})
task('capture',async()=>{
 const text=await invoke(()=>window.getSelection()?.toString().trim().slice(0,24000)||'')
 if(text.length<70)return say('Highlight the job description on the page, then reopen Runway and click this button again.')
 const job={...chosen(),jobText:text,textSource:'Selected posting text'}
 save({...job,...makePacket(job)})
 say(candidate?'Saved the selection. Review the PDF before attaching.':'Saved the selection.')
})
task('download',()=>{
 const j=chosen(),a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([pdfOf(j)],{type:'application/pdf'}))
 a.download=pdfName(j);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
})
task('mark',()=>{
 if(chosen().status!=='Saved')return
 const d=new Date(),date=new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
 save({status:'Applied',applied:date})
 say('Recorded as applied on '+date+'.')
})
el('jobs').onchange=()=>{update();say('Check the selected company and role before filling. You submit on the employer site.')}
async function init(){
 tab=(await chrome.tabs.query({active:true,currentWindow:true}))[0]
 el('origin').textContent=tab?.url?.startsWith('https://')?new URL(tab.url).hostname:''
 el('jobs').add(new Option('Choose a job',''))
 if(!state?.data.jobs.length)return say('Open the tracker and save an opportunity. Restore your existing backup from its menu if needed.')
 const bound=JSON.parse(localStorage.getItem('runway-current')||'null')
 const jobs=state.data.jobs
 for(const j of jobs)el('jobs').add(new Option(j.company+' · '+j.role+' · '+j.season,j.id))
 const found=jobs.find(j=>j.link&&j.link===tab?.url)||jobs.find(j=>j.id===bound?.job&&tab?.id===bound.tab&&Date.now()-bound.at<3600000)
 if(found)el('jobs').value=found.id
 update()
}
init().catch(()=>say('Open your tracker to load your saved applications.'))
