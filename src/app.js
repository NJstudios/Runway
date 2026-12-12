'use strict'
const $=s=>document.querySelector(s),main=$('#main'),dialog=$('dialog'),popup=$('#popup'),snack=$('#snack')
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={bag:'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2M8 7V5q0-2 2-2h4q2 0 2 2v2M2 12q10 4 20 0M12 12v4',compare:'M4 3h5q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M15 3h5q1 0 1 1v16q0 1-1 1h-5q-1 0-1-1V4q0-1 1-1',map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',calendar:'M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5M7 3v4M17 3v4M3 10h18M8 14h.3M12 14h.3M16 14h.3M8 17h.3M12 17h.3',down:'m6 9 6 6 6-6',plus:'M5 12h14M12 5v14',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',chat:'M7 16l-4 3V6q0-2 2-2h12q2 0 2 2v6q0 2-2 2H9ZM9 17v1q0 1 2 1h6l4 3V10M7 9h8',archive:'M3 3h18v5H3zM5 8v13h14V8M10 12h4',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',filter:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',sort:'M4 6h16M4 12h11M4 18h6',star:'m12 2 3.1 6.45 7.1 1-5.15 5 .95 7-6-3.4-6.1 3.4 1.1-7-5.15-5 7.1-1z',dots:'M5 12h.1m6.9 0h.1m6.9 0h.1',pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',x:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5L20 6',send:'m2 10 20-8-8 20-3-9zM11 13 22 2',list:'M3 5h.1M3 12h.1M3 19h.1M8 5h13M8 12h13M8 19h13',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',settings:'M4 6h16M4 12h16M4 18h16',edit:'M15 5l4 4M4 20l4-1L21 6l-4-4L4 15z',link:'M10 14l4-4M8 11l-3 3a4 4 0 0 0 6 6l3-3M16 13l3-3a4 4 0 0 0-6-6l-3 3',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',minus:'M5 12h14',person:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2q0-5 8-5t8 5v2',bell:'M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4ZM10 20q2 2 4 0',reset:'M3 11a9 9 0 1 1 2.5 7M3 4v7h7'}
const icon=(k,s=18)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="'+(k==='dots'?3.7:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
function btn(a,t,cls='',label=''){return '<button type="button" class="'+cls+'" data-act="'+esc(a)+'" '+(label?'title="'+esc(label)+'" aria-label="'+esc(label)+'"':'')+'>'+t+'</button>'}
const ib=(a,i,name,cls='')=>btn(a,icon(i),'ib '+cls,name)
function logo(j){
 const initials=j.company.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase()
 return '<span class="logo">'+esc(initials)+'</span>'
}
const now=new Date(),iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),today=iso(now),week=iso(new Date(now.getFullYear(),now.getMonth(),now.getDate()+7))
const fmt=(s,year=false)=>s?new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:year?'numeric':undefined}):unk
const safe=s=>/^https?:\/\//i.test(s||'')
const anchor=(s,t,cls='')=>safe(s)?'<a target="_blank" rel="noopener noreferrer" class="'+cls+'" href="'+esc(s)+'">'+icon('link',16)+esc(t)+'</a>':''
let data,version=0,season=baseSeason,page=0,view=0,q='',order='Default',layout='list',category=-1,filter={},busy=false,zoom=1,focusId='',month='',region='',savedOnly=false,compareIds=[],toastId
const local=location.protocol==='file:'||inAddon,key='runway-v1'
function toast(t,err=false){snack.hidden=false;snack.textContent=t;snack.className=err?'error':'';clearTimeout(toastId);toastId=setTimeout(()=>snack.hidden=true,4000)}
function hide(){popup.hidden=true}
function menu(el,html){popup.innerHTML=html;popup.hidden=false;let r=el.getBoundingClientRect(),w=popup.offsetWidth,h=popup.offsetHeight;popup.style.left=Math.max(10,Math.min(r.right-w,innerWidth-w-10))+'px';popup.style.top=(r.bottom+h+12>innerHeight&&r.top>h+12?r.top-h-6:Math.min(innerHeight-h-10,r.bottom+6))+'px'}
function close(){endPreview();dialog.close();dialog.innerHTML=''}
function modal(title,body,cls=''){if(cls!=='review')endPreview();hide();dialog.className=cls;dialog.innerHTML='<div class="modalhead"><h2>'+esc(title)+'</h2>'+ib('cancel','x','Close')+'</div>'+body;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function errorMsg(t){if(!dialog.open)return toast(t,true);dialog.querySelector('.error')?.remove();dialog.querySelector('.modalhead').insertAdjacentHTML('afterend','<p class="error">'+esc(t)+'</p>');dialog.scrollTop=0}
async function start(){try{let state=local?JSON.parse(localStorage.getItem(key)||'{}'):await fetch('/data',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()});version=state.version||0;data=state.data||structuredClone(seed);for(const job of data.jobs)upgradePacket(job);if(inAddon&&!state.data)localStorage.setItem(key,JSON.stringify({version,data}));season=data.seasons.includes(localStorage.getItem('season'))?localStorage.getItem('season'):data.seasons[0];layout=localStorage.getItem('layout')==='grid'?'grid':'list';render()}catch(e){main.innerHTML='<h2>Couldn’t load the tracker</h2><p>Check your connection and browser storage.</p>'+btn('reload','Try again','btn')}}
async function change(fn,msg,after){
 if(busy)return
 const next=structuredClone(data);fn(next);busy=true;document.body.classList.add('busy')
 try{
 if(local){const last=JSON.parse(localStorage.getItem(key)||'{}');if((last.version||0)!==version)throw Error('Newer changes exist. Reload before editing.');localStorage.setItem(key,JSON.stringify({version:version+1,data:next}));version++}
 else{let r=await fetch('/data',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({version,data:next})});if(!r.ok)throw Error([409,413].includes(r.status)?await r.text():'Unable to save. Check your connection and try again.');version=(await r.json()).version}
 data=next;close();after?.();render();if(msg)toast(msg)
 }catch(e){errorMsg(e.message)}finally{busy=false;document.body.classList.remove('busy')}
}
const tabs=['Applications','Compare','Hackathons','Find internships'],views=['Active','Deadlines','Follow-ups','Interviews & tests','Closed']
const jobs=()=>data.jobs.filter(j=>j.season===season)
const closed=j=>['Rejected','Closed','Withdrawn'].includes(j.status)||(j.status==='Saved'&&(j.close==='Closed'||j.due&&j.due<today))
const stage=j=>['Interview','Assessment'].includes(j.status)||[j.assessment,j.interview].some(x=>x&&![unk,'None'].includes(x))
const match=(j,v)=>v===4?closed(j):!closed(j)&&[true,!!(j.due||j.close==='Rolling'||j.close==='Closed'),!!j.follow&&j.follow<=week,stage(j)][v]
const get=id=>data.jobs.find(j=>j.id===id)
const evt=id=>data.events.find(j=>j.id===id)
const isMatch=(...xs)=>xs.join(' ').toLowerCase().includes(q.trim().toLowerCase())
function reset(){findLimit=24;cityFilter=sourceFilter=searchSort='';q='';filter={};category=-1;order='Default';view=0;month=region=focusId='';savedOnly=false;zoom=1}
function render(){
 hide()
 $('nav').innerHTML=[0,3,1,2].map(i=>btn('page:'+i,icon(['bag','compare','map','search'][i])+tabs[i],page===i?'current':'')).join('')
 $('#tools').innerHTML=(page!==2?btn('season',icon('calendar')+esc(season)+icon('down',15),'season'):'')+ib('settings','settings','Workspace menu')
 const title='<div class="title"><h1>'+tabs[page]+'</h1>'+btn(['edit','pick','event','refresh'][page],icon(page===3?'reset':'plus',19)+['Add opportunity','Choose roles','Add event','Refresh'][page],'btn primary')+'</div>'
 main.innerHTML=title+(page===0?dashboard():page===1?comparison():page===3?finder():eventsPage())
 if(page!==1)results()
}
const search=h=>'<label class="search">'+icon('search',19)+'<input id="query" type="search" aria-label="'+h+'" placeholder="'+h+'" value="'+esc(q)+'"></label>'
function dashboard(){
 let n=Object.values(filter).filter(Boolean).length
 return '<section class="stats">'+views.map((t,i)=>btn('view:'+i,'<span class="tile">'+icon(['bag','calendar','bell','chat','archive'][i],22)+'</span><span><strong>'+jobs().filter(j=>match(j,i)).length+'</strong>'+t+'</span>',i===view?'selected':'',i===3?'Interviews and assessments':i===2?'Overdue and next 7 days':t)).join('')+'</section><div class="bar">'+search('Search tracked opportunities')+btn('category',(category<0?'All categories':tags[category])+icon('down',16),'btn '+(category>=0?'on':''))+btn('filter',icon('filter')+'Filters'+(n?' · '+n:''),'btn '+(n?'on':''))+btn('order',icon('sort')+(order==='Default'?'Sort':order),'btn')+'<div class="switch">'+ib('layout:list','list','List view',layout==='list'?'chosen':'')+ib('layout:grid','grid','Grid view',layout==='grid'?'chosen':'')+'</div></div><div id="results"></div>'
}
const dateKey=j=>view===2?j.follow:view===3?[j.assessment!=='Completed'&&j.testDate,j.interview!=='Completed'&&j.meet].filter(Boolean).sort()[0]:j.due
function filtered(){
 let a=jobs().filter(j=>match(j,view)&&(category<0||j.tags.includes(category))&&(!filter.status||j.status===filter.status)&&(!filter.star||j.star)&&(!filter.eligibility||(j.eligibility||unk)===filter.eligibility)&&(!filter.verified||j.verification===verified)&&isMatch(j.company,j.role,j.location,j.contact,j.notes,...j.tags.map(i=>tags[i])))
 let key=({'Company':'company','Deadline':'due','Follow-up':'follow','Status':'status','Recently updated':'updated'})[order]
 if(key||[1,2,3].includes(view))a.sort((a,b)=>key==='updated'?(b.updated||0)-(a.updated||0):String((key?a[key]:dateKey(a))||'￿').localeCompare(String((key?b[key]:dateKey(b))||'￿')))
 return a
}
const company=j=>btn('detail:'+j.id,logo(j)+'<span><b>'+esc(j.company)+'</b><small>'+esc(j.role)+'</small></span>','company')
const badge=j=>btn('status:'+j.id,'<i></i>'+esc(j.status)+icon('down',13),'badge s'+statusList.indexOf(j.status),'Change status for '+j.company)
const star=j=>ib('star:'+j.id,'star',j.star?'Remove from shortlist':'Shortlist for comparison',j.star?'starred':'')
function step(j){
 let s=j.follow,d=j.status==='Saved',k='calendar',t='Set follow-up'
 if(view===4)return esc(j.close==='Closed'?'Posting closed':j.status==='Saved'?'Deadline passed':j.status)
 if(view===1){s=j.due;t=j.close}
 else if(view===3){s=dateKey(j);t=(j.interview&&j.interview!=='None'&&j.interview!==unk?'Interview · '+j.interview:j.assessment&&j.assessment!==unk?'Test · '+j.assessment:j.status)}
 else if(!s){
 if(j.meet&&j.interview==='Scheduled'){s=j.meet;t='Interview'}
 else if(j.testDate&&j.assessment!=='Completed'){s=j.testDate;t='Test due'}
 else if(d){s=j.due;t=s?'Apply by':j.close==='Rolling'?'Rolling deadline':'Review posting';k=s?'calendar':'link'}
 else if(j.assessment==='Completed'){t='Assessment done';k='check'}
 else if(j.referral){t='Follow up on referral';k='send'}
 }
 let label=s?(view===0?(t==='Set follow-up'?'Follow up':t)+' · ':'')+fmt(s):t
 return btn((view===1||view===3||d&&!j.follow?'detail:':'outreach:')+j.id,icon(k,16)+esc(label),'step '+(s&&s<=week?'urgent':''))
}
function results(){
 if(page===3)return findResults();if(page===2)return mapResults()
 let list=filtered(),grid=layout==='grid'
 let info=['','By date, including rolling applications','Overdue and due in the next 7 days','Interviews and assessments, including completed stages','Rejected, withdrawn and closed roles'][view]
 $('#results').innerHTML=(info?'<p class="info">'+info+'</p>':'')+(list.length?'<section class="'+(grid?'cards':'table')+'">'+(grid?'':'<div class="row heading"><span>Company & role</span><span>Location</span><span>Status</span><span>'+['Next step','Deadline','Follow-up','Stage','Outcome'][view]+'</span><span></span></div>')+list.map(j=>'<article class="row" data-job="'+j.id+'">'+company(j)+'<span class="loc">'+icon('pin',16)+esc(j.location||unk)+'</span><div>'+badge(j)+'</div><div>'+step(j)+'</div><div class="actions">'+star(j)+ib('more:'+j.id,'dots','Options for '+j.company)+'</div></article>').join('')+'</section><div class="foot">'+list.length+' '+(list.length===1?'opportunity':'opportunities')+(q||category!==-1||Object.values(filter).some(Boolean)?btn('clear','Clear filters','textbtn'):'')+'</div>':empty(['No matching opportunities','No deadlines recorded','No follow-ups due','No interviews or assessments','No closed applications'][view],btn('reset','View all active','btn')+btn('edit','Add opportunity','btn primary')))
}
function empty(title,controls){return '<section class="empty"><h2>'+title+'</h2><div>'+controls+'</div></section>'}

const eligibility=[unk,'Eligible','No class minimum listed','Conditional','Not eligible']
const assessment=[unk,'None','Invited','In progress','Completed','Passed','Unsuccessful']
const interview=[unk,'None','Requested','Scheduled','Completed','Next round','Final round']
const opt=(arr,v)=>arr.map(x=>'<option '+(x===v?'selected':'')+' value="'+esc(x)+'">'+esc(x||'Any')+'</option>').join('')
function field(o,k,t,type='text',wide=false,extra=''){
 const v=o[k]??''
 return '<label class="field '+(wide?'wide':'')+'">'+esc(t)+(Array.isArray(type)?'<select name="'+k+'">'+opt(type,v)+'</select>':type==='area'?'<textarea rows="3" maxlength="6000" name="'+k+'">'+esc(v)+'</textarea>':'<input type="'+type+'" name="'+k+'" value="'+esc(v)+'" maxlength="1200" '+extra+(type==='url'?' pattern="https?://.+" placeholder="https://"':'')+'>')+'</label>'
}
function tick(k,v,t,value='1'){return '<label class="tick"><input type="checkbox" name="'+k+'" value="'+esc(value)+'" '+(v?'checked':'')+'>'+esc(t)+'</label>'}
const sect=(title,html)=>'<h3 class="wide">'+title+'</h3>'+html
function form(title,k,id,html,save='Save changes',left=''){modal(title,'<form id="'+k+'" data-id="'+(id||'')+'"><div class="fields">'+html+'</div><div class="bottom">'+left+btn('cancel','Cancel','btn')+'<button class="btn primary">'+save+'</button></div></form>','form')}
function edit(j={}){
 const f=(...a)=>field(j,...a)
 form(j.id?'Edit opportunity':'Add opportunity','job',j.id,
 f('company','Company *','text',false,'required pattern=".*\\S.*"')+f('role','Role *','text',false,'required pattern=".*\\S.*"')+f('location','Location')+f('status','Application status',statusList)+
 f('link','Application link','url',true)+f('verification','Link verification',[unverified,verified,'Possible match'])+f('checked','Last verified','date')+
 '<div class="group wide">'+tags.map((x,i)=>tick('tags',j.tags?.includes(i),x,i)).join('')+'</div>'+
 f('eligibility','Freshman / rising sophomore',eligibility)+f('requirements','Eligibility details')+f('posted','Posting date','date')+f('due','Application deadline','date')+f('close','Posting status',[unk,'Open','Rolling','Closed'])+f('applied','Applied on','date')+
 f('responsibilities','Responsibilities','area',true)+jdBox(j)+
 sect('Hiring process',f('assessment','Assessment status',assessment)+f('testDate','Assessment due','date')+f('interview','Interview status',interview)+f('meet','Interview date','date')+f('referral','Referral')+f('follow','Follow-up date','date')+f('contact','Recruiter or hiring manager')+f('linkedin','LinkedIn profile','url'))+
 sect('Company details',f('sizeType','Headcount source',[unk,'Reported','Estimated'])+f('size','Employees or range')+f('revType','Revenue source',[unk,'Private','Reported','Estimated'])+f('revenue','Annual revenue with currency')+f('year','Revenue year','number',false,'min="1800" max="2200"')+f('source','Company data source','url'))+
 f('notes','Notes','area',true)+tick('star',j.star,'Shortlist for comparison'),j.id?'Save changes':'Add opportunity')
}
function outreach(j){
 form('Outreach · '+j.company,'outreach',j.id,field(j,'contact','Recruiter or hiring manager')+field(j,'linkedin','LinkedIn profile','url')+field(j,'referral','Referral')+field(j,'follow','Next follow-up','date')+sect('Log a contact',field({date:today},'date','Date','date')+field({},'channel','Channel',['LinkedIn','Email','Phone','In person','Other'])+field({},'entry','Message or outcome (optional)','area',true))+'<div class="wide">'+historyList(j)+'</div>','Save outreach')
}
function historyList(j){return (j.history||[]).map(x=>'<p class="log"><b>'+esc(fmt(x.date,true)+' · '+x.channel)+'</b><br>'+esc(x.entry)+'</p>').join('')}
function facts(j){
 const annotated=(t,s)=>s?s+' · '+(t||'Source unknown'):t||unk
 return [['Application status',j.status],['Location',j.location],['Freshman / rising sophomore',j.eligibility],['Requirements',j.requirements],['Responsibilities',j.responsibilities],['Categories',j.tags.map(i=>tags[i]).join(', ')],['Deadline',j.due?fmt(j.due,true):j.close],['Posting status',j.close],['Posted',fmt(j.posted,true)],['Applied',fmt(j.applied,true)],['Assessment',j.assessment+(j.testDate?' · '+fmt(j.testDate,true):'')],['Interview',j.interview+(j.meet?' · '+fmt(j.meet,true):'')],['Referral',j.referral],['Contact',j.contact],['Follow-up',fmt(j.follow,true)],['Employees',annotated(j.sizeType,j.size)],['Annual revenue',annotated(j.revType,j.revenue)+(j.revenue?' · '+(j.year||'Year unknown'):'')],['Link verification',j.link?(j.verification||unverified)+(j.checked?' · '+fmt(j.checked,true):''):unk],['Notes',j.notes]].map(([k,v])=>[k,String(v||unk).replace(/^undefined/,unk)])
}
function links(j){return anchor(j.link,j.verification===verified?'Employer posting':'Check listing')+anchor(j.linkedin,'LinkedIn')+anchor(j.source,'Company source')}
function detail(j){
 modal(j.company,'<div class="pad"><div class="summary">'+logo(j)+'<b>'+esc(j.role)+'</b></div><div class="links">'+links(j)+'</div>'+packetCard(j)+'<dl>'+facts(j).map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'+historyList(j)+'</div><div class="bottom">'+ib('remove:'+j.id,'trash','Delete opportunity','danger')+btn('outreach:'+j.id,icon('send')+'Outreach','btn')+btn('edit:'+j.id,icon('edit')+'Edit','btn primary')+'</div>')
}
function selected(){
 const a=jobs().filter(j=>compareIds.length?compareIds.includes(j.id):j.star&&!closed(j))
 return a.slice(0,4)
}
function comparison(){
 const a=selected()
 if(!a.length)return empty('Choose up to four opportunities',btn('pick','Choose roles','btn primary'))
 return '<p class="info">'+(compareIds.length?'Custom selection':'Showing up to four active starred opportunities')+'</p><div class="compare"><table><thead><tr><th>Opportunity</th>'+a.map(j=>'<th>'+company(j)+'</th>').join('')+'</tr></thead><tbody>'+facts(a[0]).map(([k],i)=>'<tr><th>'+k+'</th>'+a.map(j=>'<td>'+esc(facts(j)[i][1])+'</td>').join('')+'</tr>').join('')+'<tr><th>Sources & contact</th>'+a.map(j=>'<td><div class="links">'+(links(j)||unk)+'</div></td>').join('')+'</tr></tbody></table></div>'
}
function pick(){if(!jobs().length)return modal('Compare roles','<div class="pad">No opportunities this season.</div>');form('Choose up to four roles','pick','',jobs().map(j=>'<div class="wide">'+tick('ids',selected().includes(j),j.company+' · '+j.role,j.id)+'</div>').join(''),'Compare',btn('shortlist','Use stars','textbtn'))}
function eventsPage(){
 let months=[...new Set(data.events.map(e=>e.date.slice(0,7)))].sort()
 return '<div class="bar">'+search('Search hackathons, cities, or topics')+'<select id="region" aria-label="State"><option value="">All states</option>'+opt([...new Set(data.events.map(e=>e.state))].sort(),region)+'</select><select id="month" aria-label="Event month"><option value="">All months</option>'+months.map(m=>'<option value="'+m+'" '+(month===m?'selected':'')+'>'+new Date(m+'-01T12:00').toLocaleDateString('en-US',{month:'long',year:'numeric'})+'</option>').join('')+'</select>'+btn('only',icon('star')+'Saved','btn '+(savedOnly?'on':''))+'</div><div id="results"></div>'
}
const evDate=e=>fmt(e.date)+(e.end&&e.end!==e.date?' – '+fmt(e.end):'')+', '+e.date.slice(0,4)
function mapResults(){
 let a=data.events.filter(e=>(!month||month===e.date.slice(0,7))&&(!region||region===e.state)&&(!savedOnly||e.star)&&isMatch(e.name,e.city,e.state,e.description,e.date,e.time,evDate(e))).sort((x,y)=>x.date.localeCompare(y.date))
 if(!a.length){$('#results').innerHTML=empty('No matching events',btn('reset','Show all','btn'));return}
 let e=a.find(x=>x.id===focusId)||a.find(x=>(x.end||x.date)>=today)||a[0];focusId=e.id
 let pos=o=>project(+o.lat,+o.lon),[x,y]=pos(e),past=(e.end||e.date)<today,expired=e.due&&e.due<today
 let pins=a.map(o=>{let [px,py]=pos(o);return '<div class="point" style="left:'+px/9.6+'%;top:'+py/5.55+'%;--scale:'+1/zoom+'">'+btn('pin:'+o.id,'<svg viewBox="0 0 30 38" width="27"><path d="M15 37Q1 22 1 15a14 14 0 1 1 28 0Q29 22 15 37Z" stroke="white" stroke-width="2" fill="currentColor"/><circle cx="15" cy="15" r="5" fill="white"/></svg>','marker '+(e===o?'picked':''),o.name+' · '+o.city+', '+o.state+' · '+evDate(o))+'</div>'}).join('')
 $('#results').innerHTML='<section class="atlas"><div class="map"><div class="land" style="transform:scale('+zoom+');transform-origin:'+x/9.6+'% '+y/5.55+'%">'+country+pins+'</div><div class="zoom">'+ib('zoom:1','plus','Zoom in')+ib('zoom:-1','minus','Zoom out')+ib('zoom:0','reset','Reset zoom')+'</div></div><div class="event"><div class="spread"><h2>'+esc(e.name)+'</h2>'+ib('saveevent:'+e.id,'star',e.star?'Unsave event':'Save event',e.star?'starred':'')+'</div><p>'+icon('pin',17)+esc(e.city+', '+e.state)+'</p><p>'+icon('calendar',17)+esc(evDate(e))+'</p><p>'+icon('clock',17)+esc(e.time||'Time not announced')+'</p><div class="desc">'+esc(e.description)+'</div><small>Registration · '+esc(past?'Event ended':expired?'Deadline passed':e.due?'Due '+(e.windowText||fmt(e.due,true)):e.windowText||unk)+'</small><div class="links">'+anchor(e.link||e.source,past||expired||e.windowText==='Reported closed'?'Event portal':e.link?'Apply':'Registration info','btn primary')+(e.link?anchor(e.source,'Event site'):'')+ib('event:'+e.id,'edit','Edit event')+'</div><small>'+(e.checked?'Checked '+fmt(e.checked,true):'Unverified')+'</small></div></section><div class="foot">'+a.length+' events · Approximate locations</div><section class="table events">'+a.map(o=>btn('pin:'+o.id,'<b>'+esc(o.name)+'</b><span>'+esc(o.city+', '+o.state)+'</span><span>'+evDate(o)+'</span><span>'+esc(o.time||'Time unknown')+'</span>',o===e?'highlight':'')).join('')+'</section>'
}
function eventForm(e={}){
 const f=(...a)=>field(e,...a)
 form(e.id?'Edit event':'Add event','event',e.id,f('name','Hackathon *','text',true,'required')+f('city','City *','text',false,'required')+f('state','State abbreviation *','text',false,'required pattern="[A-Za-z]{2}"')+f('date','Start date *','date',false,'required')+f('end','End date','date')+f('time','Local times and time zone','text',true)+f('lat','Latitude *','number',false,'step="any" min="18" max="72" required')+f('lon','Longitude *','number',false,'step="any" min="-180" max="-66" required')+f('source','Event website *','url',true,'required')+f('link','Apply URL','url',true)+f('description','Description','area',true)+f('due','Apply by','date')+f('windowText','Registration details')+f('checked','Last verified','date')+tick('star',e.star,'Saved'),e.id?'Save changes':'Add event',e.id?ib('removeevent:'+e.id,'trash','Delete event','danger'):'')
}

function choices(el,cmd,items,value){menu(el,items.map((s,i)=>btn(cmd+':'+i,esc(s)+(s===value?icon('check',16):''))).join(''))}
const sorts=['Default','Company','Status','Deadline','Follow-up','Recently updated']
function setSeason(s){season=s;localStorage.setItem('season',s);page=0;compareIds=[];reset();render()}
function modify(id,fields,msg){return change(d=>Object.assign(d.jobs.find(j=>j.id===id),fields,{updated:Date.now()}),msg)}
function backup(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='Runway-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button[data-act]'),row=ev.target.closest('[data-job]');hide()
 if(!el){if(row)detail(get(row.dataset.job));return}
 if(busy)return
 const [a,id]=el.dataset.act.split(':'),j=get(id)
 switch(a){
 case 'cancel':return close()
 case 'reload':return location.reload()
 case 'page':page=+id;reset();render();if(page===3&&scan?.season!==season)return refreshSearch();return
 case 'refresh':return refreshSearch()
 case 'track':return trackLead(shownLeads[id])
 case 'showMore':findLimit+=24;return findResults()
 case 'clearFind':reset();break
 case 'season':return choices(el,'choose',[...data.seasons,'+ New season'],season)
 case 'choose':if(data.seasons[id])return setSeason(data.seasons[id]);return form('New season','create','',field({},'season','Season name','text',true,'placeholder="Summer 2028" required'),'Create season')
 case 'settings':return menu(el,btn('create','New season')+btn('export','Export backup')+btn('import','Restore backup')+btn('about','About the data'))
 case 'about':return modal('About the data','<div class="pad"><p>'+ (local?'This copy saves in this browser. Export a backup before switching devices.':'Records save to your private workspace.')+'</p><p>Active includes saved leads and open applications. A closed posting does not automatically mean a rejection. Follow-ups include overdue dates and the next seven days.</p><p>Stars select your strongest roles for comparison. New seasons start with an empty tracker. Events are shared across seasons.</p><p>Optional local profiles enable PDF review and download. Keep your profile, personal builds and backups private.</p><p>Initial listings were checked on December 12, 2026. Confirm availability with each organizer or employer. Links marked verified were checked directly or confirmed by you. Event times are local. Applications searches your own records. Find internships checks external sources when opened and on refresh.</p></div>')
 case 'create':return form('New season','create','',field({},'season','Season name','text',true,'required placeholder="Summer 2028"'),'Create season')
 case 'export':return backup()
 case 'import':return form('Restore backup','import','', '<div class="wide">Restoring replaces all seasons and hackathons. Export your current data first.</div><input class="wide" type="file" accept=".json" name="file" required>','Replace data')
 case 'view':view=+id;order='Default';break
 case 'category':return choices(el,'cat',['All categories',...tags],tags[category]||'All categories')
 case 'cat':category=id-1;break
 case 'order':return choices(el,'sort',sorts,order)
 case 'sort':order=sorts[id];break
 case 'filter':return form('Filter opportunities','filter','',field(filter,'status','Application status',['',...statusList])+field(filter,'eligibility','Freshman / rising sophomore',['',...eligibility])+tick('star',filter.star,'Shortlisted only')+tick('verified',filter.verified,'Verified links only'),'Apply filters',btn('clear','Clear filters','textbtn'))
 case 'reset':reset();break
 case 'clear':close();category=-1;filter={};q='';break
 case 'layout':layout=id;localStorage.setItem('layout',layout);break
 case 'more':return menu(el,btn('detail:'+id,'View details')+btn('edit:'+id,'Edit opportunity')+btn('outreach:'+id,'Log outreach')+btn('remove:'+id,'Delete','danger'))
 case 'edit':return edit(j)
 case 'status':return choices(el,'stage'+id,statusList,j.status)
 case 'packet':return review(j)
 case 'pdf':return fileDownload(j)
 case 'apply':return openEmployer(j)
 case 'applied':return markApplied(j)
 case 'retrieve':return retrieve(j,el)
 case 'detail':return detail(j)
 case 'outreach':return outreach(j)
 case 'star':compareIds=[];return modify(id,{star:!j.star},j.star?'Removed from shortlist':'Shortlisted for comparison')
 case 'removeevent':case 'remove':return form('Delete '+(j?.company||evt(id).name)+'?',a,id,'<div class="wide">This permanently removes the record and its notes.</div>','Delete')
 case 'shortlist':compareIds=[];close();break
 case 'pick':return pick()
 case 'pin':focusId=id;mapResults();if(el.closest('.events'))$('.atlas').scrollIntoView({behavior:'smooth',block:'center'});return
 case 'only':savedOnly=!savedOnly;break
 case 'zoom':zoom=id==='0'?1:Math.min(4,Math.max(1,zoom+id*.5));return mapResults()
 case 'event':return eventForm(evt(id))
 case 'saveevent':return change(d=>{let e=d.events.find(x=>x.id===id);e.star=!e.star},evt(id).star?'Event removed from saved':'Event saved')
 default:if(a.startsWith('stage')){
 const r=a.slice(5),status=statusList[id],o={status}
 if(status==='Applied'&&!get(r).applied&&get(r).status==='Saved')o.applied=today
 return modify(r,o,'Status updated')
 }
 }
 render()
})
document.addEventListener('input',e=>{if(e.target.name==='jobText')delete e.target.dataset.fetched;if(e.target.id==='query'){q=e.target.value;findLimit=24;results()}if(e.target.id==='cityFilter'){cityFilter=e.target.value;findLimit=24;findResults()}})
document.addEventListener('change',e=>{
 let t=e.target
 if(t.id==='findSource'||t.id==='findSort'||t.id==='findTag'){if(t.id==='findSource')sourceFilter=t.value;if(t.id==='findSort')searchSort=t.value;if(t.id==='findTag')category=+t.value;findLimit=24;return findResults()}
 if(t.form?.id==='event'&&['link','source'].includes(t.name))t.form.elements.checked.value='';if(t.id==='region'){region=t.value;mapResults()}
 if(t.id==='month'){month=t.value;mapResults()}
 if(t.name==='link'&&t.form?.id==='job'){t.form.elements.verification.value=unverified;t.form.elements.checked.value=''}
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
window.addEventListener('resize',hide);window.addEventListener('scroll',hide)
document.addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return
 let f=e.target,fd=new FormData(f),v=Object.fromEntries(fd),id=f.dataset.id||crypto.randomUUID()
 for(let k in v)if(typeof v[k]==='string')v[k]=v[k].trim()
 switch(f.id){
 case 'create':
 if(!v.season||data.seasons.some(s=>s.toLowerCase()===v.season.toLowerCase()))return errorMsg('Enter a unique season name.')
 return change(d=>d.seasons.push(v.season),'Season created',()=>setSeason(v.season))
 case 'filter':filter=v;break
 case 'pick':{let ids=fd.getAll('ids');if(ids.length>4||!ids.length)return errorMsg('Select one to four roles.');compareIds=ids;break}
 case 'remove':return change(d=>d.jobs=d.jobs.filter(x=>x.id!==id),'Opportunity deleted',()=>compareIds=compareIds.filter(x=>x!==id))
 case 'removeevent':return change(d=>d.events=d.events.filter(x=>x.id!==id),'Event deleted')
 case 'outreach':{
 let {entry,date,channel,...other}=v,history=get(id).history||[]
 if(entry&&!date)return errorMsg('Choose a contact date.')
 if(entry)history=[{entry,date,channel},...history]
 return modify(id,{...other,history},'Outreach saved')
 }
 case 'rebuild':return rebuild(get(id),f)
 case 'job':{
 if(v.verification===verified&&!v.link)return errorMsg('Provide the employer link or choose Unverified.')
 if(v.verification===verified&&!v.checked)v.checked=today; if(v.verification!==verified)v.checked=''
 if(v.posted&&v.due&&v.posted>v.due)return errorMsg('Deadline must be on or after the posting date.')
 if(v.revenue&&!v.year)return errorMsg('Add the year for this revenue figure.')
 if(v.revenue&&[unk,'Private'].includes(v.revType))return errorMsg('Choose Reported or Estimated for the revenue figure.')
 if(v.size&&v.sizeType===unk)return errorMsg('Choose Reported or Estimated for headcount.')
 const job={...v,star:!!v.star,id,season,tags:fd.getAll('tags').map(Number),updated:Date.now()}
 return saveJob(job)
 }
 case 'event':
 if(v.date>v.end&&v.end)return errorMsg('Check the end date.')
 if(!v.name||!v.city)return errorMsg('Enter the event name and city.')
 v.state=v.state.toUpperCase()
 return change(d=>{d.events=d.events.filter(x=>x.id!==id);d.events.push({...v,id})},'Event saved',()=>{reset();focusId=id})
 case 'import':
 try{
 const n=JSON.parse(await v.file.text())
 if(!Array.isArray(n.seasons)||!n.seasons.length||!n.seasons.every(s=>typeof s==='string'&&s)||!Array.isArray(n.jobs)||!Array.isArray(n.events))throw Error()
 const ids=new Set()
 for(let x of [...n.jobs,...n.events]){
 if(!/^[a-zA-Z0-9-]+$/.test(x.id)||ids.has(x.id)||Object.hasOwn(x,'__proto__'))throw Error()
 ids.add(x.id)
 for(let [k,a] of Object.entries(x)){
 if(k==='tags'||k==='history')continue
 if(!['string','boolean','number'].includes(typeof a))throw Error()
 }
 if(x.history&&(!Array.isArray(x.history)||x.history.some(h=>!h||typeof h.entry!=='string'||typeof h.date!=='string'||typeof h.channel!=='string')))throw Error()
 }
 if(!n.jobs.every(j=>n.seasons.includes(j.season)&&typeof j.company==='string'&&typeof j.role==='string'&&Array.isArray(j.tags)&&j.tags.every(i=>Number.isInteger(i)&&tags[i])&&statusList.includes(j.status))||!n.events.every(e=>typeof e.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&isFinite(e.lat)&&isFinite(e.lon)))throw Error()
 for(const j of n.jobs){const fresh=makePacket(j);if(originalResume){Object.assign(j,fresh);delete j.resumePDF}}
 return change(d=>{d.jobs=n.jobs;d.events=n.events;d.seasons=n.seasons},'Backup restored',()=>setSeason(n.seasons[0]))
 }catch{return errorMsg('Choose a valid Runway JSON backup.')}
 }
 close();render()
})
start()
