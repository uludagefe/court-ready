export const STORAGE_KEY = 'court-ready-v2';
export const LEGACY_KEY = 'court-ready-v1';
export const fmt = (date,opts) => new Intl.DateTimeFormat('tr-TR',opts).format(date);
export function dateKey(d) { return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); }
export function fromKey(k) { const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12); }
export function addDays(k,n) { const d=fromKey(k);d.setDate(d.getDate()+n);return dateKey(d); }
function utcParts(k) { const [y,m,d]=k.split('-').map(Number);return [y,m-1,d]; }
export function daysBetween(a,b) { return Math.round((Date.UTC(...utcParts(b))-Date.UTC(...utcParts(a)))/86400000); }
export function validDate(k) { return typeof k==='string'&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(k)&&!isNaN(fromKey(k))&&dateKey(fromKey(k))===k; }
export function currentWeek(start,today) { return Math.max(0,Math.floor(daysBetween(start,today)/7)); }
export function initialState(today) { return {version:2,start:today,weeks:{}}; }
export function emptyLog() { return {checked:{},weights:{},reps:{},sets:{},done:false,pain:null,minutes:'',note:''}; }
export const plans = {
 A:{title:'Strength A',short:'Kuvvet A',duration:40,desc:'Temel kuvvet · Sırt, omuz ve bacak',items:[['Incline Push-up','10','Vücut ağırlığı'],['Chest Supported Dumbbell Row','10','Eğimli sehpada göğüs destekli, hafif dambıl',true,'supported-row'],['Chair Squat','8–10','Sabit sandalyeye kontrollü otur-kalk; zıplama yok',false,'chair-squat'],['Lateral Raise','12','Hafif ağırlık',true]]},
 B:{title:'Strength B',short:'Kuvvet B',duration:40,desc:'Atletik kuvvet · Denge, postür ve core',items:[['Chair Squat','8–10','Sabit sandalyeye kontrollü otur-kalk; zıplama yok',false,'chair-squat'],['Chest Supported Row','12','Göğüs destekli, hafif ağırlık',true],['Dumbbell Chest Press','10','Hafif ağırlık',true],['Glute Bridge','12','Vücut ağırlığı'],['Dead Bug','6 / taraf','Kontrollü']]},
 swim:{title:'Yüzme + mobilite',short:'Yüzme',duration:30,desc:'Rahat tempo. Belini zorlamayan bir stil seç.',items:[['Isınma','5 dk','Hafif yürüyüş veya suda yürüyüş'],['Yüzme','15–20 dk','Rahat tempo'],['Mobilite','5 dk','Ağrısız hareket aralığı']]},
 swim2:{title:'Yüzme + kondisyon',short:'Yüzme',duration:30,desc:'Kondisyon temeli. Şimdilik hız değil, düzenli hareket.',items:[['Isınma','5 dk','Hafif yürüyüş veya suda yürüyüş'],['Yüzme','15–20 dk','Rahat tempo'],['Soğuma','5 dk','Yavaş tempo']]},
 core:{title:'Karın & core',short:'Karın',duration:10,desc:'Tenis için karın ve gövde kontrolü. Ağırlıksız; yalnızca ağrısız hareket aralığında.',items:[['Abdominal Activation','2 × 5 nefes','Sırtüstü, dizler bükülü; nefes verirken karnını hafifçe aktive et. Normal nefes al, belini zorlamadan gevşet.'],['Heel Slide','2 × 5 / taraf','Sırtüstü yat, bir topuğunu yavaşça ileri kaydırıp geri getir; kalçanı sabit tut.'],['Bent Knee Fallout','2 × 5 / taraf','Dizler bükülü, ayaklar yerde; bir dizini küçük bir aralıkta yana açıp kapat. Leğen kemiğini döndürme.'],['Wall Plank','2 × 15 sn','Ön kollarını duvara daya, ayaklarını biraz geriye al. Doğal hizada dur ve normal nefes al.']]},
 posture:{title:'Postür & mobilite',short:'Postür',duration:10,desc:'Dik ve rahat duruş, omuz kontrolü ve gövde stabilitesi. Ağırlıksız, ağrısız aralıkta.',items:[['Rahat yürüyüş','2 dk','Hafif tempoda ısın.'],['Chin Tuck','8 × 3 sn','Çeneni hafifçe geriye çek; başını eğme.'],['Shoulder Blade Squeeze','8 × 5 sn','Kürek kemiklerini hafifçe geriye ve aşağı çek; omuzlarını sıkma.'],['Wall Push-up','8 tekrar','Eller duvarda, gövden doğal hizada; belini çukurlaştırma.'],['Quadruped Arm Reach','5 / taraf','Dört ayak pozisyonunda tek kolu uzat, belini sabit tut; zorlamadan dön.']]},
 walk:{title:'Aktif dinlenme',short:'Yürüyüş',duration:30,desc:'İstersen rahat tempoda yürü. Bugün ağırlık zorunlu değil.',items:[['Hafif yürüyüş','30 dk','Konuşabileceğin tempoda']]},
 rest:{title:'Dinlenme',short:'Dinlen',duration:0,desc:'Uyku, toparlanma ve günlük hareket. Bugün planlı antrenman yok.',items:[]}
};

// Session IDs identify activities, not dates or weekdays.
export function weeklyTemplate(week) {
 const first=week%2===0?'A':'B', other=first==='A'?'B':'A';
 return [
  {id:'strength-1',label:'Kuvvet 1',plan:plans[first],required:true},
  {id:'strength-2',label:'Kuvvet 2',plan:plans[other],required:true},
  {id:'strength-3',label:'Kuvvet 3',plan:plans[first],required:true},
  {id:'swim-1',label:'Yüzme 1',plan:plans.swim,required:true},
  {id:'swim-2',label:'Yüzme 2',plan:plans.swim2,required:true},
  {id:'walk',label:'Aktif dinlenme',plan:plans.walk,required:false}
 ];
}
// Posture sessions are tracked separately from the five primary workouts.
export const POSTURE_GOAL=5;
export function postureTemplate() {
 return Array.from({length:POSTURE_GOAL},(_,i)=>({id:'posture-'+(i+1),label:'Postür '+(i+1),plan:plans.posture,required:false}));
}
export function postureCompleted(state,week) {
 return postureTemplate().filter(s=>getLog(state,week,s.id).done).length;
}
export const CORE_GOAL=2;
export function coreTemplate() {
 return Array.from({length:CORE_GOAL},(_,i)=>({id:'core-'+(i+1),label:'Karın '+(i+1),plan:plans.core,required:false}));
}
export function coreCompleted(state,week) {
 return coreTemplate().filter(s=>getLog(state,week,s.id).done).length;
}
const allSessions=week=>[...weeklyTemplate(week),...postureTemplate(),...coreTemplate()];
export function getLog(state,week,id) { return {...emptyLog(),...(state.weeks[week]?.[id]||{})}; }
export function updateLog(state,week,id,change) { return {...state,weeks:{...state.weeks,[week]:{...state.weeks[week],[id]:{...getLog(state,week,id),...change}}}}; }
const hasRecord=l=>Boolean(l?.done||l?.note||l?.pain!=null||l?.minutes||Object.keys(l?.checked||{}).length||Object.keys(l?.sets||{}).length||Object.keys(l?.weights||{}).length||Object.keys(l?.reps||{}).length);
export function stats(state,week) {
 let complete=0,mins=0;const pains=[];
 for(const slot of allSessions(week)){
  const l=getLog(state,week,slot.id);
  if(l.done){if(slot.required)complete++;mins+=Number(l.minutes)||0;}
  if(Number.isInteger(l.pain)&&l.pain>=0&&l.pain<=10)pains.push(l.pain);
 }
 return {complete,mins,pains};
}
export function history(state) {
 return Object.keys(state.weeks).map(Number).filter(n=>Number.isInteger(n)&&n>=0).sort((a,b)=>b-a).flatMap(w=>allSessions(w).filter(s=>hasRecord(getLog(state,w,s.id))).map(s=>({week:w,...s,log:getLog(state,w,s.id)})));
}
function validRecord(l) {return l&&typeof l==='object'&&!Array.isArray(l)}
export function validState(s) {
 return s?.version===2&&validDate(s.start)&&s.weeks&&typeof s.weeks==='object'&&!Array.isArray(s.weeks)&&Object.entries(s.weeks).every(([w,logs])=>/^[0-9]+$/.test(w)&&Number.isSafeInteger(Number(w))&&Number(w)>=0&&validRecord(logs)&&Object.values(logs).every(validRecord));
}
export function migrateState(s,today) {
 if(validState(s))return s;
 if(!s||!validDate(s.start)||!validRecord(s.logs))return initialState(today);
 const next={version:2,start:s.start,weeks:{},legacyLogs:s.logs};
 const ids=['strength-1','swim-1','strength-2','walk','strength-3','swim-2',null];
 for(const [date,record] of Object.entries(s.logs)){
  if(!validDate(date)||!validRecord(record))continue;
  const offset=daysBetween(s.start,date);
  if(offset<0)continue;
  const id=ids[offset%7];if(!id)continue;
  const week=Math.floor(offset/7);
  next.weeks[week]??={};
  next.weeks[week][id]=record;
 }
 return next;
}
export function isBackup(s) {
 return validState(s)||Boolean(s&&validDate(s.start)&&validRecord(s.logs));
}
