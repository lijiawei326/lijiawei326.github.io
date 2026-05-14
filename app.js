// ===== Particles =====
const C=document.getElementById('particles'),X=C.getContext('2d');
let P=[],M={x:null,y:null};
function rz(){C.width=innerWidth;C.height=innerHeight}rz();onresize=rz;
onmousemove=e=>{M.x=e.clientX;M.y=e.clientY};
class Pt{constructor(){this.x=Math.random()*C.width;this.y=Math.random()*C.height;this.r=Math.random()*.8+.3;this.sx=(Math.random()-.5)*.25;this.sy=(Math.random()-.5)*.25;this.o=Math.random()*.2+.05;this.c=['#00d4ff','#a855f7','#3b82f6'][~~(Math.random()*3)]}update(){this.x+=this.sx;this.y+=this.sy;if(this.x<0||this.x>C.width)this.sx*=-1;if(this.y<0||this.y>C.height)this.sy*=-1;if(M.x){const dx=M.x-this.x,dy=M.y-this.y,d=Math.sqrt(dx*dx+dy*dy);if(d<100){this.x-=dx*.005;this.y-=dy*.005}}}draw(){X.beginPath();X.arc(this.x,this.y,this.r,0,Math.PI*2);X.fillStyle=this.c;X.globalAlpha=this.o;X.fill()}}
for(let i=0;i<50;i++)P.push(new Pt);
!function anim(){X.clearRect(0,0,C.width,C.height);P.forEach(p=>{p.update();p.draw()});for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const dx=P[i].x-P[j].x,dy=P[i].y-P[j].y,d=Math.sqrt(dx*dx+dy*dy);if(d<90){X.beginPath();X.moveTo(P[i].x,P[i].y);X.lineTo(P[j].x,P[j].y);X.strokeStyle='#00d4ff';X.globalAlpha=.02*(1-d/90);X.lineWidth=.4;X.stroke()}}X.globalAlpha=1;requestAnimationFrame(anim)}();

// ===== Scroll fade-in with stagger =====
const fadeObs=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      const parent=entry.target.parentElement;
      const siblings=Array.from(parent.querySelectorAll('.fade-in'));
      const idx=siblings.indexOf(entry.target);
      entry.target.style.transitionDelay=(idx*80)+'ms';
      entry.target.classList.add('visible');
    }
  });
},{threshold:.1});
document.querySelectorAll('.fade-in').forEach(el=>fadeObs.observe(el));

// ===== Card glow follow mouse =====
document.querySelectorAll('.glass-card').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const rect=card.getBoundingClientRect();
    const glow=card.querySelector('.card-glow-el');
    if(glow){
      glow.style.left=(e.clientX-rect.left)+'px';
      glow.style.top=(e.clientY-rect.top)+'px';
    }
  });
});

// ===== DEMO DATA =====
const STEPS=[
  {id:'detect-att',label:'检测考勤异常',desc:'扫描异常记录',c:'var(--amber)',icon:'⚡'},
  {id:'push-att',label:'推送考勤通知',desc:'飞书主动推送',c:'var(--amber)',icon:'📤'},
  {id:'detect-ec',label:'检测出差行程',desc:'扫描泰国出差记录',c:'var(--green)',icon:'✈️'},
  {id:'push-ec',label:'推送入境卡提醒',desc:'发送模板PDF',c:'var(--green)',icon:'📄'},
  {id:'route-att',label:'路由 → 考勤Agent',desc:'语义理解 + 任务归属',c:'var(--amber)',icon:'🔀'},
  {id:'chat-att',label:'考勤多轮对话',desc:'信息收集与融合',c:'var(--cyan)',icon:'💬'},
  {id:'forward-att',label:'考勤Agent处理',desc:'解析+校验+生成记录',c:'var(--amber)',icon:'⚙️'},
  {id:'route-ec',label:'路由 → 入境卡Agent',desc:'附件识别 + 任务归属',c:'var(--green)',icon:'🔀'},
  {id:'forward-ec',label:'入境卡Agent处理',desc:'文件存储+记录创建',c:'var(--green)',icon:'⚙️'},
  {id:'confirm-all',label:'用户确认',desc:'卡片确认落库',c:'var(--purple)',icon:'✅'},
  {id:'done',label:'流程完成',desc:'两个任务全部完成',c:'var(--green)',icon:'🎉'},
];

const DEMO=[
  {t:0,chat:null,r:{step:0}},
  {t:600,chat:{t:'s',x:'⚡ 系统检测到考勤异常 · E2024001 · 5月12日下午未刷卡'},r:{step:0}},
  {t:1400,chat:{t:'a',x:'你好！系统检测到你 <b>5月12日（周一）下午</b>有考勤异常 📋\n\n未刷卡记录需要处理，请问你需要<b>补卡</b>还是<b>请假</b>？'},r:{step:1,route:'att',state:{task:'att',s:'waiting',l:'等待用户回复'},data:{t:'task_history',a:'INSERT',d:'创建考勤异常任务',f:'task_id, employee_code, service_type=attendance'}}},
  {t:3000,chat:{t:'s',x:'✈️ 系统检测到出差行程 · E2024001 · 5月16日前往泰国'},r:{step:2}},
  {t:3800,chat:{t:'a',x:'另外，你 <b>5月16日</b>有前往<b>泰国</b>的出差行程 ✈️\n\n请提前准备好入境卡材料（TDAC），填写完成后在本窗口直接上传 PDF 文件即可。'},r:{step:3,route:null,state:{task:'ec',s:'waiting',l:'等待用户上传'},data:{t:'task_history',a:'INSERT',d:'创建入境卡任务',f:'task_id, service_type=business_trip, task_type=entry_card'}}},
  {t:4200,chat:{t:'file',x:'TDAC入境卡填写手册.pdf',sz:'2.4 MB'},r:null},
  {t:6000,chat:{t:'u',x:'补卡，我下午上班了的'},r:{step:4,route:'att'}},
  {t:6500,chat:null,r:{step:5,data:{t:'conversation_message',a:'INSERT',d:'记录用户回复 → 归属考勤任务',f:'direction=inbound, task_id=att_001'}}},
  {t:7000,chat:{t:'think'}},
  {t:8000,chat:{t:'a',x:'好的，需要补卡 ✅\n\n请问你下午的<b>上班时间</b>和<b>下班时间</b>分别是几点？ 🕐'},r:null},
  {t:10000,chat:{t:'file-upload',x:'TDAC_张三_20260516.pdf',sz:'1.8 MB'},r:{step:7,route:'ec',data:{t:'conversation_message',a:'INSERT',d:'用户上传PDF → 归属入境卡任务',f:'direction=inbound, content_type=file, task_id=ec_001'}}},
  {t:10500,chat:{t:'s',x:'🔀 消息已路由至入境卡 Agent'},r:{step:8}},
  {t:11000,chat:{t:'think'}},
  {t:12000,chat:{t:'a',x:'文件已收到 ✅\n\n您上传了：<b>TDAC_张三_20260516.pdf</b>\n\n请在卡片中点击确认以完成提交。'},r:{step:8,state:{task:'ec',s:'confirming',l:'等待用户确认'},data:{t:'entry_card_submissions',a:'INSERT',d:'写入入境卡提交记录',f:'file_name, file_path, status=pending_confirmation'}}},
  {t:12500,chat:{t:'card-ec'},r:null},
  {t:14500,chat:{t:'u',x:'下午2点上班，6点下班'},r:{step:4,route:'att',data:{t:'conversation_message',a:'INSERT',d:'用户补充时间 → 归属考勤任务',f:'direction=inbound, task_id=att_001'}}},
  {t:15000,chat:{t:'think'}},
  {t:16000,chat:{t:'a',x:'信息完整！正在为你生成补卡记录 ⏳'},r:{step:6,state:{task:'att',s:'processing',l:'Agent处理中'},data:{t:'task_history',a:'UPDATE',d:'更新任务状态为 processing',f:'status=processing, aggregated_content'}}},
  {t:17000,chat:{t:'s',x:'⚙️ 考勤 Agent 处理中 · LLM解析 · 校验 · 生成补卡记录'},r:{step:6,data:{t:'abnormal_records',a:'UPDATE',d:'写入补卡草稿',f:'record_payload.fill_items=[{category:补卡, time:18:00}]'}}},
  {t:18000,chat:{t:'s',x:'✅ 考勤 Agent 处理完成 · 工时: 4.0h · 校验通过'},r:{step:6,state:{task:'att',s:'confirming',l:'等待用户确认'},data:{t:'task_history',a:'UPDATE',d:'更新任务状态为 awaiting_confirmation',f:'status=awaiting_confirmation'}}},
  {t:18500,chat:{t:'a',x:'补卡记录已生成 ✅'},r:null},
  {t:19000,chat:{t:'card-att'},r:null},
  {t:21500,chat:{t:'s',x:'👤 用户确认了考勤补卡'},r:{step:9,route:'att',state:{task:'att',s:'completed',l:'已完成'},data:{t:'abnormal_records',a:'UPDATE',d:'确认落库 all_filled=true',f:'all_filled=true'}}},
  {t:22000,chat:{t:'a',x:'补卡完成！已提交至考勤系统 🎉\n<b>5月12日 14:00-18:00（4.0小时）</b>'},r:null},
  {t:23500,chat:{t:'s',x:'👤 用户确认了入境卡提交'},r:{step:9,route:'ec',state:{task:'ec',s:'completed',l:'已完成'},data:{t:'entry_card_submissions',a:'UPDATE',d:'确认落库 status=confirmed',f:'status=confirmed'}}},
  {t:24000,chat:{t:'a',x:'入境卡提交完成！材料已归档 📄\n<b>TDAC_张三_20260516.pdf</b>'},r:{step:10}},
  {t:25000,chat:{t:'s',x:'✅ 两个任务全部完成 · 全程自动 · 0人工干预'},r:null},
];

// ===== DOM helpers =====
let stepIdx=-1;
const $=id=>document.getElementById(id);

function renderSteps(){
  const c=$('tab-flow');
  c.innerHTML=STEPS.map((s,i)=>{
    const cls=i<stepIdx?'done':i===stepIdx?'active':'';
    return `<div class="step ${cls}" id="st-${i}"><div class="step-dot" style="background:${s.c};${i===stepIdx?'box-shadow:0 0 6px '+s.c:''}"></div><div class="min-w-0"><div class="flex items-center gap-1.5"><span class="text-xs">${s.icon}</span><span class="text-xs font-medium ${i<=stepIdx?'text-white':'text-gray-600'}">${s.label}</span></div><div class="text-[11px] ${i<=stepIdx?'text-gray-500':'text-gray-700'}">${s.desc}</div></div></div>`
  }).join('');
}

function addState(s){
  const c=$('tab-state');
  const sc={pending:'s-pending',waiting:'s-waiting',processing:'s-processing',confirming:'s-confirming',completed:'s-completed'};
  const icons={att:'📋',ec:'📄'};
  c.innerHTML+=`<div class="p-2.5 rounded-lg bg-dark-800/50 border border-white/[.04]" style="animation:slideUp .3s ease-out forwards;opacity:0"><div class="flex items-center gap-2 mb-1.5"><span>${icons[s.task]||''}</span><span class="text-xs text-gray-400 font-medium">${s.task==='att'?'考勤任务':'入境卡任务'}</span></div><div class="flex items-center gap-2"><span class="state-tag ${sc[s.s]}">${s.s}</span><span class="text-[11px] text-gray-500">${s.l}</span></div></div>`;
}

function addData(d){
  const c=$('tab-data');
  const ac=d.a==='INSERT'?'text-green-400':'text-cyan-400';
  c.innerHTML+=`<div class="data-row" style="animation:slideUp .3s ease-out forwards;opacity:0"><div class="flex items-center gap-2 mb-0.5"><span class="${ac} mono text-[11px] font-bold">${d.a}</span><span class="text-amber-400 mono text-[11px]">${d.t}</span></div><div class="text-gray-400 text-xs">${d.d}</div><div class="text-gray-600 mono text-[10px] mt-0.5">${d.f}</div></div>`;
}

function addChat(m){
  const c=$('chat');
  const d=document.createElement('div');
  if(m.t==='u'){d.className='msg-u';d.textContent=m.x}
  else if(m.t==='a'){d.className='msg-a';d.innerHTML=m.x}
  else if(m.t==='s'){d.className='msg-s';d.textContent=m.x}
  else if(m.t==='think'){d.className='msg-a';d.id='thk';d.innerHTML='<div class="dot-pulse flex gap-1"><span class="w-1.5 h-1.5 rounded-full bg-gray-500 inline-block"></span><span class="w-1.5 h-1.5 rounded-full bg-gray-500 inline-block"></span><span class="w-1.5 h-1.5 rounded-full bg-gray-500 inline-block"></span></div>'}
  else if(m.t==='file'||m.t==='file-upload'){
    const isUpload=m.t==='file-upload';
    d.className=isUpload?'msg-file':'msg-a';
    d.style.maxWidth=isUpload?'78%':'82%';
    d.style.marginRight=isUpload?'0':'32px';
    d.style.marginLeft=isUpload?'32px':'0';
    d.style.alignSelf=isUpload?'flex-end':'flex-start';
    d.innerHTML=`<div class="flex items-center gap-2.5 ${isUpload?'bg-blue-600/15 border-blue-500/20':'bg-amber-600/10 border-amber-500/15'} border rounded-lg px-3.5 py-2.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${isUpload?'#60a5fa':'#fbbf24'}" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg><div><div class="text-sm text-white">${m.x}</div><div class="text-xs text-gray-500">${m.sz} · ${isUpload?'用户上传':'系统发送'}</div></div></div>`
  }
  else if(m.t==='card-att'){
    d.className='msg-card';
    d.innerHTML=`<div class="bg-gradient-to-br from-amber-600/10 to-orange-600/10 border border-amber-500/20 rounded-xl p-4"><div class="text-center mb-3"><div class="text-amber-300 text-sm font-semibold">考勤补卡确认</div></div><div class="grid grid-cols-2 gap-2 text-xs mb-3"><div><span class="text-gray-500">类型</span> <span class="text-white">补卡</span></div><div><span class="text-gray-500">日期</span> <span class="text-white">2026-05-12</span></div><div><span class="text-gray-500">时段</span> <span class="text-white">14:00-18:00</span></div><div><span class="text-gray-500">工时</span> <span class="text-cyan-400 font-bold">4.0h</span></div></div><div class="text-xs text-gray-500 mb-3">事由：忘打卡</div><div class="flex gap-2 justify-center"><button class="px-5 py-2 bg-green-600/70 rounded-lg text-white text-xs font-medium">确认提交</button><button class="px-4 py-2 bg-gray-700/40 rounded-lg text-gray-400 text-xs">取消</button></div></div>`
  }
  else if(m.t==='card-ec'){
    d.className='msg-card';
    d.innerHTML=`<div class="bg-gradient-to-br from-green-600/10 to-emerald-600/10 border border-green-500/20 rounded-xl p-4"><div class="text-center mb-3"><div class="text-green-300 text-sm font-semibold">入境卡提交确认</div></div><div class="mb-3"><div class="text-xs text-gray-500 mb-1.5">已上传文件：</div><div class="flex items-center gap-2 bg-dark-800/50 border border-white/[.04] rounded-lg px-3 py-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg><span class="text-xs text-white">TDAC_张三_20260516.pdf</span></div></div><div class="flex gap-2 justify-center"><button class="px-5 py-2 bg-green-600/70 rounded-lg text-white text-xs font-medium">确认提交</button><button class="px-4 py-2 bg-gray-700/40 rounded-lg text-gray-400 text-xs">取消</button></div></div>`
  }
  c.appendChild(d);c.scrollTop=c.scrollHeight;
}

// ===== Route animation (SVG draw) =====
function activateRoute(target){
  // Reset all animations
  document.querySelectorAll('.route-path,.route-node-pop,.route-glow-circle').forEach(el=>el.classList.remove('animate'));

  if(target==='att'){
    $('route-att-path').classList.add('animate');
    setTimeout(()=>$('node-att-pop').classList.add('animate'),400);
    setTimeout(()=>$('node-att-glow').classList.add('animate'),800);
    // Gateway glow
    $('node-gw').querySelector('rect').setAttribute('fill','rgba(255,165,0,.12)');
    $('node-gw').querySelector('rect').setAttribute('stroke','rgba(255,165,0,.4)');
  }else if(target==='ec'){
    $('route-ec-path').classList.add('animate');
    setTimeout(()=>$('node-ec-pop').classList.add('animate'),400);
    setTimeout(()=>$('node-ec-glow').classList.add('animate'),800);
    $('node-gw').querySelector('rect').setAttribute('fill','rgba(0,255,136,.12)');
    $('node-gw').querySelector('rect').setAttribute('stroke','rgba(0,255,136,.4)');
  }
  if(target){
    setTimeout(()=>{
      $('node-gw').querySelector('rect').setAttribute('fill','rgba(0,212,255,.08)');
      $('node-gw').querySelector('rect').setAttribute('stroke','rgba(0,212,255,.3)');
    },2000);
  }
}

// ===== Demo runner =====
let timers=[];
function clearAll(){
  timers.forEach(clearTimeout);timers=[];
  $('chat').innerHTML='';$('tab-flow').innerHTML='';$('tab-state').innerHTML='';$('tab-data').innerHTML='';
  stepIdx=-1;
  activateRoute(null);renderSteps();
}

function runDemo(){
  clearAll();
  DEMO.forEach(item=>{
    const tm=setTimeout(()=>{
      if(item.chat){
        const th=$('thk');
        if(th&&item.chat.t!=='think')th.remove();
        addChat(item.chat);
      }
      if(item.r){
        if(item.r.step!==undefined&&item.r.step!==stepIdx){stepIdx=item.r.step;renderSteps()}
        if(item.r.route)activateRoute(item.r.route);
        if(item.r.state)addState(item.r.state);
        if(item.r.data)addData(item.r.data);
      }
    },item.t);
    timers.push(tm);
  });
}

function switchTab(t,btn){
  document.querySelectorAll('.tab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  $('tab-flow').classList.toggle('hidden',t!=='flow');
  $('tab-state').classList.toggle('hidden',t!=='state');
  $('tab-data').classList.toggle('hidden',t!=='data');
}

// Auto-start demo when visible
const demoObs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){runDemo();demoObs.disconnect()}})},{threshold:.1});
demoObs.observe(document.getElementById('demo'));

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a=>{a.addEventListener('click',e=>{e.preventDefault();document.querySelector(a.getAttribute('href'))?.scrollIntoView({behavior:'smooth'})})});
