import { useState, useEffect, useRef, useCallback } from "react";
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

// ═══════════════════════════════════════════════════
// DESIGN TOKENS
// ═══════════════════════════════════════════════════
const C = {
// Backgrounds — layered depth
bg0:'#03050a', bg1:'#080d14', bg2:'#0d1520', bg3:'#121d2a',
bg4:'#172438',
// Borders — more refined
border:'#162030', borderHi:'#1e3048', borderGlass:'rgba(255,255,255,0.06)',
// Brand
green:'#00e896', greenBright:'#00ffaa', greenDim:'rgba(0,232,150,0.08)',
amber:'#f5a623', amberDim:'rgba(245,166,35,0.08)',
red:'#f0455a', redDim:'rgba(240,69,90,0.08)',
blue:'#3b9eff', blueDim:'rgba(59,158,255,0.08)',
purple:'#9b7ff4',
// Muscle group accent colours
mChest:'#e8456a', mBack:'#3b9eff', mLegs:'#f5a623', mShoulders:'#9b7ff4',
mArms:'#00e896', mCore:'#f06060',
// Text
t0:'#f0f4f8', t1:'#6b8ea8', t2:'#2d4a60',
// Glass
glass:'rgba(8,13,20,0.85)',
};

// Muscle to accent colour map
const MUSCLE_COLORS={
'Chest':C.mChest,'Upper Back':C.mBack,'Lats':C.mBack,'Shoulders':C.mShoulders,
'Biceps':C.mArms,'Triceps':C.mArms,'Forearms':C.mArms,
'Quads':C.mLegs,'Hamstrings':C.mLegs,'Glutes':C.mLegs,
'Core':C.mCore,'Lower Back':C.mCore,
};
const muscleColor=(muscles)=>MUSCLE_COLORS[muscles?.[0]]||C.t2;

const FONTS=`
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${C.bg0};overscroll-behavior:none}
input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}
textarea{resize:none}
::-webkit-scrollbar{width:3px;background:transparent}
::-webkit-scrollbar-thumb{background:${C.border};border-radius:2px}

@keyframes spin{to{transform:rotate(360deg)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes slideUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes slideUpFull{from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.35}}
@keyframes prPop{0%{transform:scale(0.4);opacity:0}50%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
@keyframes confetti{0%{transform:translateY(0) rotate(0deg);opacity:1}100%{transform:translateY(320px) rotate(720deg);opacity:0}}
@keyframes ringGlow{0%,100%{filter:drop-shadow(0 0 6px ${C.green}66)}50%{filter:drop-shadow(0 0 18px ${C.green}cc)}}
@keyframes numPop{0%{transform:scale(0.9);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes barIn{from{width:0}to{width:var(--w)}}
@keyframes tabSlide{from{opacity:0;transform:translateX(4px)}to{opacity:1;transform:translateX(0)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}

button{-webkit-tap-highlight-color:transparent}
button:active{transform:scale(0.97);transition:transform 0.08s}
`;
function GlobalStyles(){useEffect(()=>{const el=document.createElement('style');el.textContent=FONTS;document.head.appendChild(el);return()=>el.remove();},[]);return null;}

// ═══════════════════════════════════════════════════
// EXERCISE LIBRARY
// ═══════════════════════════════════════════════════
const EX={
bench_press:          {name:'Barbell Bench Press',       cat:'compound',  muscles:['Chest','Triceps','Shoulders'],  def:80,  reps:5,  rpe:8,rest:240,goal:'100kg bench'},
weighted_pullup:      {name:'Weighted Pull-Up',          cat:'compound',  muscles:['Lats','Biceps','Upper Back'],   def:18,  reps:4,  rpe:8,rest:210,goal:'single-arm pullup'},
squat:                {name:'Barbell Back Squat',        cat:'compound',  muscles:['Quads','Glutes','Core'],        def:100, reps:5,  rpe:8,rest:240,goal:null},
rdl:                  {name:'Romanian Deadlift',         cat:'compound',  muscles:['Hamstrings','Glutes'],          def:90,  reps:8,  rpe:7,rest:180,goal:null},
ohp:                  {name:'Barbell Overhead Press',    cat:'compound',  muscles:['Shoulders','Triceps'],          def:55,  reps:6,  rpe:8,rest:180,goal:null},
barbell_row:          {name:'Barbell Bent-Over Row',     cat:'compound',  muscles:['Upper Back','Lats','Biceps'],   def:70,  reps:6,  rpe:8,rest:180,goal:null},
incline_bench:        {name:'Incline Barbell Bench',     cat:'compound',  muscles:['Chest','Shoulders','Triceps'],  def:65,  reps:6,  rpe:8,rest:200,goal:'100kg bench'},
close_grip_bench:     {name:'Close-Grip Bench Press',    cat:'compound',  muscles:['Triceps','Chest'],              def:65,  reps:6,  rpe:8,rest:180,goal:null},
floor_press:          {name:'Barbell Floor Press',       cat:'compound',  muscles:['Chest','Triceps'],              def:70,  reps:6,  rpe:8,rest:180,goal:null},
db_bench:             {name:'Dumbbell Bench Press',      cat:'compound',  muscles:['Chest','Triceps','Shoulders'],  def:36,  reps:8,  rpe:8,rest:180,goal:'100kg bench'},
dips:                 {name:'Weighted Dips',             cat:'compound',  muscles:['Triceps','Chest','Shoulders'],  def:10,  reps:8,  rpe:8,rest:150,goal:null},
goblet_squat:         {name:'Goblet Squat',              cat:'compound',  muscles:['Quads','Glutes','Core'],        def:32,  reps:10, rpe:7,rest:120,goal:null},
bulgarian_split_squat:{name:'Bulgarian Split Squat',     cat:'compound',  muscles:['Quads','Glutes'],               def:20,  reps:8,  rpe:8,rest:150,goal:null},
db_shoulder_press:    {name:'Dumbbell Shoulder Press',   cat:'compound',  muscles:['Shoulders','Triceps'],          def:24,  reps:8,  rpe:8,rest:150,goal:null},
cable_row:            {name:'Cable Seated Row',          cat:'accessory', muscles:['Upper Back','Biceps'],          def:65,  reps:10, rpe:7,rest:90, goal:null,superset:'cable_curl'},
lat_pulldown:         {name:'Cable Lat Pulldown',        cat:'accessory', muscles:['Lats','Biceps'],                def:70,  reps:10, rpe:7,rest:90, goal:null},
face_pull:            {name:'Cable Face Pull',           cat:'accessory', muscles:['Shoulders','Upper Back'],       def:25,  reps:15, rpe:6,rest:45, goal:null,superset:'lateral_raise'},
cable_chest_press:    {name:'Cable Chest Press',         cat:'accessory', muscles:['Chest','Triceps'],              def:30,  reps:12, rpe:7,rest:75, goal:null},
cable_fly:            {name:'Cable Chest Fly',           cat:'isolation', muscles:['Chest'],                        def:15,  reps:14, rpe:7,rest:60, goal:null},
rear_delt_fly:        {name:'Rear Delt Cable Fly',       cat:'isolation', muscles:['Shoulders','Upper Back'],       def:12,  reps:15, rpe:6,rest:45, goal:null},
tricep_pushdown:      {name:'Cable Tricep Pushdown',     cat:'isolation', muscles:['Triceps'],                      def:30,  reps:12, rpe:7,rest:60, goal:null,superset:'cable_curl'},
skull_crusher:        {name:'EZ Bar Skull Crusher',      cat:'isolation', muscles:['Triceps'],                      def:30,  reps:10, rpe:7,rest:60, goal:null},
cable_curl:           {name:'Cable Bicep Curl',          cat:'isolation', muscles:['Biceps'],                       def:20,  reps:12, rpe:7,rest:60, goal:null,superset:'tricep_pushdown'},
barbell_curl:         {name:'Barbell Curl',              cat:'isolation', muscles:['Biceps'],                       def:35,  reps:10, rpe:7,rest:60, goal:null},
hammer_curl:          {name:'Dumbbell Hammer Curl',      cat:'isolation', muscles:['Biceps','Forearms'],            def:16,  reps:12, rpe:7,rest:60, goal:null},
lateral_raise:        {name:'Dumbbell Lateral Raise',    cat:'isolation', muscles:['Shoulders'],                    def:12,  reps:15, rpe:7,rest:45, goal:null,superset:'face_pull'},
db_row:               {name:'Dumbbell Bent-Over Row',    cat:'accessory', muscles:['Lats','Upper Back','Biceps'],   def:32,  reps:10, rpe:7,rest:90, goal:null},
db_lunge:             {name:'Dumbbell Lunge',            cat:'accessory', muscles:['Quads','Glutes'],               def:24,  reps:10, rpe:7,rest:90, goal:null},
leg_curl_db:          {name:'DB Single-Leg RDL',         cat:'accessory', muscles:['Hamstrings'],                   def:22,  reps:10, rpe:7,rest:90, goal:null},
glute_bridge:         {name:'Barbell Glute Bridge',      cat:'accessory', muscles:['Glutes','Hamstrings'],          def:80,  reps:12, rpe:7,rest:90, goal:null},
};

const ALT={
bench_press:['db_bench','incline_bench','floor_press','close_grip_bench','cable_chest_press','cable_fly'],
weighted_pullup:['lat_pulldown','cable_row','db_row','barbell_row'],
squat:['goblet_squat','bulgarian_split_squat','db_lunge'],
rdl:['leg_curl_db','glute_bridge'],
ohp:['db_shoulder_press','lateral_raise'],
barbell_row:['cable_row','db_row','lat_pulldown'],
cable_row:['db_row','barbell_row','lat_pulldown'],
lat_pulldown:['weighted_pullup','cable_row','db_row'],
face_pull:['rear_delt_fly','lateral_raise'],
tricep_pushdown:['skull_crusher','dips'],
cable_curl:['barbell_curl','hammer_curl'],
db_lunge:['goblet_squat','bulgarian_split_squat'],
};

// Per-exercise warmup progressions — pct is fraction of suggestedWeight (null = bodyweight/bar)
const WARMUPS={
bench_press:[{name:'Bar × 10',sets:'1×10',note:'Groove bar path, feel retraction',pct:null,kg:20},{name:'50% × 5',sets:'1×5',note:'Light — perfect form only',pct:0.5},{name:'70% × 3',sets:'1×3',note:'Building intensity',pct:0.7},{name:'85% × 1',sets:'1×1',note:'Prime CNS — then working weight',pct:0.85}],
incline_bench:[{name:'Bar × 10 Incline',sets:'1×10',note:'Groove incline bar path',pct:null,kg:20},{name:'60% × 5',sets:'1×5',note:'Build to working weight',pct:0.6}],
close_grip_bench:[{name:'Bar × 10 Close-Grip',sets:'1×10',note:'Elbows tucked, wrists over elbows',pct:null,kg:20},{name:'60% × 5',sets:'1×5',note:'Feel the tricep load',pct:0.6}],
squat:[{name:'Goblet Squat',sets:'2×10',note:'Groove depth, elbows up — use light DB',pct:null},{name:'Adductor Rockback',sets:'10 each side',note:'Groin mobility for full depth',pct:null},{name:'Bar × 10',sets:'1×10',note:'Bar position, brace practice',pct:null,kg:20},{name:'50% × 5',sets:'1×5',note:'Build the pattern',pct:0.5},{name:'75% × 2',sets:'1×2',note:'Get tight — then working weight',pct:0.75}],
weighted_pullup:[{name:'Bodyweight Pull-Up × 3',sets:'1×3',note:'Feel the movement before adding weight',pct:null},{name:'Jump & Lower × 3',sets:'1×3',note:'Slow 4-second negative — load the tendon',pct:null}],
rdl:[{name:'Hip Hinge with Dowel',sets:'2×10',note:'Rod stays on spine — no hinge compensation',pct:null},{name:'50% × 8',sets:'1×8',note:'Feel hamstring stretch at bottom',pct:0.5}],
ohp:[{name:'Bar × 10',sets:'1×10',note:'Bar travels vertical — core stays braced',pct:null,kg:20},{name:'60% × 5',sets:'1×5',note:'Build to working weight',pct:0.6}],
barbell_row:[{name:'Bar × 10 Row',sets:'1×10',note:'Hinge first — then row, no jerking',pct:null,kg:20},{name:'50% × 8',sets:'1×8',note:'Initiate with scapular retraction',pct:0.5}],
dips:[{name:'Bodyweight Dip × 5',sets:'1×5',note:'Full ROM — chest forward, slight lean',pct:null},{name:'Ring Hold',sets:'20s',note:'Build shoulder stability before loading',pct:null}],
};

// Muscle-group activation items — added once per muscle group in the session
const WARMUP_BY_MUSCLE={
'Chest':     [{name:'Band Pull-Apart',sets:'2×15',note:'Open chest, activate rear delts before pressing'}],
'Shoulders': [{name:'Shoulder CARs',sets:'5 each side',note:'Full controlled rotation — slow and deliberate'}],
'Triceps':   [{name:'Overhead Tricep Stretch',sets:'30s each side',note:'Extend arm overhead, gentle pull with opposite hand'}],
'Lats':      [{name:'Dead Hang',sets:'2×30s',note:'Decompress spine — grip hard, shoulders packed'}],
'Upper Back':[{name:'Scapular Pull-Ups',sets:'2×10',note:'Retract and depress — no arm bend at all'}],
'Biceps':    [{name:'Wrist Circles + Forearm Stretch',sets:'20s each way',note:'Mobilise wrists and forearms for curling'}],
'Quads':     [{name:'Hip 90/90 Stretch',sets:'60s each side',note:'Open hip flexors and adductors before loading'}],
'Hamstrings':[{name:'Cat-Cow',sets:'10 reps',note:'Mobilise lumbar spine — key for hinge patterns'}],
'Glutes':    [{name:'Glute Bridge',sets:'2×15 bw',note:'Activate glutes before any lower-body loading'}],
'Core':      [{name:'Dead Bug',sets:'2×8',note:'Brace and breathe — anti-extension practice'}],
};

const TECHNIQUE={
bench_press:['5 points of contact: head, upper traps, glutes, both feet flat','Retract and depress scapulae before unracking — hold this throughout','Bar path: slight diagonal from chest toward shoulders, not straight up','Leg drive: push floor away, transfer force through hips to upper back','Touch chest with controlled eccentric — 2-3 seconds down, explosive up','Grip just outside shoulder width, wrists stacked directly over elbows'],
squat:['360-degree brace — breathe into belly, sides, and back, not just forward','Hip crease must pass below knee — depth is non-negotiable, always','Knees track toes throughout — no caving at any point in the lift','Drive up by pushing the floor apart — cue "spread the floor" with feet',`Keep chest up on ascent — don't let hips shoot first`,`Controlled descent: 2-3 seconds, don't free-fall into the hole`],
weighted_pullup:['Dead hang start — fully extend arms, engage lats before initiating','Lead with elbows driving down and back — not hands pulling up','Chin clears bar at top — full range, no partial reps','Control the descent — 2-3 second eccentric builds the most strength',`Added weight hangs from belt at centre of gravity — check it doesn't swing`],
rdl:['Hinge at hips — soft knee bend, this is NOT a squat movement','Bar stays in contact with legs the entire way down','Feel hamstring stretch at bottom — that is your end range, not the floor','Neutral spine non-negotiable — any lower back rounding is a hard stop','Drive hips forward to stand, hard glute squeeze at the top'],
ohp:['Feet shoulder-width, glutes and core braced and locked throughout','Bar starts at upper chest, not clavicle — protect the shoulder joint','Slight back lean is natural — avoid excessive lumbar extension','Bar travels in a straight vertical line — head moves back then forward',`Lock out fully at top — press tall, don't shortchange the top range`],
cable_row:['Sit tall — no rounding to reach further forward at the start','Initiate pull with scapular retraction BEFORE bending elbows','Elbows drive back past ribcage — full range, not half-rep territory','Pause and squeeze upper back hard at peak contraction for 1 second',`Control the return — don't let the stack pull you forward`],
face_pull:['Cable must be at eye height — not lower','External rotate fully at end range — thumbs finish behind your ears','Elbows stay high — at or above shoulder level throughout','Slow tempo throughout — this is not a power exercise','15-20 reps with moderate weight — volume is the goal here'],
};
const DEFAULT_TECHNIQUE=['Full range of motion — never cut reps short','Controlled eccentric — 2-3 seconds on the way down','Breathe: exhale on effort, inhale on return','If form breaks down, the set ends immediately'];

const BASELINE_GROUPS=[
{label:'Primary Lifts',ids:['bench_press','squat','weighted_pullup','rdl','ohp','barbell_row']},
{label:'Cable Station',ids:['cable_row','lat_pulldown','tricep_pushdown','cable_curl','face_pull']},
{label:'Dumbbell',ids:['db_bench','db_row','db_shoulder_press','lateral_raise','hammer_curl','db_lunge']},
];

const DEFAULT_WHOOP={recovery:73,hrv:68,restingHR:52,sleepScore:85,sleepHours:7.2,strain:8.2,weight:null};

function useWHOOP(){
  const[whoop,setWhoop]=useState(DEFAULT_WHOOP);
  const[needsAuth,setNeedsAuth]=useState(false);
  const[loading,setLoading]=useState(true);
  const fetchData=useCallback(async()=>{
    try{
      const[recoveryRes,sleepRes,cycleRes,bodyRes]=await Promise.all([
        fetch('/whoop/recovery'),
        fetch('/whoop/sleep'),
        fetch('/whoop/cycle'),
        fetch('/whoop/body'),
      ]);
      if(recoveryRes.status===401){setNeedsAuth(true);setLoading(false);return;}
      const recoveryData=await recoveryRes.json();
      const sleepData=sleepRes.ok?await sleepRes.json():null;
      const cycleData=cycleRes.ok?await cycleRes.json():null;
      const bodyData=bodyRes.ok?await bodyRes.json():null;
      const r=recoveryData?.records?.[0]?.score;
      const s=sleepData?.records?.[0]?.score;
      const cy=cycleData?.records?.[0]?.score;
      if(r){
        setWhoop({
          recovery:r?.recovery_score??DEFAULT_WHOOP.recovery,
          hrv:r?.hrv_rmssd_milli!=null?Math.round(r.hrv_rmssd_milli):DEFAULT_WHOOP.hrv,
          restingHR:r?.resting_heart_rate??DEFAULT_WHOOP.restingHR,
          sleepScore:s?.sleep_performance_percentage??DEFAULT_WHOOP.sleepScore,
          sleepHours:s?.stage_summary?.total_in_bed_time_milli!=null
            ?+((s.stage_summary.total_in_bed_time_milli/3600000).toFixed(1))
            :DEFAULT_WHOOP.sleepHours,
          strain:cy?.strain!=null?Math.round(cy.strain*10)/10:DEFAULT_WHOOP.strain,
          weight:bodyData?.weight_kilogram!=null?Math.round(bodyData.weight_kilogram*10)/10:null,
        });
        setNeedsAuth(false);
      }
    }catch{}finally{setLoading(false);}
  },[]);
  useEffect(()=>{fetchData();},[fetchData]);
  useEffect(()=>{
    const handler=(e)=>{if(e.data==='whoop_connected'){setLoading(true);fetchData();}};
    window.addEventListener('message',handler);
    return()=>window.removeEventListener('message',handler);
  },[fetchData]);
  useEffect(()=>{
    const params=new URLSearchParams(window.location.search);
    if(params.get('whoop')==='connected'){
      window.history.replaceState({},'','/');
      setLoading(true);
      fetchData();
    }
  },[fetchData]);
  return{whoop,needsAuth,loading,refetchWhoop:fetchData};
}
const MUSCLE_TARGETS={Chest:14,Lats:16,'Upper Back':14,Shoulders:12,Quads:14,Hamstrings:12,Biceps:12,Triceps:12,Core:10};
const WEEK_MS=7*24*60*60*1000;
const API_KEY=import.meta.env.VITE_ANTHROPIC_KEY;

// ── GOAL TEMPLATES ─────────────────────────────────
const GOAL_TEMPLATES=[
{id:'t_bench',    emoji:'🏋️',title:'100kg Bench Press',      type:'strength',exerciseId:'bench_press',    targetValue:100,targetReps:1, unit:'kg',  gated:false,priority:1,accessoryIds:['close_grip_bench','incline_bench','tricep_pushdown','dips','face_pull']},
{id:'t_squat',    emoji:'🦵',title:'140kg Back Squat',        type:'strength',exerciseId:'squat',          targetValue:140,targetReps:1, unit:'kg',  gated:false,priority:1,accessoryIds:['goblet_squat','bulgarian_split_squat','rdl','glute_bridge']},
{id:'t_deadlift', emoji:'⚡',title:'180kg Deadlift',          type:'strength',exerciseId:'rdl',            targetValue:180,targetReps:1, unit:'kg',  gated:false,priority:1,accessoryIds:['barbell_row','glute_bridge','leg_curl_db']},
{id:'t_ohp',      emoji:'🎯',title:'80kg Overhead Press',     type:'strength',exerciseId:'ohp',            targetValue:80, targetReps:1, unit:'kg',  gated:false,priority:2,accessoryIds:['db_shoulder_press','lateral_raise','face_pull','tricep_pushdown']},
{id:'t_row',      emoji:'💪',title:'100kg Barbell Row',       type:'strength',exerciseId:'barbell_row',    targetValue:100,targetReps:5, unit:'kg',  gated:false,priority:2,accessoryIds:['cable_row','lat_pulldown','barbell_curl','face_pull']},
{id:'t_sap',      emoji:'🤸',title:'Single-Arm Pull-Up',      type:'skill',   exerciseId:'weighted_pullup',targetValue:1,  targetReps:1, unit:'rep', gated:true, priority:1,gateExerciseId:'weighted_pullup',gateTargetKg:40,gateLabel:'Requires +40kg weighted pull-up',accessoryIds:['weighted_pullup','lat_pulldown','cable_row','hammer_curl']},
{id:'t_muscleup', emoji:'🔥',title:'Strict Muscle-Up',        type:'skill',   exerciseId:'weighted_pullup',targetValue:1,  targetReps:1, unit:'rep', gated:true, priority:1,gateExerciseId:'weighted_pullup',gateTargetKg:20,gateLabel:'Requires 10 strict pull-ups + dip strength',accessoryIds:['weighted_pullup','dips','lat_pulldown']},
{id:'t_pullups',  emoji:'📈',title:'20 Consecutive Pull-Ups', type:'volume',  exerciseId:'weighted_pullup',targetValue:20, targetReps:20,unit:'reps',gated:false,priority:2,accessoryIds:['lat_pulldown','cable_row','barbell_curl','hammer_curl']},
{id:'t_bf',       emoji:'⚖️',title:'15% Body Fat',            type:'body',    exerciseId:null,             targetValue:15, targetReps:null,unit:'% BF',gated:false,priority:2,accessoryIds:[]},
];

const GOAL_EXERCISE_CHAINS={
bench_press:    {primary:'bench_press',    accessories:['close_grip_bench','incline_bench','db_bench','tricep_pushdown','dips','face_pull']},
squat:          {primary:'squat',          accessories:['goblet_squat','bulgarian_split_squat','rdl','glute_bridge','db_lunge']},
rdl:            {primary:'rdl',            accessories:['glute_bridge','leg_curl_db','barbell_row']},
ohp:            {primary:'ohp',            accessories:['db_shoulder_press','lateral_raise','face_pull','rear_delt_fly','tricep_pushdown']},
barbell_row:    {primary:'barbell_row',    accessories:['cable_row','lat_pulldown','barbell_curl','face_pull','db_row']},
weighted_pullup:{primary:'weighted_pullup',accessories:['lat_pulldown','cable_row','hammer_curl','barbell_curl','face_pull']},
};

// ═══════════════════════════════════════════════════
// STRENGTH STANDARDS (strengthlevel.com, male, kg 1RM)
// bwRows: 50-120kg in 5kg steps
// tiers: [Beginner≈5th, Novice≈20th, Intermediate≈50th, Advanced≈80th, Elite≈95th percentile]
// ═══════════════════════════════════════════════════
const STRENGTH_STANDARDS={
bench_press:{label:'Bench Press',unit:'kg',bwRows:[50,55,60,65,70,75,80,85,90,95,100,105,110,115,120],tiers:[[24,38,57,79,103],[29,45,64,87,113],[34,51,72,96,123],[39,57,79,104,132],[44,62,85,112,141],[49,68,92,119,149],[53,74,98,127,157],[58,79,105,134,165],[62,84,111,141,172],[67,89,116,147,180],[71,94,122,153,187],[75,99,128,160,194],[80,104,133,166,200],[84,109,138,172,207],[88,113,143,177,213]],ageMults:{15:0.99,20:0.99,25:1,30:1,35:1,40:1,45:0.95,50:0.89,55:0.82,60:0.75,65:0.67,70:0.61,75:0.55}},
squat:{label:'Back Squat',unit:'kg',bwRows:[50,55,60,65,70,75,80,85,90,95,100,105,110,115,120],tiers:[[33,52,76,104,136],[40,60,86,116,149],[47,68,95,127,161],[53,76,104,137,173],[59,83,113,147,184],[66,91,122,157,195],[72,98,130,166,205],[78,105,138,175,215],[83,112,146,184,225],[89,118,153,192,234],[95,125,160,201,243],[100,131,168,209,252],[106,137,174,216,260],[111,143,181,224,269],[116,149,188,231,277]],ageMults:{15:0.99,20:0.99,25:1,30:1,35:1,40:1,45:0.95,50:0.89,55:0.82,60:0.75,65:0.67,70:0.61,75:0.55}},
rdl:{label:'Deadlift',unit:'kg',bwRows:[50,55,60,65,70,75,80,85,90,95,100,105,110,115,120],tiers:[[44,65,93,125,160],[51,74,103,137,174],[58,83,114,149,187],[66,92,124,160,200],[73,100,133,171,212],[79,108,142,182,224],[86,116,151,192,235],[93,123,160,201,245],[99,131,168,211,256],[105,138,176,220,266],[111,145,184,228,275],[117,151,192,237,284],[123,158,199,245,293],[129,164,206,253,302],[134,171,213,261,311]],ageMults:{15:0.99,20:0.99,25:1,30:1,35:1,40:1,45:0.95,50:0.89,55:0.82,60:0.75,65:0.67,70:0.61,75:0.55}},
ohp:{label:'Overhead Press',unit:'kg',bwRows:[50,55,60,65,70,75,80,85,90,95,100,105,110,115,120],tiers:[[15,25,38,53,71],[18,29,42,59,77],[21,32,47,64,84],[24,36,52,70,90],[27,40,56,75,95],[30,43,60,80,101],[33,47,64,84,106],[36,50,68,89,111],[39,54,72,93,116],[41,57,76,97,121],[44,60,79,102,125],[47,63,83,106,130],[49,66,86,109,134],[52,69,90,113,138],[54,72,93,117,142]],ageMults:{15:0.99,20:0.99,25:1,30:1,35:1,40:1,45:0.95,50:0.89,55:0.82,60:0.75,65:0.67,70:0.61,75:0.55}},
barbell_row:{label:'Barbell Row',unit:'kg',bwRows:[50,55,60,65,70,75,80,85,90,95,100,105,110,115,120],tiers:[[21,34,51,71,94],[25,39,57,79,102],[29,44,63,86,110],[33,49,69,93,118],[37,54,75,99,126],[41,59,80,106,133],[45,63,86,112,140],[49,68,91,118,146],[52,72,96,123,153],[56,76,101,129,159],[60,80,106,134,165],[63,84,110,139,170],[66,88,115,144,176],[70,92,119,149,181],[73,96,123,154,187]],ageMults:{15:0.99,20:0.99,25:1,30:1,35:1,40:1,45:0.95,50:0.89,55:0.82,60:0.75,65:0.67,70:0.61,75:0.55}},
weighted_pullup:{label:'Weighted Pull-Up',unit:'kg added',bwRows:[50,55,60,65,70,75,80,85,90,95,100,105,110,115,120],tiers:[[0,4,10,20,33],[0,4,11,22,36],[0,5,12,24,39],[0,5,13,26,42],[0,6,14,28,46],[0,6,15,30,49],[0,6,16,32,52],[0,7,17,34,55],[0,7,18,36,59],[0,8,19,38,62],[0,8,20,40,65],[0,8,21,42,68],[0,9,22,44,72],[0,9,23,46,75],[0,10,24,48,78]],ageMults:{15:0.99,20:0.99,25:1,30:1,35:1,40:1,45:0.95,50:0.89,55:0.82,60:0.75,65:0.67,70:0.61,75:0.55}},
};
const TIER_LABELS=['Beginner','Novice','Intermediate','Advanced','Elite'];
const TIER_PERCENTILES=[5,20,50,80,95];

function getStandardsForBW(exerciseId,bwKg){
const s=STRENGTH_STANDARDS[exerciseId];if(!s)return null;
const bw=Math.max(s.bwRows[0],Math.min(s.bwRows[s.bwRows.length-1],bwKg));
let lIdx=0;
for(let i=0;i<s.bwRows.length-1;i++){if(bw>=s.bwRows[i]&&bw<=s.bwRows[i+1]){lIdx=i;break;}}
const lBW=s.bwRows[lIdx],uBW=s.bwRows[lIdx+1]||lBW;
const t=uBW===lBW?0:(bw-lBW)/(uBW-lBW);
const lower=s.tiers[lIdx],upper=s.tiers[lIdx+1]||lower;
return lower.map((v,i)=>Math.round((v+(upper[i]-v)*t)*10)/10);
}
function getAgeMult(exerciseId,age){
const s=STRENGTH_STANDARDS[exerciseId];if(!s?.ageMults)return 1;
const keys=Object.keys(s.ageMults).map(Number).sort((a,b)=>a-b);
const a=Math.max(keys[0],Math.min(keys[keys.length-1],age));
let lo=keys[0],hi=keys[keys.length-1];
for(let i=0;i<keys.length-1;i++){if(a>=keys[i]&&a<=keys[i+1]){lo=keys[i];hi=keys[i+1];break;}}
if(lo===hi)return s.ageMults[lo];
const t=(a-lo)/(hi-lo);
return s.ageMults[lo]+(s.ageMults[hi]-s.ageMults[lo])*t;
}
function getAdjustedStandards(exerciseId,bwKg,age){
const base=getStandardsForBW(exerciseId,bwKg);if(!base)return null;
return base.map(v=>Math.round(v*getAgeMult(exerciseId,age)*10)/10);
}
function getPercentile(e1rm,exerciseId,bwKg,age){
const tiers=getAdjustedStandards(exerciseId,bwKg,age);if(!tiers||!e1rm)return 0;
if(e1rm<tiers[0])return Math.round((e1rm/tiers[0])*TIER_PERCENTILES[0]);
if(e1rm>=tiers[4])return Math.min(99,Math.round(95+((e1rm-tiers[4])/tiers[4])*4));
for(let i=0;i<4;i++){if(e1rm>=tiers[i]&&e1rm<tiers[i+1]){const t=(e1rm-tiers[i])/(tiers[i+1]-tiers[i]);return Math.round(TIER_PERCENTILES[i]+t*(TIER_PERCENTILES[i+1]-TIER_PERCENTILES[i]));}}
return 0;
}
function getTierLabel(e1rm,exerciseId,bwKg,age){
const tiers=getAdjustedStandards(exerciseId,bwKg,age);if(!tiers||!e1rm)return null;
if(e1rm<tiers[0])return 'Beginner';if(e1rm<tiers[1])return 'Novice';
if(e1rm<tiers[2])return 'Intermediate';if(e1rm<tiers[3])return 'Advanced';return 'Elite';
}
function getTargetForPercentile(targetPct,exerciseId,bwKg,age){
const tiers=getAdjustedStandards(exerciseId,bwKg,age);if(!tiers)return null;
if(targetPct<=TIER_PERCENTILES[0])return Math.round((targetPct/TIER_PERCENTILES[0])*tiers[0]*4)/4;
for(let i=0;i<4;i++){if(targetPct>=TIER_PERCENTILES[i]&&targetPct<=TIER_PERCENTILES[i+1]){const t=(targetPct-TIER_PERCENTILES[i])/(TIER_PERCENTILES[i+1]-TIER_PERCENTILES[i]);return Math.round((tiers[i]+t*(tiers[i+1]-tiers[i]))*4)/4;}}
return tiers[4];
}

// ═══════════════════════════════════════════════════
// STORAGE
// ═══════════════════════════════════════════════════
const DB={
get(k)        {try{const r=localStorage.getItem(k);return r?JSON.parse(r):null;}catch{return null;}},
set(k,v)      {try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}},
list(p)       {try{return Object.keys(localStorage).filter(k=>k.startsWith(p));}catch{return[];}},
getEx(id)     {return DB.get(`ex:${id}`)||{id,lastWeight:null,bestWeight:null,lastRPE:null,lastReps:null,e1rmHistory:[],sessionCount:0,rpeHistory:[]};},
saveEx(id,d)  {return DB.set(`ex:${id}`,{...d,updatedAt:new Date().toISOString()});},
saveSess(s)   {return DB.set(`session:${s.completedAt}`,s);},
getSessions(n=30){return DB.list('session:').sort().reverse().slice(0,n).map(k=>DB.get(k)).filter(Boolean);},
getGoals()    {return DB.get('goals')||[
{id:'bench',emoji:'🏋️',title:'100kg Bench Press',type:'strength',exerciseId:'bench_press',targetValue:100,targetReps:1,unit:'kg',gated:false,priority:1,status:'active',accessoryIds:['close_grip_bench','incline_bench','tricep_pushdown','dips','face_pull'],created:new Date().toISOString()},
{id:'sap',emoji:'🤸',title:'Single-Arm Pull-Up',type:'skill',exerciseId:'weighted_pullup',targetValue:1,targetReps:1,unit:'rep',gated:true,priority:2,status:'active',gateExerciseId:'weighted_pullup',gateTargetKg:40,gateLabel:'Requires +40kg weighted pull-up',accessoryIds:['weighted_pullup','lat_pulldown','cable_row','hammer_curl'],created:new Date().toISOString()},
];},
saveGoals(g)  {return DB.set('goals',g);},
getBodyLog()  {return DB.get('bodylog')||[{date:'2026-01-01',weight:86.2,bf:21.2},{date:'2026-02-01',weight:85.1,bf:20.8},{date:'2026-03-01',weight:84.3,bf:20.1},{date:'2026-04-03',weight:84.0,bf:19.8}];},
addBody(e)    {const l=DB.getBodyLog();l.push({...e,date:new Date().toISOString().split('T')[0]});return DB.set('bodylog',l.slice(-60));},
getChatHistory(){return DB.get('chat_history')||[];},
saveChatHistory(h){return DB.set('chat_history',h.slice(-60));},
getWeeklyReview(){return DB.get('weekly_review');},
saveWeeklyReview(r){return DB.set('weekly_review',r);},
getPatternInsights(){return DB.get('pattern_insights')||[];},
savePatternInsights(p){return DB.set('pattern_insights',p);},
getExNote(id)    {return DB.get('exnote:'+id)||'';},
saveExNote(id,n) {return n.trim()?DB.set('exnote:'+id,n.trim()):localStorage.removeItem('exnote:'+id);},
getFavourites()  {return DB.get('favourites')||['bench_press','weighted_pullup','squat','rdl','ohp'];},
saveFavourites(f){return DB.set('favourites',f);},
toggleFavourite(id){const f=DB.getFavourites();const updated=f.includes(id)?f.filter(x=>x!==id):[...f,id];DB.saveFavourites(updated);return updated;},
getProfile()   {return DB.get('profile')||{age:30,bodyweight:84};},
saveProfile(p) {return DB.set('profile',p);},
};

// ═══════════════════════════════════════════════════
// ENGINE
// ═══════════════════════════════════════════════════
const Engine={
suggestWeight(h,cat,targetReps){
const tReps=targetReps||h.lastReps||5;
const rpe=parseInt(h.lastRPE)||8;
const effectiveReps=tReps+2; // RPE 8 = 2 reps in reserve
if(h.bestE1RM){
const w=h.bestE1RM/(1+effectiveReps/30);
return Math.round(w*4)/4;
}
if(!h.lastWeight)return null;
const inc=cat==='compound'?2.5:1.25;
let w=h.lastWeight;
if(rpe<=5)w*=1.075;else if(rpe===6)w*=1.05;else if(rpe===7)w*=1.025;
else if(rpe===8)w+=inc;else if(rpe>=10)w*=0.95;
return Math.round(w*4)/4;
},
e1rm(w,r){return Math.round(w*(1+r/30)*10)/10;},
plateau(hist){if(!hist||hist.length<3)return false;const l=hist.slice(-3).map(e=>e.value);return Math.max(...l)-Math.min(...l)<1.5;},
progressNote(rpe){
const n=parseInt(rpe);
if(n<=5)return{text:'⚡ Way too easy — +7.5% next session',color:C.green};
if(n===6)return{text:'↑ Too easy — weight increasing ~5%',color:C.green};
if(n===7)return{text:'↑ Good — small weight increase next session',color:C.green};
if(n===8)return{text:'✓ Perfect — standard progression applied',color:C.green};
if(n===9)return{text:'↔ Near max — holding weight, build volume',color:C.amber};
return{text:'↓ Too heavy — reducing weight 5%',color:C.red};
},
rest(cat,rpe,rec){
const base={compound:240,accessory:75,isolation:45}[cat]||90;
const rm=parseInt(rpe)>=9?60:parseInt(rpe)>=8?30:parseInt(rpe)<=6?-30:0;
const mod=rec<34?1.3:rec<67?1.05:0.9;
return Math.max(30,Math.round((base+rm)*mod));
},
plateauNote(id){return{bench_press:'Switch to close-grip bench for 2 sessions — builds lockout.',squat:'Try pause squats at 80% to break weak point at depth.',weighted_pullup:'Add +5kg, drop to 3 reps, or switch to 6-rep range.',rdl:'Switch to deficit RDLs for extra range of motion.'}[id]||'Change rep range to break the stall.';},
getWarmup(exercises){
// 1. Always-on base block
const BASE=[
{name:'Light Cardio',sets:'3-5 min',note:'Row, bike or brisk walk — raise core temp before anything else',tag:'Base'},
{name:'Joint Circles',sets:'10 each direction',note:'Wrists → elbows → shoulders → hips. Go slow, feel range.',tag:'Base'},
];
const seen=new Set(BASE.map(b=>b.name));
const items=[...BASE];
// 2. Muscle-group activation — one item per muscle group, in order they appear
const musclesDone=new Set();
exercises.forEach(ex=>{
(EX[ex.id]?.muscles||ex.muscles||[]).forEach(m=>{
if(!musclesDone.has(m)&&WARMUP_BY_MUSCLE[m]){
WARMUP_BY_MUSCLE[m].forEach(w=>{
if(!seen.has(w.name)){items.push({...w,tag:m});seen.add(w.name);}
});
musclesDone.add(m);
}
});
});
// 3. Exercise-specific bar progressions — compounds only, in session order
exercises.filter(ex=>WARMUPS[ex.id]).forEach(ex=>{
const workingKg=ex.suggestedWeight||EX[ex.id]?.def||20;
WARMUPS[ex.id].forEach(w=>{
if(!seen.has(w.name)){
// Resolve actual weight: percentage-based or fixed bar weight
const resolvedKg=w.pct!=null
?Math.round((workingKg*w.pct)/2.5)*2.5   // round to nearest 2.5kg
:w.kg!=null?w.kg:null;                     // fixed kg (e.g. 20kg bar) or null
items.push({...w,tag:ex.name||ex.id,resolvedKg,workingKg});
seen.add(w.name);
}
});
});
return items;
},
// Detect injury risk flags from RPE trend
injuryFlags(sessions){
const flags=[];
const byExercise={};
sessions.slice(0,6).forEach(s=>s.exercises?.forEach(e=>{
if(!byExercise[e.id])byExercise[e.id]=[];
const avgRPE=e.sets?.length?e.sets.reduce((a,s)=>a+(s.rpe||0),0)/e.sets.length:null;
if(avgRPE)byExercise[e.id].push(avgRPE);
}));
Object.entries(byExercise).forEach(([id,rpes])=>{
if(rpes.length>=3){
const trend=rpes[0]-rpes[rpes.length-1];
if(trend>1.5)flags.push({exerciseId:id,exerciseName:EX[id]?.name||id,message:`RPE trending up ${trend.toFixed(1)} points over last ${rpes.length} sessions at same weight. Consider technique check or deload.`,color:C.amber});
}
});
return flags;
},
// Goal trajectory projection
projectGoal(e1rmHistory,targetE1RM){
if(!e1rmHistory||e1rmHistory.length<2)return null;
const recent=e1rmHistory.slice(-6);
const gains=[];
for(let i=1;i<recent.length;i++)gains.push(recent[i].value-recent[i-1].value);
const avgGain=gains.reduce((a,b)=>a+b,0)/gains.length;
if(avgGain<=0)return null;
const current=recent[recent.length-1].value;
const sessionsNeeded=Math.ceil((targetE1RM-current)/avgGain);
const weeksNeeded=Math.ceil(sessionsNeeded/2);
const targetDate=new Date();
targetDate.setDate(targetDate.getDate()+weeksNeeded*7);
return{weeksNeeded,targetDate:targetDate.toLocaleDateString('en-GB',{month:'short',year:'numeric'}),avgGainPerSession:avgGain.toFixed(1),sessionsNeeded};
},
// Predict tomorrow's readiness
predictTomorrow(whoop){
const{strain,sleepScore,recovery}=whoop;
let predicted=recovery;
if(strain>14)predicted-=12;else if(strain>10)predicted-=6;
if(sleepScore<70)predicted-=8;else if(sleepScore>85)predicted+=5;
predicted=Math.max(10,Math.min(99,Math.round(predicted)));
const tier=predicted>=67?{label:'GREEN',color:C.green}:predicted>=34?{label:'YELLOW',color:C.amber}:{label:'RED',color:C.red};
return{score:predicted,...tier};
},
// Between-set coaching
betweenSetCoach(setData,setNum,totalSets,exerciseName){
const{rpe,weight,reps}=setData;
const remaining=totalSets-setNum;
if(remaining===0)return null;
if(rpe>=10)return{text:`${exerciseName} felt maximal. Drop ${EX.bench_press?.cat==='compound'?'5kg':'2.5kg'} for remaining sets to keep quality.`,color:C.red};
if(rpe===9&&remaining>=2)return{text:`RPE 9 with ${remaining} sets left — consider reducing weight 2.5kg now to maintain form through the session.`,color:C.amber};
if(rpe<=6&&remaining>=1)return{text:`That felt easy. If you can add 2.5kg for the next set without breaking form, do it.`,color:C.green};
if(rpe===8&&setNum===1)return{text:`Perfect RPE 8 on set 1. Hold this weight through all ${totalSets} sets — that's the target.`,color:C.green};
return null;
},
// Pattern analysis
async analysePatterns(sessions,apiKey){
if(sessions.length<5)return[];
const sessionData=sessions.slice(0,20).map(s=>({
date:s.completedAt?.split('T')[0],
whoopRecovery:s.whoopRecovery,
totalVolume:s.totalVolume,
durationMin:s.durationMin,
avgRPE:s.exercises?.reduce((a,e)=>a+(e.sets?.reduce((b,set)=>b+(set.rpe||0),0)||0),0)/(s.exercises?.reduce((a,e)=>a+(e.sets?.length||0),0)||1),
exercises:s.exercises?.map(e=>({id:e.id,completedSets:e.completedSets})),
}));
try{
const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':apiKey,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:600,messages:[{role:'user',content:`Analyse training patterns from this session data and surface 3 specific, actionable insights. Focus on correlations between WHOOP recovery and performance, volume trends, and consistency patterns.

Data: ${JSON.stringify(sessionData)}

Return ONLY JSON array (no markdown): [{"title":"short insight title","detail":"one specific sentence with numbers","color":"green|amber|red","icon":"emoji"}]

Examples of good insights:

- "Your bench volume is 18% higher on days when HRV exceeds 65ms"
- "You train 40% less frequently on Mondays — consider scheduling rest on Sundays"
- "Average session duration has increased 12 minutes over the last 4 weeks"

Be specific and use actual numbers from the data. No generic advice.`}]})});
const data=await res.json();
const raw=data.content?.find(b=>b.type==='text')?.text||'[]';
return JSON.parse(raw.replace(/`json|`/g,'').trim());
}catch{return[];}
},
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
// ── DESIGN SYSTEM PRIMITIVES ─────────────────────────────────────────────

// Card variants — glass, elevated, flat
const Card=({children,style,glow,accent,onClick})=>{
const accentBar=accent?{position:'relative',paddingLeft:22,overflow:'hidden'}:{};
return(
<div onClick={onClick} style={{
background:`linear-gradient(145deg, ${C.bg1} 0%, ${C.bg2} 100%)`,
border:`1px solid ${glow?glow+'33':C.border}`,
borderRadius:16,padding:'16px 18px',
boxShadow:glow?`0 0 32px ${glow}18, inset 0 1px 0 rgba(255,255,255,0.04)`:'inset 0 1px 0 rgba(255,255,255,0.03)',
cursor:onClick?'pointer':'default',
...accentBar,...style,
}}>
{accent&&<div style={{position:'absolute',left:0,top:0,bottom:0,width:3,background:accent,borderRadius:'16px 0 0 16px',boxShadow:`0 0 12px ${accent}88`}}/>}
{children}
</div>
);
};

const Label=({children,color})=>(

  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:'0.15em',color:color||C.t2,textTransform:'uppercase',marginBottom:2,fontWeight:500}}>
    {children}
  </div>
);

const BigNum=({children,color,size=38})=>(

  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:size,fontWeight:600,color:color||C.t0,lineHeight:1,letterSpacing:'-0.02em',animation:'numPop 0.3s ease'}}>
    {children}
  </div>
);

const Pill=({children,color,small})=>(
<span style={{
fontFamily:"'JetBrains Mono',monospace",fontSize:small?8:9,
color,background:color+'18',border:`1px solid ${color}33`,
borderRadius:20,padding:small?'2px 7px':'3px 9px',
display:'inline-block',letterSpacing:'0.06em',fontWeight:500,
}}>{children}</span>
);

const Btn=({children,onClick,variant='primary',disabled,small,style})=>{
const v={
primary:{bg:C.green,color:'#000',border:'none',shadow:`0 4px 20px ${C.green}44`},
ghost:  {bg:'rgba(255,255,255,0.04)',color:C.t0,border:`1px solid ${C.borderGlass}`,shadow:'none'},
amber:  {bg:C.amber+'18',color:C.amber,border:`1px solid ${C.amber}33`,shadow:'none'},
danger: {bg:C.red+'18',color:C.red,border:`1px solid ${C.red}33`,shadow:'none'},
blue:   {bg:C.blue+'18',color:C.blue,border:`1px solid ${C.blue}33`,shadow:'none'},
purple: {bg:C.purple+'18',color:C.purple,border:`1px solid ${C.purple}33`,shadow:'none'},
}[variant]||{bg:'transparent',color:C.t0,border:`1px solid ${C.border}`,shadow:'none'};
return(
<button onClick={onClick} disabled={disabled} style={{
background:v.bg,color:v.color,border:v.border,
fontFamily:"'Syne',sans-serif",fontWeight:700,
fontSize:small?12:14,borderRadius:12,
padding:small?'8px 14px':'14px 20px',
cursor:disabled?'not-allowed':'pointer',
opacity:disabled?0.35:1,width:'100%',
boxShadow:disabled?'none':v.shadow,
transition:'all 0.15s',...style,
}}>{children}</button>
);
};

// Metric tile — used in dashboard stats grids
const MetricTile=({label,value,unit,color,sub})=>(

  <div style={{background:C.bg2,borderRadius:12,padding:'12px 10px',textAlign:'center',border:`1px solid ${C.border}`}}>
    <Label>{label}</Label>
    <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:20,fontWeight:600,color:color||C.t0,marginTop:5,lineHeight:1}}>
      {value}<span style={{fontSize:10,color:C.t2,marginLeft:2}}>{unit}</span>
    </div>
    {sub&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:3}}>{sub}</div>}
  </div>
);

const Spinner=({size=32})=><div style={{width:size,height:size,border:`2px solid ${C.border}`,borderTopColor:C.green,borderRadius:'50%',animation:'spin 0.7s linear infinite',flexShrink:0}}/>;
const fmtTime=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const fmtDate=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const tier=r=>r>=67?{label:'GREEN',color:C.green,msg:'Full intensity. Push hard.'}:r>=34?{label:'YELLOW',color:C.amber,msg:'Moderate session. -1 set per compound.'}:{label:'RED',color:C.red,msg:'Deload. 70% weights, technique focus.'};

// ═══════════════════════════════════════════════════
// PR CELEBRATION
// ═══════════════════════════════════════════════════
function PRCelebration({pr,onDismiss}){
const cols=[C.green,C.amber,C.blue,C.purple,C.red];
useEffect(()=>{const t=setTimeout(onDismiss,4000);return()=>clearTimeout(t);},[onDismiss]);
return(
<div onClick={onDismiss} style={{position:'fixed',inset:0,zIndex:300,display:'flex',alignItems:'center',justifyContent:'center',background:'#000000bb',animation:'fadeIn 0.3s ease'}}>
{Array.from({length:20},(_,i)=><div key={i} style={{position:'absolute',left:`${10+Math.random()*80}%`,top:`${-5+Math.random()*30}%`,width:8,height:8,borderRadius:Math.random()>0.5?'50%':2,background:cols[i%5],animation:`confetti ${1.5+Math.random()*2}s ease-in ${Math.random()*0.5}s forwards`}}/>)}
<div style={{textAlign:'center',animation:'prPop 0.5s cubic-bezier(.32,.72,0,1)',padding:'0 40px'}}>
<div style={{fontSize:64,marginBottom:12}}>🏆</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:36,fontWeight:800,color:C.green,marginBottom:6,letterSpacing:'-0.02em'}}>New PR!</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:18,color:C.t0,marginBottom:8}}>{pr.exerciseName}</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:28,color:C.green,marginBottom:8}}>{pr.e1rm}kg e1RM</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:C.t2}}>{pr.weight}kg × {pr.reps} reps</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:20}}>tap to dismiss</div>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// SESSION RATING MODAL
// ═══════════════════════════════════════════════════
function SessionRating({sessionRecord,onComplete}){
const [rating,setRating]=useState(0);
const [feel,setFeel]=useState(3);
const [volumeRight,setVolumeRight]=useState(null);
const feelLabels=['Terrible','Poor','OK','Good','Great'];
const feelColors=[C.red,C.amber,C.amber,C.green,C.green];

const save=()=>{
const rated={...sessionRecord,rating,feel,feelLabel:feelLabels[feel-1],volumeRight,ratedAt:new Date().toISOString()};
DB.saveSess(rated);
onComplete();
};

return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',padding:'24px 20px 32px',animation:'slideUpFull 0.35s cubic-bezier(.32,.72,0,1)'}}>
<Label>Session Complete</Label>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4,marginBottom:20}}>How did it go?</div>

    {/* Star rating */}
    <div style={{marginBottom:24}}>
      <Label color={C.t1}>Overall Session</Label>
      <div style={{display:'flex',gap:8,marginTop:12,justifyContent:'center'}}>
        {[1,2,3,4,5].map(s=>(
          <button key={s} onClick={()=>setRating(s)} style={{background:'none',border:'none',cursor:'pointer',fontSize:36,opacity:s<=rating?1:0.25,transition:'all 0.15s',transform:s<=rating?'scale(1.1)':'scale(1)'}}>⭐</button>
        ))}
      </div>
    </div>

    {/* How did you feel */}
    <div style={{marginBottom:24}}>
      <Label color={C.t1}>Energy & Feel</Label>
      <div style={{display:'flex',gap:8,marginTop:12}}>
        {feelLabels.map((l,i)=>(
          <button key={l} onClick={()=>setFeel(i+1)} style={{flex:1,background:feel===i+1?feelColors[i]+'22':'transparent',border:`1px solid ${feel===i+1?feelColors[i]+'66':C.border}`,borderRadius:8,padding:'10px 4px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:feel===i+1?feelColors[i]:C.t2,textAlign:'center',transition:'all 0.15s'}}>{l}</button>
        ))}
      </div>
    </div>

    {/* Volume right? */}
    <div style={{marginBottom:24}}>
      <Label color={C.t1}>Was the volume right?</Label>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginTop:12}}>
        {[{l:'Too much',v:'too_much',c:C.red},{l:'Just right',v:'right',c:C.green},{l:'Too little',v:'too_little',c:C.amber}].map(({l,v,c})=>(
          <button key={v} onClick={()=>setVolumeRight(v)} style={{background:volumeRight===v?c+'22':'transparent',border:`1px solid ${volumeRight===v?c+'66':C.border}`,borderRadius:8,padding:'12px 6px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:volumeRight===v?c:C.t2,textAlign:'center'}}>{l}</button>
        ))}
      </div>
    </div>

    <Btn onClick={save} disabled={rating===0||!volumeRight}>Save & Finish</Btn>
    <Btn onClick={onComplete} variant="ghost" style={{marginTop:8}}>Skip</Btn>
  </div>
</div>

);
}

// ═══════════════════════════════════════════════════
// WEEKLY REVIEW MODAL
// ═══════════════════════════════════════════════════
function WeeklyReview({onClose}){
const [review,setReview]=useState(null);
const [loading,setLoading]=useState(true);

useEffect(()=>{
const cached=DB.getWeeklyReview();
const cacheAge=cached?.generatedAt?Date.now()-new Date(cached.generatedAt).getTime():Infinity;
if(cached&&cacheAge<24*60*60*1000){setReview(cached);setLoading(false);return;}
generateReview();
},[]);

const generateReview=async()=>{
const sessions=DB.getSessions(20);
const thisWeek=sessions.filter(s=>new Date(s.completedAt).getTime()>Date.now()-WEEK_MS);
const lastWeek=sessions.filter(s=>{const t=new Date(s.completedAt).getTime();return t>Date.now()-WEEK_MS*2&&t<=Date.now()-WEEK_MS;});
const bench=DB.getEx('bench_press');
const pullup=DB.getEx('weighted_pullup');
const vol=weekVol(sessions);

const ctx={
  thisWeek:{sessions:thisWeek.length,totalVolume:thisWeek.reduce((a,s)=>a+(s.totalVolume||0),0),avgRecovery:thisWeek.length?Math.round(thisWeek.reduce((a,s)=>a+(s.whoopRecovery||70),0)/thisWeek.length):0},
  lastWeek:{sessions:lastWeek.length,totalVolume:lastWeek.reduce((a,s)=>a+(s.totalVolume||0),0)},
  benchE1RM:bench.bestE1RM?Math.round(bench.bestE1RM):null,
  pullupBest:pullup.bestWeight,
  volumeDebt:Object.entries(MUSCLE_TARGETS).map(([m,t])=>({muscle:m,done:vol[m]||0,target:t,debt:t-(vol[m]||0)})).sort((a,b)=>b.debt-a.debt).slice(0,3),
};

try{
  const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':API_KEY,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:800,messages:[{role:'user',content:`Generate a weekly training review for an advanced athlete focused on body recomposition with goals of 100kg bench press and single-arm pull-up.

Weekly data: ${JSON.stringify(ctx)}

Return ONLY JSON (no markdown):
{
"headline": "one punchy sentence summarising the week",
"vsLastWeek": "comparison to last week — sessions and volume change with specific %",
"win": "one specific thing that went well this week — use real numbers",
"focus": "one specific thing to improve next week — actionable and concrete",
"benchStatus": "one sentence on bench progress toward 100kg",
"nextWeekPlan": "one sentence on what to prioritise next week given volume debt",
"emoji": "single emoji representing this week's performance"
}`}]})});
const data=await res.json();
const raw=data.content?.find(b=>b.type==='text')?.text||'{}';
const parsed={...JSON.parse(raw.replace(/`json|`/g,'').trim()),generatedAt:new Date().toISOString(),...ctx};
DB.saveWeeklyReview(parsed);setReview(parsed);
}catch{
const fallback={headline:'Review unavailable — check API connection',emoji:'📊',win:'Keep logging sessions to enable AI reviews',focus:'Connect API key to unlock weekly insights',generatedAt:new Date().toISOString()};
setReview(fallback);
}finally{setLoading(false);}
};

return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',maxHeight:'88vh',display:'flex',flexDirection:'column',animation:'slideUpFull 0.35s cubic-bezier(.32,.72,0,1)'}}>
<div style={{padding:'20px 20px 0',display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexShrink:0}}>
<div><Label>This Week</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4}}>Weekly Review</div></div>
<button onClick={onClose} style={{background:'none',border:'none',color:C.t2,fontSize:22,cursor:'pointer',padding:4}}>×</button>
</div>
<div style={{overflowY:'auto',padding:'16px 20px 24px',flex:1}}>
{loading?<div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:16,padding:'40px 0'}}><Spinner/><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2}}>Analysing your week...</div></div>:(
review&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
{/* Headline */}
<div style={{background:C.green+'14',border:`1px solid ${C.green}33`,borderRadius:14,padding:'18px 16px',textAlign:'center'}}>
<div style={{fontSize:40,marginBottom:8}}>{review.emoji}</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:700,color:C.t0,lineHeight:1.4}}>{review.headline}</div>
</div>

          {/* Stats */}
          {review.thisWeek&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10}}>
            {[{l:'Sessions',v:review.thisWeek.sessions,c:C.green},{l:'Volume',v:`${Math.round(review.thisWeek.totalVolume/1000)}k`,u:'kg',c:C.blue},{l:'Avg Recovery',v:review.thisWeek.avgRecovery,u:'/100',c:C.amber}].map(({l,v,u,c})=>(
              <Card key={l} style={{textAlign:'center',padding:'12px 8px'}}><Label>{l}</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:20,color:c,marginTop:6}}>{v}<span style={{fontSize:9,color:C.t2}}>{u||''}</span></div></Card>
            ))}
          </div>}

          {/* Insights */}
          {[{label:'vs Last Week',text:review.vsLastWeek,color:C.blue,icon:'📈'},{label:'Win This Week',text:review.win,color:C.green,icon:'✅'},{label:'Focus Next Week',text:review.focus,color:C.amber,icon:'🎯'},{label:'Bench Progress',text:review.benchStatus,color:C.purple,icon:'🏋️'},{label:'Next Week Plan',text:review.nextWeekPlan,color:C.t0,icon:'📋'}].filter(i=>i.text).map(({label,text,color,icon})=>(
            <Card key={label} style={{padding:'14px 16px'}}>
              <div style={{display:'flex',gap:10,alignItems:'flex-start'}}>
                <span style={{fontSize:18,flexShrink:0}}>{icon}</span>
                <div>
                  <Label color={color}>{label}</Label>
                  <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,color:C.t1,marginTop:6,lineHeight:1.6}}>{text}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  </div>
</div>

);
}

// ═══════════════════════════════════════════════════
// RPE MODAL
// ═══════════════════════════════════════════════════
function RPEModal({onClose}){
const levels=[{rpe:6,rir:4,feel:'Comfortable — clearly loads more left',example:`Could do 4+ more reps. You're barely working.`,color:C.blue},{rpe:7,rir:3,feel:'Working but plenty in reserve',example:'Breathing harder. 3 more clean reps available.',color:C.blue},{rpe:8,rir:2,feel:'Challenging — TARGET for most sets',example:'Hard. You think you could squeeze out 2 more. Stop here.',color:C.green},{rpe:9,rir:1,feel:'Very hard — one rep left',example:'One more possible but it would be a real grind.',color:C.amber},{rpe:10,rir:0,feel:'Absolute maximum effort',example:'You literally could not do another rep with good form.',color:C.red}];
return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',maxHeight:'88vh',display:'flex',flexDirection:'column',animation:'slideUpFull 0.35s cubic-bezier(.32,.72,0,1)'}}>
<div style={{padding:'20px 20px 0',display:'flex',justifyContent:'space-between',flexShrink:0}}>
<div><Label>RPE Guide</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4}}>Rate of Perceived Exertion</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,marginTop:4,lineHeight:1.55,marginBottom:16}}>Key question: <span style={{color:C.green}}>how many more reps could you do?</span></div></div>
<button onClick={onClose} style={{background:'none',border:'none',color:C.t2,fontSize:22,cursor:'pointer',padding:4}}>×</button>
</div>
<div style={{overflowY:'auto',padding:'0 20px 24px',flex:1}}>
{levels.map(l=>(
<div key={l.rpe} style={{background:C.bg2,border:`1px solid ${l.color}33`,borderRadius:12,padding:'14px 16px',marginBottom:10}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
<div style={{display:'flex',alignItems:'center',gap:10}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:24,fontWeight:500,color:l.color,width:32}}>R{l.rpe}</div>
<div><div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:600,color:C.t0}}>{l.feel}</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:2}}>{l.rir} reps in reserve</div></div>
</div>
{l.rpe===8&&<Pill color={C.green} small>TARGET</Pill>}
</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.t1,lineHeight:1.5,borderTop:`1px solid ${C.border}`,paddingTop:8,marginTop:4}}>{l.example}</div>
</div>
))}
<div style={{background:C.blue+'14',border:`1px solid ${C.blue}33`,borderRadius:12,padding:'14px 16px',marginTop:4}}>
<Label color={C.blue}>Calibration Tip</Label>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,marginTop:8,lineHeight:1.6}}>"If my life depended on it, how many more reps could I do right now?" That honest answer is your RIR. Subtract from 10 = RPE.</div>
</div>
</div>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// TECHNIQUE PANEL
// ═══════════════════════════════════════════════════
function TechniquePanel({exerciseId,exerciseName,onClose}){
const cues=TECHNIQUE[exerciseId]||DEFAULT_TECHNIQUE;
return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',maxHeight:'80vh',display:'flex',flexDirection:'column',animation:'slideUpFull 0.3s cubic-bezier(.32,.72,0,1)'}}>
<div style={{padding:'20px 20px 12px',display:'flex',justifyContent:'space-between',flexShrink:0,borderBottom:`1px solid ${C.border}`}}>
<div><Label color={C.blue}>Technique</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700,color:C.t0,marginTop:4}}>{exerciseName}</div></div>
<button onClick={onClose} style={{background:'none',border:'none',color:C.t2,fontSize:22,cursor:'pointer',padding:4}}>×</button>
</div>
<div style={{overflowY:'auto',padding:'16px 20px 24px',flex:1}}>
{cues.map((cue,i)=>(
<div key={i} style={{display:'flex',gap:12,marginBottom:14,paddingBottom:14,borderBottom:i<cues.length-1?`1px solid ${C.border}`:'none'}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:C.blue,flexShrink:0,marginTop:1,width:20}}>{String(i+1).padStart(2,'0')}</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:14,color:C.t1,lineHeight:1.6}}>{cue}</div>
</div>
))}
</div>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// WARMUP SCREEN
// ═══════════════════════════════════════════════════
const WARMUP_TAG_COLORS={'Base':C.blue,'Chest':C.green,'Shoulders':C.amber,'Triceps':C.purple,'Lats':C.green,'Upper Back':C.blue,'Biceps':C.amber,'Quads':C.green,'Hamstrings':C.amber,'Glutes':C.green,'Core':C.blue};
function WarmupScreen({exercises,onComplete}){
const [step,setStep]=useState(0);
const warmup=Engine.getWarmup(exercises);
const isDone=step>=warmup.length;
// Group items to show section headers when the tag changes
return(
<div style={{padding:'20px 18px 100px',animation:'fadeIn 0.3s ease'}}>
<div style={{marginBottom:4}}><Label>Before You Begin</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4}}>Warm-Up Protocol</div></div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,letterSpacing:'0.1em',marginBottom:16}}>{warmup.length} STEPS · COVERING ALL EXERCISES</div>
<div style={{height:3,background:C.bg2,borderRadius:2,overflow:'hidden',marginBottom:20}}><div style={{height:'100%',width:`${Math.min(100,(step/warmup.length)*100)}%`,background:`linear-gradient(90deg,${C.green},${C.blue})`,transition:'width 0.4s ease',borderRadius:2}}/></div>
<div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:20}}>
{warmup.map((w,i)=>{
const tagColor=WARMUP_TAG_COLORS[w.tag]||C.t2;
const isDone_i=i<step,isCurrent=i===step;
return(
<div key={i} style={{background:isDone_i?C.bg3:isCurrent?C.bg2:C.bg1,border:`1px solid ${isCurrent?C.green+'55':isDone_i?C.bg3:C.border}`,borderRadius:12,padding:'12px 14px',opacity:i>step?0.45:1,transition:'all 0.3s'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10}}>
<div style={{flex:1,minWidth:0}}>
<div style={{display:'flex',alignItems:'center',gap:6,marginBottom:4,flexWrap:'wrap'}}>
<span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:isDone_i?C.green:isCurrent?C.t0:C.t2,flexShrink:0}}>{isDone_i?'✓':isCurrent?'▶':String(i+1).padStart(2,'0')}</span>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:isDone_i?C.t2:C.t0}}>{w.name}</div>
{w.tag&&<span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:tagColor,background:tagColor+'18',border:`1px solid ${tagColor}33`,borderRadius:4,padding:'1px 5px',letterSpacing:'0.08em',flexShrink:0}}>{w.tag.toUpperCase()}</span>}
</div>
<div style={{display:'flex',alignItems:'baseline',gap:8,marginBottom:3}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.green}}>{w.sets}</div>
{w.resolvedKg!=null&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,color:isCurrent?C.t0:C.t2,fontWeight:700}}>{w.resolvedKg}<span style={{fontSize:9,color:C.t2}}> kg</span></div>}
{w.pct!=null&&w.resolvedKg!=null&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:C.t2}}>({Math.round(w.pct*100)}% of {w.workingKg}kg)</div>}
</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:11,color:C.t1,lineHeight:1.5}}>{w.note}</div>
</div>
{isCurrent&&<button onClick={()=>setStep(s=>s+1)} style={{background:C.green,border:'none',borderRadius:10,padding:'9px 14px',cursor:'pointer',fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:12,color:C.bg0,flexShrink:0}}>Done ✓</button>}
</div>
</div>
);})}
</div>
{isDone?<div style={{animation:'slideUp 0.3s ease'}}><div style={{background:C.green+'14',border:`1px solid ${C.green}44`,borderRadius:12,padding:'14px 16px',marginBottom:14,textAlign:'center'}}><div style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:600,color:C.green}}>✓ All done — CNS primed</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:4}}>{exercises.length} EXERCISES COVERED</div></div><Btn onClick={onComplete}>Start Working Sets →</Btn></div>:
<Btn onClick={onComplete} variant="ghost">Skip Warm-Up</Btn>}
</div>
);
}

// ═══════════════════════════════════════════════════
// MUSCLE HEATMAP
// ═══════════════════════════════════════════════════
function MuscleHeatmap({volumeData}){
const gc=m=>{const t=MUSCLE_TARGETS[m]||1,d=volumeData[m]||0,p=(d/t)*100;if(p===0)return C.bg3;if(p<30)return C.red;if(p<60)return C.amber;if(p<90)return C.green+'99';return C.green;};
const go=m=>Math.max(0.2,Math.min(1,(volumeData[m]||0)/(MUSCLE_TARGETS[m]||1)));
return(
<div>
<div style={{display:'flex',gap:16,justifyContent:'center'}}>
<div style={{flex:1}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,textAlign:'center',marginBottom:8,letterSpacing:'0.1em'}}>FRONT</div>
<svg viewBox="0 0 100 200" style={{width:'100%',maxWidth:140,display:'block',margin:'0 auto'}}>
<ellipse cx="50" cy="18" rx="14" ry="16" fill={C.bg3} stroke={C.border} strokeWidth="1"/>
<rect x="43" y="32" width="14" height="10" rx="3" fill={C.bg3} stroke={C.border} strokeWidth="0.5"/>
<ellipse cx="50" cy="60" rx="22" ry="16" fill={gc('Chest')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Chest'))}/>
<ellipse cx="24" cy="52" rx="10" ry="8" fill={gc('Shoulders')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Shoulders'))}/>
<ellipse cx="76" cy="52" rx="10" ry="8" fill={gc('Shoulders')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Shoulders'))}/>
<ellipse cx="18" cy="72" rx="7" ry="12" fill={gc('Biceps')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Biceps'))}/>
<ellipse cx="82" cy="72" rx="7" ry="12" fill={gc('Biceps')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Biceps'))}/>
<ellipse cx="16" cy="96" rx="5" ry="10" fill={C.bg3} stroke={C.border} strokeWidth="0.5"/>
<ellipse cx="84" cy="96" rx="5" ry="10" fill={C.bg3} stroke={C.border} strokeWidth="0.5"/>
<rect x="34" y="76" width="32" height="28" rx="6" fill={gc('Core')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Core'))}/>
<ellipse cx="40" cy="140" rx="13" ry="22" fill={gc('Quads')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Quads'))}/>
<ellipse cx="60" cy="140" rx="13" ry="22" fill={gc('Quads')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Quads'))}/>
<ellipse cx="40" cy="178" rx="9" ry="14" fill={C.bg3} stroke={C.border} strokeWidth="0.5"/>
<ellipse cx="60" cy="178" rx="9" ry="14" fill={C.bg3} stroke={C.border} strokeWidth="0.5"/>
</svg>
</div>
<div style={{flex:1}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,textAlign:'center',marginBottom:8,letterSpacing:'0.1em'}}>BACK</div>
<svg viewBox="0 0 100 200" style={{width:'100%',maxWidth:140,display:'block',margin:'0 auto'}}>
<ellipse cx="50" cy="18" rx="14" ry="16" fill={C.bg3} stroke={C.border} strokeWidth="1"/>
<rect x="43" y="32" width="14" height="10" rx="3" fill={C.bg3} stroke={C.border} strokeWidth="0.5"/>
<ellipse cx="50" cy="52" rx="22" ry="12" fill={gc('Upper Back')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Upper Back'))}/>
<ellipse cx="32" cy="70" rx="12" ry="18" fill={gc('Lats')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Lats'))}/>
<ellipse cx="68" cy="70" rx="12" ry="18" fill={gc('Lats')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Lats'))}/>
<ellipse cx="24" cy="50" rx="9" ry="7" fill={gc('Shoulders')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Shoulders'))}/>
<ellipse cx="76" cy="50" rx="9" ry="7" fill={gc('Shoulders')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Shoulders'))}/>
<ellipse cx="18" cy="70" rx="7" ry="12" fill={gc('Triceps')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Triceps'))}/>
<ellipse cx="82" cy="70" rx="7" ry="12" fill={gc('Triceps')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Triceps'))}/>
<rect x="36" y="88" width="28" height="18" rx="5" fill={C.bg3} stroke={C.border} strokeWidth="0.5"/>
<ellipse cx="40" cy="116" rx="14" ry="12" fill={C.bg2} stroke={C.border} strokeWidth="0.5" opacity={0.6}/>
<ellipse cx="60" cy="116" rx="14" ry="12" fill={C.bg2} stroke={C.border} strokeWidth="0.5" opacity={0.6}/>
<ellipse cx="40" cy="142" rx="13" ry="20" fill={gc('Hamstrings')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Hamstrings'))}/>
<ellipse cx="60" cy="142" rx="13" ry="20" fill={gc('Hamstrings')} stroke={C.border} strokeWidth="0.5" opacity={Math.max(0.3,go('Hamstrings'))}/>
<ellipse cx="40" cy="178" rx="9" ry="13" fill={C.bg3} stroke={C.border} strokeWidth="0.5"/>
<ellipse cx="60" cy="178" rx="9" ry="13" fill={C.bg3} stroke={C.border} strokeWidth="0.5"/>
</svg>
</div>
</div>
<div style={{display:'flex',gap:12,justifyContent:'center',marginTop:12,flexWrap:'wrap'}}>
{[{c:C.bg3,l:'Not trained'},{c:C.red,l:'Behind'},{c:C.amber,l:'Partial'},{c:C.green,l:'On track'}].map(({c,l})=>(
<div key={l} style={{display:'flex',alignItems:'center',gap:5}}>
<div style={{width:10,height:10,borderRadius:2,background:c}}/>
<span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2}}>{l}</span>
</div>
))}
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// CONSISTENCY HEATMAP
// ═══════════════════════════════════════════════════
function ConsistencyHeatmap({sessions}){
const weeks=16,days=7,now=new Date();
const sessionDates=new Set(sessions.map(s=>s.completedAt?.split('T')[0]).filter(Boolean));
const volumeByDate={};
sessions.forEach(s=>{const d=s.completedAt?.split('T')[0];if(d)volumeByDate[d]=(volumeByDate[d]||0)+(s.totalVolume||0);});
const cells=[];
for(let w=weeks-1;w>=0;w--)for(let d=0;d<days;d++){
const date=new Date(now);date.setDate(now.getDate()-(w*7+(days-1-d)));
const ds=date.toISOString().split('T')[0];
cells.push({ds,trained:sessionDates.has(ds),vol:volumeByDate[ds]||0,future:date>now});
}
const maxVol=Math.max(...Object.values(volumeByDate),1);
const streak=(()=>{let s=0;const sorted=Array.from(sessionDates).sort().reverse();for(let i=0;i<sorted.length;i++){const d=new Date(sorted[i]),e=new Date(now);e.setDate(now.getDate()-i);if(d.toDateString()===e.toDateString())s++;else break;}return s;})();
return(
<div>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
<Label>16-Week Training Streak</Label>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.green}}>{streak} day streak 🔥</div>
</div>
<div style={{display:'flex',gap:4}}>
<div style={{display:'flex',flexDirection:'column',gap:3,paddingTop:2}}>
{['M','T','W','T','F','S','S'].map((l,i)=><div key={i} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:C.t2,height:10,display:'flex',alignItems:'center'}}>{l}</div>)}
</div>
<div style={{display:'grid',gridTemplateColumns:`repeat(${weeks},1fr)`,gridTemplateRows:`repeat(${days},1fr)`,gap:3,flex:1}}>
{cells.map((cell,i)=><div key={i} title={`${cell.ds}${cell.trained?` · ${Math.round(cell.vol/1000)}k kg`:''}`} style={{aspectRatio:'1',borderRadius:2,background:cell.future?'transparent':cell.trained?`rgba(0,240,160,${Math.max(0.3,cell.vol/maxVol)})`:C.bg3,border:`1px solid ${cell.future?'transparent':C.border}`}}/>)}
</div>
</div>
<div style={{display:'flex',justifyContent:'space-between',marginTop:8}}>
<span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2}}>{sessions.length} sessions total</span>
<div style={{display:'flex',alignItems:'center',gap:4}}>
<span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2}}>less</span>
{[0.15,0.35,0.55,0.75,1].map(o=><div key={o} style={{width:10,height:10,borderRadius:2,background:`rgba(0,240,160,${o})`}}/>)}
<span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2}}>more</span>
</div>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// SHARE SESSION CARD
// ═══════════════════════════════════════════════════
function ShareSession({session,onClose}){
const canvasRef=useRef(null);

useEffect(()=>{
const canvas=canvasRef.current;if(!canvas)return;
const ctx=canvas.getContext('2d');
canvas.width=600;canvas.height=400;
// Background
ctx.fillStyle='#050709';ctx.fillRect(0,0,600,400);
// Green accent bar
ctx.fillStyle='#00f0a0';ctx.fillRect(0,0,4,400);
// Title
ctx.fillStyle='#00f0a0';ctx.font='bold 14px monospace';ctx.fillText('TRAINING SESSION',30,40);
ctx.fillStyle='#edf2f7';ctx.font='bold 32px sans-serif';ctx.fillText(session.sessionLabel||'Session',30,80);
// Stats
const stats=[['SETS',session.totalSets],['VOLUME',`${Math.round(session.totalVolume/1000)}k kg`],['DURATION',`${session.durationMin}m`],['RECOVERY',`${session.whoopRecovery}/100`]];
stats.forEach(([l,v],i)=>{
const x=30+i*140;
ctx.fillStyle='#3a5566';ctx.font='10px monospace';ctx.fillText(l,x,140);
ctx.fillStyle='#00f0a0';ctx.font='bold 24px monospace';ctx.fillText(v,x,170);
});
// Exercises
ctx.fillStyle='#3a5566';ctx.font='10px monospace';ctx.fillText('EXERCISES',30,220);
session.exercises?.slice(0,5).forEach((ex,i)=>{
ctx.fillStyle='#7a9aaa';ctx.font='13px sans-serif';
ctx.fillText(`${ex.name}`,30,250+i*30);
if(ex.sets?.[0]){ctx.fillStyle='#00f0a0';ctx.font='bold 13px monospace';ctx.fillText(`${ex.sets[0].weight}kg`,450,250+i*30);}
});
// Date
ctx.fillStyle='#3a5566';ctx.font='11px monospace';ctx.fillText(new Date(session.completedAt).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),30,380);
},[session]);

const share=async()=>{
const canvas=canvasRef.current;if(!canvas)return;
canvas.toBlob(async blob=>{
if(navigator.share&&blob){
try{await navigator.share({files:[new File([blob],'session.png',{type:'image/png'})],title:'Training Session'});}
catch{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='session.png';a.click();}
}else{
const url=canvas.toDataURL();const a=document.createElement('a');a.href=url;a.download='session.png';a.click();
}
},'image/png');
};

return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',padding:'24px 20px 32px',animation:'slideUpFull 0.3s cubic-bezier(.32,.72,0,1)'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
<div><Label>Export</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700,color:C.t0,marginTop:4}}>Share Session</div></div>
<button onClick={onClose} style={{background:'none',border:'none',color:C.t2,fontSize:22,cursor:'pointer'}}>×</button>
</div>
<canvas ref={canvasRef} style={{width:'100%',borderRadius:12,marginBottom:16,border:`1px solid ${C.border}`}}/>
<div style={{display:'flex',gap:10}}>
<Btn onClick={onClose} variant="ghost" small>Cancel</Btn>
<Btn onClick={share} small>Share / Download</Btn>
</div>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// BASELINE MODAL
// ═══════════════════════════════════════════════════
function BaselineModal({onClose}){
const [vals,setVals]=useState({});
const [saving,setSaving]=useState(false);
const [saved,setSaved]=useState(false);
const [showProfile,setShowProfile]=useState(false);
useEffect(()=>{const v={};Object.keys(EX).forEach(id=>{const h=DB.getEx(id);v[id]={weight:h.lastWeight||EX[id].def||'',reps:h.lastReps||EX[id].reps||''};});setVals(v);},[]);
const update=(id,field,val)=>setVals(prev=>({...prev,[id]:{...prev[id],[field]:val}}));
const saveAll=()=>{setSaving(true);Object.entries(vals).forEach(([id,{weight,reps}])=>{if(!weight||!reps)return;const existing=DB.getEx(id);const w=parseFloat(weight),r=parseInt(reps);const e1=Engine.e1rm(w,r);DB.saveEx(id,{...existing,id,lastWeight:w,lastReps:r,lastRPE:existing.lastRPE||8,bestWeight:Math.max(w,existing.bestWeight||0),bestE1RM:Math.max(e1,existing.bestE1RM||0),e1rmHistory:existing.e1rmHistory?.length?existing.e1rmHistory:[{value:e1,date:new Date().toISOString()}],sessionCount:existing.sessionCount||0});});setSaving(false);setSaved(true);setTimeout(()=>onClose(),800);};
return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',maxHeight:'88vh',display:'flex',flexDirection:'column',animation:'slideUpFull 0.35s cubic-bezier(.32,.72,0,1)'}}>
<div style={{padding:'20px 20px 0',display:'flex',justifyContent:'space-between',flexShrink:0}}>
<div><Label>Setup</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4}}>Strength Baseline</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,marginTop:4,lineHeight:1.55}}>Log current bests to seed the progressive overload engine.</div></div>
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
<div><div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:C.t0}}>{ex.name}</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>{ex.muscles.join(' · ')}</div></div>
{e1&&<div style={{textAlign:'right'}}><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2}}>e1RM</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,color:C.green}}>{e1}kg</div></div>}
</div>
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
{[{l:'Weight (kg)',k:'weight',ph:ex.def},{l:'Reps done',k:'reps',ph:ex.reps}].map(({l,k,ph})=>(
<div key={k}><Label>{l}</Label><input type="number" value={v[k]} onChange={e=>update(id,k,e.target.value)} placeholder={ph} style={{background:C.bg3,border:`1px solid ${C.border}`,borderRadius:8,padding:'10px 12px',fontFamily:"'JetBrains Mono',monospace",fontSize:16,color:C.t0,width:'100%',outline:'none',marginTop:4}}/></div>
))}
</div>
</div>
);
})}
</div>
</div>
))}
</div>
<div style={{paddingTop:16,paddingLeft:20,paddingRight:20,paddingBottom:'calc(env(safe-area-inset-bottom, 0px) + 24px)',flexShrink:0,borderTop:`1px solid ${C.border}`,display:'flex',flexDirection:'column',gap:8}}>
{showProfile&&<StrengthProfileModal onClose={()=>setShowProfile(false)} onCreateGoal={()=>setShowProfile(false)}/>}
<Btn onClick={saveAll} disabled={saving}>{saving?'Saving...':saved?'✓ Saved!':'Save Baseline'}</Btn>
<Btn onClick={()=>setShowProfile(true)} variant="blue">View Strength Profile →</Btn>
</div>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// EXERCISE SWAPPER
// ═══════════════════════════════════════════════════
function ExerciseSwapper({exerciseId,onSwap,histories={}}){
const [open,setOpen]=useState(false);
const alts=(ALT[exerciseId]||[]).filter(id=>EX[id]);
if(!alts.length)return null;
return(
<div style={{position:'relative'}}>
<button onClick={e=>{e.stopPropagation();setOpen(o=>!o);}} style={{background:open?C.amber+'20':'transparent',border:`1px solid ${open?C.amber+'55':C.border}`,borderRadius:7,padding:'5px 10px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:open?C.amber:C.t2}}>⇄ swap {alts.length}</button>
{open&&<div style={{position:'absolute',top:'100%',right:0,zIndex:50,background:C.bg1,border:`1px solid ${C.border}`,borderRadius:12,padding:8,width:260,marginTop:6,boxShadow:'0 8px 32px #00000066',animation:'slideUp 0.2s ease'}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,padding:'4px 8px 8px',letterSpacing:'0.12em',borderBottom:`1px solid ${C.border}`,marginBottom:6}}>ALTERNATIVES</div>
{alts.map(id=>{const ex=EX[id],h=histories[id]||{};const sug=Engine.suggestWeight(h,ex.cat,ex.reps);return(
<button key={id} onClick={()=>{onSwap(id);setOpen(false);}} style={{width:'100%',background:'none',border:'none',cursor:'pointer',padding:'8px 10px',borderRadius:8,textAlign:'left',display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
<div style={{flex:1}}><div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:C.t0}}>{ex.name}</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>{ex.muscles.join(' · ')}{ex.superset?` · superset with ${EX[ex.superset]?.name}`:''}</div></div>
{(sug||h.lastWeight)&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:C.green,marginLeft:8,flexShrink:0}}>{sug||h.lastWeight}kg</div>}
</button>
);})}
</div>}
</div>
);
}

// ═══════════════════════════════════════════════════
// REST TIMER (with between-set coaching)
// ═══════════════════════════════════════════════════
function RestTimer({totalSeconds,exerciseName,progressionNote,coachNote,onDone,onSkip}){
const [rem,setRem]=useState(totalSeconds);
const norm=75,stroke=9,circ=2*Math.PI*norm;
const pct=rem/totalSeconds;
const col=rem>totalSeconds*.5?C.green:rem>20?C.amber:C.red;
useEffect(()=>{if(rem<=0){onDone();return;}const t=setTimeout(()=>setRem(r=>r-1),1000);return()=>clearTimeout(t);},[rem,onDone]);
const dotAngle=(pct*2*Math.PI)-Math.PI/2;
const cx=100+norm*Math.cos(dotAngle),cy=100+norm*Math.sin(dotAngle);
return(
<div style={{display:'flex',flexDirection:'column',alignItems:'center',padding:'24px 20px',animation:'slideUp 0.3s ease'}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,letterSpacing:'0.15em',textTransform:'uppercase',marginBottom:20}}>
Resting after {exerciseName}
</div>
<div style={{position:'relative',marginBottom:20}}>
<svg width={200} height={200} viewBox="0 0 200 200">
<circle cx={100} cy={100} r={norm+10} fill="none" stroke={col} strokeWidth={1} opacity={0.08}/>
<circle cx={100} cy={100} r={norm} fill="none" stroke={C.bg4} strokeWidth={stroke}/>
<circle cx={100} cy={100} r={norm} fill="none" stroke={col} strokeWidth={stroke}
strokeDasharray={circ} strokeDashoffset={circ*(1-pct)}
strokeLinecap="round" transform="rotate(-90 100 100)"
style={{transition:'stroke-dashoffset 0.95s cubic-bezier(.4,0,.2,1),stroke 0.5s',
filter:`drop-shadow(0 0 ${rem<20?10:5}px ${col})`}}
/>
{pct>0.02&&<circle cx={cx} cy={cy} r={4.5} fill={col} style={{filter:`drop-shadow(0 0 5px ${col})`}}/>}
</svg>
<div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:40,fontWeight:600,color:col,lineHeight:1,letterSpacing:'-0.02em',transition:'color 0.5s'}}>
{fmtTime(rem)}
</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,letterSpacing:'0.2em',textTransform:'uppercase',marginTop:8}}>
{rem<20?'ALMOST':'REST'}
</div>
</div>
</div>
{(coachNote||progressionNote)&&(
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:(coachNote||progressionNote).color,textAlign:'center',marginBottom:16,padding:'12px 16px',background:(coachNote||progressionNote).color+'12',border:`1px solid ${(coachNote||progressionNote).color}28`,borderRadius:12,width:'100%',lineHeight:1.6}}>
{coachNote&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:coachNote.color,letterSpacing:'0.15em',marginBottom:5}}>COACH</div>}
{(coachNote||progressionNote).text}
</div>
)}
<div style={{display:'flex',gap:10,width:'100%'}}>
<Btn onClick={()=>setRem(r=>r+30)} variant="ghost" small>+30s</Btn>
<Btn onClick={onSkip} variant="amber" small>Ready — Skip →</Btn>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// SET LOGGER
// ═══════════════════════════════════════════════════
function SetLogger({exercise,history,setNum,totalSets,onLog,onShowRPE,onShowTechnique}){
const sug=Engine.suggestWeight(history,exercise.cat,exercise.targetReps||exercise.reps);
const [weight,setWeight]=useState(sug||history?.lastWeight||exercise.def||'');
const [reps,setReps]=useState(history?.lastReps||exercise.reps||'');
const [rpe,setRpe]=useState('');
const [listening,setListening]=useState(false);
const [parsing,setParsing]=useState(false);
const [voiceText,setVoiceText]=useState('');
const recognitionRef=useRef(null);

const handleVoice=useCallback(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){alert('Voice logging needs Chrome or Edge.');return;}
if(recognitionRef.current){
try{recognitionRef.current.stop();}catch{}
recognitionRef.current=null;
setListening(false);
return;
}
const r=new SR();r.lang='en-GB';recognitionRef.current=r;
r.onstart=()=>setListening(true);
r.onend=()=>{setListening(false);recognitionRef.current=null;};
r.onerror=(e)=>{
console.warn('Speech recognition error:',e.error);
setListening(false);setParsing(false);recognitionRef.current=null;
};
r.onresult=async e=>{
const text=e.results[0][0].transcript;setVoiceText(text);setParsing(true);
try{
const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':API_KEY,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:200,messages:[{role:'user',content:`Parse gym set voice log. Input: "${text}"\nReturn ONLY JSON: {"weight_kg":number|null,"reps":number|null,"rpe":number|null}`}]})});
const d=await res.json();
if(d.content&&d.content[0]){
const p=JSON.parse(d.content[0].text.replace(/```json|```/g,'').trim());
if(p.weight_kg!=null)setWeight(String(p.weight_kg));
if(p.reps!=null)setReps(String(p.reps));
if(p.rpe!=null)setRpe(String(p.rpe));
}
}catch(err){console.warn('Voice parse error:',err);}
finally{setParsing(false);}
};
try{r.start();}catch(err){
console.warn('Speech start error:',err);
setListening(false);recognitionRef.current=null;
}
},[]);

const note=rpe?Engine.progressNote(rpe):null;
const delta=sug&&history?.lastWeight?(sug-history.lastWeight).toFixed(2):null;
const supersetPair=exercise.superset?EX[exercise.superset]:null;
const inp={
background:`linear-gradient(145deg, ${C.bg2}, ${C.bg3})`,
border:`1px solid ${C.borderGlass}`,
borderRadius:12,padding:'14px 8px',
fontFamily:"'JetBrains Mono',monospace",fontSize:22,fontWeight:600,
color:C.t0,width:'100%',textAlign:'center',outline:'none',
boxShadow:'inset 0 2px 4px rgba(0,0,0,0.3)',
transition:'border-color 0.2s',
};

return(
<div style={{padding:'0 18px 20px',animation:'slideUp 0.2s ease'}}>
{supersetPair&&<div style={{background:C.purple+'14',border:`1px solid ${C.purple}33`,borderRadius:10,padding:'8px 12px',marginBottom:12}}><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.purple,letterSpacing:'0.1em',marginBottom:3}}>SUPERSET PAIR</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.t1}}>Follow with <span style={{color:C.purple}}>{supersetPair.name}</span> — 45s between, no extra rest</div></div>}
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
<Label>Set {setNum} of {totalSets}</Label>
<div style={{display:'flex',gap:6}}>
<button onClick={onShowTechnique} style={{background:'transparent',border:`1px solid ${C.border}`,borderRadius:7,padding:'5px 9px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.blue}}>📋</button>
<button onClick={onShowRPE} style={{background:'transparent',border:`1px solid ${C.border}`,borderRadius:7,padding:'5px 9px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2}}>RPE?</button>
<button onClick={handleVoice} style={{background:listening?C.red+'20':C.green+'18',border:`1px solid ${listening?C.red+'55':C.green+'44'}`,borderRadius:7,padding:'5px 9px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:listening?C.red:C.green,animation:listening?'pulse 1s infinite':'none'}}>
{parsing?'⟳':listening?'◉':'🎙'}
</button>
</div>
</div>
{voiceText&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginBottom:10,padding:'6px 10px',background:C.bg2,borderRadius:6}}>"{voiceText}"</div>}
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginBottom:12}}>
{[{label:'Weight kg',val:weight,set:setWeight,sub:history?.lastWeight?`Last: ${history.lastWeight}`:`Default: ${exercise.def}`},{label:'Reps',val:reps,set:setReps,sub:`Target: ${exercise.reps}`},{label:'RPE',val:rpe,set:setRpe,sub:`Target: ${exercise.rpe}`}].map(({label,val,set,sub})=>(
<div key={label}><Label>{label}</Label><input type="number" value={val} onChange={e=>set(e.target.value)} style={inp} placeholder="—"/><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:3,textAlign:'center'}}>{sub}</div></div>
))}
</div>
{delta&&parseFloat(delta)!==0&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:parseFloat(delta)>0?C.green:C.amber,textAlign:'center',marginBottom:10}}>{parseFloat(delta)>0?'↑':'↓'} {Math.abs(parseFloat(delta))}kg from last session</div>}
{note&&<div style={{background:note.color+'14',border:`1px solid ${note.color}33`,borderRadius:8,padding:'8px 12px',marginBottom:12}}><div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:note.color}}>{note.text}</div></div>}
<Btn onClick={()=>{if(!weight||!reps)return;onLog({weight:parseFloat(weight),reps:parseInt(reps),rpe:parseInt(rpe)||exercise.rpe});}}>Log Set ✓</Btn>
</div>
);
}

// ═══════════════════════════════════════════════════
// BOTTOM NAV
// ═══════════════════════════════════════════════════
function BottomNav({screen,setScreen}){
const tabs=[{id:'dashboard',icon:'⊹',label:'Today'},{id:'workout',icon:'◈',label:'Train'},{id:'goals',icon:'⊕',label:'Goals'},{id:'analytics',icon:'⌁',label:'Data'},{id:'coach',icon:'⚡',label:'Coach'}];
return(
<nav style={{
position:'fixed',bottom:0,left:0,right:0,maxWidth:430,margin:'0 auto',
height:72,zIndex:100,
background:'linear-gradient(180deg, rgba(3,5,10,0) 0%, rgba(3,5,10,0.97) 30%)',
backdropFilter:'blur(32px)',WebkitBackdropFilter:'blur(32px)',
borderTop:`1px solid ${C.borderGlass}`,
display:'flex',alignItems:'center',justifyContent:'space-around',padding:'0 4px 4px',
}}>
{tabs.map(t=>{
const active=screen===t.id;
return(
<button key={t.id} onClick={()=>setScreen(t.id)} style={{
background:'none',border:'none',cursor:'pointer',
display:'flex',flexDirection:'column',alignItems:'center',gap:4,
padding:'8px 16px',borderRadius:12,position:'relative',
transition:'all 0.2s',
}}>
{active&&<div style={{position:'absolute',top:0,left:'50%',transform:'translateX(-50%)',width:20,height:2,background:C.green,borderRadius:2,boxShadow:`0 0 8px ${C.green}`}}/>}
<span style={{
fontSize:16,
color:active?C.green:C.t2,
transition:'all 0.2s',
filter:active?`drop-shadow(0 0 6px ${C.green})`:'none',
}}>{t.icon}</span>
<span style={{
fontFamily:"'JetBrains Mono',monospace",
fontSize:8,letterSpacing:'0.12em',
color:active?C.green:C.t2,
textTransform:'uppercase',fontWeight:active?600:400,
transition:'all 0.2s',
}}>{t.label}</span>
</button>
);
})}
</nav>
);
}

// ═══════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════
function DashboardScreen({setScreen,whoop,needsAuth,refetchWhoop}){
const [sessions,setSessions]=useState([]);
const [vol,setVol]=useState(null);
const [loading,setLoading]=useState(true);
const [showBaseline,setShowBaseline]=useState(false);
const [showWeeklyReview,setShowWeeklyReview]=useState(false);
const [showProfile,setShowProfile]=useState(false);
const [profileOnboarded,setProfileOnboarded]=useState(!!DB.get('profile'));
const [injuryFlags,setInjuryFlags]=useState([]);
const [patterns,setPatterns]=useState([]);
const [loadingPatterns,setLoadingPatterns]=useState(false);
const t=tier(whoop.recovery);
const tomorrow=Engine.predictTomorrow(whoop);

useEffect(()=>{
const s=DB.getSessions(30);setSessions(s);setVol(weekVol(s));setInjuryFlags(Engine.injuryFlags(s));
const cached=DB.getPatternInsights();
if(cached.length>0){setPatterns(cached);}
else if(s.length>=5){
setLoadingPatterns(true);
Engine.analysePatterns(s,API_KEY).then(p=>{if(p.length>0){setPatterns(p);DB.savePatternInsights(p);}setLoadingPatterns(false);});
}
setLoading(false);
},[]);

const debt=vol?Object.entries(MUSCLE_TARGETS).map(([m,target])=>({m,target,done:vol[m]||0,debt:target-(vol[m]||0),pct:Math.min(100,Math.round(((vol[m]||0)/target)*100))})).sort((a,b)=>b.debt-a.debt):[];
const topNeeds=debt.filter(d=>d.debt>0).slice(0,3).map(d=>d.m).join(', ');
const isWeekend=new Date().getDay()===0||new Date().getDay()===6;

return(
<div style={{animation:'fadeIn 0.3s ease'}}>
{showBaseline&&<BaselineModal onClose={()=>setShowBaseline(false)}/>}
{showWeeklyReview&&<WeeklyReview onClose={()=>setShowWeeklyReview(false)}/>}
{showProfile&&<StrengthProfileModal onClose={()=>setShowProfile(false)} onCreateGoal={(g)=>{setShowProfile(false);setScreen('goals');}}/>}
{!profileOnboarded&&sessions.length===0&&<ProfileSetupModal onSave={()=>setProfileOnboarded(true)} onClose={()=>setProfileOnboarded(true)}/>}
{needsAuth&&(
<div style={{background:`linear-gradient(135deg, ${C.bg1} 0%, ${C.bg2} 100%)`,border:`1px solid ${C.purple}33`,borderRadius:20,padding:'24px 20px',textAlign:'center'}}>
<div style={{fontSize:40,marginBottom:12}}>⌚</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:700,color:C.t0,marginBottom:8}}>Connect WHOOP</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,lineHeight:1.65,marginBottom:16}}>Link your WHOOP strap to unlock live recovery data, HRV, sleep scores, and personalised training recommendations.</div>
<a href="/auth/whoop" style={{display:'block',background:C.green,color:'#000',fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:14,borderRadius:12,padding:'14px 20px',textDecoration:'none',boxShadow:`0 4px 20px ${C.green}44`}}>Connect WHOOP →</a>
<button onClick={refetchWhoop} style={{background:'transparent',border:'none',color:C.t2,fontFamily:"'Syne',sans-serif",fontSize:12,cursor:'pointer',padding:'10px 0',textAlign:'center',display:'block',width:'100%',marginTop:4}}>Already connected? Refresh data</button>
</div>
)}

  {/* ── PAGE HEADER ── */}
  <div style={{padding:'28px 20px 0',display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
    <div>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:'0.18em',color:C.t2,textTransform:'uppercase'}}>
        {new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'})}
      </div>
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:30,fontWeight:800,color:C.t0,marginTop:6,letterSpacing:'-0.02em',lineHeight:1}}>Today</div>
    </div>
    <div style={{display:'flex',gap:6,alignItems:'center',marginTop:4}}>
      {isWeekend&&<button onClick={()=>setShowWeeklyReview(true)} style={{background:C.blue+'14',border:`1px solid ${C.blue}28`,borderRadius:20,padding:'6px 12px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.blue,letterSpacing:'0.08em'}}>REVIEW</button>}
      <button onClick={()=>setShowProfile(true)} style={{background:C.blue+'14',border:`1px solid ${C.blue}28`,borderRadius:20,padding:'6px 12px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.blue,letterSpacing:'0.08em'}}>📊 PROFILE</button>
      <button onClick={()=>setShowBaseline(true)} style={{background:C.purple+'14',border:`1px solid ${C.purple}28`,borderRadius:20,padding:'6px 12px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.purple,letterSpacing:'0.08em'}}>BASELINE</button>
    </div>
  </div>

  <div style={{padding:'16px 20px 100px',display:'flex',flexDirection:'column',gap:14}}>

    {/* ── WHOOP RECOVERY HERO CARD ── */}
    <div style={{
      background:`linear-gradient(135deg, ${C.bg1} 0%, ${C.bg2} 100%)`,
      border:`1px solid ${t.color}28`,
      borderRadius:20,padding:'20px',
      boxShadow:`0 0 40px ${t.color}10, inset 0 1px 0 rgba(255,255,255,0.05)`,
      position:'relative',overflow:'hidden',
    }}>
      {/* Ambient glow blob */}
      <div style={{position:'absolute',top:-40,right:-40,width:160,height:160,borderRadius:'50%',background:t.color,opacity:0.04,filter:'blur(40px)',pointerEvents:'none'}}/>

      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:18}}>
        {/* Left — ring + score */}
        <div style={{display:'flex',alignItems:'center',gap:16}}>
          {/* Mini recovery ring */}
          <div style={{position:'relative',flexShrink:0}}>
            <svg width={72} height={72} viewBox="0 0 72 72">
              <circle cx={36} cy={36} r={28} fill="none" stroke={C.bg4} strokeWidth={5}/>
              <circle cx={36} cy={36} r={28} fill="none" stroke={t.color} strokeWidth={5}
                strokeDasharray={2*Math.PI*28}
                strokeDashoffset={2*Math.PI*28*(1-whoop.recovery/100)}
                strokeLinecap="round" transform="rotate(-90 36 36)"
                style={{transition:'stroke-dashoffset 1s ease',filter:`drop-shadow(0 0 6px ${t.color})`}}
              />
            </svg>
            <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center'}}>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,fontWeight:600,color:t.color}}>{whoop.recovery}</div>
            </div>
          </div>
          <div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,letterSpacing:'0.15em',textTransform:'uppercase',marginBottom:4}}>Recovery</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,color:t.color,lineHeight:1}}>{t.label}</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:4}}>
              Tomorrow: <span style={{color:tomorrow.color}}>{tomorrow.label}</span>
            </div>
          </div>
        </div>
        {/* Right — message */}
        <div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.t1,maxWidth:130,textAlign:'right',lineHeight:1.6,marginTop:2}}>{t.msg}</div>
      </div>

      {/* Metric row */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8}}>
        {[{l:'HRV',v:whoop.hrv,u:'ms',c:C.green},{l:'RHR',v:whoop.restingHR,u:'bpm',c:C.blue},{l:'Sleep',v:whoop.sleepHours,u:'h',c:C.purple},{l:'Strain',v:whoop.strain,u:'',c:C.amber}].map(({l,v,u,c})=>(
          <div key={l} style={{background:'rgba(255,255,255,0.03)',borderRadius:10,padding:'10px 6px',textAlign:'center',border:`1px solid ${C.borderGlass}`}}>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,letterSpacing:'0.14em',color:C.t2,textTransform:'uppercase',marginBottom:5}}>{l}</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,fontWeight:600,color:c,lineHeight:1}}>
              {v}<span style={{fontSize:9,color:C.t2,marginLeft:2}}>{u}</span>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* ── INJURY FLAGS ── */}
    {injuryFlags.map(f=>(
      <Card key={f.exerciseId} accent={C.amber} style={{padding:'12px 16px'}}>
        <div style={{display:'flex',gap:10,alignItems:'flex-start'}}>
          <span style={{fontSize:16,flexShrink:0}}>⚠️</span>
          <div>
            <Label color={C.amber}>Risk Flag</Label>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,marginTop:4,lineHeight:1.6}}>{f.message}</div>
          </div>
        </div>
      </Card>
    ))}

    {/* ── TODAY'S SESSION CTA ── */}
    <div style={{
      background:`linear-gradient(135deg, ${C.bg2} 0%, ${C.bg3} 100%)`,
      border:`1px solid ${C.borderGlass}`,
      borderRadius:20,padding:'20px',
      boxShadow:'inset 0 1px 0 rgba(255,255,255,0.04)',
    }}>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,letterSpacing:'0.15em',textTransform:'uppercase',marginBottom:6}}>Focus Today</div>
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:700,color:C.t0,marginBottom:6,letterSpacing:'-0.01em'}}>
        {loading?'—':topNeeds||'All muscle groups on track'}
      </div>
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,lineHeight:1.65,marginBottom:16}}>
        {loading?'Loading your history...':sessions.length===0?'No sessions yet — set your baseline to start progressive tracking.':'Volume debt calculated from your actual training history.'}
      </div>
      <Btn onClick={()=>setScreen('workout')}>{sessions.length===0?'Start First Session →':`Generate Today's Session →`}</Btn>
    </div>

    {/* Pattern insights */}
    {(patterns.length>0||loadingPatterns)&&(
      <Card>
        <Label color={C.blue}>Pattern Analysis</Label>
        {loadingPatterns?<div style={{display:'flex',gap:10,alignItems:'center',marginTop:12}}><Spinner size={20}/><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2}}>Analysing your training patterns...</div></div>:(
          <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:12}}>
            {patterns.map((p,i)=>(
              <div key={i} style={{display:'flex',gap:10,alignItems:'flex-start',padding:'10px 12px',background:C.bg2,borderRadius:10}}>
                <span style={{fontSize:16,flexShrink:0}}>{p.icon||'💡'}</span>
                <div><div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:C.t0,marginBottom:3}}>{p.title}</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.t1,lineHeight:1.5}}>{p.detail}</div></div>
              </div>
            ))}
          </div>
        )}
      </Card>
    )}

    {/* Volume status */}
    {!loading&&<Card>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:14}}><Label>Weekly Volume</Label><Label color={C.t2}>done / target</Label></div>
      {debt.map(({m,done,target,pct,debt:d})=>{
        const col=pct<25?C.red:pct<60?C.amber:C.green;
        const mCol=MUSCLE_COLORS[m]||C.t2;
        return(
          <div key={m} style={{marginBottom:12}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
              <div style={{display:'flex',alignItems:'center',gap:6}}>
                <div style={{width:6,height:6,borderRadius:'50%',background:mCol,flexShrink:0}}/>
                <span style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:500,color:C.t0}}>{m}</span>
              </div>
              <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2}}>
                {done}/{target}{d>0&&<span style={{color:C.amber}}> −{d}</span>}
              </span>
            </div>
            <div style={{height:5,background:C.bg3,borderRadius:3,overflow:'hidden'}}>
              <div style={{height:'100%',width:`${pct}%`,background:`linear-gradient(90deg,${mCol}88,${col})`,borderRadius:3,transition:'width 0.8s cubic-bezier(.4,0,.2,1)',boxShadow:pct>0?`0 0 8px ${col}44`:undefined}}/>
            </div>
          </div>
        );
      })}
    </Card>}

    {/* Recent sessions */}
    {sessions.length>0&&<Card>
      <Label>Recent Sessions</Label>
      <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:10}}>
        {sessions.slice(0,4).map((s,i)=>(
          <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'9px 12px',background:C.bg2,borderRadius:10}}>
            <div>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:C.t0}}>{s.sessionLabel}</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:2}}>{fmtDate(s.completedAt)} · {s.totalSets} sets{s.feelLabel?` · ${s.feelLabel}`:''}</div>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              {s.rating&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.amber}}>{'⭐'.repeat(s.rating)}</div>}
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2}}>{s.durationMin}m</div>
            </div>
          </div>
        ))}
      </div>
    </Card>}

    {/* Weekly review prompt on weekends */}
    {isWeekend&&sessions.length>=3&&<Card glow={C.blue}>
      <div style={{display:'flex',gap:12,alignItems:'center'}}>
        <span style={{fontSize:28}}>📊</span>
        <div style={{flex:1}}>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:600,color:C.t0,marginBottom:4}}>Weekly Review Ready</div>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,lineHeight:1.55}}>AI-generated summary of your week — what worked, what to focus on, goal progress.</div>
        </div>
      </div>
      <Btn onClick={()=>setShowWeeklyReview(true)} variant="blue" style={{marginTop:12}}>View This Week's Review →</Btn>
    </Card>}
  </div>
</div>

);
}

// ═══════════════════════════════════════════════════
// PERSONAL EXERCISE NOTE MODAL
// ═══════════════════════════════════════════════════
function ExerciseNoteModal({exerciseId,exerciseName,onClose}){
const [note,setNote]=useState(DB.getExNote(exerciseId));
const save=()=>{DB.saveExNote(exerciseId,note);onClose();};
return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',padding:'24px 20px 32px',animation:'slideUpFull 0.3s cubic-bezier(.32,.72,0,1)'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
<div><Label>Personal Note</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:700,color:C.t0,marginTop:4}}>{exerciseName}</div></div>
<button onClick={onClose} style={{background:'none',border:'none',color:C.t2,fontSize:22,cursor:'pointer'}}>×</button>
</div>
<textarea
value={note} onChange={e=>setNote(e.target.value)}
placeholder={"e.g. Keep elbows tucked on descent. Pause 1s at chest. Drive through heels."}
rows={4}
style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:10,padding:'12px 14px',fontFamily:"'Syne',sans-serif",fontSize:14,color:C.t0,width:'100%',outline:'none',lineHeight:1.6,marginBottom:16}}
/>
<div style={{display:'flex',gap:10}}>
<Btn onClick={onClose} variant="ghost" small>Cancel</Btn>
<Btn onClick={save} small>Save Note</Btn>
</div>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// EXERCISE LIBRARY PANEL
// ═══════════════════════════════════════════════════
function ExerciseLibraryPanel({session,histories,onAdd,onClose}){
const [search,setSearch]=useState('');
const [filter,setFilter]=useState('all'); // all | compound | accessory | isolation | favourites
const [favourites,setFavourites]=useState(DB.getFavourites());

const currentIds=new Set(session.exercises.map(e=>e.id));

// Determine session muscle focus from existing exercises
const sessionMuscles=new Set(session.exercises.flatMap(e=>EX[e.id]?.muscles||[]));

// Score relevance — exercises sharing muscles with session score higher
const score=(id)=>{
const ex=EX[id];
if(!ex)return 0;
const overlap=ex.muscles.filter(m=>sessionMuscles.has(m)).length;
const isFav=favourites.includes(id)?2:0;
return overlap*3+isFav;
};

const filtered=Object.entries(EX)
.filter(([id])=>!currentIds.has(id))
.filter(([id,ex])=>{
if(filter==='favourites')return favourites.includes(id);
if(filter!=='all')return ex.cat===filter;
return true;
})
.filter(([id,ex])=>!search||ex.name.toLowerCase().includes(search.toLowerCase())||ex.muscles.join(' ').toLowerCase().includes(search.toLowerCase()))
.sort(([aId],[bId])=>score(bId)-score(aId));

const toggleFav=(id)=>{setFavourites(DB.toggleFavourite(id));};

return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',maxHeight:'88vh',display:'flex',flexDirection:'column',animation:'slideUpFull 0.35s cubic-bezier(.32,.72,0,1)'}}>
{/* Header */}
<div style={{padding:'20px 20px 12px',flexShrink:0,borderBottom:`1px solid ${C.border}`}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
<div><Label>Add Exercise</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700,color:C.t0,marginTop:4}}>Exercise Library</div></div>
<button onClick={onClose} style={{background:'none',border:'none',color:C.t2,fontSize:22,cursor:'pointer'}}>×</button>
</div>
{/* Search */}
<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or muscle..." style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:10,padding:'10px 14px',fontFamily:"'Syne',sans-serif",fontSize:14,color:C.t0,width:'100%',outline:'none',marginBottom:10}}/>
{/* Filter tabs */}
<div style={{display:'flex',gap:6,overflowX:'auto',scrollbarWidth:'none'}}>
{[{id:'all',label:'All'},{id:'favourites',label:'⭐ Saved'},{id:'compound',label:'Compound'},{id:'accessory',label:'Accessory'},{id:'isolation',label:'Isolation'}].map(({id,label})=>(
<button key={id} onClick={()=>setFilter(id)} style={{background:filter===id?C.green+'20':C.bg2,border:`1px solid ${filter===id?C.green+'55':C.border}`,borderRadius:8,padding:'6px 12px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:filter===id?C.green:C.t2,whiteSpace:'nowrap',flexShrink:0}}>{label}</button>
))}
</div>
</div>

    {/* List */}
    <div style={{overflowY:'auto',padding:'10px 16px 24px',flex:1}}>
      {filtered.length===0&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:'30px 0'}}>No exercises match this filter</div>}
      {filtered.map(([id,ex])=>{
        const h=histories[id]||{};
        const sug=Engine.suggestWeight(h,ex.cat);
        const isFav=favourites.includes(id);
        const isRelevant=ex.muscles.some(m=>sessionMuscles.has(m));
        return(
          <div key={id} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 12px',background:C.bg2,borderRadius:12,marginBottom:8,border:`1px solid ${isRelevant?C.green+'22':C.border}`}}>
            <div style={{flex:1}}>
              <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:3}}>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:C.t0}}>{ex.name}</div>
                {isRelevant&&<div style={{width:6,height:6,borderRadius:'50%',background:C.green,flexShrink:0}}/>}
              </div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2}}>{ex.muscles.join(' · ')} · {ex.cat}</div>
              {(sug||h.lastWeight)&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.green,marginTop:3}}>{sug||h.lastWeight}kg suggested</div>}
            </div>
            <button onClick={()=>toggleFav(id)} style={{background:'none',border:'none',cursor:'pointer',fontSize:16,opacity:isFav?1:0.3,padding:'4px',flexShrink:0}}>{isFav?'⭐':'☆'}</button>
            <button onClick={()=>{onAdd(id);}} style={{background:C.green,border:'none',borderRadius:8,padding:'8px 14px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:600,color:C.bg0,flexShrink:0}}>+ Add</button>
          </div>
        );
      })}
    </div>
  </div>
</div>

);
}

// ═══════════════════════════════════════════════════
// WORKOUT SCREEN
// ═══════════════════════════════════════════════════
function WorkoutScreen({whoop}){
const [phase,setPhase]=useState('idle');
const [session,setSession]=useState(null);
const [exIdx,setExIdx]=useState(0);
const [setIdx,setSetIdx]=useState(0);
const [loggedSets,setLoggedSets]=useState({});
const [hist,setHist]=useState({});
const [restSecs,setRestSecs]=useState(120);
const [progressionNote,setProgressionNote]=useState(null);
const [betweenSetNote,setBetweenSetNote]=useState(null);
const [pr,setPR]=useState(null);
const [showRPE,setShowRPE]=useState(false);
const [showTechnique,setShowTechnique]=useState(false);
const [showShare,setShowShare]=useState(false);
const [sessionRecord,setSessionRecord]=useState(null);
const [showRating,setShowRating]=useState(false);
const [showLibrary,setShowLibrary]=useState(false);
const [noteExercise,setNoteExercise]=useState(null); // {id,name}
const [editMode,setEditMode]=useState(false);
const [supersetTarget,setSupersetTarget]=useState(null);
const startRef=useRef(null);
const loggedSetsRef=useRef({});
const t=tier(whoop.recovery);
const SESSION_KEY='active_workout';

// Keep ref in sync so completeSess always reads latest (avoids stale closure)
useEffect(()=>{loggedSetsRef.current=loggedSets;},[loggedSets]);

useEffect(()=>{
if((phase==='overview'||phase==='active')&&session){
DB.set(SESSION_KEY,{phase,session,exIdx,setIdx,loggedSets,hist,startTime:startRef.current});
}
if(phase==='idle')DB.set(SESSION_KEY,null);
},[phase,exIdx,setIdx,loggedSets,session,hist]);

const SAFE_PHASES=['overview','active'];
useEffect(()=>{
const saved=DB.get(SESSION_KEY);
if(saved?.session&&saved?.phase&&saved.phase!=='complete'){
setSession(saved.session);
setPhase(SAFE_PHASES.includes(saved.phase)?saved.phase:'active');
setExIdx(saved.exIdx||0);
setSetIdx(saved.setIdx||0);
setLoggedSets(saved.loggedSets||{});
setHist(saved.hist||{});
startRef.current=saved.startTime||Date.now();
}
},[]);

const swapEx=(atIdx,newId)=>setSession(prev=>{const exs=[...prev.exercises];exs[atIdx]={...EX[newId],id:newId,targetSets:exs[atIdx].targetSets,targetReps:exs[atIdx].targetReps,targetRPE:exs[atIdx].targetRPE,suggestedWeight:Engine.suggestWeight(hist[newId]||{},EX[newId].cat,exs[atIdx].targetReps||EX[newId].reps)||EX[newId].def};return{...prev,exercises:exs};});

const removeEx=(atIdx)=>setSession(prev=>({...prev,exercises:prev.exercises.filter((_,i)=>i!==atIdx)}));

const addEx=(id)=>{
const ex=EX[id];if(!ex)return;
const h=hist[id]||{};
const newEx={...ex,id,targetSets:ex.cat==='compound'?4:3,targetReps:ex.reps,targetRPE:ex.rpe,suggestedWeight:Engine.suggestWeight(h,ex.cat,ex.reps)||ex.def,coachNote:null};
setSession(prev=>{
const exs=[...prev.exercises];
// Insert after last compound, before first isolation
const insertAt=ex.cat==='compound'
?exs.filter(e=>e.cat==='compound').length
:ex.cat==='isolation'?exs.length:exs.filter(e=>e.cat!=='isolation').length;
exs.splice(insertAt,0,newEx);
return{...prev,exercises:exs};
});
if(!hist[id])setHist(p=>({...p,[id]:DB.getEx(id)}));
setShowLibrary(false);
};

const adjustSets=(atIdx,delta)=>setSession(prev=>{
const exs=[...prev.exercises];
const cur=exs[atIdx].targetSets||4;
exs[atIdx]={...exs[atIdx],targetSets:Math.max(1,Math.min(8,cur+delta))};
return{...prev,exercises:exs};
});

const generate=async()=>{
setPhase('generating');
try{
const prevSess=DB.getSessions(14);
const wv=weekVol(prevSess);
const histories={};Object.keys(EX).forEach(id=>{histories[id]=DB.getEx(id);});

// ── Volume debt sorted highest first ──
const debt=Object.entries(MUSCLE_TARGETS)
.map(([m,target])=>({m,done:wv[m]||0,target,debt:target-(wv[m]||0)}))
.sort((a,b)=>b.debt-a.debt);
const volCtx=debt.map(d=>`${d.m}:${d.done}/${d.target}(debt:${d.debt})`).join(', ');

// ── Last session ──
const lastSession=DB.getSessions(1)[0];
const lastExIds=lastSession?.exercises?.map(e=>e.id)||[];
const lastLabel=lastSession?.sessionLabel||'none';
const daysSinceLast=lastSession?.completedAt?Math.round((Date.now()-new Date(lastSession.completedAt).getTime())/86400000):null;

// ── Active goals ──
const activeGoals=DB.getGoals().filter(g=>g.status!=='paused').sort((a,b)=>a.priority-b.priority);
const p1Ids=activeGoals.filter(g=>g.priority===1&&g.exerciseId).map(g=>g.exerciseId);
const goalCtx=activeGoals.map(g=>{
const h=g.exerciseId?histories[g.exerciseId]:{};
const chain=g.exerciseId?GOAL_EXERCISE_CHAINS[g.exerciseId]:null;
return `P${g.priority} "${g.title}" → primary:${g.exerciseId||'n/a'} target:${g.targetValue}${g.unit} current:${h.bestE1RM?Math.round(h.bestE1RM)+'kg e1RM':h.lastWeight?h.lastWeight+'kg':'not logged'}${g.gated?` [GATED: ${g.gateLabel}]`:''} accessories:[${chain?.accessories?.slice(0,4).join(',')||''}]`;
}).join('\n');

// ── Candidate exercises: exclude last session, pick debt muscles ──
const debtMuscles=debt.filter(d=>d.debt>0).map(d=>d.m);
const candidates=Object.entries(EX)
.filter(([id,ex])=>{
if(p1Ids.includes(id))return false;
if(lastExIds.includes(id))return false;
if(ex.cat==='compound')return true;
return ex.muscles?.some(m=>debtMuscles.includes(m));
})
.map(([id])=>id);

const exCtx=[...p1Ids,...candidates].map(id=>{
const h=histories[id]||{};
const sug=Engine.suggestWeight(h,EX[id]?.cat,EX[id]?.reps);
return`${id}: last=${h.lastWeight||EX[id]?.def}kg rpe=${h.lastRPE||'?'} suggest=${sug||h.lastWeight||EX[id]?.def}kg`;
}).join('\n');

const apiRes=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':API_KEY,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1600,messages:[{role:'user',content:`Elite S&C coach. Generate a personalised workout session.

ATHLETE: Advanced, recomp, 84kg ~20% BF
WHOOP: Recovery ${whoop.recovery}/100 (${t.label}), HRV ${whoop.hrv}ms, Sleep ${whoop.sleepHours}h
LAST SESSION: "${lastLabel}" ${daysSinceLast!==null?daysSinceLast+' days ago':''} — exercises used: ${lastExIds.join(', ')||'none'}
WEEKLY VOLUME (done/target/debt): ${volCtx}
EQUIPMENT: Barbell, rack, dumbbells, cable machine, pull-up bar

ACTIVE GOALS:
${goalCtx}

CANDIDATE EXERCISES ONLY — you MUST choose from this list (pre-filtered to avoid repeats and hit muscle debt):
${exCtx}

STRICT RULES:
1. MUST include these P1 goal exercises — non-negotiable: ${p1Ids.join(', ')||'none'}
2. DO NOT use any of these exercises from the last session: ${lastExIds.join(', ')||'none'}
3. Remaining 3-4 slots MUST target the highest-debt muscles: ${debtMuscles.slice(0,4).join(', ')||'balanced'}
4. ${t.label==='RED'?'DELOAD: 70% of suggested weights, drop 1 set per exercise':'FULL intensity'}
5. 5-7 exercises total, compounds first, accessories after
6. Superset pairs where applicable: tricep_pushdown+cable_curl, face_pull+lateral_raise
7. All exercise IDs must come from: ${Object.keys(EX).join(', ')}

Return ONLY JSON (no markdown):
{"sessionLabel":"Push|Pull|Legs|Upper|Lower|Full Body","summary":"one sentence — mention which muscle groups are the focus today and why","exercises":[{"id":"exact_id","targetSets":4,"targetReps":5,"suggestedWeight":82.5,"targetRPE":8,"coachNote":"one specific cue","goalTag":"goal title or null"}]}`}]})});

const data=await apiRes.json();
const raw=data.content.find(b=>b.type==='text')?.text||'{}';
const parsed=JSON.parse(raw.replace(/```json|```/g,'').trim());
const enriched={...parsed,exercises:parsed.exercises.map(e=>({...EX[e.id],...e}))};
// Apply deload in code — don't rely on Claude to reduce sets
const finalSession=t.label==='RED'
?{...enriched,_deload:true,exercises:enriched.exercises.map(e=>({...e,targetSets:Math.max(1,(e.targetSets||4)-1),suggestedWeight:Math.round(((e.suggestedWeight||e.def||20)*0.7)*2)/2}))}
:enriched;
setHist(histories);setSession(finalSession);startRef.current=Date.now();setPhase('overview');

}catch(err){
console.error(err);
// Fallback: also avoids last session exercises
const activeGoals=DB.getGoals().filter(g=>g.status!=='paused');
const p1Ex=activeGoals.filter(g=>g.priority===1&&g.exerciseId).map(g=>g.exerciseId).filter(id=>EX[id]);
const lastSess=DB.getSessions(1)[0];
const lastExIdsFb=lastSess?.exercises?.map(e=>e.id)||[];
const wv=weekVol(DB.getSessions(14));
const debtMusclesFb=Object.entries(MUSCLE_TARGETS)
.map(([m,tgt])=>({m,debt:tgt-(wv[m]||0)}))
.filter(d=>d.debt>0).sort((a,b)=>b.debt-a.debt).map(d=>d.m);
const histories={};Object.keys(EX).forEach(id=>{histories[id]=DB.getEx(id);});
const accessories=Object.entries(EX)
.filter(([id,ex])=>!p1Ex.includes(id)&&!lastExIdsFb.includes(id)&&ex.muscles?.some(m=>debtMusclesFb.includes(m)))
.slice(0,4).map(([id])=>id);
const fallbackIds=[...(p1Ex.length?p1Ex:['bench_press']),...accessories].slice(0,6);
const fbBase={
sessionLabel:'Session',
summary:`Targeting ${debtMusclesFb.slice(0,3).join(', ')||'general training'} — highest volume debt this week.`,
exercises:fallbackIds.map(id=>({...EX[id],id,suggestedWeight:Engine.suggestWeight(histories[id],EX[id].cat,EX[id].reps)||EX[id].def,targetSets:4,targetReps:EX[id].reps,targetRPE:EX[id].rpe}))
};
const fb=t.label==='RED'
?{...fbBase,_deload:true,exercises:fbBase.exercises.map(e=>({...e,targetSets:Math.max(1,(e.targetSets||4)-1),suggestedWeight:Math.round(((e.suggestedWeight||e.def||20)*0.7)*2)/2}))}
:fbBase;
setHist(histories);setSession(fb);startRef.current=Date.now();setPhase('overview');
}
};

const handleLogSet=(setData)=>{
const ex=session.exercises[exIdx];
setLoggedSets(prev=>({...prev,[`${exIdx}-${setIdx}`]:{...setData,exerciseId:ex.id,exerciseName:ex.name}}));
const h=hist[ex.id]||{};const e1=Engine.e1rm(setData.weight,setData.reps);
const isPR=e1>(h.bestE1RM||0);
const upd={...h,id:ex.id,lastWeight:setData.weight,lastRPE:setData.rpe,lastReps:setData.reps,bestWeight:Math.max(setData.weight,h.bestWeight||0),bestE1RM:Math.max(e1,h.bestE1RM||0),e1rmHistory:[...(h.e1rmHistory||[]).slice(-11),{value:e1,date:new Date().toISOString()}],sessionCount:(h.sessionCount||0)+1,plateau:Engine.plateau([...(h.e1rmHistory||[]).slice(-2),{value:e1}])};
DB.saveEx(ex.id,upd);setHist(p=>({...p,[ex.id]:upd}));
if(isPR)setPR({exerciseName:ex.name,e1rm:e1,weight:setData.weight,reps:setData.reps});
const pNote=Engine.progressNote(setData.rpe);setProgressionNote(pNote);
const cNote=Engine.betweenSetCoach(setData,setIdx+1,ex.targetSets,ex.name);setBetweenSetNote(cNote);
setRestSecs(Engine.rest(ex.cat,setData.rpe,whoop.recovery));
const supersetPartnerId=ex.superset||ex.supersetWith;
const partnerIdx=session.exercises.findIndex((e,i)=>i!==exIdx&&(e.id===supersetPartnerId||e.superset===ex.id));
const last=setIdx>=ex.targetSets-1,lastEx=exIdx>=session.exercises.length-1;
if(supersetPartnerId&&partnerIdx!==-1&&!loggedSets[`${partnerIdx}-${setIdx}`]){
setSupersetTarget({partnerIdx,setIdx});setPhase('superset_partner');
}else{
setSupersetTarget(null);setPhase(last&&lastEx?'resting_final':'resting');
}
};

const handleRestDone=()=>{
if(phase==='resting_final'){completeSess();return;}
const ex=session.exercises[exIdx];
if(setIdx>=ex.targetSets-1){setExIdx(i=>i+1);setSetIdx(0);}else{setSetIdx(i=>i+1);}
setPhase('active');
};

const completeSess=()=>{
const dur=Math.round((Date.now()-(startRef.current||Date.now()))/60000);
const ls=loggedSetsRef.current; // always latest, avoids stale closure
const all=Object.values(ls);
const rec={sessionLabel:session.sessionLabel,summary:session.summary,completedAt:new Date().toISOString(),durationMin:dur,totalSets:all.length,totalVolume:all.reduce((a,s)=>a+(s.weight||0)*(s.reps||0),0),whoopRecovery:whoop.recovery,exercises:session.exercises.map((ex,i)=>({id:ex.id,name:ex.name,completedSets:Object.keys(ls).filter(k=>k.startsWith(`${i}-`)).length,sets:Object.entries(ls).filter(([k])=>k.startsWith(`${i}-`)).map(([,v])=>v)}))};
DB.saveSess(rec);setSessionRecord(rec);setSession(p=>({...p,_record:rec}));setPhase('rating');
};

const reset=()=>{DB.set(SESSION_KEY,null);setPhase('idle');setSession(null);setExIdx(0);setSetIdx(0);setLoggedSets({});setHist({});setSessionRecord(null);};

if(phase==='idle')return(
<div style={{padding:'28px 20px 100px',animation:'fadeIn 0.3s ease'}}>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:30,fontWeight:800,color:C.t0,marginBottom:16,letterSpacing:'-0.02em'}}>Train</div>
{(()=>{const saved=DB.get(SESSION_KEY);if(!saved?.session)return null;return(
<div style={{background:C.amber+'14',border:`1px solid ${C.amber}44`,borderRadius:12,padding:'14px 16px',marginBottom:12}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.amber,letterSpacing:'0.1em',marginBottom:6}}>IN PROGRESS</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:600,color:C.t0,marginBottom:4}}>{saved.session.sessionLabel} — Resume?</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.t1,marginBottom:12}}>Exercise {(saved.exIdx||0)+1} of {saved.session.exercises?.length} · Set {(saved.setIdx||0)+1}</div>
<div style={{display:'flex',gap:8}}>
<Btn onClick={()=>{DB.set(SESSION_KEY,null);window.location.reload();}} variant="ghost" small>Discard</Btn>
<Btn onClick={()=>{const s=DB.get(SESSION_KEY);const sp=SAFE_PHASES.includes(s.phase)?s.phase:'active';setSession(s.session);setPhase(sp);setExIdx(s.exIdx||0);setSetIdx(s.setIdx||0);setLoggedSets(s.loggedSets||{});setHist(s.hist||{});startRef.current=s.startTime||Date.now();}} variant="amber" small>Resume Session →</Btn>
</div>
</div>
);})()}
<Card glow={t.color} style={{marginBottom:12}}>
<div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
<div style={{width:10,height:10,borderRadius:'50%',background:t.color,boxShadow:`0 0 10px ${t.color}`,animation:'glow 2s ease infinite'}}/>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:15,color:t.color,fontWeight:600}}>Recovery {whoop.recovery} — {t.label}</div>
</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,lineHeight:1.6}}>{t.msg}</div>
</Card>
<Btn onClick={generate}>Generate Session with AI Coach →</Btn>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,textAlign:'center',marginTop:10,lineHeight:1.8}}>Reads WHOOP · history · volume debt · progression · injury flags</div>
</div>
);

if(phase==='generating')return(
<div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'70vh',gap:20,padding:'0 40px'}}>
<div style={{position:'relative'}}>
<Spinner size={48}/>
<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center'}}>
<div style={{fontSize:16}}>⚡</div>
</div>
</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:C.t0,letterSpacing:'-0.01em'}}>Building your session</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,textAlign:'center',lineHeight:2,letterSpacing:'0.08em'}}>
WHOOP DATA · TRAINING HISTORY<br/>VOLUME DEBT · PROGRESSIVE OVERLOAD
</div>
</div>
);

if(phase==='overview')return(
<div style={{padding:'24px 20px 100px',animation:'slideUp 0.3s ease'}}>
{showLibrary&&<ExerciseLibraryPanel session={session} histories={hist} onAdd={addEx} onClose={()=>setShowLibrary(false)}/>}
{noteExercise&&<ExerciseNoteModal exerciseId={noteExercise.id} exerciseName={noteExercise.name} onClose={()=>setNoteExercise(null)}/>}

  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
    <div><Label>{session.sessionLabel}</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4}}>Today's Session</div></div>
    <div style={{display:'flex',gap:8,alignItems:'center'}}>
      <Pill color={t.color}>{whoop.recovery}</Pill>
    </div>
  </div>

  <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,lineHeight:1.6,marginBottom:14,padding:'12px 14px',background:C.bg2,borderRadius:10}}>{session.summary}</div>

  {session._deload&&<div style={{background:C.red+'18',border:`1px solid ${C.red}55`,borderRadius:10,padding:'10px 14px',marginBottom:14,display:'flex',alignItems:'flex-start',gap:10}}>
    <div style={{fontSize:18,lineHeight:1}}>⚠️</div>
    <div>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.red,letterSpacing:'0.1em',marginBottom:3}}>DELOAD SESSION</div>
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.t1,lineHeight:1.5}}>Recovery is RED ({whoop.recovery}%). Weights reduced to 70% · −1 set per exercise to protect recovery.</div>
    </div>
  </div>}

  {/* Edit mode toggle */}
  <div style={{display:'flex',gap:8,marginBottom:14}}>
    <button onClick={()=>setEditMode(e=>!e)} style={{background:editMode?C.amber+'20':'transparent',border:`1px solid ${editMode?C.amber+'55':C.border}`,borderRadius:8,padding:'7px 14px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:editMode?C.amber:C.t2}}>
      {editMode?'✓ Done Editing':'✏️ Edit Session'}
    </button>
    {editMode&&<button onClick={()=>setShowLibrary(true)} style={{background:C.green+'18',border:`1px solid ${C.green}44`,borderRadius:8,padding:'7px 14px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.green}}>+ Add Exercise</button>}
  </div>

  <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:20}}>
    {session.exercises.map((ex,i)=>{
      const h=hist[ex.id]||{};
      const sug=ex.suggestedWeight||Engine.suggestWeight(h,ex.cat,ex.targetReps||ex.reps)||ex.def;
      const supersetPair=ex.superset||ex.supersetWith;
      const personalNote=DB.getExNote(ex.id);
      return(
        <div key={`${i}-${ex.id}`} style={{background:C.bg2,border:`1px solid ${editMode?C.amber+'33':supersetPair?C.purple+'44':C.border}`,borderRadius:12,padding:'12px 14px',transition:'border-color 0.2s'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
            <div style={{flex:1}}>
              <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:4}}>
                {ex.goal&&<Pill color={C.green} small>{ex.goal}</Pill>}
                {ex.goalTag&&!ex.goal&&<Pill color={C.green} small>{ex.goalTag}</Pill>}
                {h.plateau&&<Pill color={C.amber} small>plateau</Pill>}
                {supersetPair&&<Pill color={C.purple} small>superset ⇄</Pill>}
              </div>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:600,color:C.t0}}>{ex.name}</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>{ex.muscles?.join(' · ')}</div>
              {supersetPair&&EX[supersetPair]&&<div style={{fontFamily:"'Syne',sans-serif",fontSize:11,color:C.purple,marginTop:4}}>Pair with: {EX[supersetPair].name}</div>}
              {h.plateau&&<div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.amber,marginTop:6,lineHeight:1.5}}>💡 {Engine.plateauNote(ex.id)}</div>}
              {personalNote&&!editMode&&<div style={{fontFamily:"'Syne',sans-serif",fontSize:11,color:C.blue,marginTop:6,padding:'6px 10px',background:C.blue+'14',borderRadius:6,lineHeight:1.5}}>📝 {personalNote}</div>}
            </div>
            <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:6,marginLeft:10,flexShrink:0}}>
              {editMode?(
                /* EDIT MODE: set adjuster + remove + note */
                <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:6}}>
                  {/* Set count adjuster */}
                  <div style={{display:'flex',alignItems:'center',gap:6}}>
                    <button onClick={()=>adjustSets(i,-1)} style={{background:C.bg3,border:`1px solid ${C.border}`,borderRadius:6,width:28,height:28,cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:14,color:C.t0,display:'flex',alignItems:'center',justifyContent:'center'}}>−</button>
                    <div style={{textAlign:'center',minWidth:40}}>
                      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:14,color:C.amber}}>{ex.targetSets||4}</div>
                      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2}}>sets</div>
                    </div>
                    <button onClick={()=>adjustSets(i,1)} style={{background:C.bg3,border:`1px solid ${C.border}`,borderRadius:6,width:28,height:28,cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:14,color:C.t0,display:'flex',alignItems:'center',justifyContent:'center'}}>+</button>
                  </div>
                  <button onClick={()=>setNoteExercise({id:ex.id,name:ex.name})} style={{background:C.blue+'18',border:`1px solid ${C.blue}44`,borderRadius:6,padding:'4px 10px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.blue}}>
                    {DB.getExNote(ex.id)?'✏️ note':'+ note'}
                  </button>
                  <button onClick={()=>removeEx(i)} style={{background:C.red+'18',border:`1px solid ${C.red}44`,borderRadius:6,padding:'4px 10px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.red}}>remove</button>
                </div>
              ):(
                /* NORMAL MODE: weight + swap */
                <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:8}}>
                  <div style={{textAlign:'right'}}>
                    <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,color:C.green}}>{sug}kg</div>
                    <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2}}>{ex.targetSets||4}×{ex.targetReps||ex.reps} @{ex.targetRPE||ex.rpe}</div>
                    {h.lastWeight&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>last: {h.lastWeight}kg</div>}
                  </div>
                  <ExerciseSwapper exerciseId={ex.id} histories={hist} onSwap={newId=>swapEx(i,newId)}/>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    })}
  </div>

  {/* Exercise count + summary */}
  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,textAlign:'center',marginBottom:14}}>
    {session.exercises.length} exercises · est. {session.exercises.reduce((a,e)=>{const sets=e.targetSets||4;const rest=Engine.rest(e.cat,e.targetRPE||8,whoop.recovery);return a+(sets*((e.targetReps||5)*4+rest));},0)/60|0} min
  </div>

  <Btn onClick={()=>setPhase('warmup')}>View Warm-Up & Start →</Btn>
  <Btn onClick={()=>setPhase('active')} variant="ghost" style={{marginTop:8}}>Skip to Working Sets</Btn>
</div>

);

if(phase==='warmup')return<WarmupScreen exercises={session.exercises} onComplete={()=>setPhase('active')}/>;

if(phase==='superset_partner'&&supersetTarget){
const{partnerIdx,setIdx:sIdx}=supersetTarget;
const partnerEx=session.exercises[partnerIdx];
const partnerHist=hist[partnerEx?.id]||{};
if(!partnerEx){setPhase('resting');return null;}
const lastSet=sIdx>=session.exercises[exIdx].targetSets-1;
const lastEx=exIdx>=session.exercises.length-1;
return(
<div style={{animation:'fadeIn 0.2s ease'}}>
{showRPE&&<RPEModal onClose={()=>setShowRPE(false)}/>}
{showTechnique&&<TechniquePanel exerciseId={partnerEx.id} exerciseName={partnerEx.name} onClose={()=>setShowTechnique(false)}/>}
<div style={{padding:'16px 18px 12px'}}>
<div style={{background:C.purple+'14',border:`1px solid ${C.purple}44`,borderRadius:10,padding:'10px 14px',marginBottom:12}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.purple,letterSpacing:'0.1em',marginBottom:3}}>SUPERSET — NO REST</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1}}>Complete this set immediately, then rest</div>
</div>
</div>
<div style={{padding:'0 18px 10px'}}>
<Card glow={C.purple}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
<div>
<Pill color={C.purple} small>superset pair</Pill>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700,color:C.t0,marginTop:8}}>{partnerEx.name}</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:3}}>{partnerEx.muscles?.join(' · ')}</div>
</div>
<div style={{textAlign:'right'}}>
<Label>Set</Label>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:28,color:C.t0,lineHeight:1}}>{sIdx+1}<span style={{fontSize:14,color:C.t2}}>/{partnerEx.targetSets||4}</span></div>
</div>
</div>
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
{[{l:'Suggested',v:`${partnerEx.suggestedWeight||Engine.suggestWeight(partnerHist,partnerEx.cat,partnerEx.targetReps)||partnerEx.def}kg`,c:C.green},{l:'Target Reps',v:partnerEx.targetReps||partnerEx.reps,c:C.t0},{l:'Target RPE',v:partnerEx.targetRPE||partnerEx.rpe,c:C.amber}].map(({l,v,c})=>(
<div key={l} style={{background:C.bg0,borderRadius:8,padding:'8px 6px',textAlign:'center'}}><Label>{l}</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,color:c,marginTop:4}}>{v}</div></div>
))}
</div>
{partnerHist.lastWeight&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:8}}>Last: {partnerHist.lastWeight}kg × {partnerHist.lastReps} @ RPE {partnerHist.lastRPE}</div>}
</Card>
{partnerEx.coachNote&&<div style={{background:C.blue+'10',border:`1px solid ${C.blue}28`,borderRadius:10,padding:'10px 14px',margin:'10px 0'}}>
<Label color={C.blue}>Coach</Label>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,marginTop:4,lineHeight:1.5}}>{partnerEx.coachNote}</div>
</div>}
</div>
<SetLogger
exercise={partnerEx}
history={partnerHist}
setNum={sIdx+1}
totalSets={partnerEx.targetSets||4}
onLog={(setData)=>{
setLoggedSets(prev=>({...prev,[`${partnerIdx}-${sIdx}`]:{...setData,exerciseId:partnerEx.id,exerciseName:partnerEx.name}}));
const h2=hist[partnerEx.id]||{};
const e1b=Engine.e1rm(setData.weight,setData.reps);
const upd2={...h2,id:partnerEx.id,lastWeight:setData.weight,lastRPE:setData.rpe,lastReps:setData.reps,bestWeight:Math.max(setData.weight,h2.bestWeight||0),bestE1RM:Math.max(e1b,h2.bestE1RM||0),e1rmHistory:[...(h2.e1rmHistory||[]).slice(-11),{value:e1b,date:new Date().toISOString()}],sessionCount:(h2.sessionCount||0)+1};
DB.saveEx(partnerEx.id,upd2);setHist(p=>({...p,[partnerEx.id]:upd2}));
setSupersetTarget(null);
setPhase(lastSet&&lastEx?'resting_final':'resting');
}}
onShowRPE={()=>setShowRPE(true)}
onShowTechnique={()=>setShowTechnique(true)}
/>
</div>
);}

if(phase==='resting'||phase==='resting_final'){
const ex=session.exercises[exIdx];
const nextEx=setIdx>=ex.targetSets-1?session.exercises[exIdx+1]:ex;
const nextSet=setIdx>=ex.targetSets-1?1:setIdx+2;
return(
<div style={{padding:'20px 0 100px'}}>
{pr&&<PRCelebration pr={pr} onDismiss={()=>setPR(null)}/>}
<RestTimer totalSeconds={restSecs} exerciseName={ex?.name||''} progressionNote={progressionNote} coachNote={betweenSetNote} onDone={handleRestDone} onSkip={handleRestDone}/>
{nextEx&&<div style={{padding:'0 18px'}}><Card><Label color={C.t2}>Up Next</Label><div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:600,color:C.t0,marginTop:6}}>{nextEx.name} — Set {nextSet}</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:C.t2,marginTop:4}}>{nextEx.suggestedWeight||nextEx.def}kg × {nextEx.targetReps||nextEx.reps} @ RPE {nextEx.targetRPE||nextEx.rpe}</div>{nextEx.superset&&EX[nextEx.superset]&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.purple,marginTop:4}}>⇄ Superset with {EX[nextEx.superset].name}</div>}</Card></div>}
</div>
);
}

if(phase==='rating')return<SessionRating sessionRecord={sessionRecord} onComplete={()=>setPhase('complete')}/>;

if(phase==='complete'){
const rec=sessionRecord||session._record;
return(
<div style={{padding:'28px 20px 100px',animation:'slideUp 0.4s ease'}}>
<div style={{textAlign:'center',marginBottom:24}}>
<div style={{fontSize:52,marginBottom:10}}>🏁</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:32,fontWeight:800,color:C.green,letterSpacing:'-0.02em'}}>Session Complete</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2,marginTop:6,letterSpacing:'0.12em'}}>{session.sessionLabel?.toUpperCase()} · SAVED</div>
</div>
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginBottom:16}}>
{[{l:'Sets',v:rec?.totalSets||0},{l:'Volume',v:`${Math.round((rec?.totalVolume||0)/1000)}k`,u:'kg'},{l:'Duration',v:rec?.durationMin||0,u:'min'}].map(({l,v,u})=>(
<Card key={l} style={{textAlign:'center',padding:'14px 8px'}}><Label>{l}</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:22,color:C.green,marginTop:6}}>{v}<span style={{fontSize:10,color:C.t2}}>{u||''}</span></div></Card>
))}
</div>
<div style={{display:'flex',gap:10,marginBottom:14}}>
<Btn onClick={()=>setShowShare(true)} variant="ghost" style={{fontSize:13}}>📤 Share</Btn>
<Btn onClick={reset} style={{fontSize:13}}>Done</Btn>
</div>
{showShare&&rec&&<ShareSession session={rec} onClose={()=>setShowShare(false)}/>}
</div>
);
}

const ex=session.exercises[exIdx];
if(!ex)return null;
const exHistory=hist[ex.id]||{};
const completedThisEx=Object.keys(loggedSets).filter(k=>k.startsWith(`${exIdx}-`)).length;
const progressPct=((exIdx+completedThisEx/ex.targetSets)/session.exercises.length)*100;

return(
<div style={{animation:'fadeIn 0.2s ease'}}>
{pr&&<PRCelebration pr={pr} onDismiss={()=>setPR(null)}/>}
{showRPE&&<RPEModal onClose={()=>setShowRPE(false)}/>}
{showTechnique&&<TechniquePanel exerciseId={ex.id} exerciseName={ex.name} onClose={()=>setShowTechnique(false)}/>}
{noteExercise&&<ExerciseNoteModal exerciseId={noteExercise.id} exerciseName={noteExercise.name} onClose={()=>setNoteExercise(null)}/>}
<div style={{padding:'16px 18px 0'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}><Label>{session.sessionLabel}</Label><Pill color={t.color}>{whoop.recovery}</Pill></div>
<div style={{height:2,background:C.bg3,borderRadius:1,overflow:'hidden',marginBottom:12}}><div style={{height:'100%',width:`${progressPct}%`,background:`linear-gradient(90deg,${C.green},${C.blue})`,transition:'width 0.4s ease',borderRadius:1,boxShadow:`0 0 8px ${C.green}88`}}/></div>
<div style={{display:'flex',gap:6,overflowX:'auto',paddingBottom:10,scrollbarWidth:'none'}}>
{session.exercises.map((e,i)=><div key={i} style={{background:i===exIdx?C.green+'20':i<exIdx?C.bg3:C.bg2,border:`1px solid ${i===exIdx?C.green+'55':C.border}`,borderRadius:6,padding:'4px 10px',flexShrink:0}}><span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:i===exIdx?C.green:C.t2}}>{i<exIdx?'✓ ':''}{e.name.split(' ').slice(-1)[0]}</span></div>)}
</div>
</div>
<div style={{padding:'0 18px 10px'}}>
<Card glow={ex.goal?C.green:ex.superset?C.purple:null}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
<div style={{flex:1}}>
<div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:ex.goal||ex.superset?8:0}}>
{ex.goal&&<Pill color={C.green}>{ex.goal}</Pill>}
{ex.superset&&<Pill color={C.purple} small>superset ⇄</Pill>}
</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:21,fontWeight:800,color:C.t0,letterSpacing:'-0.01em'}}>{ex.name}</div>
<div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:4}}>
{ex.muscles?.map(m=><span key={m} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:MUSCLE_COLORS[m]||C.t2,background:(MUSCLE_COLORS[m]||C.t2)+'14',borderRadius:10,padding:'2px 7px',letterSpacing:'0.06em'}}>{m}</span>)}
</div>
</div>
<div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:8}}>
<div style={{textAlign:'right'}}>
<Label>Set</Label>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:28,color:C.t0,lineHeight:1}}>{setIdx+1}<span style={{fontSize:14,color:C.t2}}>/{ex.targetSets}</span></div>
</div>
<ExerciseSwapper exerciseId={ex.id} histories={hist} onSwap={newId=>swapEx(exIdx,newId)}/>
</div>
</div>
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
{[{l:'Suggested',v:`${ex.suggestedWeight||ex.def}kg`,c:C.green},{l:'Target Reps',v:ex.targetReps||ex.reps,c:C.t0},{l:'Target RPE',v:ex.targetRPE||ex.rpe,c:C.amber}].map(({l,v,c})=>(
<div key={l} style={{background:C.bg0,borderRadius:8,padding:'8px 6px',textAlign:'center'}}><Label>{l}</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,color:c,marginTop:4}}>{v}</div></div>
))}
</div>
{exHistory.lastWeight&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:8}}>Last: {exHistory.lastWeight}kg × {exHistory.lastReps} @ RPE {exHistory.lastRPE} · e1RM {Engine.e1rm(exHistory.lastWeight,exHistory.lastReps||ex.reps)}kg</div>}
</Card>
<div style={{background:C.blue+'10',border:`1px solid ${C.blue}28`,borderRadius:10,padding:'10px 14px',margin:'10px 0'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:4}}>
<Label color={C.blue}>Coach</Label>
<button onClick={()=>setNoteExercise({id:ex.id,name:ex.name})} style={{background:'transparent',border:`1px solid ${C.border}`,borderRadius:6,padding:'3px 8px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2}}>
{DB.getExNote(ex.id)?'✏️ my note':'+ my note'}
</button>
</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,lineHeight:1.5}}>{ex.coachNote||'Controlled eccentric. Full range of motion every rep.'}</div>
{DB.getExNote(ex.id)&&<div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.blue,marginTop:8,padding:'6px 10px',background:C.blue+'14',borderRadius:6,lineHeight:1.5}}>📝 {DB.getExNote(ex.id)}</div>}
</div>
</div>
<SetLogger exercise={ex} history={exHistory} setNum={setIdx+1} totalSets={ex.targetSets} onLog={handleLogSet} onShowRPE={()=>setShowRPE(true)} onShowTechnique={()=>setShowTechnique(true)}/>
</div>
);
}

// ═══════════════════════════════════════════════════
// GOAL CREATION MODAL
// ═══════════════════════════════════════════════════
function GoalCreationModal({onSave,onClose}){
const [step,setStep]=useState('type'); // type | template | custom | confirm
const [selected,setSelected]=useState(null); // template or 'custom'
const [custom,setCustom]=useState({title:'',emoji:'🎯',exerciseId:'bench_press',targetValue:'',targetReps:'1',unit:'kg',priority:1});
const [priority,setPriority]=useState(1);

const PRIORITY_LABELS={1:'Primary — built into every session',2:'Secondary — included when recovery allows',3:'Background — occasional focus'};

const confirmGoal=(template)=>{
const profile=DB.getProfile();
const bodyLog=DB.getBodyLog();
const bw=bodyLog?.length?bodyLog[bodyLog.length-1].weight:profile.bodyweight;
let targetValue=parseFloat(template.targetValue||custom.targetValue);
if(template.isPercentileGoal&&template.targetPercentile&&template.exerciseId){
targetValue=getTargetForPercentile(template.targetPercentile,template.exerciseId,bw,profile.age)||targetValue;
}
const g={
id:Date.now().toString(),
emoji:template.emoji,
title:template.isPercentileGoal?`Top ${100-template.targetPercentile}% ${STRENGTH_STANDARDS[template.exerciseId]?.label||template.title}`:template.title,
type:template.type,
exerciseId:template.exerciseId,
targetValue,
targetPercentile:template.targetPercentile||null,
targetReps:parseInt(template.targetReps||custom.targetReps)||1,
unit:template.unit||custom.unit,
gated:template.gated||false,
gateExerciseId:template.gateExerciseId||null,
gateTargetKg:template.gateTargetKg||null,
gateLabel:template.gateLabel||null,
priority:priority,
status:'active',
accessoryIds:template.accessoryIds||[],
created:new Date().toISOString(),
};
onSave(g);
};

const inputStyle={background:C.bg2,border:`1px solid ${C.border}`,borderRadius:10,padding:'12px 14px',fontFamily:"'Syne',sans-serif",fontSize:14,color:C.t0,width:'100%',outline:'none'};

return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',maxHeight:'90vh',display:'flex',flexDirection:'column',animation:'slideUpFull 0.35s cubic-bezier(.32,.72,0,1)'}}>

    {/* Header */}
    <div style={{padding:'20px 20px 12px',display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexShrink:0,borderBottom:`1px solid ${C.border}`}}>
      <div>
        <Label>New Goal</Label>
        <div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4}}>
          {step==='type'?'What kind of goal?':step==='template'?'Choose a target':step==='custom'?'Custom goal':'Confirm goal'}
        </div>
      </div>
      <button onClick={onClose} style={{background:'none',border:'none',color:C.t2,fontSize:22,cursor:'pointer',padding:4}}>×</button>
    </div>

    <div style={{overflowY:'auto',padding:'16px 20px',flex:1}}>

      {/* STEP 1 — Goal type */}
      {step==='type'&&(
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {[
            {type:'strength',icon:'🏋️',label:'Strength Milestone',desc:'Hit a specific weight on a barbell lift'},
            {type:'skill',   icon:'🤸',label:'Skill Goal',         desc:'Master a bodyweight or technical movement'},
            {type:'volume',  icon:'📈',label:'Volume / Endurance', desc:'Hit a rep target or set count'},
            {type:'body',    icon:'⚖️',label:'Body Composition',   desc:'Reach a target body fat or weight'},
            {type:'custom',  icon:'🎯',label:'Custom Goal',        desc:'Define your own target from scratch'},
          ].map(({type,icon,label,desc})=>(
            <button key={type} onClick={()=>{setSelected(type);setStep(type==='custom'?'custom':'template');}} style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:14,padding:'16px',cursor:'pointer',textAlign:'left',display:'flex',gap:14,alignItems:'center',transition:'all 0.15s'}}>
              <span style={{fontSize:28,flexShrink:0}}>{icon}</span>
              <div>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:600,color:C.t0,marginBottom:3}}>{label}</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2}}>{desc}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* STEP 2 — Pick template */}
      {step==='template'&&(
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,marginBottom:6,lineHeight:1.6}}>Select a preset goal — you can customise the target value after selecting.</div>
          {GOAL_TEMPLATES.filter(t=>t.type===selected).map(t=>(
            <button key={t.id} onClick={()=>{setSelected(t);setStep('confirm');}} style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:14,padding:'16px',cursor:'pointer',textAlign:'left',display:'flex',alignItems:'center',gap:14,transition:'all 0.15s'}}>
              <span style={{fontSize:28,flexShrink:0}}>{t.emoji}</span>
              <div style={{flex:1}}>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:600,color:C.t0,marginBottom:3}}>{t.title}</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2}}>Target: {t.targetValue} {t.unit}{t.gated?` · 🔒 ${t.gateLabel}`:''}</div>
                {t.accessoryIds?.length>0&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:3}}>Accessories: {t.accessoryIds.slice(0,3).map(id=>EX[id]?.name).filter(Boolean).join(', ')}</div>}
              </div>
            </button>
          ))}
          <button onClick={()=>setStep('custom')} style={{background:'transparent',border:`1px solid ${C.border}`,borderRadius:14,padding:'14px',cursor:'pointer',textAlign:'center',fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2}}>Or define a custom target instead</button>
          <Btn onClick={()=>setStep('type')} variant="ghost" small>← Back</Btn>
        </div>
      )}

      {/* STEP 3 — Custom goal form */}
      {step==='custom'&&(
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <div>
            <Label>Goal Title</Label>
            <input value={custom.title} onChange={e=>setCustom(p=>({...p,title:e.target.value}))} placeholder="e.g. 140kg Deadlift for 3 reps" style={{...inputStyle,marginTop:6}}/>
          </div>
          <div>
            <Label>Primary Exercise</Label>
            <select value={custom.exerciseId} onChange={e=>setCustom(p=>({...p,exerciseId:e.target.value}))} style={{...inputStyle,marginTop:6,appearance:'none'}}>
              {Object.entries(EX).filter(([,ex])=>ex.cat==='compound').map(([id,ex])=><option key={id} value={id}>{ex.name}</option>)}
              <option value="">No specific exercise (body comp / skill)</option>
            </select>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div><Label>Target Value</Label><input type="number" value={custom.targetValue} onChange={e=>setCustom(p=>({...p,targetValue:e.target.value}))} placeholder="e.g. 140" style={{...inputStyle,marginTop:6}}/></div>
            <div><Label>Unit</Label>
              <select value={custom.unit} onChange={e=>setCustom(p=>({...p,unit:e.target.value}))} style={{...inputStyle,marginTop:6,appearance:'none'}}>
                {['kg','reps','% BF','rep','sets'].map(u=><option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <Btn onClick={()=>setStep('type')} variant="ghost" small>← Back</Btn>
            <Btn onClick={()=>{if(!custom.title||!custom.targetValue)return;setSelected({...custom,id:'custom_'+Date.now()});setStep('confirm');}} small disabled={!custom.title||!custom.targetValue}>Next →</Btn>
          </div>
        </div>
      )}

      {/* STEP 4 — Confirm + set priority */}
      {step==='confirm'&&selected&&(
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          {/* Preview card */}
          <div style={{background:C.bg2,border:`1px solid ${C.green}44`,borderRadius:14,padding:'16px'}}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
              <span style={{fontSize:28}}>{selected.emoji}</span>
              <div>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:700,color:C.t0}}>{selected.title}</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.green,marginTop:2}}>Target: {selected.targetValue} {selected.unit}</div>
              </div>
            </div>
            {selected.gated&&<div style={{background:C.amber+'18',border:`1px solid ${C.amber}33`,borderRadius:8,padding:'8px 10px',marginBottom:8}}><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.amber}}>🔒 {selected.gateLabel}</div></div>}
            {selected.exerciseId&&GOAL_EXERCISE_CHAINS[selected.exerciseId]&&(
              <div>
                <Label color={C.t2}>Programme will include</Label>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t1,marginTop:6,lineHeight:1.7}}>
                  Primary: <span style={{color:C.green}}>{EX[selected.exerciseId]?.name}</span><br/>
                  Accessories: {GOAL_EXERCISE_CHAINS[selected.exerciseId]?.accessories?.slice(0,4).map(id=>EX[id]?.name).filter(Boolean).join(', ')}
                </div>
              </div>
            )}
          </div>

          {/* Priority */}
          <div>
            <Label>Goal Priority</Label>
            <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:10}}>
              {[1,2,3].map(p=>(
                <button key={p} onClick={()=>setPriority(p)} style={{background:priority===p?C.green+'18':'transparent',border:`1px solid ${priority===p?C.green+'55':C.border}`,borderRadius:10,padding:'12px 14px',cursor:'pointer',textAlign:'left',transition:'all 0.15s'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:600,color:priority===p?C.green:C.t0}}>Priority {p}</div>
                    {priority===p&&<div style={{width:8,height:8,borderRadius:'50%',background:C.green}}/>}
                  </div>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:3}}>{PRIORITY_LABELS[p]}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{display:'flex',gap:8}}>
            <Btn onClick={()=>setStep(selected.type==='custom'?'custom':'template')} variant="ghost" small>← Back</Btn>
            <Btn onClick={()=>confirmGoal(selected)} small>Add Goal ✓</Btn>
          </div>
        </div>
      )}
    </div>
  </div>
</div>

);
}

// ═══════════════════════════════════════════════════
// PROFILE SETUP MODAL
// ═══════════════════════════════════════════════════
function ProfileSetupModal({onSave,onClose}){
const saved=DB.get('profile')||{};
const [age,setAge]=useState(saved.age||'');
const [bw,setBw]=useState(saved.bodyweight||'');
return(
<div style={{position:'fixed',inset:0,zIndex:210,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',padding:'24px 20px 32px',animation:'slideUpFull 0.3s cubic-bezier(.32,.72,0,1)'}}>
<Label>Profile</Label>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4,marginBottom:6}}>Your Details</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,marginBottom:20,lineHeight:1.6}}>Used to calculate age- and bodyweight-adjusted strength standards. These update automatically as you log body measurements.</div>
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:20}}>
{[{l:'Age (years)',v:age,set:setAge,ph:'30'},{l:'Bodyweight (kg)',v:bw,set:setBw,ph:'84'}].map(({l,v,set,ph})=>(
<div key={l}><Label>{l}</Label>
<input type="number" value={v} onChange={e=>set(e.target.value)} placeholder={ph} style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:10,padding:'12px 14px',fontFamily:"'JetBrains Mono',monospace",fontSize:18,color:C.t0,width:'100%',outline:'none',marginTop:6,boxSizing:'border-box'}}/>
</div>
))}
</div>
<Btn onClick={()=>{if(!age||!bw)return;const p={age:parseInt(age),bodyweight:parseFloat(bw)};DB.set('profile',p);onSave(p);}} disabled={!age||!bw}>Save Profile →</Btn>
</div>
</div>
);}

// ═══════════════════════════════════════════════════
// STRENGTH PROFILE MODAL
// ═══════════════════════════════════════════════════
function StrengthProfileModal({onClose,onCreateGoal}){
const profile=DB.getProfile();
const bodyLog=DB.getBodyLog();
const recentWeight=bodyLog?.length?bodyLog[bodyLog.length-1].weight:profile.bodyweight;
const bw=recentWeight;const age=profile.age;
const [showProfileEdit,setShowProfileEdit]=useState(false);
const [targetPct,setTargetPct]=useState(80);
const liftIds=Object.keys(STRENGTH_STANDARDS);
const liftData=liftIds.map(id=>{
const h=DB.getEx(id);
const e1rm=h.bestE1RM||(h.lastWeight&&h.lastReps?Engine.e1rm(h.lastWeight,h.lastReps):null);
const tiers=getAdjustedStandards(id,bw,age);
const percentile=e1rm!==null?getPercentile(e1rm,id,bw,age):null;
const tierLabel=e1rm!==null?getTierLabel(e1rm,id,bw,age):null;
const target=getTargetForPercentile(targetPct,id,bw,age);
const s=STRENGTH_STANDARDS[id];
return{id,label:s.label,unit:s.unit,e1rm,tiers,percentile,tierLabel,target};
});
const logged=liftData.filter(l=>l.percentile!==null);
const avgPct=logged.length?Math.round(logged.reduce((a,l)=>a+l.percentile,0)/logged.length):null;
const weakest=logged.length?[...logged].sort((a,b)=>a.percentile-b.percentile)[0]:null;
const strongest=logged.length?[...logged].sort((a,b)=>b.percentile-a.percentile)[0]:null;
const tierColor=pct=>pct>=80?C.green:pct>=50?C.blue:pct>=20?C.amber:C.red;
const tierName=pct=>pct>=95?'Elite':pct>=80?'Advanced':pct>=50?'Intermediate':pct>=20?'Novice':'Beginner';
return(
<div style={{position:'fixed',inset:0,zIndex:200,display:'flex',flexDirection:'column',justifyContent:'flex-end'}}>
{showProfileEdit&&<ProfileSetupModal onSave={()=>setShowProfileEdit(false)} onClose={()=>setShowProfileEdit(false)}/>}
<div onClick={onClose} style={{position:'absolute',inset:0,background:'#00000088'}}/>
<div style={{position:'relative',background:C.bg1,borderRadius:'20px 20px 0 0',maxHeight:'92vh',display:'flex',flexDirection:'column',animation:'slideUpFull 0.35s cubic-bezier(.32,.72,0,1)'}}>
<div style={{padding:'20px 20px 12px',display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexShrink:0,borderBottom:`1px solid ${C.border}`}}>
<div>
<Label>Population Comparison</Label>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:700,color:C.t0,marginTop:4}}>Strength Profile</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:4}}>
{bw}kg · Age {age} · Age-adjusted
<button onClick={()=>setShowProfileEdit(true)} style={{background:'none',border:'none',color:C.blue,cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,marginLeft:8}}>edit</button>
</div>
</div>
<button onClick={onClose} style={{background:'none',border:'none',color:C.t2,fontSize:22,cursor:'pointer',padding:4}}>×</button>
</div>
<div style={{overflowY:'auto',padding:'16px 20px 32px',flex:1}}>
{avgPct!==null&&(
<div style={{background:C.bg2,borderRadius:14,padding:'16px',marginBottom:16,display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10}}>
<div style={{textAlign:'center'}}><Label>Overall</Label>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:26,color:tierColor(avgPct),marginTop:6}}>{avgPct}<span style={{fontSize:11,color:C.t2}}>th</span></div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>{tierName(avgPct)}</div>
</div>
<div style={{textAlign:'center'}}><Label>Strongest</Label>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:C.green,marginTop:6,lineHeight:1.3}}>{strongest?.label}</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:2}}>{strongest?.percentile}th pct</div>
</div>
<div style={{textAlign:'center'}}><Label>Needs Work</Label>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:C.amber,marginTop:6,lineHeight:1.3}}>{weakest?.label}</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:2}}>{weakest?.percentile}th pct</div>
</div>
</div>
)}
<Label color={C.t1}>Your Lifts vs Population</Label>
<div style={{display:'flex',flexDirection:'column',gap:12,marginTop:10,marginBottom:20}}>
{liftData.map(l=>{
const col=l.percentile!==null?tierColor(l.percentile):C.bg3;
const isWeak=weakest?.id===l.id&&logged.length>1;
return(
<div key={l.id} style={{background:C.bg2,border:`1px solid ${isWeak?C.amber+'44':C.border}`,borderRadius:12,padding:'12px 14px'}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
<div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:600,color:C.t0}}>{l.label}</div>
{l.e1rm!==null?(
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:2}}>
e1RM: <span style={{color:col}}>{l.e1rm}kg</span>
{l.tierLabel&&<span style={{marginLeft:8,color:col}}>{l.tierLabel}</span>}
{isWeak&&<span style={{marginLeft:8,color:C.amber}}>⚠ weakest lift</span>}
</div>
):(
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:2}}>Not yet logged — set a baseline first</div>
)}
</div>
<div style={{textAlign:'right',flexShrink:0,marginLeft:12}}>
{l.percentile!==null?(
<><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:22,color:col,lineHeight:1}}>{l.percentile}<span style={{fontSize:10,color:C.t2}}>th</span></div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>percentile</div></>
):(
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2}}>—</div>
)}
</div>
</div>
<div style={{position:'relative',height:6,background:C.bg3,borderRadius:3,overflow:'hidden',marginBottom:6}}>
{l.percentile!==null&&<div style={{position:'absolute',left:0,top:0,height:'100%',width:`${l.percentile}%`,background:`linear-gradient(90deg,${col}88,${col})`,borderRadius:3,transition:'width 0.8s ease'}}/>}
</div>
<div style={{display:'flex',justifyContent:'space-between'}}>
{['Beg','Nov','Int','Adv','Elite'].map((t,i)=>(
<div key={t} style={{textAlign:'center',flex:1}}>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:l.tiers?C.t2:C.bg3}}>{t}</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:C.t2}}>{l.tiers?.[i]}{l.tiers?'kg':''}</div>
</div>
))}
</div>
</div>
);})}
</div>
<div style={{background:C.green+'0e',border:`1px solid ${C.green}33`,borderRadius:14,padding:'16px'}}>
<Label color={C.green}>Set a Population Goal</Label>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,marginTop:6,marginBottom:16,lineHeight:1.6}}>
Instead of a flat weight, set a target percentile. The app calculates the required weight for your age and bodyweight — and updates it as you change.
</div>
<Label color={C.t1}>I want to be in the top</Label>
<div style={{display:'flex',gap:8,marginTop:8,marginBottom:16,flexWrap:'wrap'}}>
{[{pct:95,label:'Top 5%',sub:'Elite'},{pct:90,label:'Top 10%',sub:'Advanced'},{pct:80,label:'Top 20%',sub:'Advanced'},{pct:50,label:'Top 50%',sub:'Intermediate'},{pct:20,label:'Top 80%',sub:'Novice'}].map(({pct,label,sub})=>(
<button key={pct} onClick={()=>setTargetPct(pct)} style={{background:targetPct===pct?C.green+'22':'transparent',border:`1px solid ${targetPct===pct?C.green+'66':C.border}`,borderRadius:8,padding:'8px 12px',cursor:'pointer',transition:'all 0.15s'}}>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:targetPct===pct?C.green:C.t0}}>{label}</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2}}>{sub}</div>
</button>
))}
</div>
<Label color={C.t1}>Your targets at {bw}kg · Age {age}</Label>
<div style={{display:'flex',flexDirection:'column',gap:8,marginTop:8,marginBottom:16}}>
{liftData.map(l=>{
const alreadyThere=l.percentile!==null&&l.percentile>=targetPct;
return(
<div key={l.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 12px',background:alreadyThere?C.green+'14':C.bg2,borderRadius:10,border:`1px solid ${alreadyThere?C.green+'33':C.border}`}}>
<div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,color:C.t0}}>{l.label}</div>
{l.e1rm!==null&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:2}}>Current: {l.e1rm}kg e1RM</div>}
</div>
<div style={{textAlign:'right',display:'flex',alignItems:'center',gap:10}}>
<div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,color:alreadyThere?C.green:C.t0}}>{alreadyThere?'✓':l.target+'kg'}</div>
{!alreadyThere&&l.e1rm!==null&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.amber}}>{l.target>l.e1rm?`+${(l.target-l.e1rm).toFixed(1)}kg needed`:''}</div>}
</div>
{!alreadyThere&&EX[l.id]&&(
<button onClick={()=>onCreateGoal({exerciseId:l.id,title:`Top ${100-targetPct}% ${l.label}`,emoji:['bench_press','incline_bench','db_bench'].includes(l.id)?'🏋️':l.id.includes('squat')||l.id==='squat'?'🦵':l.id==='rdl'?'⚡':l.id==='ohp'?'🎯':l.id.includes('row')?'💪':'💪',targetValue:l.target,targetPercentile:targetPct,unit:'kg',type:'strength',isPercentileGoal:true,accessoryIds:GOAL_EXERCISE_CHAINS[l.id]?.accessories||[]})}
style={{background:C.green+'18',border:`1px solid ${C.green}44`,borderRadius:8,padding:'6px 10px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.green,flexShrink:0}}>
+ Add
</button>
)}
</div>
</div>
);
})}
</div>
<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,lineHeight:1.7}}>
⟳ Target weights recalculate automatically when your bodyweight changes in your body log.
</div>
</div>
</div>
</div>
</div>
);}

// ═══════════════════════════════════════════════════
// GOALS SCREEN
// ═══════════════════════════════════════════════════
function GoalsScreen(){
const [goals,setGoals]=useState([]);
const [allHist,setAllHist]=useState({});
const [expanded,setExpanded]=useState(null);
const [showCreate,setShowCreate]=useState(false);
const [loading,setLoading]=useState(true);

useEffect(()=>{
const g=DB.getGoals();
const profile=DB.getProfile();
const bodyLog=DB.getBodyLog();
const bw=bodyLog?.length?bodyLog[bodyLog.length-1].weight:profile.bodyweight;
let goalsUpdated=false;
const recalculated=g.map(goal=>{
if(goal.targetPercentile&&goal.exerciseId){
const newTarget=getTargetForPercentile(goal.targetPercentile,goal.exerciseId,bw,profile.age);
if(newTarget&&Math.abs(newTarget-goal.targetValue)>0.5){goalsUpdated=true;return{...goal,targetValue:newTarget};}
}
return goal;
});
if(goalsUpdated){setGoals(recalculated);DB.saveGoals(recalculated);}else{setGoals(g);}
const hist={};
const exIds=new Set(g.map(g=>g.exerciseId).filter(Boolean));
exIds.forEach(id=>{hist[id]=DB.getEx(id);});
setAllHist(hist);
setLoading(false);
},[]);

const saveGoal=(newGoal)=>{
const updated=[...goals,newGoal];
setGoals(updated);DB.saveGoals(updated);
// Load history for new exercise
if(newGoal.exerciseId){setAllHist(p=>({...p,[newGoal.exerciseId]:DB.getEx(newGoal.exerciseId)}));}
setShowCreate(false);
};

const removeGoal=(id)=>{const u=goals.filter(g=>g.id!==id);setGoals(u);DB.saveGoals(u);};

const toggleStatus=(id)=>{
const u=goals.map(g=>g.id===id?{...g,status:g.status==='active'?'paused':'active'}:g);
setGoals(u);DB.saveGoals(u);
};

const getGoalData=(g)=>{
if(!g.exerciseId)return{current:'—',pct:0,history:[],note:null,projection:null};
const h=allHist[g.exerciseId]||{};
let current,pct,history=h.e1rmHistory||[];

if(g.type==='strength'){
  const e1=h.bestE1RM;
  current=e1?`${Math.round(e1)}kg`:'—';
  pct=e1?Math.min(100,Math.round((e1/g.targetValue)*100)):0;
} else if(g.type==='skill'&&g.gated){
  const best=h.bestWeight||0;
  const gate=g.gateTargetKg||40;
  current=best?`+${best}kg`:'—';
  pct=Math.min(100,Math.round((best/gate)*100));
} else if(g.type==='volume'){
  const best=h.lastReps||0;
  current=best?`${best} reps`:'—';
  pct=Math.min(100,Math.round((best/g.targetValue)*100));
} else {
  current='—';pct=0;
}

const note=h.plateau?`⚠️ Plateau on ${EX[g.exerciseId]?.name} — ${Engine.plateauNote(g.exerciseId)}`:null;
const projection=h.e1rmHistory?.length>=2?Engine.projectGoal(h.e1rmHistory,g.targetValue):null;
const gatePct=g.gated&&g.gateTargetKg?Math.min(100,Math.round(((h.bestWeight||0)/g.gateTargetKg)*100)):null;

return{current,pct,history,note,projection,gatePct};

};

const activeGoals=goals.filter(g=>g.status!=='paused').sort((a,b)=>a.priority-b.priority);
const pausedGoals=goals.filter(g=>g.status==='paused');

if(loading)return<div style={{display:'flex',justifyContent:'center',padding:60}}><Spinner/></div>;

return(
<div style={{padding:'24px 20px 100px',animation:'fadeIn 0.3s ease'}}>
{showCreate&&<GoalCreationModal onSave={saveGoal} onClose={()=>setShowCreate(false)}/>}

  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
    <div style={{fontFamily:"'Syne',sans-serif",fontSize:30,fontWeight:800,color:C.t0,letterSpacing:'-0.02em'}}>Goals</div>
    <button onClick={()=>setShowCreate(true)} style={{background:C.green+'18',border:`1px solid ${C.green}44`,borderRadius:8,padding:'7px 14px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.green}}>+ New Goal</button>
  </div>
  <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,lineHeight:1.6,marginBottom:20}}>
    Active goals drive your programme. Priority 1 goals appear in every session. Tap a goal to see progression and trajectory.
  </div>

  {/* Active goals */}
  {activeGoals.length>0&&<div style={{marginBottom:20}}>
    <Label color={C.green}>Active — {activeGoals.length} goal{activeGoals.length!==1?'s':''}</Label>
    <div style={{display:'flex',flexDirection:'column',gap:12,marginTop:10}}>
      {activeGoals.map(g=>{
        const{current,pct,history,note,projection,gatePct}=getGoalData(g);
        const isExp=expanded===g.id;
        const priorityColor={1:C.green,2:C.blue,3:C.t2}[g.priority]||C.t2;
        return(
          <Card key={g.id} glow={isExp?C.green:null} onClick={()=>setExpanded(isExp?null:g.id)}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
              <div style={{flex:1}}>
                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
                  <span style={{fontSize:22}}>{g.emoji}</span>
                  <div style={{flex:1}}>
                    <div style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700,color:C.t0}}>{g.title}</div>
                    <div style={{display:'flex',gap:6,marginTop:3,flexWrap:'wrap'}}>
                      <Pill color={priorityColor} small>P{g.priority}</Pill>
                      {g.exerciseId&&EX[g.exerciseId]&&<Pill color={C.t2} small>{EX[g.exerciseId].name}</Pill>}
                    </div>
                  </div>
                </div>
                {g.gated&&gatePct!==null&&<div style={{background:C.amber+'18',border:`1px solid ${C.amber}33`,borderRadius:8,padding:'8px 10px',marginBottom:8}}>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.amber}}>🔒 {g.gateLabel}</div>
                  <div style={{height:3,background:C.bg2,borderRadius:2,overflow:'hidden',marginTop:6}}><div style={{height:'100%',width:`${gatePct}%`,background:C.amber,borderRadius:2}}/></div>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:3}}>Gate progress: {gatePct}%</div>
                </div>}
                {note&&<div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.amber,marginBottom:8,lineHeight:1.5}}>{note}</div>}
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                  <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:C.t1}}>
                    {current} <span style={{color:C.t2}}>→ {g.targetValue} {g.unit}</span>
                  </span>
                  <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:C.green}}>{pct}%</span>
                </div>
                <div style={{height:5,background:C.bg2,borderRadius:3,overflow:'hidden'}}>
                  <div style={{height:'100%',width:`${pct}%`,background:`linear-gradient(90deg,${priorityColor},${C.blue})`,borderRadius:3,transition:'width 0.7s ease'}}/>
                </div>
                {projection&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:6}}>
                  📈 ETA: <span style={{color:C.green}}>{projection.targetDate}</span> · +{projection.avgGainPerSession} {g.unit}/session avg
                </div>}
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:6,marginLeft:10}}>
                <button onClick={e=>{e.stopPropagation();toggleStatus(g.id);}} style={{background:C.amber+'18',border:`1px solid ${C.amber}33`,borderRadius:6,padding:'4px 8px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.amber}}>pause</button>
                <button onClick={e=>{e.stopPropagation();removeGoal(g.id);}} style={{background:'none',border:'none',color:C.t2,cursor:'pointer',fontSize:16,lineHeight:1,padding:'4px 8px'}}>×</button>
              </div>
            </div>

            {/* Expanded: chart + programme */}
            {isExp&&<div style={{marginTop:16,animation:'slideUp 0.2s ease'}}>
              {history.length>1?(<>
                <Label>Progression + Trajectory</Label>
                <div style={{height:130,marginTop:10}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[...history,...(projection?Array.from({length:4},(_,i)=>({value:parseFloat(history[history.length-1]?.value||0)+parseFloat(projection.avgGainPerSession||0)*(i+1),date:null,projected:true})):[])].slice(-12)}>
                      <defs><linearGradient id={`gl${g.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={priorityColor} stopOpacity={0.3}/><stop offset="95%" stopColor={priorityColor} stopOpacity={0}/></linearGradient></defs>
                      <XAxis dataKey="date" tickFormatter={d=>d?fmtDate(d):''} tick={{fill:C.t2,fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false}/>
                      <YAxis tick={{fill:C.t2,fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} width={28}/>
                      <ReferenceLine y={g.targetValue} stroke={C.amber} strokeDasharray="4 2"/>
                      <Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'JetBrains Mono',fontSize:11}}/>
                      <Area type="monotone" dataKey="value" stroke={priorityColor} strokeWidth={2} fill={`url(#gl${g.id})`} dot={p=>p.payload.projected?false:{fill:priorityColor,r:3}} name={g.unit}/>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                {projection&&<div style={{background:C.green+'14',border:`1px solid ${C.green}33`,borderRadius:8,padding:'10px 12px',marginTop:10}}>
                  <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.green,fontWeight:600,marginBottom:4}}>🎯 On track — target by {projection.targetDate}</div>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2}}>{projection.sessionsNeeded} sessions needed · {projection.avgGainPerSession} {g.unit}/session avg</div>
                </div>}
              </>):<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:'14px 0'}}>Log sessions to build progression chart</div>}

              {/* Programme track */}
              {g.exerciseId&&GOAL_EXERCISE_CHAINS[g.exerciseId]&&<div style={{marginTop:14}}>
                <Label color={C.t1}>Programme Track</Label>
                <div style={{background:C.bg2,borderRadius:10,padding:'12px 14px',marginTop:8}}>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginBottom:6}}>PRIMARY LIFT</div>
                  <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.green,fontWeight:600,marginBottom:10}}>{EX[g.exerciseId]?.name}</div>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginBottom:6}}>ACCESSORY CHAIN</div>
                  <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                    {(g.accessoryIds?.length>0?g.accessoryIds:GOAL_EXERCISE_CHAINS[g.exerciseId]?.accessories||[]).map(id=>EX[id]&&(
                      <div key={id} style={{background:C.bg3,borderRadius:6,padding:'4px 8px'}}>
                        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t1}}>{EX[id].name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>}
            </div>}
          </Card>
        );
      })}
    </div>
  </div>}

  {/* Paused goals */}
  {pausedGoals.length>0&&<div>
    <Label color={C.t2}>Paused — {pausedGoals.length} goal{pausedGoals.length!==1?'s':''}</Label>
    <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:10}}>
      {pausedGoals.map(g=>(
        <div key={g.id} style={{background:C.bg1,border:`1px solid ${C.border}`,borderRadius:12,padding:'12px 14px',opacity:0.6,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <span style={{fontSize:18}}>{g.emoji}</span>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1}}>{g.title}</div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <button onClick={()=>toggleStatus(g.id)} style={{background:C.green+'18',border:`1px solid ${C.green}44`,borderRadius:6,padding:'4px 10px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.green}}>resume</button>
            <button onClick={()=>removeGoal(g.id)} style={{background:'none',border:'none',color:C.t2,cursor:'pointer',fontSize:16}}>×</button>
          </div>
        </div>
      ))}
    </div>
  </div>}

  {goals.length===0&&<div style={{textAlign:'center',padding:'40px 20px'}}>
    <div style={{fontSize:40,marginBottom:12}}>🎯</div>
    <div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:600,color:C.t0,marginBottom:8}}>No goals yet</div>
    <div style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t1,lineHeight:1.6,marginBottom:20}}>Set a goal and the coach will build your programme around achieving it.</div>
    <Btn onClick={()=>setShowCreate(true)}>Set Your First Goal →</Btn>
  </div>}
</div>

);
}

// ═══════════════════════════════════════════════════
// ANALYTICS SCREEN
// ═══════════════════════════════════════════════════
function AnalyticsScreen({whoop}){
const [tab,setTab]=useState('heatmap');
const [sessions,setSessions]=useState([]);
const [bodyLog,setBodyLog]=useState([]);
const [hist,setHist]=useState({});
const [loading,setLoading]=useState(true);
const [showLog,setShowLog]=useState(false);
const [entry,setEntry]=useState({weight:'',bf:''});
const [vol,setVol]=useState({});

useEffect(()=>{const s=DB.getSessions(60),b=DB.getBodyLog(),bench=DB.getEx('bench_press'),pullup=DB.getEx('weighted_pullup');setSessions(s);setBodyLog(b);setHist({bench_press:bench,weighted_pullup:pullup});setVol(weekVol(s));setLoading(false);},[]);

const logBody=()=>{if(!entry.weight)return;DB.addBody({weight:parseFloat(entry.weight),bf:parseFloat(entry.bf)||null});setBodyLog(DB.getBodyLog());setEntry({weight:'',bf:''});setShowLog(false);};
const benchChart=hist.bench_press?.e1rmHistory?.map((e,i)=>({w:`S${i+1}`,v:Math.round(e.value)}))||[];
const volChart=sessions.slice(0,8).reverse().map((s,i)=>({w:`W${i+1}`,v:Math.round(s.totalVolume/1000)}));
const feelData=sessions.slice(0,8).reverse().filter(s=>s.feel).map((s,i)=>({w:`S${i+1}`,feel:s.feel,rating:s.rating||0}));
const hrvData=[{d:'M',v:71},{d:'T',v:65},{d:'W',v:74},{d:'T',v:58},{d:'F',v:62},{d:'S',v:69},{d:'S',v:whoop.hrv}];
const TABS_A=[{id:'heatmap',label:'Muscles'},{id:'consistency',label:'Streak'},{id:'strength',label:'Strength'},{id:'recovery',label:'Recovery'},{id:'feel',label:'Feel'},{id:'body',label:'Body'}];

return(
<div style={{padding:'24px 20px 100px',animation:'fadeIn 0.3s ease'}}>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:30,fontWeight:800,color:C.t0,marginBottom:16,letterSpacing:'-0.02em'}}>Analytics</div>
<div style={{display:'flex',gap:6,marginBottom:18,overflowX:'auto',scrollbarWidth:'none'}}>
{TABS_A.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{background:tab===t.id?C.green+'20':C.bg2,border:`1px solid ${tab===t.id?C.green+'55':C.border}`,borderRadius:8,padding:'8px 14px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:tab===t.id?C.green:C.t2,whiteSpace:'nowrap',flexShrink:0}}>{t.label}</button>)}
</div>

  {loading?<div style={{display:'flex',justifyContent:'center',padding:40}}><Spinner/></div>:(<>

  {tab==='heatmap'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <Card><Label>Muscle Volume Heatmap — This Week</Label><div style={{marginTop:16}}><MuscleHeatmap volumeData={vol}/></div></Card>
    <Card><Label>Volume Status</Label><div style={{display:'flex',flexDirection:'column',gap:10,marginTop:12}}>
      {Object.entries(MUSCLE_TARGETS).sort((a,b)=>{const pa=(vol[a[0]]||0)/a[1];const pb=(vol[b[0]]||0)/b[1];return pa-pb;}).map(([m,target])=>{
        const done=vol[m]||0,pct=Math.min(100,Math.round((done/target)*100)),col=pct<25?C.red:pct<60?C.amber:C.green;
        return<div key={m}><div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}><span style={{fontFamily:"'Syne',sans-serif",fontSize:13,color:C.t0}}>{m}</span><span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:col}}>{done}/{target} sets</span></div><div style={{height:4,background:C.bg2,borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:`${pct}%`,background:col,borderRadius:2}}/></div></div>;
      })}
    </div></Card>
  </div>}

  {tab==='consistency'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <Card><ConsistencyHeatmap sessions={sessions}/></Card>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
      {[{l:'Total Sessions',v:sessions.length,c:C.green},{l:'This Week',v:sessions.filter(s=>new Date(s.completedAt).getTime()>Date.now()-WEEK_MS).length,c:C.blue},{l:'Avg Duration',v:sessions.length?Math.round(sessions.reduce((a,s)=>a+s.durationMin,0)/sessions.length):0,u:'min',c:C.amber},{l:'Total Volume',v:sessions.length?`${Math.round(sessions.reduce((a,s)=>a+s.totalVolume,0)/1000)}k`:0,u:'kg',c:C.purple}].map(({l,v,u,c})=>(
        <Card key={l} style={{textAlign:'center',padding:'14px 8px'}}><Label>{l}</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:22,color:c,marginTop:8}}>{v}<span style={{fontSize:10,color:C.t2}}>{u||''}</span></div></Card>
      ))}
    </div>
  </div>}

  {tab==='strength'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <Card>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14}}>
        <div><Label>Bench Press — Best e1RM</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:38,fontWeight:500,color:C.green,marginTop:6,lineHeight:1}}>{hist.bench_press?.bestE1RM?Math.round(hist.bench_press.bestE1RM):'—'}<span style={{fontSize:14,color:C.t2}}>kg</span></div></div>
        <div style={{textAlign:'right'}}><Pill color={C.green}>Goal: 100kg</Pill><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:C.t2,marginTop:6}}>{hist.bench_press?.sessionCount||0} sets logged</div></div>
      </div>
      {benchChart.length>1?<div style={{height:150}}><ResponsiveContainer width="100%" height="100%"><AreaChart data={benchChart}><defs><linearGradient id="bc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.green} stopOpacity={0.25}/><stop offset="95%" stopColor={C.green} stopOpacity={0}/></linearGradient></defs><XAxis dataKey="w" tick={{fill:C.t2,fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false}/><YAxis tick={{fill:C.t2,fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} width={30}/><ReferenceLine y={100} stroke={C.amber} strokeDasharray="4 2"/><Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'JetBrains Mono',fontSize:12}}/><Area type="monotone" dataKey="v" stroke={C.green} strokeWidth={2.5} fill="url(#bc)" dot={{fill:C.green,r:3}} name="e1RM (kg)"/></AreaChart></ResponsiveContainer></div>:<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:'20px 0'}}>Log bench sets to build this chart</div>}
    </Card>
    <Card><Label>Session Volume Trend</Label>{volChart.length>1?<div style={{height:130,marginTop:12}}><ResponsiveContainer width="100%" height="100%"><BarChart data={volChart}><XAxis dataKey="w" tick={{fill:C.t2,fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false}/><YAxis tick={{fill:C.t2,fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} width={26}/><Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'JetBrains Mono',fontSize:12}}/><Bar dataKey="v" radius={[4,4,0,0]} fill={C.blue} opacity={0.85} name="Volume (k kg)"/></BarChart></ResponsiveContainer></div>:<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:'20px 0'}}>Log sessions to see trend</div>}</Card>
  </div>}

  {tab==='recovery'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <Card glow={C.green}><Label>7-Day HRV</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:38,color:C.green,margin:'8px 0',lineHeight:1}}>{whoop.hrv}<span style={{fontSize:14,color:C.t2}}>ms</span></div><div style={{height:120}}><ResponsiveContainer width="100%" height="100%"><AreaChart data={hrvData}><defs><linearGradient id="hrv" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.green} stopOpacity={0.3}/><stop offset="95%" stopColor={C.green} stopOpacity={0}/></linearGradient></defs><XAxis dataKey="d" tick={{fill:C.t2,fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false}/><YAxis domain={[50,80]} tick={{fill:C.t2,fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} width={26}/><Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'JetBrains Mono',fontSize:12}}/><Area type="monotone" dataKey="v" stroke={C.green} strokeWidth={2} fill="url(#hrv)" dot={{fill:C.green,r:3}} name="HRV (ms)"/></AreaChart></ResponsiveContainer></div></Card>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>{[{l:'Sleep Score',v:whoop.sleepScore,u:'/100',c:C.purple},{l:'Sleep Hours',v:whoop.sleepHours,u:'h',c:C.purple},{l:'Resting HR',v:whoop.restingHR,u:'bpm',c:C.blue},{l:'Strain',v:whoop.strain,u:'',c:C.amber}].map(({l,v,u,c})=><Card key={l} style={{textAlign:'center',padding:'14px 8px'}}><Label>{l}</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:22,color:c,marginTop:8}}>{v}<span style={{fontSize:10,color:C.t2}}>{u}</span></div></Card>)}</div>
  </div>}

  {tab==='feel'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <Card>
      <Label>Session Feel & Rating History</Label>
      {feelData.length>0?(<>
        <div style={{height:130,marginTop:12}}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={feelData}>
              <XAxis dataKey="w" tick={{fill:C.t2,fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false}/>
              <YAxis domain={[0,5]} tick={{fill:C.t2,fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} width={20}/>
              <Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'JetBrains Mono',fontSize:12}}/>
              <Bar dataKey="feel" radius={[4,4,0,0]} name="Energy Level">
                {feelData.map((d,i)=>{const c=d.feel>=4?C.green:d.feel>=3?C.amber:C.red;return<rect key={i} fill={c}/>;})}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginTop:12}}>
          {[{l:'Avg Feel',v:(feelData.reduce((a,s)=>a+s.feel,0)/feelData.length).toFixed(1),u:'/5',c:C.green},{l:'Avg Rating',v:(feelData.filter(s=>s.rating).reduce((a,s)=>a+s.rating,0)/feelData.filter(s=>s.rating).length||0).toFixed(1),u:'⭐',c:C.amber},{l:'Great Days',v:feelData.filter(s=>s.feel>=4).length,c:C.blue}].map(({l,v,u,c})=><div key={l} style={{background:C.bg2,borderRadius:10,padding:'12px 8px',textAlign:'center'}}><Label>{l}</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:20,color:c,marginTop:6}}>{v}<span style={{fontSize:10,color:C.t2}}>{u||''}</span></div></div>)}
        </div>
      </>):<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:'20px 0'}}>Rate sessions after completing them to build this chart</div>}
    </Card>
    {sessions.filter(s=>s.volumeRight).length>0&&<Card>
      <Label>Volume Feedback</Label>
      <div style={{display:'flex',gap:10,marginTop:12}}>
        {['too_much','right','too_little'].map(v=>{const count=sessions.filter(s=>s.volumeRight===v).length;const labels={too_much:'Too Much',right:'Just Right',too_little:'Too Little'};const colors={too_much:C.red,right:C.green,too_little:C.amber};return<div key={v} style={{flex:1,background:C.bg2,borderRadius:10,padding:'12px 8px',textAlign:'center'}}><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:22,color:colors[v]}}>{count}</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:4}}>{labels[v]}</div></div>;})}
      </div>
    </Card>}
  </div>}

  {tab==='body'&&<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><Label color={C.t1}>Body Composition</Label><button onClick={()=>setShowLog(true)} style={{background:C.green+'18',border:`1px solid ${C.green}44`,borderRadius:8,padding:'6px 12px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.green}}>+ Log</button></div>
    {showLog&&<Card><Label>Log Today</Label><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginTop:10,marginBottom:12}}>{[{l:'Weight (kg)',k:'weight',ph:'84.0'},{l:'Body Fat %',k:'bf',ph:'19.8'}].map(({l,k,ph})=><div key={k}><Label>{l}</Label><input type="number" step="0.1" value={entry[k]} onChange={e=>setEntry(p=>({...p,[k]:e.target.value}))} placeholder={ph} style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,padding:'10px 12px',fontFamily:"'JetBrains Mono',monospace",fontSize:16,color:C.t0,width:'100%',outline:'none',marginTop:4}}/></div>)}</div><div style={{display:'flex',gap:8}}><Btn onClick={()=>setShowLog(false)} variant="ghost" small>Cancel</Btn><Btn onClick={logBody} small>Save</Btn></div></Card>}
    {bodyLog.length>1?<Card><Label>Weight & Body Fat Trend</Label><div style={{height:160,marginTop:12}}><ResponsiveContainer width="100%" height="100%"><LineChart data={bodyLog}><XAxis dataKey="date" tickFormatter={d=>d?.slice(5)} tick={{fill:C.t2,fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false}/><YAxis yAxisId="bw" domain={['dataMin - 1','dataMax + 1']} tick={{fill:C.t2,fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} width={26}/><YAxis yAxisId="bf" orientation="right" domain={['dataMin - 1','dataMax + 1']} tick={{fill:C.t2,fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} width={26}/><Tooltip contentStyle={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:8,fontFamily:'JetBrains Mono',fontSize:11}}/><Line yAxisId="bw" type="monotone" dataKey="weight" stroke={C.blue} strokeWidth={2} dot={{fill:C.blue,r:3}} name="Weight (kg)"/><Line yAxisId="bf" type="monotone" dataKey="bf" stroke={C.amber} strokeWidth={2} dot={{fill:C.amber,r:3}} name="BF %" strokeDasharray="4 2"/></LineChart></ResponsiveContainer></div></Card>:<Card><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:C.t2,textAlign:'center',padding:20}}>Log measurements to see trend</div></Card>}
    {bodyLog.length>0&&(()=>{const l=bodyLog[bodyLog.length-1],f=bodyLog[0];const lm=l.weight*(1-(l.bf||20)/100);const lmc=f.weight?lm-(f.weight*(1-(f.bf||20)/100)):0;return<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10}}>{[{la:'Weight',v:l.weight,u:'kg',c:C.blue,d:f.weight?`${(l.weight-f.weight).toFixed(1)}kg`:''},{la:'Body Fat',v:l.bf||'—',u:'%',c:C.amber,d:l.bf&&f.bf?`${(l.bf-f.bf).toFixed(1)}%`:''},{la:'Lean Mass',v:Math.round(lm*10)/10,u:'kg',c:C.green,d:`${lmc>=0?'+':''}${lmc.toFixed(1)}kg`}].map(({la,v,u,c,d})=><Card key={la} style={{textAlign:'center',padding:'12px 8px'}}><Label>{la}</Label><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:18,color:c,marginTop:6}}>{v}<span style={{fontSize:9,color:C.t2}}>{u}</span></div>{d&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:C.t2,marginTop:4}}>{d}</div>}</Card>)}</div>})()}
  </div>}

  </>)}
</div>

);
}

// ═══════════════════════════════════════════════════
// COACH CHAT
// ═══════════════════════════════════════════════════
function CoachScreen({whoop}){
const [messages,setMessages]=useState([]);
const [input,setInput]=useState('');
const [loading,setLoading]=useState(false);
const [initialized,setInitialized]=useState(false);
const bottomRef=useRef(null);

useEffect(()=>{const saved=DB.getChatHistory();if(saved.length>0){setMessages(saved);}else{setMessages([{role:'assistant',content:"I'm your training coach. I have full context of your goals (100kg bench, single-arm pull-up), WHOOP recovery data, session history, and progression.\n\nAsk me anything — programming questions, technique, whether to train today, what RPE 8 feels like, or why a certain exercise is in your plan."}]);}setInitialized(true);},[]);
useEffect(()=>{if(initialized)DB.saveChatHistory(messages);bottomRef.current?.scrollIntoView({behavior:'smooth'});},[messages,initialized]);

const buildContext=()=>{
const sessions=DB.getSessions(10);
const goals=DB.getGoals().filter(g=>g.status!=='paused').sort((a,b)=>a.priority-b.priority);
const vol=weekVol(sessions);
const goalCtx=goals.map(g=>{
const h=g.exerciseId?DB.getEx(g.exerciseId):{};
return `P${g.priority} ${g.title}: target=${g.targetValue}${g.unit}, current=${h.bestE1RM?Math.round(h.bestE1RM)+'kg e1RM':h.lastWeight?h.lastWeight+'kg':'not yet logged'}${h.plateau?' [PLATEAU]':''}${g.gated?` [GATED: ${g.gateLabel}]`:''}`;  }).join('\n'); return`ATHLETE CONTEXT:
ACTIVE GOALS:
${goalCtx||'No active goals set'}
WHOOP: Recovery ${whoop.recovery}/100, HRV ${whoop.hrv}ms, Sleep ${whoop.sleepHours}h, Strain ${whoop.strain}
Tomorrow prediction: ${Engine.predictTomorrow(whoop).label}
Weekly volume: ${Object.entries(MUSCLE_TARGETS).map(([m,t])=>`${m}:${vol[m]||0}/${t}`).join(', ')}
Sessions logged: ${sessions.length}
Recent feel: ${sessions.slice(0,3).filter(s=>s.feel).map(s=>`${s.sessionLabel}=${s.feelLabel}`).join(', ')||'none yet'}
Athlete: Advanced, recomp, 84kg ~20% BF, home gym (barbell, rack, dumbbells, cable)`;
};

const send=async()=>{
if(!input.trim()||loading)return;
const userMsg={role:'user',content:input.trim()};
const newMessages=[...messages,userMsg];setMessages(newMessages);setInput('');setLoading(true);
try{
const context=buildContext();
const apiMessages=[{role:'user',content:`You are an elite strength and conditioning coach. Athlete data:\n\n${context}\n\nBe direct and specific. Reference their actual numbers. 2-4 sentences for simple questions. Never give generic advice.`},{role:'assistant',content:'Understood. I have full context on this athlete.'}, ...newMessages.slice(1).map(m=>({role:m.role,content:m.content}))];
const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':API_KEY,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:600,messages:apiMessages})});
const data=await res.json();
if(data.type==='error'){
const reason=data.error?.message||'Unknown API error';
setMessages(prev=>[...prev,{role:'assistant',content:`API error: ${reason}`}]);
return;
}
const reply=data.content?.find(b=>b.type==='text')?.text||'Empty response — try again.';
setMessages(prev=>[...prev,{role:'assistant',content:reply}]);
}catch(err){setMessages(prev=>[...prev,{role:'assistant',content:`Connection failed: ${err.message||'Check network and try again.'}`}]);}
finally{setLoading(false);}
};

const SUGGESTIONS=['What should I do if bench feels too easy?','Explain RPE 8 to me with a real example','Should I train today?','Why do I do face pulls every session?','How long until I hit 100kg bench at my current rate?','My shoulder feels tight before pressing — what do I do?'];

return(
<div style={{display:'flex',flexDirection:'column',height:'100vh',paddingBottom:68}}>
<div style={{padding:'20px 20px 12px',borderBottom:`1px solid ${C.border}`,flexShrink:0}}>
<Label>AI Coach</Label>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,color:C.t0,marginTop:4,letterSpacing:'-0.02em'}}>Coach Chat</div>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:C.t2,marginTop:2}}>Full context: goals · WHOOP · history · progression</div>
</div>
<div style={{flex:1,overflowY:'auto',padding:'16px 16px 8px'}}>
{messages.map((m,i)=>(
<div key={i} style={{display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start',marginBottom:12,animation:'fadeIn 0.2s ease'}}>
{m.role==='assistant'&&<div style={{width:28,height:28,borderRadius:'50%',background:C.green+'22',border:`1px solid ${C.green}44`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginRight:8,marginTop:2}}><span style={{fontSize:12}}>⚡</span></div>}
<div style={{maxWidth:'82%',background:m.role==='user'?C.blue+'22':C.bg2,border:`1px solid ${m.role==='user'?C.blue+'44':C.border}`,borderRadius:m.role==='user'?'16px 16px 4px 16px':'16px 16px 16px 4px',padding:'10px 14px'}}>
<div style={{fontFamily:"'Syne',sans-serif",fontSize:14,color:C.t0,lineHeight:1.6,whiteSpace:'pre-wrap'}}>{m.content}</div>
</div>
</div>
))}
{loading&&<div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}><div style={{width:28,height:28,borderRadius:'50%',background:C.green+'22',border:`1px solid ${C.green}44`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><span style={{fontSize:12}}>⚡</span></div><div style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:'16px 16px 16px 4px',padding:'12px 16px',display:'flex',gap:6,alignItems:'center'}}>{[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:'50%',background:C.green,animation:`pulse 1.2s ease ${i*0.2}s infinite`}}/>)}</div></div>}
{messages.length===1&&!loading&&<div style={{marginTop:8}}><Label>Suggested Questions</Label><div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:10}}>{SUGGESTIONS.map(s=><button key={s} onClick={()=>setInput(s)} style={{background:C.bg2,border:`1px solid ${C.border}`,borderRadius:20,padding:'8px 14px',cursor:'pointer',fontFamily:"'Syne',sans-serif",fontSize:12,color:C.t1,textAlign:'left'}}>{s}</button>)}</div></div>}
<div ref={bottomRef}/>
</div>
<div style={{padding:'8px 16px 12px',borderTop:`1px solid ${C.border}`,flexShrink:0,background:C.bg0}}>
<div style={{display:'flex',gap:8,alignItems:'flex-end'}}>
<textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Ask your coach anything..." rows={1} style={{flex:1,background:C.bg2,border:`1px solid ${C.border}`,borderRadius:12,padding:'12px 14px',fontFamily:"'Syne',sans-serif",fontSize:14,color:C.t0,outline:'none',lineHeight:1.5,maxHeight:100,overflowY:'auto'}}/>
<button onClick={send} disabled={!input.trim()||loading} style={{background:input.trim()&&!loading?C.green:'transparent',border:`1px solid ${input.trim()&&!loading?'transparent':C.border}`,borderRadius:12,width:44,height:44,cursor:input.trim()&&!loading?'pointer':'not-allowed',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,transition:'all 0.2s'}}>
{loading?<Spinner size={18}/>:<span style={{color:input.trim()?C.bg0:C.t2,fontSize:16}}>↑</span>}
</button>
</div>
</div>
</div>
);
}

// ═══════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════
export default function App(){
const [screen,setScreen]=useState('dashboard');
const{whoop,needsAuth,refetchWhoop}=useWHOOP();
return(
<div style={{
fontFamily:"'Syne',sans-serif",
background:C.bg0,
minHeight:'100vh',maxWidth:430,margin:'0 auto',
position:'relative',
}}>
{/* Subtle radial ambient */}
<div style={{position:'fixed',top:0,left:0,right:0,height:300,background:`radial-gradient(ellipse at 50% 0%, ${C.green}08 0%, transparent 70%)`,pointerEvents:'none',zIndex:0}}/>
<GlobalStyles/>
<div style={{paddingBottom:68,position:'relative',zIndex:1}}>
{screen==='dashboard'&&<DashboardScreen setScreen={setScreen} whoop={whoop} needsAuth={needsAuth} refetchWhoop={refetchWhoop}/>}
{screen==='workout'&&<WorkoutScreen whoop={whoop}/>}
{screen==='goals'&&<GoalsScreen/>}
{screen==='analytics'&&<AnalyticsScreen whoop={whoop}/>}
{screen==='coach'&&<CoachScreen whoop={whoop}/>}
</div>
<BottomNav screen={screen} setScreen={setScreen}/>
</div>
);
}