import {DAYS,CATEGORIES,initialState,localDate,loadState,saveState,summary,percentage,attendanceAdvice,
  recordAttendance,addCourse,removeCourse,saveClass,saveExam,saveAnnouncement,toggleRead,deleteRecord,grade} from './model.mjs';

const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let storage;try{storage=window.localStorage;}catch{storage=null;}
const loaded=loadState(storage);
let state=loaded.state;
const modules=[['dashboard','▦','Dashboard'],['profile','◉','My Profile'],['attendance','✓','Attendance'],['courses','▤','My Courses'],['timetable','▦','Timetable'],['exams','◇','Examinations'],['announcements','●','Announcements']];
let section='dashboard';
const filters={courses:'',timetable:'all',exams:'all',announcements:'all'};
let toastTimer,dialogAction;
const baseNotice='Academic demonstration · Use fictional data only. Records stay in this browser; not connected to any university.';
function note(warning=''){$('storage-note').textContent=warning?`${baseNotice} ${warning}`:baseNotice;$('storage-note').classList.toggle('warning',!!warning);}
note(loaded.warning);
function persist(){const ok=saveState(storage,state);note(ok?'':'Browser storage is unavailable; changes may disappear on refresh.');}
function toast(message,error=false){const box=$('toast');box.textContent=message;box.className='visible'+(error?' error':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.className='',3500);}
function change(fn,message){try{fn();persist();render();toast(message);}catch(e){toast(e.message,true);}}
function courseName(code){return state.courses.find(c=>c.code===code)?.name??code}
const metric=(name,value,sub,color)=>`<div class="metric ${color}"><span>${esc(name)}</span><b>${esc(value)}</b><small>${esc(sub)}</small></div>`;
const tag=(value,color='')=>`<span class="tag ${color}">${esc(value)}</span>`;
const heading=(title,subtitle,button='')=>`<div class="page-head"><div><h1>${esc(title)}</h1><p class="muted">${esc(subtitle)}</p></div>${button}</div>`;
const btn=(label,action,id='',cls='secondary sm')=>`<button type="button" class="${cls}" data-action="${action}" data-id="${esc(id)}">${esc(label)}</button>`;
const empty=msg=>`<div class="empty">${esc(msg)}</div>`;
const dateText=d=>new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const progress=p=>`<div class="progress" role="progressbar" aria-valuenow="${p.toFixed(1)}" aria-valuemin="0" aria-valuemax="100" aria-label="Attendance"><span class="${p<75?'low':''}" style="width:${Math.min(100,Math.max(0,p))}%"></span></div>`;
const courseOptions=()=>state.courses.map(c=>[c.code,`${c.code} — ${c.name}`]);
const options=(items,selected)=>items.map(item=>{let [v,label]=Array.isArray(item)?item:[item,item];return `<option value="${esc(v)}"${String(v)===String(selected)?' selected':''}>${esc(label)}</option>`;}).join('');
const select=(name,label,items,selected)=>`<label class="field">${esc(label)}<select name="${name}" required>${options(items,selected)}</select></label>`;
const input=(name,label,value='',type='text',attrs='')=>`<label class="field">${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const row=(a,b)=>`<div class="form-row">${a}${b}</div>`;
const table=(headers,rows,emptyText)=>`<div class="table-wrap"><table><thead><tr>${headers.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(cells=>`<tr>${cells.map(x=>`<td>${x}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${headers.length}" class="empty">${esc(emptyText)}</td></tr>`}</tbody></table></div>`;
function nav(){ $('nav').innerHTML=modules.map(([id,icon,title])=>`<a href="#${id}" class="nav-link ${section===id?'active':''}" ${section===id?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${icon}</span>${title}</a>`).join('');}
function dashboard(){
 const s=summary(state);
 const upcoming=state.exams.filter(x=>x.date>=localDate()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,3);
 const notices=[...state.announcements].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);
 const atRisk=state.courses.filter(c=>c.conducted&&percentage(c.attended,c.conducted)<75);
 return `<div class="hero"><small>SEMESTER 3 · ARTIFICIAL INTELLIGENCE</small><h1>Welcome back, Demo Student.</h1><p>Manage your academic schedule, monitor attendance and keep up with your courses in one place.</p></div>
 <div class="metrics">${metric('Overall attendance',s.conducted?s.attendance.toFixed(1)+'%':'—',s.attended+' of '+s.conducted+' classes','emerald')}${metric('Registered courses',s.courses,s.credits+' total credits','blue')}${metric('Upcoming exams',s.upcoming,'Scheduled demo exams','violet')}${metric('Unread notices',s.unread,'Announcements','amber')}</div>
 <div class="grid-two"><div class="panel"><div class="section-heading"><h2>Attendance overview</h2><a href="#attendance">View all →</a></div>
 ${state.courses.length?state.courses.map(c=>{const p=percentage(c.attended,c.conducted);return `<div class="line-item"><div style="flex:1"><div class="progress-label"><strong>${esc(c.name)}</strong><span>${c.conducted?p.toFixed(1)+'%':'—'}</span></div>${progress(p)}<small>${c.attended} / ${c.conducted} classes</small></div></div>`}).join(''):empty('No courses registered.')}
 ${atRisk.length?`<p class="note">${atRisk.length} subject${atRisk.length===1?' is':'s are'} below the 75% demonstration threshold.</p>`:''}</div>
 <div><div class="panel"><div class="section-heading"><h2>Upcoming examinations</h2><a href="#exams">View all →</a></div>${upcoming.length?upcoming.map(e=>`<div class="line-item"><div><strong>${esc(e.title)}</strong><small>${esc(courseName(e.code))} · ${esc(e.venue)}</small></div><div class="line-meta">${tag(dateText(e.date),'purple')}<small>${esc(e.time)}</small></div></div>`).join(''):empty('No upcoming exams.')}</div>
 <div class="panel stack"><div class="section-heading"><h2>Recent notices</h2><a href="#announcements">View all →</a></div>${notices.length?notices.map(a=>`<div class="line-item"><div><strong>${esc(a.title)}</strong><small>${esc(a.category)} · ${esc(dateText(a.date))}</small></div>${tag(a.read?'Read':'Unread',a.read?'':'green')}</div>`).join(''):empty('No notices.')}</div></div></div>`;
}
function profile(){return heading('My Profile','Fictional academic profile from the original project.')+`<div class="panel"><div class="profile-head"><div class="avatar" aria-hidden="true">DS</div><div><h2>Demo Student</h2><p class="muted">B.Tech · Artificial Intelligence</p>${tag('Example profile','green')}</div></div><dl class="profile-grid">${[['Full name','Demo Student'],['Register number','DEMO-STUDENT'],['Degree','B.Tech'],['Department','Artificial Intelligence'],['Year','Second year'],['Semester','3'],['Sample CGPA','8.5 (illustrative)'],['Academic status','Active (fictional)']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div><p class="note">The profile and CGPA are fixed example values, not calculated academic records.</p>`;}
function attendance(){
 const s=summary(state);
 return heading('Attendance Management','Log fictional present and absent classes. The 75% threshold is illustrative.')+`<div class="metrics">${metric('Overall attendance',s.conducted?s.attendance.toFixed(1)+'%':'—','Weighted by classes','emerald')}${metric('Present classes',s.attended,'Across registered subjects','blue')}${metric('Absent classes',s.conducted-s.attended,'Across registered subjects','amber')}${metric('Total classes',s.conducted,'All recorded classes','violet')}</div><div class="attendance-grid">${state.courses.length?state.courses.map(c=>{const p=percentage(c.attended,c.conducted);return `<article class="panel"><div class="course-header"><div><h3>${esc(c.name)}</h3><small>${esc(c.code)} · ${c.attended}/${c.conducted} classes</small></div>${tag(c.conducted?p.toFixed(1)+'%':'Not recorded',!c.conducted?'':p>=75?'green':'amber')}</div>${progress(p)}<p class="muted">${esc(attendanceAdvice(c))}</p><div class="actions">${btn('Mark present','present',c.code,'sm')}${btn('Mark absent','absent',c.code)}</div></article>`}).join(''):empty('Register a course first.')}</div>`;
}
function courses(){
 const query=filters.courses.toLowerCase();
 const matches=state.courses.filter(c=>(c.code+' '+c.name).toLowerCase().includes(query));
 return heading('My Courses','Manage registered example courses.',btn('+ Add course','add-course','',''))+`<div class="metrics">${metric('Registered courses',state.courses.length,'Current demo records','emerald')}${metric('Total credits',summary(state).credits,'Across all courses','blue')}</div>
 <div class="toolbar"><label for="course-search">Search</label><input id="course-search" placeholder="Course name or code" value="${esc(filters.courses)}"><span class="count">${matches.length} courses</span></div>
 <div id="course-list" class="course-grid">${matches.length?matches.map(c=>`<article class="panel"><div class="course-header"><div><h3>${esc(c.name)}</h3><small>${esc(c.code)} · Semester ${c.semester}</small></div>${tag(c.credits+' credits','purple')}</div><div class="actions">${btn('Remove course','remove-course',c.code,'danger sm')}</div></article>`).join(''):empty('No matching courses.')}</div>`;
}
function timetable(){
 const entries=[...state.timetable].filter(t=>filters.timetable==='all'||String(t.day)===filters.timetable).sort((a,b)=>a.day-b.day||a.start.localeCompare(b.start));
 return heading('Weekly Timetable','Plan example classes and avoid schedule clashes.',btn('+ Add class','add-class','',''))+`<div class="toolbar"><label for="day-filter">Day</label><select id="day-filter">${options([['all','All days'],...DAYS.map((x,i)=>[i,x])],filters.timetable)}</select><span class="count">${entries.length} classes</span></div>`+
 table(['Day','Time','Course','Room','Actions'],entries.map(t=>[esc(DAYS[t.day]),esc(t.start+' – '+t.end),`<strong>${esc(courseName(t.code))}</strong><small>${esc(t.code)}</small>`,esc(t.room),`<div class="actions">${btn('Edit','edit-class',t.id)}${btn('Delete','delete-class',t.id,'danger sm')}</div>`]),'No classes for this filter.')+
 '<p class="note">Classes must use registered courses. Same-day time overlaps are rejected; back-to-back classes are allowed.</p>';
}
function exams(){
 const items=[...state.exams].filter(e=>filters.exams==='all'||(filters.exams==='upcoming'&&e.date>=localDate())||(filters.exams==='entered'&&e.scored!==null)||(filters.exams==='pending'&&e.scored===null)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 return heading('Examinations & Results','Schedule sample exams and enter fictional marks.',btn('+ Add exam','add-exam','',''))+`<div class="metrics">${metric('Scheduled exams',state.exams.length,'All demo exams','blue')}${metric('Results entered',state.exams.filter(e=>e.scored!==null).length,'Demo grading scale','emerald')}</div>
 <div class="toolbar"><label for="exam-filter">Show</label><select id="exam-filter">${options([['all','All exams'],['upcoming','Upcoming / today'],['entered','Results entered'],['pending','Results pending']],filters.exams)}</select><span class="count">${items.length} exams</span></div>`+
 table(['Date / time','Exam','Venue','Marks','Grade','Actions'],items.map(e=>{const p=e.scored===null?null:percentage(e.scored,e.maximum);return [`${esc(dateText(e.date))}<small>${esc(e.time)}</small>`,`<strong>${esc(e.title)}</strong><small>${esc(e.code)}</small>`,esc(e.venue),e.scored===null?'Pending':esc(e.scored+' / '+e.maximum),p===null?tag('Pending'):tag(grade(p)+' · '+p.toFixed(1)+'%',p>=50?'green':'red'),`<div class="actions">${btn('Edit','edit-exam',e.id)}${btn('Delete','delete-exam',e.id,'danger sm')}</div>`]}),'No exams for this filter.')+
 '<p class="note">Demonstration grades: O ≥90%, A+ ≥80%, A ≥70%, B+ ≥60%, B ≥50%, F below 50%. Not official university grades or CGPA.</p>';
}
function announcements(){
 const items=[...state.announcements].filter(a=>filters.announcements==='all'||(filters.announcements==='unread'&&!a.read)||(filters.announcements==='important'&&a.important)||(filters.announcements==='read'&&a.read)).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
 return heading('Announcements','Manage fictional notices and track read status.',btn('+ Add notice','add-notice','',''))+`<div class="toolbar"><label for="notice-filter">Show</label><select id="notice-filter">${options([['all','All notices'],['unread','Unread'],['read','Read'],['important','Important']],filters.announcements)}</select><span class="count">${items.length} notices</span></div>
 ${items.length?items.map(a=>`<article class="panel stack"><div class="course-header"><div><h3>${esc(a.title)}</h3><small>${esc(a.category)} · ${esc(dateText(a.date))}</small></div><div>${a.important?tag('Important','amber')+' ':''}${tag(a.read?'Read':'Unread',a.read?'':'green')}</div></div><p class="muted" style="margin-top:10px;white-space:pre-wrap;overflow-wrap:anywhere">${esc(a.message)}</p><div class="actions">${btn(a.read?'Mark unread':'Mark read','toggle-read',a.id,'sm')}${btn('Edit','edit-notice',a.id)}${btn('Delete','delete-notice',a.id,'danger sm')}</div></article>`).join(''):empty('No notices for this filter.')}`;
}
function render(){nav();const views={dashboard,profile,attendance,courses,timetable,exams,announcements};$('view').innerHTML=views[section]();document.title=`${modules.find(m=>m[0]===section)[2]} | CampusConnect`;}
function route(){const hash=location.hash.slice(1);section=modules.some(m=>m[0]===hash)?hash:'dashboard';render();window.scrollTo(0,0);}
function editDialog(title,body,fn,label='Save'){
 $('dialog-title').textContent=title;$('form-content').innerHTML=body;$('form-error').textContent='';$('submit-dialog').textContent=label;dialogAction=fn;$('editor').showModal();
}
function confirmDialog(title,message,fn){editDialog(title,`<p class="muted">${esc(message)}</p>`,fn,'Confirm');}
function editCourse(){editDialog('Add a fictional course',input('code','Course code','','text','required maxlength="20" placeholder="e.g. WEB101"')+input('name','Course name','','text','required maxlength="100" placeholder="Web development"')+row(input('credits','Credits',3,'number','required min="1" max="10" step="1"'),input('semester','Semester',3,'number','required min="1" max="12" step="1"')),values=>{addCourse(state,values);return 'Course added.';});}
function editClass(id=null){
 if(!state.courses.length){toast('Register a course first.',true);return;}
 const e=state.timetable.find(x=>x.id===id)??{code:state.courses[0].code,day:0,start:'09:00',end:'10:00',room:''};
 editDialog(id?'Edit class':'Add a fictional class',select('code','Course',courseOptions(),e.code)+select('day','Day',DAYS.map((d,i)=>[i,d]),e.day)+row(input('start','Start time',e.start,'time','required'),input('end','End time',e.end,'time','required'))+input('room','Room',e.room,'text','required maxlength="40" placeholder="A-201"'),values=>{saveClass(state,values,id);return 'Class saved.';});
}
function editExam(id=null){
 if(!state.courses.length){toast('Register a course first.',true);return;}
 const e=state.exams.find(x=>x.id===id)??{code:state.courses[0].code,title:'',date:localDate(1),time:'09:00',venue:'',maximum:100,scored:''};
 editDialog(id?'Edit exam / result':'Add a fictional exam',select('code','Course',courseOptions(),e.code)+input('title','Exam title',e.title,'text','required maxlength="100"')+row(input('date','Date',e.date,'date','required'),input('time','Time',e.time,'time','required'))+input('venue','Venue',e.venue,'text','required maxlength="40"')+row(input('maximum','Maximum marks',e.maximum,'number','required min="0.01" max="1000" step="0.01"'),input('scored','Scored marks (blank if pending)',e.scored??'','number','min="0" max="1000" step="0.01"')),values=>{saveExam(state,values,id);return 'Exam saved.';});
}
function editNotice(id=null){
 const e=state.announcements.find(x=>x.id===id)??{title:'',category:'General',date:localDate(),message:'',important:false};
 editDialog(id?'Edit announcement':'Add fictional announcement',input('title','Title',e.title,'text','required maxlength="100"')+row(select('category','Category',CATEGORIES,e.category),input('date','Date',e.date,'date','required'))+`<label class="field">Fictional message<textarea name="message" required maxlength="500">${esc(e.message)}</textarea></label><label class="check"><input type="checkbox" name="important" ${e.important?'checked':''}> Important notice</label>`,values=>{values.important=values.important==='on';saveAnnouncement(state,values,id);return 'Announcement saved.';});
}
$('view').addEventListener('click',event=>{
 const el=event.target.closest('button[data-action]');if(!el)return;const {action,id}=el.dataset;const n=Number(id);
 if(action==='present'||action==='absent')change(()=>recordAttendance(state,id,action==='present'),'Attendance recorded.');
 else if(action==='add-course')editCourse();
 else if(action==='remove-course')confirmDialog('Remove course?', 'This removes the fictional course, its attendance, classes and exams from your browser demo.',()=>{removeCourse(state,id);return 'Course and related records removed.';});
 else if(action==='add-class')editClass();
 else if(action==='edit-class')editClass(n);
 else if(action==='add-exam')editExam();
 else if(action==='edit-exam')editExam(n);
 else if(action==='add-notice')editNotice();
 else if(action==='edit-notice')editNotice(n);
 else if(action==='toggle-read')change(()=>toggleRead(state,n),'Notice status updated.');
 else if(action.startsWith('delete-')){
  const collection={'delete-class':'timetable','delete-exam':'exams','delete-notice':'announcements'}[action];
  if(collection)confirmDialog('Delete demo record?', 'This removes only the selected fictional record from this browser.',()=>{deleteRecord(state,collection,n);return 'Demo record removed.';});
 }
});
$('view').addEventListener('change',e=>{const target={'day-filter':'timetable','exam-filter':'exams','notice-filter':'announcements'}[e.target.id];if(target){filters[target]=e.target.value;render();$(e.target.id)?.focus();}});
$('view').addEventListener('input',e=>{if(e.target.id==='course-search'){const value=e.target.value;const position=e.target.selectionStart;filters.courses=value;render();const newInput=$('course-search');newInput.focus();newInput.setSelectionRange(position,position);}});
$('edit-form').addEventListener('submit',e=>{e.preventDefault();try{const values=Object.fromEntries(new FormData($('edit-form')).entries());const msg=dialogAction(values);persist();$('editor').close();render();toast(msg);}catch(err){$('form-error').textContent=err.message;}});
$('close-dialog').onclick=()=>$('editor').close();$('cancel-dialog').onclick=()=>$('editor').close();
$('reset').onclick=()=>confirmDialog('Reset demo records?', 'Restore the starting fictional records and remove changes made in this browser.',()=>{state=initialState();Object.keys(filters).forEach(k=>filters[k]=k==='courses'?'':'all');return 'Sample records reset.';});
window.addEventListener('hashchange',route);
route();
