export const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
export const CATEGORIES = ['General','Academics','Examinations','Events'];
export const STORAGE_KEY = 'campusconnect.demo.v1';
const text = (value, label, max = 100) => {
  const s = String(value ?? '').trim();
  if (!s || s.length > max) throw new Error(`Enter ${label} (1–${max} characters).`);
  return s;
};
const integer = (value, min, max, label) => {
  const n = Number(value);
  if (value === '' || !Number.isInteger(n) || n < min || n > max) throw new Error(`${label} must be an integer between ${min} and ${max}.`);
  return n;
};
const number = (value, min, max, label) => {
  const n = Number(value);
  if (value === '' || !Number.isFinite(n) || n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
};
export const localDate = (offset=0, now=new Date()) => {
  const d = new Date(now);
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
};
const dateValue = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)) || new Date(value).toISOString().slice(0,10) !== value) throw new Error('Select a valid date.');
  return value;
};
const timeValue = value => {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new Error('Select a valid time.');
  return value;
};
const nextId = state => state.nextId++;
const requireCourse = (s, code) => {
  const course = s.courses.find(c=>c.code===code);
  if (!course) throw new Error('Choose a registered course.');
  return course;
};
export function initialState(now=new Date()) {
  return {
    version:1,nextId:20,
    courses:[
      {code:'21CSC101T',name:'Object Oriented Design',credits:3,semester:3,attended:38,conducted:42},
      {code:'21CSC201J',name:'Data Structures',credits:4,semester:3,attended:35,conducted:40},
      {code:'APP',name:'Application Programming',credits:3,semester:3,attended:28,conducted:40},
      {code:'COA',name:'Computer Organization',credits:3,semester:3,attended:36,conducted:42},
      {code:'21MAB201T',name:'Mathematics',credits:4,semester:3,attended:32,conducted:40}
    ],
    timetable:[
      {id:1,code:'21CSC201J',day:0,start:'09:00',end:'10:00',room:'A-201'},
      {id:2,code:'APP',day:0,start:'11:00',end:'12:00',room:'Lab-3'},
      {id:3,code:'COA',day:1,start:'09:00',end:'10:00',room:'B-104'},
      {id:4,code:'21MAB201T',day:2,start:'10:00',end:'11:00',room:'A-205'},
      {id:5,code:'21CSC101T',day:3,start:'13:00',end:'14:00',room:'C-102'},
      {id:6,code:'21CSC201J',day:4,start:'09:00',end:'10:00',room:'A-201'}
    ],
    exams:[
      {id:7,code:'21CSC201J',title:'DSA Internal Test',date:localDate(4,now),time:'09:00',venue:'A-201',maximum:50,scored:null},
      {id:8,code:'APP',title:'APP Practical',date:localDate(7,now),time:'10:00',venue:'Lab-3',maximum:100,scored:null},
      {id:9,code:'COA',title:'COA Quiz',date:localDate(-8,now),time:'14:00',venue:'B-104',maximum:20,scored:17}
    ],
    announcements:[
      {id:10,title:'Welcome to CampusConnect',category:'General',message:'Explore your fictional courses, attendance, timetable, exams and announcements.',date:localDate(-6,now),important:false,read:false},
      {id:11,title:'Internal Assessment Reminder',category:'Examinations',message:'Review the example examination schedule and venue.',date:localDate(-3,now),important:true,read:false},
      {id:12,title:'Attendance Review',category:'Academics',message:'Explore how the attendance calculator works with sample records.',date:localDate(-1,now),important:false,read:true}
    ]
  };
}
export function percentage(a,c) { return c ? 100*a/c : 0; }
export function summary(s) {
  const attended=s.courses.reduce((n,c)=>n+c.attended,0), conducted=s.courses.reduce((n,c)=>n+c.conducted,0);
  return {attendance:percentage(attended,conducted),attended,conducted,credits:s.courses.reduce((n,c)=>n+c.credits,0),
    courses:s.courses.length,unread:s.announcements.filter(a=>!a.read).length,
    upcoming:s.exams.filter(e=>e.date>=localDate()).length};
}
export function attendanceAdvice(c) {
  if (!c.conducted) return 'No classes recorded yet.';
  const delta=4*c.attended-3*c.conducted;
  if(delta<0) return `Attend the next ${-delta} class${delta===-1?'':'es'} to reach 75%.`;
  const missed=Math.floor(delta/3);
  return `Can miss ${missed} additional class${missed===1?'':'es'} and stay at or above 75%.`;
}
export function recordAttendance(s, code, present) {
  const c=requireCourse(s,code);
  if (typeof present!=='boolean') throw new Error('Choose Present or Absent.');
  c.conducted++; if(present)c.attended++;
}
export function addCourse(s, input) {
  const code=text(input.code,'course code',20).toUpperCase();
  if (!/^[A-Z0-9_-]+$/.test(code)) throw new Error('Use letters, numbers, hyphens or underscores for the course code.');
  if(s.courses.some(c=>c.code===code))throw new Error('Course already registered.');
  const c={code,name:text(input.name,'course name',100),credits:integer(input.credits,1,10,'Credits'),semester:integer(input.semester,1,12,'Semester'),attended:0,conducted:0};
  s.courses.push(c);return c;
}
export function removeCourse(s,code) {
  requireCourse(s,code);
  s.courses=s.courses.filter(c=>c.code!==code);
  s.timetable=s.timetable.filter(c=>c.code!==code);
  s.exams=s.exams.filter(c=>c.code!==code);
}
export function timetableClash(s,entry,ignoreId=null) {
  return s.timetable.some(t=>t.id!==ignoreId && t.day===entry.day && entry.start<t.end && t.start<entry.end);
}
function replaceRecord(list, entry, id) {
  if(id==null)list.push(entry);
  else {
    const idx=list.findIndex(x=>x.id===id);
    if(idx===-1)throw new Error('Record no longer exists.');
    list[idx]=entry;
  }
  return entry;
}
export function saveClass(s,input,id=null) {
  requireCourse(s,input.code);
  const entry={code:input.code,day:integer(input.day,0,5,'Day'),start:timeValue(input.start),end:timeValue(input.end),room:text(input.room,'fictional room',40)};
  if(entry.start>=entry.end)throw new Error('End time must be after start time.');
  if(timetableClash(s,entry,id))throw new Error('Schedule clash: another class overlaps this time.');
  if(id!==null&&!s.timetable.some(x=>x.id===id))throw new Error('Record no longer exists.');
  return replaceRecord(s.timetable,{...entry,id:id??nextId(s)},id);
}
export function grade(p) {
  return p>=90?'O':p>=80?'A+':p>=70?'A':p>=60?'B+':p>=50?'B':'F';
}
export function saveExam(s,input,id=null) {
  requireCourse(s,input.code);
  const maximum=number(input.maximum,0.01,1000,'Maximum marks');
  const scored=input.scored===''||input.scored==null?null:number(input.scored,0,maximum,'Scored marks');
  const entry={code:input.code,title:text(input.title,'exam title',100),date:dateValue(input.date),time:timeValue(input.time),venue:text(input.venue,'fictional venue',40),maximum,scored};
  if(id!==null&&!s.exams.some(x=>x.id===id))throw new Error('Record no longer exists.');
  return replaceRecord(s.exams,{...entry,id:id??nextId(s)},id);
}
export function saveAnnouncement(s,input,id=null) {
  if(!CATEGORIES.includes(input.category))throw new Error('Choose an announcement category.');
  const old=id==null?null:s.announcements.find(x=>x.id===id);
  if(id!==null&&!old)throw new Error('Record no longer exists.');
  const entry={title:text(input.title,'announcement title',100),category:input.category,
    message:text(input.message,'fictional message',500),date:dateValue(input.date),important:input.important===true,read:old?.read??false};
  return replaceRecord(s.announcements,{...entry,id:id??nextId(s)},id);
}
export function toggleRead(s,id) {
  const item=s.announcements.find(a=>a.id===id);
  if(!item)throw new Error('Record no longer exists.');
  item.read=!item.read;
}
export function deleteRecord(s,collection,id) {
  if(!['timetable','exams','announcements'].includes(collection))throw new Error('Unknown collection.');
  if(!s[collection].some(x=>x.id===id))throw new Error('Record no longer exists.');
  s[collection]=s[collection].filter(x=>x.id!==id);
}
export function validState(s) {
  if(!s||s.version!==1||!Number.isSafeInteger(s.nextId)||s.nextId<1||!['courses','timetable','exams','announcements'].every(k=>Array.isArray(s[k])))return false;
  try {
    const check={version:1,nextId:1,courses:[],timetable:[],exams:[],announcements:[]};
    for(const c of s.courses){
      const item=addCourse(check,c);
      if(item.code!==c.code||item.credits!==c.credits||item.semester!==c.semester||!Number.isSafeInteger(c.attended)||!Number.isSafeInteger(c.conducted)||c.attended<0||c.conducted<c.attended)return false;
    }
    const ids=new Set();
    for(const [list,save] of [['timetable',saveClass],['exams',saveExam],['announcements',saveAnnouncement]]){
      for(const x of s[list]){
        if(!Number.isSafeInteger(x.id)||x.id<=0||x.id>=s.nextId||ids.has(x.id))return false;
        ids.add(x.id); const validated=save(check,x);
        if(list==='timetable'&&validated.day!==x.day)return false;
        if(list==='exams'&&(validated.maximum!==x.maximum||validated.scored!==x.scored))return false;
        if(list==='announcements'&&(typeof x.read!=='boolean'||typeof x.important!=='boolean'))return false;
      }
    }
    return true;
  } catch {return false;}
}
export function loadState(storage) {
  try {
    const raw=storage.getItem(STORAGE_KEY);
    if(raw===null)return {state:initialState(),warning:''};
    const state=JSON.parse(raw);
    if(!validState(state))throw new Error('Invalid data');
    return {state,warning:''};
  } catch {return {state:initialState(),warning:'Saved demo data could not be loaded. Sample records are shown.'};}
}
export function saveState(storage,s) {
  try {storage.setItem(STORAGE_KEY,JSON.stringify(s));return true;}
  catch{return false;}
}
