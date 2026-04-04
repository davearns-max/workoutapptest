import { useState, useEffect, useRef, useCallback } from "react";
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

// ═══════════════════════════════════════════════════
// DESIGN TOKENS
// ═══════════════════════════════════════════════════
const C = {
bg0:'#050709', bg1:'#0b1016', bg2:'#111920', bg3:'#172028',
border:'#1c2d38', borderHi:'#264050',
green:'#00f0a0', amber:'#ffb627', red:'#ff3d5a', blue:'#2eaaff', purple:'#a78bfa',
t0:'#edf2f7', t1:'#7a9aaa', t2:'#3a5566',
};
const FONTS=`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap'); *{box-sizing:border-box;margin:0;padding:0} body{background:${C.bg0};overscroll-behavior:none} input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none} ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:${C.border};border-radius:2px} @keyframes spin{to{transform:rotate(360deg)}} @keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes slideUp{from{transform:translateY(18px);opacity:0}to{transform:translateY(0);opacity:1}} @keyframes slideUpFull{from{transform:translateY(100%)}to{transform:translateY(0)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.35}}`;
function GlobalStyles(){useEffect(()=>{const el=document.createElement('style');el.textContent=FONTS;document.head.appendChild(el);return()=>el.remove();},[]);return null;}

// ═══════════════════════════════════════════════════
// EXERCISE LIBRARY  (primary + alternatives)
// ═══════════════════════════════════════════════════
const EX = {
// ── Compounds ──────────────────────────────────────────
bench_press:          {name:'Barbell Bench Press',       cat:'compound',  muscles:['Chest','Triceps','Shoulders'],  def:80,  reps:5,  rpe:8, rest:240, goal:'100kg bench',      eq:['barbell','rack']},
weighted_pullup:      {name:'Weighted Pull-Up',          cat:'compound',  muscles:['Lats','Biceps','Upper Back'],   def:18,  reps:4,  rpe:8, rest:210, goal:'single-arm pullup',eq:['pull-up bar']},
squat:                {name:'Barbell Back Squat',        cat:'compound',  muscles:['Quads','Glutes','Core'],        def:100, reps:5,  rpe:8, rest:240, goal:null,               eq:['barbell','rack']},
rdl:                  {name:'Romanian Deadlift',         cat:'compound',  muscles:['Hamstrings','Glutes'],          def:90,  reps:8,  rpe:7, rest:180, goal:null,               eq:['barbell']},
ohp:                  {name:'Barbell Overhead Press',    cat:'compound',  muscles:['Shoulders','Triceps'],          def:55,  reps:6,  rpe:8, rest:180, goal:null,               eq:['barbell','rack']},
barbell_row:          {name:'Barbell Bent-Over Row',     cat:'compound',  muscles:['Upper Back','Lats','Biceps'],   def:70,  reps:6,  rpe:8, rest:180, goal:null,               eq:['barbell']},
// ── Compounds — alternatives ────────────────────────────
incline_bench:        {name:'Incline Barbell Bench',     cat:'compound',  muscles:['Chest','Shoulders','Triceps'],  def:65,  reps:6,  rpe:8, rest:200, goal:'100kg bench',      eq:['barbell','rack']},
close_grip_bench:     {name:'Close-Grip Bench Press',    cat:'compound',  muscles:['Triceps','Chest'],              def:65,  reps:6,  rpe:8, rest:180, goal:null,               eq:['barbell','rack']},
floor_press:          {name:'Barbell Floor Press',       cat:'compound',  muscles:['Chest','Triceps'],              def:70,  reps:6,  rpe:8, rest:180, goal:null,               eq:['barbell']},
db_bench:             {name:'Dumbbell Bench Press',      cat:'compound',  muscles:['Chest','Triceps','Shoulders'],  def:36,  reps:8,  rpe:8, rest:180, goal:'100kg bench',      eq:['dumbbells']},
dips:                 {name:'Weighted Dips',             cat:'compound',  muscles:['Triceps','Chest','Shoulders'],  def:10,  reps:8,  rpe:8, rest:150, goal:null,               eq:['dip bar']},
goblet_squat:         {name:'Goblet Squat',              cat:'compound',  muscles:['Quads','Glutes','Core'],        def:32,  reps:10, rpe:7, rest:120, goal:null,               eq:['dumbbells']},
bulgarian_split_squat:{name:'Bulgarian Split Squat',     cat:'compound',  muscles:['Quads','Glutes'],               def:20,  reps:8,  rpe:8, rest:150, goal:null,               eq:['dumbbells']},
hack_squat:           {name:'Barbell Hack Squat',        cat:'compound',  muscles:['Quads','Glutes'],               def:80,  reps:8,  rpe:7, rest:150, goal:null,               eq:['barbell']},
good_morning:         {name:'Good Morning',              cat:'compound',  muscles:['Hamstrings','Lower Back'],      def:50,  reps:10, rpe:7, rest:120, goal:null,               eq:['barbell']},
db_shoulder_press:    {name:'Dumbbell Shoulder Press',   cat:'compound',  muscles:['Shoulders','Triceps'],          def:24,  reps:8,  rpe:8, rest:150, goal:null,               eq:['dumbbells']},
// ── Accessories ─────────────────────────────────────────
cable_row:            {name:'Cable Seated Row',          cat:'accessory', muscles:['Upper Back','Biceps'],          def:65,  reps:10, rpe:7, rest:90,  goal:null,               eq:['cable']},
lat_pulldown:         {name:'Cable Lat Pulldown',        cat:'accessory', muscles:['Lats','Biceps'],                def:70,  reps:10, rpe:7, rest:90,  goal:null,               eq:['cable']},
face_pull:            {name:'Cable Face Pull',           cat:'accessory', muscles:['Shoulders','Upper Back'],       def:25,  reps:15, rpe:6, rest:45,  goal:null,               eq:['cable']},
cable_chest_press:    {name:'Cable Chest Press',         cat:'accessory', muscles:['Chest','Triceps'],              def:30,  reps:12, rpe:7, rest:75,  goal:null,               eq:['cable']},
cable_fly:            {name:'Cable Chest Fly',           cat:'isolation', muscles:['Chest'],                        def:15,  reps:14, rpe:7, rest:60,  goal:null,               eq:['cable']},
rear_delt_fly:        {name:'Rear Delt Cable Fly',       cat:'isolation', muscles:['Shoulders','Upper Back'],       def:12,  reps:15, rpe:6, rest:45,  goal:null,               eq:['cable']},
// ── Isolation ────────────────────────────────────────────
tricep_pushdown:      {name:'Cable Tricep Pushdown',     cat:'isolation', muscles:['Triceps'],                      def:30,  reps:12, rpe:7, rest:60,  goal:null,               eq:['cable']},
skull_crusher:        {name:'EZ Bar Skull Crusher',      cat:'isolation', muscles:['Triceps'],                      def:30,  reps:10, rpe:7, rest:60,  goal:null,               eq:['barbell']},
cable_curl:           {name:'Cable Bicep Curl',          cat:'isolation', muscles:['Biceps'],                       def:20,  reps:12, rpe:7, rest:60,  goal:null,               eq:['cable']},
barbell_curl:         {name:'Barbell Curl',              cat:'isolation', muscles:['Biceps'],                       def:35,  reps:10, rpe:7, rest:60,  goal:null,               eq:['barbell']},
hammer_curl:          {name:'Dumbbell Hammer Curl',      cat:'isolation', muscles:['Biceps','Forearms'],            def:16,  reps:12, rpe:7, rest:60,  goal:null,               eq:['dumbbells']},
lateral_raise:        {name:'Dumbbell Lateral Raise',    cat:'isolation', muscles:['Shoulders'],                    def:12,  reps:15, rpe:7, rest:45,  goal:null,               eq:['dumbbells']},
db_row:               {name:'Dumbbell Bent-Over Row',    cat:'accessory', muscles:['Lats','Upper Back','Biceps'],   def:32,  reps:10, rpe:7, rest:90,  goal:null,               eq:['dumbbells']},
db_lunge:             {name:'Dumbbell Lunge',            cat:'accessory', muscles:['Quads','Glutes'],               def:24,  reps:10, rpe:7, rest:90,  goal:null,               eq:['dumbbells']},
leg_curl_db:          {name:'DB Single-Leg RDL',         cat:'accessory', muscles:['Hamstrings'],                   def:22,  reps:10, rpe:7, rest:90,  goal:null,               eq:['dumbbells']},
glute_bridge:         {name:'Barbell Glute Bridge',      cat:'accessory', muscles:['Glutes','Hamstrings'],          def:80,  reps:12, rpe:7, rest:90,  goal:null,               eq:['barbell']},
};

// ── ALTERNATIVES MAP ────────────────────────────────
const ALT = {
bench_press:          ['db_bench','incline_bench','floor_press','close_grip_bench','cable_chest_press','cable_fly'],
weighted_pullup:      ['lat_pulldown','cable_row','db_row','barbell_row'],
squat:                ['goblet_squat','bulgarian_split_squat','hack_squat','db_lunge'],
rdl:                  ['good_morning','leg_curl_db','glute_bridge'],
ohp:                  ['db_shoulder_press','dips','lateral_raise'],
barbell_row:          ['cable_row','db_row','lat_pulldown','face_pull'],
cable_row:            ['db_row','barbell_row','lat_pulldown','face_pull'],
lat_pulldown:         ['weighted_pullup','cable_row','db_row'],
face_pull:            ['rear_delt_fly','lateral_raise','cable_row'],
cable_chest_press:    ['bench_press','db_bench','cable_fly'],
tricep_pushdown:      ['skull_crusher','dips','close_grip_bench'],
cable_curl:           ['barbell_curl','hammer_curl','db_row'],
db_lunge:             ['squat','goblet_squat','bulgarian_split_squat'],
leg_curl_db:          ['rdl','good_morning','glute_bridge'],
incline_bench:        ['bench_press','db_bench','cable_chest_press'],
db_bench:             ['bench_press','incline_bench','floor_press','dips'],
goblet_squat:         ['squat','bulgarian_split_squat','db_lunge'],
db_shoulder_press:    ['ohp','lateral_raise','dips'],
};

// ── BASELINE GROUPS (for baseline modal UI) ──────────
const BASELINE_GROUPS = [
{ label: 'Primary Lifts', ids: ['bench_press','squat','weighted_pullup','rdl','ohp','barbell_row'] },
{ label: 'Cable Station',  ids: ['cable_row','lat_pulldown','tricep_pushdown','cable_curl','face_pull'] },
{ label: 'Dumbbell',       ids: ['db_bench','db_row','db_shoulder_press','lateral_raise','hammer_curl','db_lunge'] },
];

// ── CONFIG ───────────────────────────────────────────
const DEFAULT_WHOOP = {recovery:73, hrv:68, restingHR:52, sleepScore:85, sleepHours:7.2, strain:8.2};

function useWHOOP() {
  const [whoop, setWhoop] = useState(DEFAULT_WHOOP);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const refetch = () => setTick(t => t + 1);
  useEffect(() => {
    async function fetchData() {
      try {
        const [recoveryRes, sleepRes] = await Promise.all([
          fetch('/whoop/recovery'),
          fetch('/whoop/sleep'),
        ]);
        if (recoveryRes.status === 401 || sleepRes.status === 401) {
          setNeedsAuth(true);
          setLoading(false);
          return;
        }
        const recoveryData = await recoveryRes.json();
        const sleepData = await sleepRes.json();
        const r = recoveryData?.records?.[0]?.score;
        const s = sleepData?.records?.[0]?.score;
        if (r || s) {
          setWhoop({
            recovery: r?.recovery_score ?? DEFAULT_WHOOP.recovery,
            hrv: r?.hrv_rmssd_milli != null ? Math.round(r.hrv_rmssd_milli) : DEFAULT_WHOOP.hrv,
            restingHR: r?.resting_heart_rate ?? DEFAULT_WHOOP.restingHR,
            sleepScore: s?.sleep_performance_percentage ?? DEFAULT_WHOOP.sleepScore,
            sleepHours: s?.stage_summary?.total_in_bed_time_milli != null
              ? +((s.stage_summary.total_in_bed_time_milli / 3600000).toFixed(1))
              : DEFAULT_WHOOP.sleepHours,
            strain: DEFAULT_WHOOP.strain,
          });
          setNeedsAuth(false);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [tick]);
  useEffect(() => {
    const handler = (e) => { if (e.data === 'whoop_connected') refetch(); };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);
  return { whoop, needsAuth, loading };
}
const MUSCLE_TARGETS = {Chest:14,Lats:16,'Upper Back':14,Shoulders:12,Quads:14,Hamstrings:12,Biceps:12,Triceps:12,Core:10};
const WEEK_MS = 7*24*60*60*1000;

// ═══════════════════════════════════════════════════
// STORAGE SERVICE
// ═══════════════════════════════════════════════════
const DB = {
get(k)       {try{const r=localStorage.getItem(k);return r?JSON.parse(r):null;}catch{return null;}},
set(k,v)     {try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}},
list(p)      {try{return Object.keys(localStorage).filter(k=>k.startsWith(p));}catch{return[];}},
getEx(id)    {return DB.get(`ex:${id}`)||{id,lastWeight:null,bestWeight:null,lastRPE:null,lastReps:null,e1rmHistory:[],sessionCount:0};},
saveEx(id,d) {return DB.set(`ex:${id}`,{...d,updatedAt:new Date().toISOString()});},
saveSess(s)  {return DB.set(`session:${new Date().toISOString()}`,s);},
getSessions(n=20){return DB.list('session:').sort().reverse().slice(0,n).map(k=>DB.get(k)).filter(Boolean);},
getGoals()   {return DB.get('goals')||[{id:'bench',title:'100kg Bench Press',emoji:'🏋️',type:'strength',gated:false,created:new Date().toISOString()},{id:'sap',title:'Single-Arm Pull-Up',emoji:'💪',type:'skill',gated:true,gateLabel:'Requires +40kg weighted pull-up',created:new Date().toISOString()}];},
saveGoals(g) {return DB.set('goals',g);},
getBodyLog() {return DB.get('bodylog')||[{date:'2026-01-01',weight:86.2,bf:21.2},{date:'2026-02-01',weight:85.1,bf:20.8},{date:'2026-03-01',weight:84.3,bf:20.1},{date:'2026-04-03',weight:84.0,bf:19.8}];},
addBody(e)   {const l=DB.getBodyLog();l.push({...e,date:new Date().toISOString().split('T')[0]});return DB.set('bodylog',l.slice(-60));},
};

// ═══════════════════════════════════════════════════
// ENGINE
// ═══════════════════════════════════════════════════
const Engine = {
suggestWeight(h,cat){
if(!h?.lastWeight)return null;
const rpe=parseInt(h.lastRPE)||8, inc=cat==='compound'?2.5:1.25;
let w=h.lastWeight;
if(rpe<=5)w*=1.075; else if(rpe===6)w*=1.05; else if(rpe===7)w*=1.025;
else if(rpe===8)w+=inc; else if(rpe>=10)w*=0.95;
return Math.round(w*4)/4;
},
e1rm(w,r){return Math.round(w*(1+r/30)*10)/10;},
plateau(hist){if(!hist||hist.length<3)return false;const l=hist.slice(-3).map(e=>e.value);return Math.max(...l)-Math.min(...l)<1.5;},
progressNote(rpe){
const n=parseInt(rpe);
if(n<=5)return{text:'⚡ Way too easy — +7.5% next session',color:C.green};
if(n===6)return{text:'↑ Too easy — +5% next session',color:C.green};
if(n===7)return{text:'↑ Slightly easy — small increase',color:C.green};
if(n===8)return{text:'✓ Perfect — standard progression applied',color:C.green};
if(n===9)return{text:'↔ Near max — holding weight',color:C.amber};
return{text:'↓ Too heavy — reducing 5%',color:C.red};
},
rest(cat,rpe,rec){
const base={compound:240,accessory:75,isolation:45}[cat]||90;
const rm=parseInt(rpe)>=9?60:parseInt(rpe)>=8?30:parseInt(rpe)<=6?-30:0;
const mod=rec<34?1.3:rec<67?1.05:0.9;
return Math.max(30,Math.round((base+rm)*mod));
},
plateauNote(id){return{bench_press:'Switch to close-grip bench for 2 sessions.',squat:'Try pause squats at 80% to bust weak point.',weighted_pullup:'Add +5kg, drop to 3 reps. Or switch to lat pulldown volume.',rdl:'Switch to deficit RDLs for extra range.',ohp:'Try DB press for independent arm development.'}[id]||'Change rep range to break the stall.';},
};

function weekVol(sessions){
const since=Date.now()-WEEK_MS;
const wk=sessions.filter(s=>new Date(s.completedAt).getTime()>since);
const c=Object.fromEntries(Object.keys(MUSCLE_TARGETS).map(m=>[m,0]));
wk.forEach(s=>s.exercises?.forEach(e=>{const d=EX[e.id];if(d)d.muscles.forEach(m=>{if(c[m]!==undefined)c[m]+=e.completedSets||0;});}));
return c;
}

// ═══════════════════════════════════════════════════
// UI PRIMITIVES
// ═══════════════════════════════════════════════════
const Card=({children,style,glow,onClick})=><div onClick={onClick} style={{background:C.bg1,border:`1px solid ${glow?glow+'44':C.border}`,borderRadius:14,padding:'16px 18px',boxShadow:glow?`0 0 20px ${glow}12`:'none',cursor:onClick?'pointer':'default',...style}}>{children}</div>;
const Label=({children,color})=><div style={{fontFamily:"'DM Mono',monospace",fontSize:10,letterSpacing:'0.13em',color:color||C.t2,textTransform:'uppercase',marginBottom:2}}>{children}</div>;
const Pill=({children,color,small})=><span style={{fontFamily:"'DM Mono',monospace",fontSize:small?9:10,color,background:color+'20',border:`1px solid ${color}44`,borderRadius:4,padding:small?'1px 6px':'2px 8px',display:'inline-block'}}>{children}</span>;
const Btn=({children,onClick,variant='primary',disabled,small,style})=>{
const v={primary:{bg:C.green,color:C.bg0,border:'none'},ghost:{bg:'transparent',color:C.t0,border:`1px solid ${C.border}`},amber:{bg:C.amber+'20',color:C.amber,border:`1px solid ${C.amber}44`},danger:{bg:C.red+'20',color:C.red,border:`1px solid ${C.red}44`},blue:{bg:C.blue+'20',color:C.blue,border:`1px solid ${C.blue}44`}}[variant];
return<button onClick={onClick} disabled={disabled} style={{background:v.bg,color:v.color,border:v.border,fontFamily:"'Outfit',sans-serif",fontWeight:600,fontSize:small?12:14,borderRadius:10,padding:small?'8px 14px':'13px 20px',cursor:disabled?'not-allowed':'pointer',opacity:disabled?0.4:1,width:'100%',transition:'opacity 0.15s',...style}}>{children}</button>;
};
const Spinner=({size=32})=><div style={{width:size,height:size,border:`3px solid ${C.border}`,borderTopColor:C.green,borderRadius:'50%',animation:'spin 0.7s linear infinite',flexShrink:0}}/>;
const fmtTime=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const fmtDate=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const tier=r=>r>=67?{label:'GREEN',color:C.green,msg:'Full intensity. Push hard.'}:r>=34?{label:'YELLOW',color:C.amber,msg:'Moderate session. −1 set per compound.'}:{label:'RED',color:C.red,msg:'Deload. 70% weights, technique focus.'};

// ═══════════════════════════════════════════════════
// BOTTOM NAV
// ═══════════════════════════════════════════════════
function BottomNav({screen,setScreen}){
const tabs=[{id:'dashboard',icon:'◈',label:'Today'},{id:'workout',icon:'⬡',label:'Train'},{id:'goals',icon:'◎',label:'Goals'},{id:'analytics',icon:'⌬',label:'Data'}];
return<nav style={{position:'fixed',bottom:0,left:0,right:0,maxWidth:430,margin:'0 auto',height:68,background:C.bg1+'f0',borderTop:`1px solid ${C.border}`,display:'flex',alignItems:'center',justifyContent:'space-around',zIndex:100,backdropFilter:'blur(24px)'}}>
{tabs.map(t=><button key={t.id} onClick={()=>setScreen(t.id)} style={{background:'none',border:'none',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:3,padding:'8px 24px'}}>
<span style={{fontSize:18,color:screen===t.id?C.green:C.t2,transition:'color 0.2s'}}>{t.icon}</span>
<span style={{fontFamily:"'DM Mono',monospace",fontSize:9,letterSpacing:'0.1em',color:screen===t.id?C.green:C.t2,textTransform:'uppercase'}}>{t.label}</span>
</button>)}

  </nav>;
}

// ═══════════════════════════════════════════════════
// STRENGTH BASELINE MODAL
// ═══════════════════════════════════════════════════
function BaselineModal({onClose}){
const [vals,setVals]=useState({});
const [saving,setSaving]=useState(false);
const [saved,setSaved]=useState(false);

useEffect(()=>{
const v={};
Object.keys(EX).forEach(id=>{
const h=DB.getEx(id);
v[id]={weight:h.lastWeight||EX[id].def||'',reps:h.lastReps||EX[id].reps||''};
});
setVals(v);
},[]);

const update=(id,field,val)=>setVals(prev=>({...prev,[id]:{...prev[id],[field]:val}}));

const saveAll=()=>{
setSaving(true);
Object.entries(vals).forEach(([id,{weight,reps}])=>{
if(!weight||!reps)return;
const existing=DB.getEx(id);
const w=parseFloat(weight),r=parseInt(reps);
const e1=Engine.e1rm(w,r);
DB.saveEx(id,{...existing,id,lastWeight:w,lastReps:r,lastRPE:existing.lastRPE||8,bestWeight:Math.max(w,existing.bestWeight||0),bestE1RM:Math.max(e1,existing.bestE1RM||0),e1rmHistory:existing.e1rmHistory?.length?existing.e1rmHistory:[{value:e1,date:new Date().toISOString()}],sessionCount:existing.sessionCount||0});
});
setSaving(false);setSaved(true);
setTimeout(()=>onClose(),800);
};

return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',maxHeight:'88vh',display:'flex',flexDirection:'column',animation:'slideUpFull 0.35s cubic-bezier(.32,.72,0,1)'}}>
{/* Header */}
<div style={{padding:'20px 20px 0',display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexShrink:0}}>
<div>
<Label>Setup</Label>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4}}>Strength Baseline</div>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:C.t1,marginTop:4,lineHeight:1.55}}>Log your current best for each exercise. The engine uses this to set starting weights and calculate your e1RM.</div>
</div>
<button onClick={onClose} style={{background:'none',border:'none',color:C.t2,fontSize:22,cursor:'pointer',lineHeight:1,padding:4}}>×</button>
</div>
<div style={{overflowY:'auto',padding:'16px 20px 24px',flex:1}}>
{BASELINE_GROUPS.map(grp=>(
<div key={grp.label} style={{marginBottom:24}}>
<Label color={C.t1}>{grp.label}</Label>
<div style={{display:'flex',flexDirection:'column',gap:8,marginTop:10}}>
{grp.ids.filter(id=>EX[id]).map(id=>{
const ex=EX[id],v=vals[id]||{weight:'',reps:''};
const e1=v.weight&&v.reps?Engine.e1rm(parseFloat(v.weight),parseInt(v.reps)):null;
return(
<div key={id} style={{background:C.bg2,borderRadius:12,padding:'12px 14px'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
<div>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,fontWeight:600,color:C.t0}}>{ex.name}</div>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>{ex.muscles.join(' · ')}</div>
</div>
{e1&&<div style={{textAlign:'right'}}><div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2}}>e1RM</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:16,color:C.green}}>{e1}kg</div></div>}
</div>
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
{[{l:'Best Weight (kg)',k:'weight',ph:ex.def},{l:'Reps performed',k:'reps',ph:ex.reps}].map(({l,k,ph})=>(
<div key={k}>
<Label>{l}</Label>
<input type="number" value={v[k]} onChange={e=>update(id,k,e.target.value)} placeholder={ph} style={{background:C.bg3,border:`1px solid ${C.border}`,borderRadius:8,padding:'10px 12px',fontFamily:"'DM Mono',monospace",fontSize:16,color:C.t0,width:'100%',outline:'none',marginTop:4}}/>
</div>
))}
</div>
</div>
);
})}
</div>
</div>
))}
</div>
<div style={{padding:'0 20px 24px',flexShrink:0}}>
<Btn onClick={saveAll} disabled={saving}>{saving?'Saving...':saved?'✓ Baseline Saved!':'Save Baseline & Seed Engine'}</Btn>
</div>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// EXERCISE SWAPPER COMPONENT
// ═══════════════════════════════════════════════════
function ExerciseSwapper({exerciseId,onSwap,histories={}}){
const [open,setOpen]=useState(false);
const alts=(ALT[exerciseId]||[]).filter(id=>EX[id]);
if(!alts.length)return null;

return(
<div style={{position:'relative'}}>
<button onClick={e=>{e.stopPropagation();setOpen(o=>!o);}} style={{background:open?C.amber+'20':'transparent',border:`1px solid ${open?C.amber+'55':C.border}`,borderRadius:7,padding:'5px 10px',cursor:'pointer',fontFamily:"'DM Mono',monospace",fontSize:10,color:open?C.amber:C.t2,display:'flex',alignItems:'center',gap:5}}>
⇄ swap{alts.length>0&&<span style={{color:C.t2}}> {alts.length}</span>}
</button>
{open&&(
<div style={{position:'absolute',top:'100%',right:0,zIndex:50,background:C.bg1,border:`1px solid ${C.border}`,borderRadius:12,padding:8,width:260,marginTop:6,boxShadow:`0 8px 32px #00000066`,animation:'slideUp 0.2s ease'}}>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2,padding:'4px 8px 8px',letterSpacing:'0.12em',borderBottom:`1px solid ${C.border}`,marginBottom:6}}>ALTERNATIVES</div>
{alts.map(id=>{
const ex=EX[id],h=histories[id]||{};
const sug=Engine.suggestWeight(h,ex.cat);
return(
<button key={id} onClick={()=>{onSwap(id);setOpen(false);}} style={{width:'100%',background:'none',border:'none',cursor:'pointer',padding:'8px 10px',borderRadius:8,textAlign:'left',display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
<div style={{flex:1}}>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,fontWeight:600,color:C.t0}}>{ex.name}</div>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>{ex.muscles.join(' · ')} · {ex.eq.join(', ')}</div>
</div>
{(sug||h.lastWeight)&&<div style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:C.green,marginLeft:8,flexShrink:0}}>{sug||h.lastWeight}kg</div>}
</button>
);
})}
</div>
)}
</div>
);
}

// ═══════════════════════════════════════════════════
// REST TIMER
// ═══════════════════════════════════════════════════
function RestTimer({totalSeconds,exerciseName,note,noteColor,onDone,onSkip}){
const[rem,setRem]=useState(totalSeconds);
const circ=2*Math.PI*54,col=rem>totalSeconds*.5?C.green:rem>20?C.amber:C.red;
useEffect(()=>{if(rem<=0){onDone();return;}const t=setTimeout(()=>setRem(r=>r-1),1000);return()=>clearTimeout(t);},[rem,onDone]);
return(
<div style={{display:'flex',flexDirection:'column',alignItems:'center',padding:'20px 18px',animation:'slideUp 0.3s ease'}}>
<Label color={C.t2}>Rest — {exerciseName}</Label>
<div style={{position:'relative',margin:'20px 0'}}>
<svg width={140} height={140} viewBox="0 0 140 140">
<circle cx={70} cy={70} r={54} fill="none" stroke={C.bg3} strokeWidth={8}/>
<circle cx={70} cy={70} r={54} fill="none" stroke={col} strokeWidth={8} strokeDasharray={circ} strokeDashoffset={circ*(1-rem/totalSeconds)} strokeLinecap="round" transform="rotate(-90 70 70)" style={{transition:'stroke-dashoffset 0.9s linear,stroke 0.4s'}}/>
</svg>
<div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:34,fontWeight:500,color:col,lineHeight:1}}>{fmtTime(rem)}</div>
<Label color={C.t2}>REST</Label>
</div>
</div>
{note&&<div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:noteColor||C.green,textAlign:'center',marginBottom:16,padding:'8px 14px',background:(noteColor||C.green)+'14',border:`1px solid ${(noteColor||C.green)}33`,borderRadius:8}}>{note}</div>}
<div style={{display:'flex',gap:10,width:'100%'}}>
<Btn onClick={()=>setRem(r=>r+30)} variant="ghost" small>+30s</Btn>
<Btn onClick={onSkip} variant="amber" small>Skip Rest →</Btn>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// SET LOGGER
// ═══════════════════════════════════════════════════
function SetLogger({exercise,history,setNum,totalSets,onLog}){
const sug=Engine.suggestWeight(history,exercise.cat);
const[weight,setWeight]=useState(sug||history?.lastWeight||exercise.def||'');
const[reps,setReps]=useState(history?.lastReps||exercise.reps||'');
const[rpe,setRpe]=useState('');
const[listening,setListening]=useState(false);
const[parsing,setParsing]=useState(false);
const[voiceText,setVoiceText]=useState('');

const handleVoice=useCallback(async()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){alert('Voice logging needs Chrome.');return;}
const r=new SR();r.lang='en-GB';
r.onstart=()=>setListening(true);r.onend=()=>setListening(false);
r.onresult=async e=>{
const text=e.results[0][0].transcript;setVoiceText(text);setParsing(true);
try{
const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':import.meta.env.VITE_ANTHROPIC_KEY,'anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:200,messages:[{role:'user',content:`Parse gym set voice log. Input: "${text}"\nReturn ONLY JSON: {"weight_kg":number|null,"reps":number|null,"rpe":number|null}`}]})});
const d=await res.json();const p=JSON.parse(d.content[0].text.replace(/`json|`/g,'').trim());
if(p.weight_kg)setWeight(p.weight_kg);if(p.reps)setReps(p.reps);if(p.rpe)setRpe(p.rpe);
}catch{}finally{setParsing(false);}
};r.start();
},[]);

const note=rpe?Engine.progressNote(rpe):null;
const delta=sug&&history?.lastWeight?(sug-history.lastWeight).toFixed(2):null;
const inp={background:C.bg2,border:`1px solid ${C.border}`,borderRadius:10,padding:'13px 8px',fontFamily:"'DM Mono',monospace",fontSize:20,fontWeight:500,color:C.t0,width:'100%',textAlign:'center',outline:'none'};
return(
<div style={{padding:'0 18px 20px',animation:'slideUp 0.2s ease'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
<Label>Set {setNum} of {totalSets}</Label>
<button onClick={handleVoice} style={{background:listening?C.red+'20':C.green+'18',border:`1px solid ${listening?C.red+'55':C.green+'44'}`,borderRadius:8,padding:'6px 12px',cursor:'pointer',fontFamily:"'DM Mono',monospace",fontSize:11,color:listening?C.red:C.green,animation:listening?'pulse 1s infinite':'none'}}>
{parsing?'⟳ parsing...':listening?'◉ listening...':'🎙 voice'}
</button>
</div>
{voiceText&&<div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2,marginBottom:10,padding:'6px 10px',background:C.bg2,borderRadius:6}}>"{voiceText}"</div>}
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginBottom:12}}>
{[{label:'Weight kg',val:weight,set:setWeight,sub:history?.lastWeight?`Last: ${history.lastWeight}`:`Default: ${exercise.def}`},{label:'Reps',val:reps,set:setReps,sub:`Target: ${exercise.reps}`},{label:'RPE',val:rpe,set:setRpe,sub:`Target: ${exercise.rpe}`}].map(({label,val,set,sub})=>(
<div key={label}><Label>{label}</Label><input type="number" value={val} onChange={e=>set(e.target.value)} style={inp} placeholder="—"/><div style={{fontFamily:"'DM Mono',monospace",fontSize:9,color:C.t2,marginTop:3,textAlign:'center'}}>{sub}</div></div>
))}
</div>
{delta&&parseFloat(delta)!==0&&<div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:parseFloat(delta)>0?C.green:C.amber,textAlign:'center',marginBottom:10}}>{parseFloat(delta)>0?'↑':'↓'} {Math.abs(parseFloat(delta))}kg from last session (RPE {history?.lastRPE} → adjusted)</div>}
{note&&<div style={{background:note.color+'14',border:`1px solid ${note.color}33`,borderRadius:8,padding:'8px 12px',marginBottom:12}}><div style={{fontFamily:"'Outfit',sans-serif",fontSize:12,color:note.color}}>{note.text}</div></div>}
<Btn onClick={()=>{if(!weight||!reps)return;onLog({weight:parseFloat(weight),reps:parseInt(reps),rpe:parseInt(rpe)||exercise.rpe});}}>Log Set ✓</Btn>
</div>
);
}

// ═══════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════
function DashboardScreen({setScreen, whoop, needsAuth}){
const[sessions,setSessions]=useState([]);
const[vol,setVol]=useState(null);
const[loading,setLoading]=useState(true);
const[showBaseline,setShowBaseline]=useState(false);
const t=tier(whoop.recovery);
const whoopAuthUrl='https://api.prod.whoop.com/oauth/oauth2/auth?'+new URLSearchParams({client_id:import.meta.env.VITE_WHOOP_CLIENT_ID,redirect_uri:window.location.origin+'/callback',response_type:'code',scope:'read:recovery read:sleep read:body_measurement'}).toString();

useEffect(()=>{const s=DB.getSessions(30);setSessions(s);setVol(weekVol(s));setLoading(false);},[]);

const debt=vol?Object.entries(MUSCLE_TARGETS).map(([m,target])=>({m,target,done:vol[m]||0,debt:target-(vol[m]||0),pct:Math.min(100,Math.round(((vol[m]||0)/target)*100))})).sort((a,b)=>b.debt-a.debt):[];
const topNeeds=debt.filter(d=>d.debt>0).slice(0,3).map(d=>d.m).join(', ');

return(
<div style={{animation:'fadeIn 0.3s ease'}}>
{showBaseline&&<BaselineModal onClose={()=>setShowBaseline(false)}/>}
<div style={{padding:'24px 20px 10px',display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
<div>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:10,letterSpacing:'0.14em',color:C.t2}}>{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'}).toUpperCase()}</div>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:700,color:C.t0,marginTop:4}}>Today</div>
</div>
<div style={{display:'flex',gap:8,alignItems:'center'}}>
<button onClick={()=>setShowBaseline(true)} style={{background:C.purple+'18',border:`1px solid ${C.purple}44`,borderRadius:8,padding:'6px 12px',cursor:'pointer',fontFamily:"'DM Mono',monospace",fontSize:10,color:C.purple}}>⊕ Baseline</button>
<Pill color={t.color}>{t.label}</Pill>
</div>
</div>

  <div style={{padding:'8px 20px 100px',display:'flex',flexDirection:'column',gap:12}}>
    {needsAuth&&<button onClick={()=>window.open(whoopAuthUrl,'whoop_auth','width=500,height=700,left=200,top=100')} style={{display:'block',width:'100%',background:C.green,color:C.bg0,fontFamily:"'Outfit',sans-serif",fontWeight:700,fontSize:15,borderRadius:12,padding:'14px 20px',textAlign:'center',border:'none',cursor:'pointer',boxShadow:`0 0 24px ${C.green}44`}}>Connect WHOOP →</button>}
    <Card glow={t.color}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14}}>
        <div>
          <Label>WHOOP Recovery</Label>
          <div style={{display:'flex',alignItems:'baseline',gap:4,marginTop:6}}>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:40,fontWeight:500,color:t.color,lineHeight:1}}>{whoop.recovery}</span>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:14,color:C.t2}}>/100</span>
          </div>
        </div>
        <div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:C.t1,maxWidth:150,textAlign:'right',lineHeight:1.55}}>{t.msg}</div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8}}>
        {[{l:'HRV',v:whoop.hrv,u:'ms',c:C.green},{l:'RHR',v:whoop.restingHR,u:'bpm',c:C.blue},{l:'Sleep',v:whoop.sleepHours,u:'h',c:C.purple},{l:'Strain',v:whoop.strain,u:'',c:C.amber}].map(({l,v,u,c})=>(
          <div key={l} style={{background:C.bg2,borderRadius:10,padding:'10px 6px',textAlign:'center'}}>
            <Label>{l}</Label>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:500,color:c,marginTop:4}}>{v}<span style={{fontSize:9,color:C.t2}}>{u}</span></div>
          </div>
        ))}
      </div>
    </Card>

    <Card>
      <Label>Recommended Today</Label>
      <div style={{fontFamily:"'Outfit',sans-serif",fontSize:17,fontWeight:700,color:C.t0,margin:'8px 0 6px'}}>{loading?'—':topNeeds||'All targets on track'}</div>
      <div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:C.t1,lineHeight:1.6,marginBottom:14}}>
        {loading?'Loading history...':sessions.length===0?'No sessions yet. Tap ⊕ Baseline to seed your starting weights, then generate your first session.':'Volume debt from stored training history. Session will target highest-debt muscles.'}
      </div>
      <Btn onClick={()=>setScreen('workout')}>{sessions.length===0?'Start First Session →':'Generate Today\'s Session →'}</Btn>
    </Card>

    {sessions.length===0&&(
      <Card glow={C.purple}>
        <Label color={C.purple}>Recommended First Step</Label>
        <div style={{fontFamily:"'Outfit',sans-serif",fontSize:15,fontWeight:600,color:C.t0,margin:'8px 0 6px'}}>Set Your Strength Baseline</div>
        <div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:C.t1,lineHeight:1.6,marginBottom:14}}>Log your current lifts so the app knows your starting strength. This seeds the progressive overload engine and ensures accurate weight suggestions from session one.</div>
        <Btn onClick={()=>setShowBaseline(true)} variant="blue">Open Strength Baseline →</Btn>
      </Card>
    )}

    {loading?<Card style={{display:'flex',justifyContent:'center',padding:32}}><Spinner/></Card>:(
      <Card>
        <div style={{display:'flex',justifyContent:'space-between',marginBottom:14}}><Label>Weekly Volume</Label><Label color={C.t2}>done / target sets</Label></div>
        {debt.map(({m,done,target,pct,debt:d})=>(
          <div key={m} style={{marginBottom:10}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
              <span style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:pct<25?C.red:pct<60?C.amber:C.green}}>{m}</span>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.t2}}>{done}/{target}{d>0&&<span style={{color:C.amber}}> −{d}</span>}</span>
            </div>
            <div style={{height:4,background:C.bg2,borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:`${pct}%`,background:pct<25?C.red:pct<60?C.amber:C.green,borderRadius:2,transition:'width 0.7s ease'}}/></div>
          </div>
        ))}
      </Card>
    )}

    {sessions.length>0&&(
      <Card>
        <Label>Recent Sessions</Label>
        <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:10}}>
          {sessions.slice(0,4).map((s,i)=>(
            <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'9px 12px',background:C.bg2,borderRadius:10}}>
              <div>
                <div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,fontWeight:600,color:C.t0}}>{s.sessionLabel}</div>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2,marginTop:2}}>{fmtDate(s.completedAt)} · {s.totalSets} sets · {Math.round(s.totalVolume/1000)}k kg</div>
              </div>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.t2}}>{s.durationMin}m</div>
            </div>
          ))}
        </div>
      </Card>
    )}
  </div>
</div>

);
}

// ═══════════════════════════════════════════════════
// WORKOUT SCREEN
// ═══════════════════════════════════════════════════
function WorkoutScreen({whoop}){
const[phase,setPhase]=useState('idle');
const[session,setSession]=useState(null);
const[exIdx,setExIdx]=useState(0);
const[setIdx,setSetIdx]=useState(0);
const[loggedSets,setLoggedSets]=useState({});
const[hist,setHist]=useState({});
const[restSecs,setRestSecs]=useState(120);
const[restNote,setRestNote]=useState(null);
const startRef=useRef(null);
const t=tier(whoop.recovery);

const swapExercise=(atIdx,newId)=>{
setSession(prev=>{
const exs=[...prev.exercises];
const newEx={...EX[newId],id:newId,suggestedWeight:Engine.suggestWeight(hist[newId]||{},EX[newId].cat)||EX[newId].def,coachNote:null};
exs[atIdx]=newEx;
return{...prev,exercises:exs};
});
};

const generate=async()=>{
setPhase('generating');
try{
const prevSess=DB.getSessions(14);
const wv=weekVol(prevSess);
const volCtx=Object.entries(wv).map(([m,done])=>`${m}: ${done}/${MUSCLE_TARGETS[m]}`).join(', ');
const ids=Object.keys(EX).filter(id=>EX[id].cat==='compound');
const histories={};
Object.keys(EX).forEach(id=>{histories[id]=DB.getEx(id);});
const exCtx=ids.map(id=>{const h=histories[id];const sug=Engine.suggestWeight(h,EX[id].cat);return`${id}: last=${h.lastWeight||EX[id].def}kg rpe=${h.lastRPE||'?'} → suggest=${sug||h.lastWeight||EX[id].def}kg`;}).join('\n');

  const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':import.meta.env.VITE_ANTHROPIC_KEY,'anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1600,messages:[{role:'user',content:`You are an elite S&C coach. Generate a personalised workout.

ATHLETE: Advanced, body recomposition, 84kg ~20% BF
GOALS: 100kg Bench Press (priority 1), Single-Arm Pull-Up (gate: need +40kg weighted pullup)
WHOOP: Recovery ${whoop.recovery}/100 (${t.label}), HRV ${whoop.hrv}ms, Sleep ${whoop.sleepHours}h, Strain ${whoop.strain}
WEEKLY VOLUME (done/target): ${volCtx}
EXERCISE HISTORY: ${exCtx}
EQUIPMENT: Barbell, rack, dumbbells, cable machine, pull-up bar

RULES:

- Prioritise muscles furthest behind weekly volume target
- Include bench_press or weighted_pullup to serve active goals
- ${t.label==='RED'?'DELOAD: 70% weights, −1 set each':'FULL: use suggested weights and sets'}
- 5-7 exercises, compounds first
- IDs MUST be from: ${Object.keys(EX).join(', ')}

Return ONLY JSON:
{"sessionLabel":"Push|Pull|Legs|Upper|Lower|Full Body","summary":"one sentence","exercises":[{"id":"exact_id","targetSets":4,"targetReps":5,"suggestedWeight":82.5,"targetRPE":8,"coachNote":"one cue"}]}`}]})});

  const data=await res.json();
  const raw=data.content.find(b=>b.type==='text')?.text||'{}';
  const parsed=JSON.parse(raw.replace(/```json|```/g,'').trim());
  const enriched={...parsed,exercises:parsed.exercises.map(e=>({...EX[e.id],...e}))};
  setHist(histories);setSession(enriched);startRef.current=Date.now();setPhase('overview');
}catch(err){
  console.error(err);
  const fallbackIds=['bench_press','squat','weighted_pullup','ohp','face_pull','tricep_pushdown'];
  const histories={};Object.keys(EX).forEach(id=>{histories[id]=DB.getEx(id);});
  const fb={sessionLabel:'Push + Legs',summary:'Bench press (100kg goal) + Squats. Full intensity — green recovery.',exercises:fallbackIds.map(id=>({...EX[id],id,suggestedWeight:Engine.suggestWeight(histories[id],EX[id].cat)||EX[id].def}))};
  setHist(histories);setSession(fb);startRef.current=Date.now();setPhase('overview');
}

};

const handleLogSet=(setData)=>{
const ex=session.exercises[exIdx];
setLoggedSets(prev=>({...prev,[`${exIdx}-${setIdx}`]:{...setData,exerciseId:ex.id,exerciseName:ex.name}}));
const h=hist[ex.id]||{};
const e1=Engine.e1rm(setData.weight,setData.reps);
const upd={...h,id:ex.id,lastWeight:setData.weight,lastRPE:setData.rpe,lastReps:setData.reps,bestWeight:Math.max(setData.weight,h.bestWeight||0),bestE1RM:Math.max(e1,h.bestE1RM||0),e1rmHistory:[...(h.e1rmHistory||[]).slice(-11),{value:e1,date:new Date().toISOString()}],sessionCount:(h.sessionCount||0)+1,plateau:Engine.plateau([...(h.e1rmHistory||[]).slice(-2),{value:e1}])};
DB.saveEx(ex.id,upd);setHist(p=>({...p,[ex.id]:upd}));
setRestNote(Engine.progressNote(setData.rpe));setRestSecs(Engine.rest(ex.cat,setData.rpe,whoop.recovery));
const last=setIdx>=ex.targetSets-1,lastEx=exIdx>=session.exercises.length-1;
setPhase(last&&lastEx?'resting_final':'resting');
};

const handleRestDone=()=>{
if(phase==='resting_final'){completeSess();return;}
const ex=session.exercises[exIdx];
if(setIdx>=ex.targetSets-1){setExIdx(i=>i+1);setSetIdx(0);}else{setSetIdx(i=>i+1);}
setPhase('active');
};

const completeSess=()=>{
const dur=Math.round((Date.now()-startRef.current)/60000);
const all=Object.values(loggedSets);
const rec={sessionLabel:session.sessionLabel,summary:session.summary,completedAt:new Date().toISOString(),durationMin:dur,totalSets:all.length,totalVolume:all.reduce((a,s)=>a+s.weight*s.reps,0),whoopRecovery:whoop.recovery,exercises:session.exercises.map((ex,i)=>({id:ex.id,name:ex.name,completedSets:Object.keys(loggedSets).filter(k=>k.startsWith(`${i}-`)).length,sets:Object.entries(loggedSets).filter(([k])=>k.startsWith(`${i}-`)).map(([,v])=>v)}))};
DB.saveSess(rec);setSession(p=>({...p,_record:rec}));setPhase('complete');
};

const reset=()=>{setPhase('idle');setSession(null);setExIdx(0);setSetIdx(0);setLoggedSets({});setHist({});};

// IDLE
if(phase==='idle')return(
<div style={{padding:'24px 20px 100px',animation:'fadeIn 0.3s ease'}}>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:700,color:C.t0,marginBottom:16}}>Train</div>
<Card glow={t.color} style={{marginBottom:12}}>
<div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
<div style={{width:10,height:10,borderRadius:'50%',background:t.color,boxShadow:`0 0 10px ${t.color}`}}/>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:15,color:t.color,fontWeight:600}}>Recovery {whoop.recovery} — {t.label}</div>
</div>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:C.t1,lineHeight:1.6}}>{t.msg}</div>
</Card>
<Btn onClick={generate}>Generate Session with AI Coach →</Btn>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2,textAlign:'center',marginTop:10,lineHeight:1.8}}>Reads WHOOP · stored history · volume debt · progression</div>
</div>
);

// GENERATING
if(phase==='generating')return(
<div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'70vh',gap:16}}>
<Spinner size={40}/>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:16,fontWeight:600,color:C.t0}}>Building your session...</div>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',maxWidth:260,lineHeight:1.8}}>Loading stored history · volume debt · progressive overload calculations</div>
</div>
);

// OVERVIEW — with swap buttons
if(phase==='overview')return(
<div style={{padding:'24px 20px 100px',animation:'slideUp 0.3s ease'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
<div><Label>{session.sessionLabel}</Label><div style={{fontFamily:"'Outfit',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4}}>Today's Session</div></div>
<Pill color={t.color}>{whoop.recovery}</Pill>
</div>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:C.t1,lineHeight:1.6,marginBottom:16,padding:'12px 14px',background:C.bg2,borderRadius:10}}>{session.summary}</div>
<div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:20}}>
{session.exercises.map((ex,i)=>{
const h=hist[ex.id]||{};
const sug=ex.suggestedWeight||Engine.suggestWeight(h,ex.cat)||ex.def;
return(
<div key={`${i}-${ex.id}`} style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:12,padding:'12px 14px'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
<div style={{flex:1}}>
<div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:4}}>
{ex.goal&&<Pill color={C.green} small>{ex.goal}</Pill>}
{h.plateau&&<Pill color={C.amber} small>plateau</Pill>}
</div>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:14,fontWeight:600,color:C.t0}}>{ex.name}</div>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>{ex.muscles?.join(' · ')}</div>
{h.plateau&&<div style={{fontFamily:"'Outfit',sans-serif",fontSize:12,color:C.amber,marginTop:6,lineHeight:1.5}}>💡 {Engine.plateauNote(ex.id)}</div>}
</div>
<div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:8,marginLeft:10,flexShrink:0}}>
<div style={{textAlign:'right'}}>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:16,color:C.green}}>{sug}kg</div>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2}}>{ex.targetSets||ex.reps}×{ex.targetReps||ex.reps} @{ex.targetRPE||ex.rpe}</div>
{h.lastWeight&&<div style={{fontFamily:"'DM Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>last: {h.lastWeight}kg</div>}
</div>
<ExerciseSwapper exerciseId={ex.id} histories={hist} onSwap={newId=>swapExercise(i,newId)}/>
</div>
</div>
</div>
);
})}
</div>
<Btn onClick={()=>setPhase('active')}>Start Workout →</Btn>
</div>
);

// RESTING
if(phase==='resting'||phase==='resting_final'){
const ex=session.exercises[exIdx];
const nextEx=setIdx>=ex.targetSets-1?session.exercises[exIdx+1]:ex;
const nextSet=setIdx>=ex.targetSets-1?1:setIdx+2;
return(
<div style={{padding:'20px 0 100px'}}>
<RestTimer totalSeconds={restSecs} exerciseName={ex?.name||''} note={restNote?.text} noteColor={restNote?.color} onDone={handleRestDone} onSkip={handleRestDone}/>
{nextEx&&<div style={{padding:'0 18px'}}><Card><Label color={C.t2}>Up Next</Label><div style={{fontFamily:"'Outfit',sans-serif",fontSize:14,fontWeight:600,color:C.t0,marginTop:6}}>{nextEx.name} — Set {nextSet}</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:C.t2,marginTop:4}}>{nextEx.suggestedWeight||nextEx.def}kg × {nextEx.targetReps||nextEx.reps} @ RPE {nextEx.targetRPE||nextEx.rpe}</div></Card></div>}
</div>
);
}

// COMPLETE
if(phase==='complete'){
const rec=session._record;
return(
<div style={{padding:'28px 20px 100px',animation:'slideUp 0.4s ease'}}>
<div style={{textAlign:'center',marginBottom:24}}>
<div style={{fontSize:52,marginBottom:10}}>🏁</div>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:C.green}}>Session Complete</div>
<div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.t2,marginTop:6,letterSpacing:'0.12em'}}>{session.sessionLabel?.toUpperCase()} · SAVED</div>
</div>
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginBottom:16}}>
{[{l:'Sets',v:rec.totalSets},{l:'Volume',v:`${Math.round(rec.totalVolume/1000)}k`,u:'kg'},{l:'Duration',v:rec.durationMin,u:'min'}].map(({l,v,u})=>(
<Card key={l} style={{textAlign:'center',padding:'14px 8px'}}><Label>{l}</Label><div style={{fontFamily:"'DM Mono',monospace",fontSize:22,color:C.green,marginTop:6}}>{v}<span style={{fontSize:10,color:C.t2}}>{u}</span></div></Card>
))}
</div>
<Card style={{marginBottom:14}}><Label>Saved to History</Label><div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:C.t1,marginTop:8,lineHeight:1.6}}>All weights and RPE scores stored. Progressive overload engine updated. Volume counted toward weekly muscle targets.</div></Card>
<Btn onClick={reset}>Done</Btn>
</div>
);
}

// ACTIVE
const ex=session.exercises[exIdx];
if(!ex)return null;
const exHistory=hist[ex.id]||{};
const completedThisEx=Object.keys(loggedSets).filter(k=>k.startsWith(`${exIdx}-`)).length;
const progressPct=((exIdx+completedThisEx/ex.targetSets)/session.exercises.length)*100;

return(
<div style={{animation:'fadeIn 0.2s ease'}}>
<div style={{padding:'16px 18px 0'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}><Label>{session.sessionLabel}</Label><Pill color={t.color}>{whoop.recovery}</Pill></div>
<div style={{height:3,background:C.bg2,borderRadius:2,overflow:'hidden',marginBottom:12}}><div style={{height:'100%',width:`${progressPct}%`,background:`linear-gradient(90deg,${C.green},${C.blue})`,transition:'width 0.4s ease',borderRadius:2}}/></div>
<div style={{display:'flex',gap:6,overflowX:'auto',paddingBottom:10,scrollbarWidth:'none'}}>
{session.exercises.map((e,i)=><div key={i} style={{background:i===exIdx?C.green+'20':i<exIdx?C.bg3:C.bg2,border:`1px solid ${i===exIdx?C.green+'55':C.border}`,borderRadius:6,padding:'4px 10px',flexShrink:0}}><span style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:i===exIdx?C.green:C.t2}}>{i<exIdx?'✓ ':''}{e.name.split(' ').slice(-1)[0]}</span></div>)}
</div>
</div>

  <div style={{padding:'0 18px 10px'}}>
    <Card glow={ex.goal?C.green:null}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
        <div style={{flex:1}}>
          <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:ex.goal?8:0}}>
            {ex.goal&&<Pill color={C.green}>{ex.goal}</Pill>}
          </div>
          <div style={{fontFamily:"'Outfit',sans-serif",fontSize:20,fontWeight:700,color:C.t0}}>{ex.name}</div>
          <div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2,marginTop:3}}>{ex.muscles?.join(' · ')}</div>
        </div>
        <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:8}}>
          <div style={{textAlign:'right'}}>
            <Label>Set</Label>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:28,color:C.t0,lineHeight:1}}>{setIdx+1}<span style={{fontSize:14,color:C.t2}}>/{ex.targetSets}</span></div>
          </div>
          <ExerciseSwapper exerciseId={ex.id} histories={hist} onSwap={newId=>swapExercise(exIdx,newId)}/>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
        {[{l:'Suggested',v:`${ex.suggestedWeight||ex.def}kg`,c:C.green},{l:'Target Reps',v:ex.targetReps||ex.reps,c:C.t0},{l:'Target RPE',v:ex.targetRPE||ex.rpe,c:C.amber}].map(({l,v,c})=>(
          <div key={l} style={{background:C.bg0,borderRadius:8,padding:'8px 6px',textAlign:'center'}}><Label>{l}</Label><div style={{fontFamily:"'DM Mono',monospace",fontSize:16,color:c,marginTop:4}}>{v}</div></div>
        ))}
      </div>
      {exHistory.lastWeight&&<div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2,marginTop:8}}>Last: {exHistory.lastWeight}kg × {exHistory.lastReps} @ RPE {exHistory.lastRPE} · e1RM {Engine.e1rm(exHistory.lastWeight,exHistory.lastReps||ex.reps)}kg</div>}
    </Card>
    <div style={{background:C.blue+'10',border:`1px solid ${C.blue}28`,borderRadius:10,padding:'10px 14px',margin:'10px 0'}}>
      <Label color={C.blue}>Coach</Label>
      <div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:C.t1,marginTop:4,lineHeight:1.5}}>{ex.coachNote||'Controlled eccentric. Full range of motion every rep.'}</div>
    </div>
  </div>
  <SetLogger exercise={ex} history={exHistory} setNum={setIdx+1} totalSets={ex.targetSets} onLog={handleLogSet}/>
</div>

);
}

// ═══════════════════════════════════════════════════
// GOALS SCREEN
// ═══════════════════════════════════════════════════
function GoalsScreen(){
const[goals,setGoals]=useState([]);
const[hist,setHist]=useState({});
const[expanded,setExpanded]=useState(null);
const[showAdd,setShowAdd]=useState(false);
const[newTitle,setNewTitle]=useState('');
const[loading,setLoading]=useState(true);

useEffect(()=>{const g=DB.getGoals(),bench=DB.getEx("bench_press"),pullup=DB.getEx("weighted_pullup");setGoals(g);setHist({bench_press:bench,weighted_pullup:pullup});setLoading(false);},[]);

const addGoal=()=>{if(!newTitle.trim())return;const u=[...goals,{id:Date.now().toString(),title:newTitle,emoji:'🎯',type:'custom',gated:false,created:new Date().toISOString()}];setGoals(u);DB.saveGoals(u);setNewTitle('');setShowAdd(false);};
const removeGoal=(id)=>{const u=goals.filter(g=>g.id!==id);setGoals(u);DB.saveGoals(u);};

const getData=(g)=>{
if(g.id==='bench'){const e=hist.bench_press;return{current:e?.bestE1RM?`${Math.round(e.bestE1RM)}kg`:'—',pct:e?.bestE1RM?Math.min(100,Math.round(e.bestE1RM)):0,history:e?.e1rmHistory||[],note:e?.plateau?'⚠️ Plateau detected — try close-grip bench variation':null};}
if(g.id==='sap'){const e=hist.weighted_pullup;return{current:e?.bestWeight?`+${e.bestWeight}kg`:'—',pct:e?.bestWeight?Math.min(100,Math.round((e.bestWeight/40)*100)):0,history:e?.e1rmHistory||[],gatePct:e?.bestWeight?Math.min(100,Math.round((e.bestWeight/40)*100)):0};}
return{current:'—',pct:0,history:[]};
};

if(loading)return<div style={{display:'flex',justifyContent:'center',padding:60}}><Spinner/></div>;
return(
<div style={{padding:'24px 20px 100px',animation:'fadeIn 0.3s ease'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:700,color:C.t0}}>Goals</div>
<button onClick={()=>setShowAdd(true)} style={{background:C.green+'18',border:`1px solid ${C.green}44`,borderRadius:8,padding:'7px 14px',cursor:'pointer',fontFamily:"'DM Mono',monospace",fontSize:11,color:C.green}}>+ New Goal</button>
</div>
{showAdd&&<Card style={{marginBottom:14}}><Label>New Goal</Label><input value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="e.g. 140kg Deadlift" onKeyDown={e=>e.key==='Enter'&&addGoal()} style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:10,padding:'11px 14px',fontFamily:"'Outfit',sans-serif",fontSize:14,color:C.t0,width:'100%',outline:'none',marginTop:10,marginBottom:10}}/><div style={{display:'flex',gap:8}}><Btn onClick={()=>setShowAdd(false)} variant="ghost" small>Cancel</Btn><Btn onClick={addGoal} small>Add Goal</Btn></div></Card>}
<div style={{display:'flex',flexDirection:'column',gap:12}}>
{goals.map(g=>{
const{current,pct,history,note,gatePct}=getData(g);
const isExp=expanded===g.id;
return(
<Card key={g.id} glow={isExp?C.green:null} onClick={()=>setExpanded(isExp?null:g.id)}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
<div style={{flex:1}}>
<div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
<span style={{fontSize:20}}>{g.emoji}</span>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:16,fontWeight:700,color:C.t0}}>{g.title}</div>
</div>
{g.gated&&gatePct!==undefined&&<div style={{background:C.amber+'18',border:`1px solid ${C.amber}33`,borderRadius:8,padding:'8px 10px',marginBottom:8}}><div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.amber}}>🔒 {g.gateLabel}</div><div style={{height:3,background:C.bg2,borderRadius:2,overflow:'hidden',marginTop:6}}><div style={{height:'100%',width:`${gatePct}%`,background:C.amber,borderRadius:2}}/></div><div style={{fontFamily:"'DM Mono',monospace",fontSize:9,color:C.t2,marginTop:3}}>Gate unlock: {gatePct}%</div></div>}
{note&&<div style={{fontFamily:"'Outfit',sans-serif",fontSize:12,color:C.amber,marginBottom:8,lineHeight:1.5}}>{note}</div>}
<div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}><span style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:C.t1}}>Current: <span style={{color:C.green}}>{current}</span></span><span style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:C.green}}>{pct}%</span></div>
<div style={{height:5,background:C.bg2,borderRadius:3,overflow:'hidden'}}><div style={{height:'100%',width:`${pct}%`,background:`linear-gradient(90deg,${C.green},${C.blue})`,borderRadius:3}}/></div>
</div>
<button onClick={e=>{e.stopPropagation();removeGoal(g.id);}} style={{background:'none',border:'none',color:C.t2,cursor:'pointer',fontSize:18,padding:'0 0 0 14px',marginTop:-4,lineHeight:1}}>×</button>
</div>
{isExp&&<div style={{marginTop:14,animation:'slideUp 0.2s ease'}}>
{history.length>1?(<><Label>e1RM Progression</Label><div style={{height:110,marginTop:10}}><ResponsiveContainer width="100%" height="100%"><AreaChart data={history}><defs><linearGradient id={`g${g.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.green} stopOpacity={0.3}/><stop offset="95%" stopColor={C.green} stopOpacity={0}/></linearGradient></defs><XAxis dataKey="date" tickFormatter={d=>d?fmtDate(d):''} tick={{fill:C.t2,fontSize:9,fontFamily:'DM Mono'}} axisLine={false} tickLine={false}/><YAxis tick={{fill:C.t2,fontSize:9,fontFamily:'DM Mono'}} axisLine={false} tickLine={false} width={28}/><Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'DM Mono',fontSize:11}}/><Area type="monotone" dataKey="value" stroke={C.green} strokeWidth={2} fill={`url(#g${g.id})`} dot={{fill:C.green,r:3}} name="e1RM (kg)"/></AreaChart></ResponsiveContainer></div></>):
<div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:'14px 0'}}>Log sessions to build this chart</div>}
</div>}
</Card>
);
})}
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// ANALYTICS SCREEN
// ═══════════════════════════════════════════════════
function AnalyticsScreen({whoop}){
const[tab,setTab]=useState('strength');
const[sessions,setSessions]=useState([]);
const[bodyLog,setBodyLog]=useState([]);
const[hist,setHist]=useState({});
const[loading,setLoading]=useState(true);
const[showLog,setShowLog]=useState(false);
const[entry,setEntry]=useState({weight:'',bf:''});

useEffect(()=>{const s=DB.getSessions(20),b=DB.getBodyLog(),bench=DB.getEx("bench_press"),pullup=DB.getEx("weighted_pullup");setSessions(s);setBodyLog(b);setHist({bench_press:bench,weighted_pullup:pullup});setLoading(false);},[]);

const logBody=()=>{if(!entry.weight)return;DB.addBody({weight:parseFloat(entry.weight),bf:parseFloat(entry.bf)||null});setBodyLog(DB.getBodyLog());setEntry({weight:'',bf:''});setShowLog(false);};

const benchChart=hist.bench_press?.e1rmHistory?.map((e,i)=>({w:`S${i+1}`,v:Math.round(e.value)}))||[];
const volChart=sessions.slice(0,8).reverse().map((s,i)=>({w:`W${i+1}`,v:Math.round(s.totalVolume/1000)}));
const hrvData=[{d:'M',v:71},{d:'T',v:65},{d:'W',v:74},{d:'T',v:58},{d:'F',v:62},{d:'S',v:69},{d:'S',v:whoop.hrv}];

return(
<div style={{padding:'24px 20px 100px',animation:'fadeIn 0.3s ease'}}>
<div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:700,color:C.t0,marginBottom:16}}>Analytics</div>
<div style={{display:'flex',gap:6,marginBottom:18,overflowX:'auto',scrollbarWidth:'none'}}>
{['strength','volume','recovery','body'].map(t=><button key={t} onClick={()=>setTab(t)} style={{background:tab===t?C.green+'20':C.bg2,border:`1px solid ${tab===t?C.green+'55':C.border}`,borderRadius:8,padding:'8px 16px',cursor:'pointer',fontFamily:"'DM Mono',monospace",fontSize:11,color:tab===t?C.green:C.t2,textTransform:'capitalize',whiteSpace:'nowrap',flexShrink:0}}>{t}</button>)}
</div>

  {loading?<div style={{display:'flex',justifyContent:'center',padding:40}}><Spinner/></div>:(<>

  {tab==='strength'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <Card>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14}}>
        <div><Label>Bench Press — Best e1RM</Label><div style={{fontFamily:"'DM Mono',monospace",fontSize:38,fontWeight:500,color:C.green,marginTop:6,lineHeight:1}}>{hist.bench_press?.bestE1RM?Math.round(hist.bench_press.bestE1RM):'—'}<span style={{fontSize:14,color:C.t2}}>kg</span></div></div>
        <div style={{textAlign:'right'}}><Pill color={C.green}>Goal: 100kg</Pill><div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2,marginTop:6}}>{hist.bench_press?.sessionCount||0} sets logged</div></div>
      </div>
      {benchChart.length>1?<div style={{height:150}}><ResponsiveContainer width="100%" height="100%"><AreaChart data={benchChart}><defs><linearGradient id="bc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.green} stopOpacity={0.25}/><stop offset="95%" stopColor={C.green} stopOpacity={0}/></linearGradient></defs><XAxis dataKey="w" tick={{fill:C.t2,fontSize:10,fontFamily:'DM Mono'}} axisLine={false} tickLine={false}/><YAxis tick={{fill:C.t2,fontSize:10,fontFamily:'DM Mono'}} axisLine={false} tickLine={false} width={30}/><Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'DM Mono',fontSize:12}}/><Area type="monotone" dataKey="v" stroke={C.green} strokeWidth={2.5} fill="url(#bc)" dot={{fill:C.green,r:3}} name="e1RM (kg)"/></AreaChart></ResponsiveContainer></div>:<div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:'20px 0'}}>Log bench press sets to build this chart</div>}
    </Card>
    <Card>
      <Label>Weighted Pull-Up — Best</Label>
      <div style={{fontFamily:"'DM Mono',monospace",fontSize:30,color:C.purple,margin:'8px 0'}}>{hist.weighted_pullup?.bestWeight?`+${hist.weighted_pullup.bestWeight}kg`:'—'}</div>
      <div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:C.t2,marginBottom:8}}>Gate: +40kg needed for single-arm progressions</div>
      {hist.weighted_pullup?.bestWeight&&<div style={{height:5,background:C.bg2,borderRadius:3,overflow:'hidden'}}><div style={{height:'100%',width:`${Math.min(100,(hist.weighted_pullup.bestWeight/40)*100)}%`,background:C.purple,borderRadius:3}}/></div>}
    </Card>
  </div>}

  {tab==='volume'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <Card>
      <Label>Session Volume — total kg lifted</Label>
      {volChart.length>1?<div style={{height:150,marginTop:12}}><ResponsiveContainer width="100%" height="100%"><BarChart data={volChart}><XAxis dataKey="w" tick={{fill:C.t2,fontSize:10,fontFamily:'DM Mono'}} axisLine={false} tickLine={false}/><YAxis tick={{fill:C.t2,fontSize:10,fontFamily:'DM Mono'}} axisLine={false} tickLine={false} width={26}/><Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'DM Mono',fontSize:12}}/><Bar dataKey="v" radius={[4,4,0,0]} fill={C.blue} opacity={0.85} name="Volume (k kg)"/></BarChart></ResponsiveContainer></div>:<div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:'20px 0'}}>Log sessions to see volume chart</div>}
    </Card>
    <Card>
      <Label>This Week — Real Volume vs Target</Label>
      <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:12}}>
        {Object.entries(MUSCLE_TARGETS).map(([m,target])=>{
          const done=sessions.filter(s=>new Date(s.completedAt).getTime()>Date.now()-WEEK_MS).reduce((acc,s)=>acc+(s.exercises?.reduce((a,e)=>{const d=EX[e.id];return a+((d?.muscles?.includes(m)?e.completedSets:0)||0);},0)||0),0);
          const pct=Math.min(100,Math.round((done/target)*100)),col=pct<25?C.red:pct<60?C.amber:C.green;
          return<div key={m}><div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}><span style={{fontFamily:"'Outfit',sans-serif",fontSize:13,color:C.t0}}>{m}</span><span style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:col}}>{done}/{target}</span></div><div style={{height:4,background:C.bg2,borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:`${pct}%`,background:col,borderRadius:2}}/></div></div>;
        })}
      </div>
    </Card>
  </div>}

  {tab==='recovery'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <Card glow={C.green}>
      <Label>7-Day HRV</Label>
      <div style={{fontFamily:"'DM Mono',monospace",fontSize:38,color:C.green,margin:'8px 0',lineHeight:1}}>{whoop.hrv}<span style={{fontSize:14,color:C.t2}}>ms</span></div>
      <div style={{height:120}}><ResponsiveContainer width="100%" height="100%"><AreaChart data={hrvData}><defs><linearGradient id="hrv" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.green} stopOpacity={0.3}/><stop offset="95%" stopColor={C.green} stopOpacity={0}/></linearGradient></defs><XAxis dataKey="d" tick={{fill:C.t2,fontSize:10,fontFamily:'DM Mono'}} axisLine={false} tickLine={false}/><YAxis domain={[50,80]} tick={{fill:C.t2,fontSize:10,fontFamily:'DM Mono'}} axisLine={false} tickLine={false} width={26}/><Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'DM Mono',fontSize:12}}/><Area type="monotone" dataKey="v" stroke={C.green} strokeWidth={2} fill="url(#hrv)" dot={{fill:C.green,r:3}} name="HRV (ms)"/></AreaChart></ResponsiveContainer></div>
    </Card>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
      {[{l:'Sleep Score',v:whoop.sleepScore,u:'/100',c:C.purple},{l:'Sleep Hours',v:whoop.sleepHours,u:'h',c:C.purple},{l:'Resting HR',v:whoop.restingHR,u:'bpm',c:C.blue},{l:'Strain',v:whoop.strain,u:'',c:C.amber}].map(({l,v,u,c})=>(
        <Card key={l} style={{textAlign:'center',padding:'14px 8px'}}><Label>{l}</Label><div style={{fontFamily:"'DM Mono',monospace",fontSize:22,color:c,marginTop:8}}>{v}<span style={{fontSize:10,color:C.t2}}>{u}</span></div></Card>
      ))}
    </div>
  </div>}

  {tab==='body'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
      <Label color={C.t1}>Body Composition</Label>
      <button onClick={()=>setShowLog(true)} style={{background:C.green+'18',border:`1px solid ${C.green}44`,borderRadius:8,padding:'6px 12px',cursor:'pointer',fontFamily:"'DM Mono',monospace",fontSize:11,color:C.green}}>+ Log</button>
    </div>
    {showLog&&<Card><Label>Log Today</Label><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginTop:10,marginBottom:12}}>{[{l:'Weight (kg)',k:'weight',ph:'84.0'},{l:'Body Fat %',k:'bf',ph:'19.8'}].map(({l,k,ph})=><div key={k}><Label>{l}</Label><input type="number" step="0.1" value={entry[k]} onChange={e=>setEntry(p=>({...p,[k]:e.target.value}))} placeholder={ph} style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,padding:'10px 12px',fontFamily:"'DM Mono',monospace",fontSize:16,color:C.t0,width:'100%',outline:'none',marginTop:4}}/></div>)}</div><div style={{display:'flex',gap:8}}><Btn onClick={()=>setShowLog(false)} variant="ghost" small>Cancel</Btn><Btn onClick={logBody} small>Save</Btn></div></Card>}
    {bodyLog.length>1?<Card><Label>Weight & Body Fat</Label><div style={{height:160,marginTop:12}}><ResponsiveContainer width="100%" height="100%"><LineChart data={bodyLog}><XAxis dataKey="date" tickFormatter={d=>d?.slice(5)} tick={{fill:C.t2,fontSize:9,fontFamily:'DM Mono'}} axisLine={false} tickLine={false}/><YAxis yAxisId="bw" domain={['dataMin - 1','dataMax + 1']} tick={{fill:C.t2,fontSize:9,fontFamily:'DM Mono'}} axisLine={false} tickLine={false} width={26}/><YAxis yAxisId="bf" orientation="right" domain={['dataMin - 1','dataMax + 1']} tick={{fill:C.t2,fontSize:9,fontFamily:'DM Mono'}} axisLine={false} tickLine={false} width={26}/><Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'DM Mono',fontSize:11}}/><Line yAxisId="bw" type="monotone" dataKey="weight" stroke={C.blue} strokeWidth={2} dot={{fill:C.blue,r:3}} name="Weight (kg)"/><Line yAxisId="bf" type="monotone" dataKey="bf" stroke={C.amber} strokeWidth={2} dot={{fill:C.amber,r:3}} name="BF %" strokeDasharray="4 2"/></LineChart></ResponsiveContainer></div></Card>:<Card><div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:20}}>Log measurements to see trend</div></Card>}
    {bodyLog.length>0&&(()=>{const l=bodyLog[bodyLog.length-1],f=bodyLog[0];const lm=l.weight*(1-(l.bf||20)/100);const lmc=f.weight?lm-(f.weight*(1-(f.bf||20)/100)):0;return<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10}}>{[{la:'Weight',v:l.weight,u:'kg',c:C.blue,d:f.weight?`${(l.weight-f.weight).toFixed(1)}kg`:''},{la:'Body Fat',v:l.bf||'—',u:'%',c:C.amber,d:l.bf&&f.bf?`${(l.bf-f.bf).toFixed(1)}%`:''},{la:'Lean Mass',v:Math.round(lm*10)/10,u:'kg',c:C.green,d:`${lmc>=0?'+':''}${lmc.toFixed(1)}kg`}].map(({la,v,u,c,d})=><Card key={la} style={{textAlign:'center',padding:'12px 8px'}}><Label>{la}</Label><div style={{fontFamily:"'DM Mono',monospace",fontSize:18,color:c,marginTop:6}}>{v}<span style={{fontSize:9,color:C.t2}}>{u}</span></div>{d&&<div style={{fontFamily:"'DM Mono',monospace",fontSize:9,color:C.t2,marginTop:4}}>{d}</div>}</Card>)}</div>})()}
  </div>}

  </>)}
</div>

);
}

// ═══════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════
export default function App(){
const[screen,setScreen]=useState('dashboard');
const{whoop,needsAuth}=useWHOOP();
return(
<div style={{fontFamily:"'Outfit',sans-serif",background:C.bg0,minHeight:'100vh',maxWidth:430,margin:'0 auto'}}>
<GlobalStyles/>
<div style={{paddingBottom:68}}>
{screen==='dashboard'&&<DashboardScreen setScreen={setScreen} whoop={whoop} needsAuth={needsAuth}/>}
{screen==='workout'&&<WorkoutScreen whoop={whoop}/>}
{screen==='goals'&&<GoalsScreen/>}
{screen==='analytics'&&<AnalyticsScreen whoop={whoop}/>}
</div>
<BottomNav screen={screen} setScreen={setScreen}/>
</div>
);
}