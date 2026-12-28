'use client';
import { useEffect,useRef,useState } from 'react';
import { STORAGE_KEY,LEGACY_KEY,dateKey,fmt,fromKey,validDate,initialState,migrateState,isBackup,currentWeek,weeklyTemplate,getLog,updateLog,stats,history,plans,postureTemplate,postureCompleted,POSTURE_GOAL } from '../lib/training.mjs';

const navs=[['today','▦','Antrenman'],['plan','▤','Şablon'],['posture','✦','Postür'],['progress','↗','İlerleme']];
const exerciseKey=(ex,i)=>ex[4]??i;
const strength=(plan)=>plan===plans.A||plan===plans.B;

export default function CourtReady(){
 const [today,setToday]=useState(null);
 const [state,setState]=useState(null);
 const [week,setWeek]=useState(0);
 const [selected,setSelected]=useState('strength-1');
 const [view,setView]=useState('today');
 const [settings,setSettings]=useState(false);
 const [draft,setDraft]=useState('');
 const [notice,setNotice]=useState('');
 const [storageOK,setStorageOK]=useState(true);
 const dialog=useRef(null);
 useEffect(()=>{
  const date=dateKey(new Date());let current=initialState(date);
  try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)??localStorage.getItem(LEGACY_KEY)??'null');current=migrateState(saved,date)}catch{}
  const w=currentWeek(current.start,date);
  setToday(date);setState(current);setWeek(w);setSelected(weeklyTemplate(w).find(s=>s.required&&!getLog(current,w,s.id).done)?.id??'strength-1');
 },[]);
 useEffect(()=>{if(state){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));setStorageOK(true)}catch{setStorageOK(false)}}},[state]);
 useEffect(()=>{if(settings){dialog.current?.showModal()}else dialog.current?.close()},[settings]);
 if(!state||!today)return <main><div className="card">Court Ready yükleniyor…</div></main>;
 const template=weeklyTemplate(week),isPosture=view==='posture',visibleSlots=isPosture?postureTemplate():template,slot=visibleSlots.find(s=>s.id===selected)??visibleSlots.find(s=>!getLog(state,week,s.id).done)??visibleSlots[0],plan=slot.plan,log=getLog(state,week,slot.id);
 const postureCount=postureCompleted(state,week);
 const progress=stats(state,week),pct=Math.round(progress.complete/5*100),isStrength=strength(plan),checked=plan.items.filter((ex,i)=>log.checked?.[exerciseKey(ex,i)]).length;
 const goWeek=w=>{const next=Math.max(0,w);setWeek(next);setSelected(weeklyTemplate(next).find(s=>s.required&&!getLog(state,next,s.id).done)?.id??'strength-1')};
 const navigate=v=>{setView(v);window.scrollTo({top:0,behavior:'smooth'})};
 const select=id=>{setSelected(id);setView(id.startsWith('posture-')?'posture':'today')};
 const patch=change=>setState(prev=>updateLog(prev,week,slot.id,change));
 const patchField=(group,i,value)=>setState(prev=>updateLog(prev,week,slot.id,{[group]:{...getLog(prev,week,slot.id)[group],[i]:value}}));
 const openSettings=()=>{setDraft(state.start);setSettings(true)};
 const finish=()=>{
  if(log.done){patch({done:false});return}
  if(checked<plan.items.length&&!window.confirm('Bazı hareketler işaretlenmedi. Yine de tamamlandı olarak kaydedelim mi?'))return;
  patch({done:true,minutes:log.minutes===''?plan.duration:log.minutes});
 };
 const backup=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='court-ready-yedek-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const loadBackup=async e=>{
  try{const file=e.target.files?.[0];if(!file)return;const data=JSON.parse(await file.text());if(!isBackup(data))throw Error();if(!window.confirm('Mevcut kayıtlar yedekle değiştirilsin mi?'))return;
   const s=migrateState(data,today);setState(s);const w=currentWeek(s.start,today);setWeek(w);setSelected(weeklyTemplate(w).find(x=>x.required&&!getLog(s,w,x.id).done)?.id??'strength-1');setSettings(false);setNotice('Yedek yüklendi.');
  }catch{window.alert('Yedek dosyası okunamadı. Court Ready JSON dosyası seç.')}finally{e.target.value=''}
 };
 const renderNav=()=>navs.map(([id,icon,label])=><button type="button" key={id} className={'nav '+(view===id?'active':'')} aria-current={view===id?'page':undefined} onClick={()=>navigate(id)}><span aria-hidden="true">{icon}</span>{label}</button>);
 const numInput=(group,i,label,placeholder,max,step=1)=><label>{label} <input aria-label={plan.items[i][0]+' '+label} type="number" min="0" max={max} step={step} placeholder={placeholder} value={log[group]?.[exerciseKey(plan.items[i],i)]??''} onChange={e=>patchField(group,exerciseKey(plan.items[i],i),e.target.value)}/></label>;
 const weekTitle='Hafta '+(week+1);
 const phase=['Adaptasyon','İstikrar','Kademeli ilerleme'][Math.min(week,2)];
 return <>
  <div className="shell">
   <aside className="sidebar"><div className="brand"><span className="brandmark">CR</span><span>Court<strong>Ready.</strong></span></div><div className="side-label">ANTRENMAN</div><nav>{renderNav()}</nav><div className="season"><span>HEDEF</span><strong>Tenis sezonu</strong><p>Güçlü. Çevik. Dayanıklı.</p><div className="court" aria-hidden="true"><i/><b/></div></div><button className="settings" onClick={openSettings}>⚙ &nbsp; Ayarlar</button></aside>
   <main>
    <header className="top"><div className="mobilebrand">Court<strong>Ready.</strong></div><div><p className="eyebrow">{weekTitle.toLocaleUpperCase('tr-TR')} · {phase.toLocaleUpperCase('tr-TR')}</p><h1>{navs.find(n=>n[0]===view)[2]}</h1></div><button className="iconbtn" onClick={()=>{goWeek(currentWeek(state.start,today));navigate('today')}}>Bu hafta</button></header>
    <section className="hero"><div><p className="kicker">TENİS SEZONUNA HAZIRLIK</p><h2>Back to<br/><em>the court.</em></h2><p>3 kuvvet + 2 yüzme. Günleri sen seç.</p></div><div className="hero-progress"><div className="ring" style={{'--pct':pct+'%'}}><div><strong>{pct}%</strong><span>haftalık hedef</span></div></div><span>{progress.complete} / 5 antrenman</span></div></section>
    {notice&&<div className="notice" role="status">{notice}</div>}{!storageOK&&<div className="notice" role="alert">Kayıtlar tarayıcıya yazılamadı. Ayarlardan yedek al.</div>}
    {(view==='today'||isPosture)&&<>
     <section className="calendar card"><div className="section-head"><div><p className="eyebrow">{weekTitle.toLocaleUpperCase('tr-TR')}</p><h3>{isPosture?'Haftalık postür rutini':'Haftalık şablon'}</h3></div><div className="pager"><button disabled={week===0} aria-label="Önceki hafta" onClick={()=>goWeek(week-1)}>‹</button><button aria-label="Sonraki hafta" onClick={()=>goWeek(week+1)}>›</button></div></div><p className="template-hint">{isPosture?'10 dakikalık 5 kısa seans; günleri sen seç. Ana antrenman hedefinden bağımsız.':'Antrenmanları istediğin sırada ve istediğin gün tamamla.'}</p>{isPosture&&<div className="posture-summary"><strong>{postureCount} / {POSTURE_GOAL} seans</strong><div className="bar"><i style={{width:postureCount/POSTURE_GOAL*100+'%'}}/></div></div>}<div className="template-grid">{visibleSlots.map(s=>{const done=getLog(state,week,s.id).done;return <button key={s.id} className={'session-card '+(s.id===slot.id?'selected ':'')+(done?'done':'')} aria-pressed={s.id===slot.id} onClick={()=>select(s.id)}><span className="session-icon" aria-hidden="true">{done?'✓':s.id.startsWith('strength')?'◆':s.id.startsWith('swim')?'≈':'○'}</span><span className="session-name">{s.label}</span><span className="session-sub">{isPosture?'10 dk':s.required?(s.id.startsWith('strength')?s.plan.title:s.plan.duration+' dk'):'Opsiyonel'}</span><span className="session-state">{done?'Tamamlandı':s.required||isPosture?'Planlı':'İsteğe bağlı'}</span></button>})}</div>{!isPosture&&<button className="posture-link" onClick={()=>navigate('posture')}><span><b>Postür & mobilite</b><small>10 dk · Dik ve rahat duruş</small></span><strong>{postureCount}/{POSTURE_GOAL} →</strong></button>}</section>
     <div className="content-grid">
      <section className="card training"><div className="section-head"><div><p className="eyebrow">{weekTitle} · {slot.label}</p><h3>{plan.title}</h3></div><span className="tag">{plan.duration} dk</span></div><p className="desc">{plan.desc}</p>{isPosture&&<p className="subtle" style={{marginBottom:12}}>Hareketleri yavaş yap, nefesini tutma. Bu rutin kemik boyunu uzatmaz; duruş ve hareket kontrolüne odaklanır.</p>}{isStrength&&<p className="subtle" style={{marginBottom:12}}>5–10 dk ısınma · 60–90 sn dinlenme · {week>=2?'Ağrısız hareketlerde en fazla 3 set':'2 hafif set'}</p>}
       {plan.items.map((ex,i)=>{const target=(plan===plans.swim||plan===plans.swim2)&&i===1?['15–20 dk','20–25 dk','25–30 dk'][Math.min(week,2)]:ex[1];const key=exerciseKey(ex,i);const done=!!log.checked?.[key];return <div key={ex[0]} className={'ex '+(done?'done':'')}><input type="checkbox" aria-label={ex[0]+' tamamlandı'} checked={done} onChange={e=>patchField('checked',key,e.target.checked)}/><div><div className="name">{ex[0]}</div><div className="meta">{isStrength?'2'+(week>=2?'–3':'')+' × ':''}{target} · {ex[2]}</div>{isStrength&&<div className="entry">{numInput('sets',i,'Set','2',20)}{numInput('reps',i,'Tekrar',parseInt(ex[1]),200)}{ex[3]&&numInput('weights',i,'kg','—',1000,0.5)}</div>}</div></div>})}
       <button className={'complete '+(log.done?'finished':'')} onClick={finish}>{log.done?'✓ Tamamlandı · Geri al':'Antrenmanı tamamla ('+checked+'/'+plan.items.length+')'}</button>
      </section>
      <section className="card journal"><h3>Antrenman kaydı</h3><p className="subtle">Bu antrenmanda vücudun nasıl hissetti?</p><label>Bel ağrısı (0–10)</label><div className="scale">{Array.from({length:11},(_,i)=><button key={i} aria-label={'Ağrı '+i} aria-pressed={log.pain===i} className={log.pain===i?'chosen':''} onClick={()=>patch({pain:i})}>{i}</button>)}</div><div className="scale-labels"><span>Ağrı yok</span><span>Çok şiddetli</span></div><label htmlFor="minutes">Antrenman süresi (dk)</label><input type="number" min="0" max="600" id="minutes" placeholder="Örn. 35" value={log.minutes??''} onChange={e=>patch({minutes:e.target.value})}/><label htmlFor="note">Notlar</label><textarea id="note" rows="4" maxLength="1000" placeholder="Enerjim, hareketler, belim..." value={log.note??''} onChange={e=>patch({note:e.target.value})}/><div className="saved">{storageOK?(state.weeks[week]?.[slot.id]?'✓ Kaydedildi':'Otomatik kaydedilir'):'Kaydedilemedi'}</div><div className="safety">Bel ağrısı artıyorsa egzersizi bırak. Devam eden ağrı için sağlık uzmanına danış. Yeni bacak güçsüzlüğü, genital bölgede uyuşma veya idrar/dışkı kontrolünde değişiklik varsa acil değerlendirme al.</div></section>
     </div>
    </>}
    {view==='plan'&&<section className="card"><div className="section-head"><div><p className="eyebrow">HER HAFTA</p><h3>Tek haftalık antrenman şablonu</h3></div><span className="tag">5 antrenman</span></div><p className="subtle">Gün zorunluluğu yok. Kuvvet seansları arasında toparlanma süresi bırak. Her yeni hafta aynı şablon devam eder.</p><div className="plan-heading">Kuvvet · 3 seans</div>{template.filter(s=>strength(s.plan)).map(s=><div key={s.id} className="plan-row"><button onClick={()=>{select(s.id);navigate('today')}}><b>{s.label} · {s.plan.title}</b><span>{s.plan.items.map(x=>x[0]).join(' · ')}</span></button><span className="tag">40 dk</span></div>)}<div className="plan-heading">Yüzme · 2 seans</div>{template.filter(s=>s.id.startsWith('swim')).map(s=><div key={s.id} className="plan-row"><button onClick={()=>{select(s.id);navigate('today')}}><b>{s.label} · {s.plan.title}</b><span>{s.plan.desc}</span></button><span className="tag">30 dk</span></div>)}<div className="plan-heading">Toparlanma</div><div className="plan-row"><button onClick={()=>{select('walk');navigate('today')}}><b>Aktif dinlenme</b><span>Yürüyüş ve rahat hareket; opsiyonel.</span></button><span className="tag">30 dk</span></div><div className="plan-heading">Postür · 5 kısa seans</div><div className="plan-row"><button onClick={()=>navigate('posture')}><b>Postür & mobilite</b><span>Boyun, omuz ve gövde kontrolü; ana hedeften bağımsız.</span></button><span className="tag">10 dk</span></div></section>}
    {view==='progress'&&<><div className="stats"><div className="stat"><p>Haftalık tamamlanan</p><strong>{progress.complete}/5</strong></div><div className="stat"><p>Postür seansları</p><strong>{postureCount}/{POSTURE_GOAL}</strong></div><div className="stat"><p>Haftalık dakika</p><strong>{progress.mins}</strong></div><div className="stat"><p>Bel ağrısı ort.</p><strong>{progress.pains.length?(progress.pains.reduce((a,b)=>a+b,0)/progress.pains.length).toFixed(1):'—'}</strong></div></div><section className="card"><div className="section-head"><div><p className="eyebrow">HAFTALAR</p><h3>İstikrar</h3></div></div>{Array.from(new Set([0,1,2,week,...Object.keys(state.weeks).map(Number)])).filter(w=>Number.isInteger(w)&&w>=0).sort((a,b)=>a-b).map(w=>{const n=stats(state,w).complete;return <button className="progressrow week-link" key={w} onClick={()=>{goWeek(w);navigate('today')}}><span>Hafta {w+1}</span><div className="bar"><i style={{width:n/5*100+'%'}}/></div><span>{n} / 5</span></button>})}</section><section className="card history"><h3>Antrenman geçmişi</h3>{history(state).length?history(state).map(r=><div key={r.week+'-'+r.id} className="history-row"><div><b>Hafta {r.week+1} · {r.label}</b><div className="meta">{r.plan.title}{r.log.minutes?' · '+r.log.minutes+' dk':''}{r.log.note?' · '+r.log.note:''}</div></div><span className="tag">{r.log.done?'✓ ':''}{r.log.pain!=null?'Ağrı '+r.log.pain+'/10':'Kayıt'}</span></div>):<p className="empty">Henüz kayıt yok. İlk antrenmanını kaydettiğinde burada görünecek.</p>}</section></>}
    <footer>Veriler bu tarayıcıda saklanır. Ağrı artıyorsa hareketi bırak; devam eden ağrı için bir sağlık uzmanına danış.</footer>
   </main>
  </div>
  <div className="bottom-nav">{renderNav()}<button className="nav" onClick={openSettings}><span aria-hidden="true">⚙</span>Ayarlar</button></div>
  <dialog ref={dialog} onCancel={()=>setSettings(false)}><div className="section-head"><h3>Ayarlar</h3><button className="close" aria-label="Kapat" onClick={()=>setSettings(false)}>×</button></div><label htmlFor="startDate">İlk haftanın başlangıcı</label><input id="startDate" type="date" value={draft} onChange={e=>setDraft(e.target.value)}/><p className="subtle">Bu tarih yalnızca hafta numarasını belirler. Antrenmanların hiçbir güne bağlı değil. Kayıtlar hafta ve seans bazında korunur.</p><button className="primary" disabled={!validDate(draft)} onClick={()=>{setState(s=>({...s,start:draft}));goWeek(currentWeek(draft,today));setSettings(false);setNotice('Başlangıç tarihi güncellendi.')}}>Tarihi kaydet</button><div className="settings-actions"><button className="secondary" onClick={backup}>Kayıtları dışa aktar</button><label className="secondary filelabel">Yedekten yükle<input type="file" accept=".json,application/json" onChange={loadBackup}/></label></div></dialog>
 </>;
}
