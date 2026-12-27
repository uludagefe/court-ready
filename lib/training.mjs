export const STORAGE_KEY = 'court-ready-v1';
export const fmt = (date,opts) => new Intl.DateTimeFormat('tr-TR',opts).format(date);
export function dateKey(d) { return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); }
export function fromKey(k) { const [y,m,d]=k.split('-').map(Number); return new Date(y,m-1,d,12); }
export function addDays(k,n) { const d=fromKey(k); d.setDate(d.getDate()+n); return dateKey(d); }
function utcParts(k) { const [y,m,d]=k.split('-').map(Number); return [y,m-1,d]; }
export function daysBetween(a,b) { return Math.round((Date.UTC(...utcParts(b))-Date.UTC(...utcParts(a)))/86400000); }
export function validDate(k) { return typeof k==='string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(k) && !isNaN(fromKey(k)) && dateKey(fromKey(k))===k; }
export function nextMonday(k) { return addDays(k,(8-fromKey(k).getDay())%7); }
export function initialState(today) { return {start:nextMonday(today),logs:{}}; }
export function validState(s) { return s && validDate(s.start) && s.logs && typeof s.logs==='object' && !Array.isArray(s.logs) && Object.entries(s.logs).every(([k,v])=>validDate(k)&&v&&typeof v==='object'&&!Array.isArray(v)); }
export function clampDay(i) { return Math.max(0,Math.min(20,i)); }
export const plans = {
 A:{title:'Strength A',short:'Kuvvet A',duration:40,desc:'Temel kuvvet · Sırt, omuz, bacak ve core',items:[['Incline Push-up','10','Vücut ağırlığı'],['Lat Pulldown','12','Hafif ağırlık',true],['Box Squat','10','Ağırlıksız, kontrollü'],['Lateral Raise','12','Hafif ağırlık',true],['Bird Dog','6 / taraf','Kontrollü']]},
 B:{title:'Strength B',short:'Kuvvet B',duration:40,desc:'Atletik kuvvet · Denge, postür ve core',items:[['Step-up','8 / bacak','Alçak basamak'],['Chest Supported Row','12','Göğüs destekli, hafif ağırlık',true],['Dumbbell Chest Press','10','Hafif ağırlık',true],['Glute Bridge','12','Vücut ağırlığı'],['Dead Bug','6 / taraf','Kontrollü']]},
 swim:{title:'Yüzme + mobilite',short:'Yüzme',duration:30,desc:'Rahat tempo. Belini zorlamayan bir stil seç.',items:[['Isınma','5 dk','Hafif yürüyüş veya suda yürüyüş'],['Yüzme','15–20 dk','Rahat tempo'],['Mobilite','5 dk','Ağrısız hareket aralığı']]},
 swim2:{title:'Yüzme + kondisyon',short:'Yüzme',duration:30,desc:'Kondisyon temeli. Şimdilik hız değil, düzenli hareket.',items:[['Isınma','5 dk','Hafif yürüyüş veya suda yürüyüş'],['Yüzme','15–20 dk','Rahat tempo'],['Soğuma','5 dk','Yavaş tempo']]},
 walk:{title:'Aktif dinlenme',short:'Yürüyüş',duration:30,desc:'İstersen rahat tempoda yürü. Bugün ağırlık zorunlu değil.',items:[['Hafif yürüyüş','30 dk','Konuşabileceğin tempoda']]},
 rest:{title:'Dinlenme',short:'Dinlen',duration:0,desc:'Uyku, toparlanma ve günlük hareket. Bugün planlı antrenman yok.',items:[]}
};
export function planFor(i) { const w=Math.floor(i/7),d=i%7; return plans[(w%2===0?['A','swim','B','walk','A','swim2','rest']:['B','swim','A','walk','B','swim2','rest'])[d]]; }
export function required(i) { return ![3,6].includes(i%7); }
export function emptyLog() { return {checked:{},weights:{},reps:{},sets:{},done:false,pain:null,minutes:'',note:''}; }
export function getLog(state,i) { return {...emptyLog(),...(state.logs[addDays(state.start,i)]||{})}; }
export function updateLog(state,i,change) { const k=addDays(state.start,i); return {...state,logs:{...state.logs,[k]:{...getLog(state,i),...change}}}; }
export function stats(state) { let complete=0,mins=0;const pains=[];for(let i=0;i<21;i++){const l=getLog(state,i);if(l.done){if(required(i))complete++;mins+=Number(l.minutes)||0;}if(Number.isInteger(l.pain)&&l.pain>=0&&l.pain<=10)pains.push(l.pain);}return {complete,mins,pains};}
