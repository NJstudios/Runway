const inAddon=location.protocol==='chrome-extension:'
let previewURL='',savingPacket=false
function endPreview(){
 if(previewURL)URL.revokeObjectURL(previewURL)
 previewURL=''
}
const jdBox=j=>'<label class="field wide">Job description<textarea name="jobText" maxlength="24000" rows="5" placeholder="Paste the employer’s description, including qualifications. Runway can also fetch supported postings from their links.">'+esc(j.jobText||'')+'</textarea></label>'
function jobEndpoint(link){
 try{
 const url=new URL(link)
 if(url.protocol!=='https:')return
 const gh=/^(?:job-boards|boards)(?:\.eu)?\.greenhouse\.io$/.test(url.hostname)&&url.pathname.match(/^\/([A-Za-z0-9_-]+)\/jobs\/(\d+)\/?$/)
 if(gh)return ['Greenhouse','https://boards-api.greenhouse.io/v1/boards/'+gh[1]+'/jobs/'+gh[2],gh[2]]
 const lv=/^jobs(?:\.eu)?\.lever\.co$/.test(url.hostname)&&url.pathname.match(/^\/([a-zA-Z0-9_-]+)\/([A-Fa-f0-9-]{32,36})(?:\/apply)?\/?$/)
 if(lv)return ['Lever','https://'+(url.hostname.includes('.eu.')?'api.eu':'api')+'.lever.co/v0/postings/'+lv[1]+'/'+lv[2]+'?mode=json',lv[2]]
 }catch{}
}
function stripListing(s){
 const plain=String(s||'').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&amp;/gi,'&').replace(/&nbsp;|&#160;/gi,' ').replace(/&quot;/gi,'"').replace(/&#(?:39|x27);/gi,"'").replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<\/?(?:p|li|div|h[1-6]|br|ul)\b[^>]*>/gi,'\n').replace(/<[^>]+>/g,' ').replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n').trim()
 return plain.slice(0,24000)
}
async function fetchPosting(link){
 const endpoint=jobEndpoint(link)
 if(!endpoint)return null
 const [source,url,id]=endpoint
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6000)
 try{
 const r=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
 if(!r.ok)return null
 const p=await r.json()
 if(String(p.id)!==id)return null
 const raw=source==='Greenhouse'?p.content:[p.descriptionPlain||p.description,...(p.lists||[]).map(l=>l.text+'\n'+l.content),p.additionalPlain||p.additional].filter(Boolean).join('\n')
 const jobText=stripListing(raw)
 return jobText.length>=80?{jobText,textSource:source+' description'}:null
 }catch{return null}finally{clearTimeout(timer)}
}
function snapshot(j){
 if(currentPacket(j))return j
 return {...j,...makePacket(j)}
}
function packetCard(j){
 if(!originalResume)return '<div class="launch">'+(safe(j.link)?btn('apply:'+j.id,'Open application','textbtn'):'')+(j.status==='Saved'?btn('applied:'+j.id,'Mark applied','textbtn'):'')+'</div>'
 const p=snapshot(j)
 return '<section class="packetcard"><div><b>Résumé</b><small>'+esc(p.resumeBasis)+' · '+fmt(p.resumeDate,true)+'</small></div><div class="packetactions">'+btn('packet:'+j.id,'Review','btn')+btn('pdf:'+j.id,'Download PDF','btn primary')+'</div></section>'+
 '<div class="launch">'+(safe(j.link)?btn('apply:'+j.id,'Open application','textbtn'):'')+(j.status==='Saved'?btn('applied:'+j.id,'Mark applied','textbtn'):j.applied?'<small>Applied '+fmt(j.applied,true)+'</small>':'')+'</div>'
}
async function saveJob(record,fromFinder=false){
 if(savingPacket||busy)return toast('Finishing the previous save. Try again in a moment.')
 savingPacket=true
 const old=get(record.id)
 const incoming={...old,...record}
 const sameLink=old?.link===record.link
 if(old&&!sameLink&&record.jobText===old.jobText){incoming.jobText='';incoming.textSource=''}
 let refresh=!old||!sameLink||(originalResume&&!currentPacket(old))||['jobText','role','responsibilities','company','requirements'].some(k=>(incoming[k]||'')!==(old[k]||''))
 const action=document.querySelector('#job .bottom .primary')
 if(action){action.disabled=true;action.textContent='Saving…'}
 const previous=season
 const activeForm=dialog.open?dialog.querySelector('form'):null
 try{
 if(refresh){
 if(incoming.jobText?.trim())incoming.textSource=old?.jobText===incoming.jobText&&old.textSource?old.textSource:'Pasted description'
 else if(jobEndpoint(incoming.link)){
 if(fromFinder)toast('Checking the employer description…')
 const fetched=await fetchPosting(incoming.link)
 if(fetched)Object.assign(incoming,fetched)
 }
 Object.assign(incoming,makePacket(incoming))
 }
 if(activeForm&&(!dialog.open||dialog.querySelector('form')!==activeForm))return
 const msg=refresh&&originalResume?'Saved with résumé · '+incoming.resumeBasis:'Opportunity saved'
 if(!old&&data.jobs.some(x=>x.id===record.id))return
 return await change(d=>{
 if(old)Object.assign(d.jobs.find(x=>x.id===incoming.id),incoming)
 else d.jobs.unshift(incoming)
 },msg,()=>{if(!old&&!fromFinder&&season===previous){reset();if(closed(incoming))view=4}})
 }catch(e){errorMsg(e.message)}finally{
 savingPacket=false
 if(action){action.disabled=false;action.textContent=old?'Save changes':'Add opportunity'}
 }
}
function fileDownload(j){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([pdfOf(j)],{type:'application/pdf'}))
 a.download=pdfName(j);document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function chips(s){return s?'<div class="tags">'+s.split(' | ').map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':'<small>None detected</small>'}
function review(j){
 const p=snapshot(j)
 endPreview()
 previewURL=URL.createObjectURL(new Blob([pdfOf(p)],{type:'application/pdf'}))
 const note=!originalResume.slots.length?"Original PDF. No editable skills were configured.":p.resumeBasis==='Role title only'?'Only the title was available. Paste the job description below for a closer match.':/summary/i.test(p.resumeBasis)?'This draft uses the saved summary. Add the full description for a closer match.':'Only technical skills change. Your header, projects and work history stay fixed.'
 modal('Résumé · '+j.company,
 '<div class="reviewgrid"><div class="paper"><iframe title="Résumé preview" src="'+previewURL+'#toolbar=0&navpanes=0&view=FitH"></iframe></div>'+
 '<div class="reviewtext"><h2>'+esc(j.role)+'</h2><small>'+esc(p.resumeBasis)+' · '+fmt(p.resumeDate,true)+'</small><p>'+note+'</p>'+
 '<h3>Posting keywords</h3>'+chips(p.resumeTerms)+
 (p.resumeGaps?'<h3>Check qualifications</h3>'+chips(p.resumeGaps)+'<small>These keywords are never added automatically.</small>':'')+
 '<form id="rebuild" data-id="'+j.id+'">'+jdBox(j)+'<div class="packetactions">'+(jobEndpoint(j.link)?btn('retrieve:'+j.id,'Fetch posting','btn'):'')+'<button class="btn">Regenerate PDF</button></div><small id="retrieveNote">Regenerating replaces this draft. Download it first to keep a copy.</small></form>'+
 '<details><summary>Application details</summary><p>Sign in on the employer page. Review your answers and submit there. '+(inAddon?'Open the Runway extension on the form to fill supported fields.':'The optional Runway extension can fill supported fields.')+'</p>'+
 Object.entries({Name:candidate.name,Email:candidate.email,Phone:candidate.phone,LinkedIn:candidate.linkedin,University:candidate.school,Major:candidate.major,Graduation:candidate.grad}).map(([k,v])=>'<p><b>'+k+'</b><br>'+esc(v)+'</p>').join('')+'</details></div></div>'+
 '<div class="bottom">'+btn('detail:'+j.id,'Job details','textbtn')+(j.status==='Saved'?btn('applied:'+j.id,'Mark applied','btn'):'')+(safe(j.link)?btn('apply:'+j.id,'Open application','btn'):'')+btn('pdf:'+j.id,'Download PDF','btn primary')+'</div>','review')
}
async function retrieve(j,button){
 const form=$('#rebuild'),note=$('#retrieveNote'),box=form.elements.jobText
 const before=box.value
 button.disabled=true;note.textContent='Checking the public posting…'
 const r=await fetchPosting(j.link)
 button.disabled=false
 if(!r){note.textContent='Could not read this posting. Paste its job description above.';return}
 if(box.value!==before){note.textContent='Your edits were kept. Fetch again to replace them.';return}
 box.value=r.jobText;box.dataset.fetched=r.textSource
 note.textContent='Review the description, then regenerate to save the new PDF.'
}
function rebuild(j,form){
 const area=form.elements.jobText,jobText=area.value.trim()
 if(!jobText)return errorMsg('Paste or fetch a description before regenerating.')
 const updated={...j,jobText,textSource:area.dataset.fetched||'Pasted description'}
 const packet=makePacket(updated)
 return change(d=>Object.assign(d.jobs.find(x=>x.id===j.id),updated,packet,{updated:Date.now()}),'Résumé updated',()=>review(get(j.id)))
}
function openEmployer(j){
 if(!safe(j.link))return
 if(inAddon){
 chrome.tabs.create({url:j.link}).then(t=>localStorage.setItem('runway-current',JSON.stringify({tab:t.id,job:j.id,at:Date.now()})))
 }else window.open(j.link,'_blank','noopener,noreferrer,popup,width=950,height=860')
}
function markApplied(j){
 if(j.status!=='Saved')return
 return change(d=>Object.assign(d.jobs.find(x=>x.id===j.id),{status:'Applied',applied:today,updated:Date.now()}),'Application recorded',()=>detail(get(j.id)))
}
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue||busy)return
 const newer=JSON.parse(e.newValue)
 if(newer.version<=version)return
 if(dialog.open&&dialog.querySelector('form:not(#rebuild)')){errorMsg('Runway changed in another window. Reload before saving.');return}
 const opened=dialog.open?dialog.querySelector('[data-act^="pdf:"]')?.dataset.act.split(':')[1]:null
 const wasReview=dialog.className==='review'
 data=newer.data;version=newer.version
 if(!data.seasons.includes(season))season=data.seasons[0]
 render()
 if(opened&&get(opened))wasReview?review(get(opened)):detail(get(opened))
})


