import {trainingHTML,bindTraining} from './training.mjs';
import {PEOPLE} from './identity.mjs';
import {leadHTML,bindLead} from './lead.mjs';
const endpoint='https://xrmemory-calibration-20261217.awareegret1024.chatgpt.site/api/calibration';
const version='CAL-20261217-v1',enc=new TextEncoder();
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let session=null,seq=0,dirty=false;
export function closeCalibration(){session=null;seq++;dirty=false}
export async function startCalibration(account,password){
 const m=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:enc.encode('IXRI-CAL-20261217/'+account),iterations:600000,hash:'SHA-256'},m,{name:'HMAC',hash:'SHA-256',length:256},false,['sign']);
 session={account,key};
}
async function request(command){
 const {account,key}=session;
 const payload=JSON.stringify({...command,version,time:Date.now(),op:crypto.randomUUID()});
 const sig=Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(payload))),x=>x.toString(16).padStart(2,'0')).join('');
 const res=await fetch(endpoint,{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({account,payload,sig}),signal:AbortSignal.timeout(18000)});
 if(!res.ok)throw Error(({401:'인증에 실패했습니다. 다시 로그인하세요.',409:'다른 기기에서 먼저 저장했습니다. 입력을 복사한 뒤 서버 기록을 다시 불러오세요.',412:'기기의 시각과 해당 배포 버전을 확인해 주세요.',422:'필수 항목과 진행 순서를 확인하세요.'})[res.status]||'서버에서 접수를 확인하지 못했습니다.');
 const data=await res.json();
 if(data.version!==version||(account==='LEAD'?!data.reviewers:data.reviewer?.id!==account))throw Error('응답 확인 실패');
 return data;
}
const msg=err=>err instanceof TypeError||err.name==='TimeoutError'?'연결이 끊겼습니다. 제출 여부를 확인하려면 서버 기록을 다시 불러오세요.':err.message;
const when=s=>new Date(s).toLocaleString('ko-KR');
const receipt=s=>'<div class="cal-ok">접수 완료 · '+e(when(s.at))+'<br>접수 ID <code>'+e(s.receipt)+'</code></div>';
const labels={Include:'포함 제안',Exclude:'제외 제안',Unclear:'확인 필요'};
function work(s,p){
 const d=s.draft||{};
 const choice=(k,v,l,type='radio')=>`<label class="cal-choice"><input type="${type}" name="${k}" value="${v}" ${(type==='checkbox'?d.roles?.includes(v):String(d[k])===v)?'checked':''}> ${l}</label>`;
 return `<section class="cal-card"><div class="eyebrow">${p.common?'공통':'교차'} · ${p.id} · ${p.gid}</div>
 <h2>${e(p.title)}</h2>
 <p>원문을 열어 제목과 판본을 대조하세요. 기관 로그인이 필요할 수 있습니다. 제목이나 초록만으로 판정하지 마세요.</p>
 <div class="cal-links"><a target="_blank" rel="noopener noreferrer" href="${e(p.url)}">${p.id==='CAL-11'?'공개 사전본 열기':'출판사 원문 열기'}</a><a target="_blank" rel="noopener" href="./#codebook">판정 기준표</a></div>
 <details><summary>보관본 확인 · SHA-256</summary><code>${e(p.hash)}</code><p>이 값은 팀 보관본의 해시입니다. 다른 판본을 읽었다면 아래에 실제 판본을 명시하세요.</p></details>
 <details ${s.blocked?'open':''}><summary>원문 접근 문제를 총괄에게 알리기</summary>
 <form id="cal-block"><p>읽을 수 없는 이유를 보내세요. 해당 논문은 제출할 때까지 보류됩니다.</p><textarea required maxlength="1000" name="text" aria-label="접근 문제">${e(s.blocked?.text)}</textarea><button class="secondary">총괄에게 보류 사유 전송</button> ${s.blocked?'전송됨 · '+when(s.blocked.at):''}<p role="alert"></p></form></details>
 </section>
 <form id="cal-paper" class="cal-card">
 <h2>독립 판독 기록</h2><p>이전 평정이나 상대 의견을 참조하지 말고 원문에서 직접 확인한 내용을 적으세요. 총괄은 제출본만 읽습니다.</p>
 <label>읽은 판본 또는 원문 출처<input name="source" maxlength="350" required placeholder="출판본, 저자 공개본, 버전 번호 등" value="${e(d.source)}"></label>
 <fieldset><legend>범위에 대한 제안</legend>${Object.entries(labels).map(([v,l])=>choice('decision',v,l)).join('')}</fieldset>
 <fieldset><legend>근거가 있는 역할 · 복수 선택</legend>${['개념·경계','직접 재경험','기반 기술','인간·사회 실증'].map((l,i)=>choice('roles','C'+i,'C'+i+' '+l,'checkbox')).join('')}<p>포함은 한 가지 이상, 제외는 선택하지 마세요. 확인 필요는 미선택도 가능합니다.</p></fieldset>
 <label>근거 위치<input name="location" required maxlength="300" placeholder="PDF 쪽수, 절, 그림·표 번호" value="${e(d.location)}"></label>
 <label>판정 근거<textarea required name="reason" maxlength="3000" rows="6" placeholder="어떤 기준을 확인했나요? 각 역할별 관찰 내용과 근거를 적으세요. 제외 시 다른 경로까지 확인한 범위를 적으세요.">${e(d.reason)}</textarea></label>
 <label>불분명한 기준 또는 질문<textarea name="question" maxlength="1000" placeholder="확인 필요를 선택한 경우 필수">${e(d.question)}</textarea></label>
 <fieldset><legend>이 논문의 과거 판정을 본 적이 있나요?</legend>${choice('prior','true','예')}${choice('prior','false','아니요')}</fieldset>
 <label>읽기와 기록에 걸린 시간(분)<input name="minutes" type="number" min="1" max="1440" required value="${d.minutes||''}"></label>
 <p>초안은 다른 기기에서도 이어 쓸 수 있습니다. 제출 후에는 잠깁니다. 수정이 필요하면 접수 ID와 함께 총괄에게 알려주세요.</p>
 <div class="cal-links"><button type="button" id="cal-draft" class="secondary">초안 저장</button><button class="primary">판독 제출</button></div><p role="alert"></p><div role="status">${d.at?'초안 저장됨 · '+when(d.at):''}</div></form>`;
}
function review(data,step,notice){
 const s=data.reviewer,n=s.phase0.length,k=s.submissions.length,p=data.papers[k];
 const progress=n+k+Number(!!s.feedback);
 const next=n<3?'Phase 0 · 판독 준비':s.feedback?'교육과 보정 완료':p?'Phase 1 · '+(k+1)+'번째 판독':'Phase 1 · 마무리';
 return `<div class="cal"><div class="eyebrow">${s.id} · ${version}</div><h1>${next}</h1>
 <p>교육 ${n}/3 · 논문 ${k}/8 · 마무리 ${s.feedback?'완료':'대기'}</p><progress max="12" value="${progress}"></progress>
 ${notice||''}
 <div class="cal-links">${['안내','기준 확인','판독 연습'].map((t,i)=>i<n?`<button class="text-button" data-step="${i}">${t} 다시 보기</button>`:'').join('')}${step<n?'<button class="primary" data-step="99">현재 작업으로 돌아가기</button>':''}</div>
 ${step<n||n<3?trainingHTML(s.phase0,Math.min(n,step)):''}
 ${step>=n&&n===3?`<details class="cal-list"><summary>내 배정 8편과 제출 내역 · 공통 4편, 교차 4편</summary>${data.papers.map((item,i)=>`<div><b>${item.id} · ${i<k?'제출됨':i===k?'현재 작업':'대기'}</b> ${e(item.title)}${i<k?'<details><summary>제출본</summary>'+details(s.submissions[i])+'</details>':''}</div>`).join('')}</details>`+(p?work(s,p):s.feedback?'<div class="cal-card"><h2>모든 과제를 마쳤습니다.</h2><p>총괄이 확인한 후 후속 절차를 안내합니다. 이 결과는 기준 보정에만 사용합니다.</p>'+e(s.feedback.text)+receipt(s.feedback)+'</div>':'<form class="cal-card" id="cal-end"><h2>기준에 대한 의견</h2><p>판단하기 어려웠던 논문 번호와 기준, 개선 의견을 적으세요. 없으면 “없음”으로 마치세요.</p><textarea name="text" required maxlength="2000" aria-label="최종 의견"></textarea><button class="primary">의견 제출하고 마치기</button><p role="alert"></p></form>'):''}</div>`;
}
function details(r){return '<p>'+[labels[r.decision],r.roles.join(', '),r.source,r.location,r.reason,r.question,r.minutes+'분',r.prior?'과거 판정 열람':'과거 판정 미열람'].map(e).join('<br>')+'</p>'+receipt(r)}
export function leaveCalibration(){
 if(dirty && !confirm('아직 저장하지 않은 내용이 있습니다. 저장하지 않고 이동할까요?'))return false;
 dirty=false;return true;
}
document.addEventListener('click',ev=>{
 if(!dirty)return;
 const link=ev.target.closest('a, #logout');
 if(link&&link.target!=='_blank'&&!leaveCalibration()){ev.preventDefault();ev.stopImmediatePropagation()}
},true);
window.addEventListener('beforeunload',ev=>{if(dirty){ev.preventDefault();ev.returnValue=true}});
export function mount(root){
 const gen=++seq;
 dirty=false;
 const alive=()=>gen===seq&&session&&root.isConnected;
 const reload=()=>{if(!dirty||confirm('저장하지 않은 내용을 버리고 서버 기록을 불러올까요?'))mount(root)};
 root.innerHTML='<p role="status">배정과 제출 기록을 확인하고 있습니다…</p>';
 request({action:'read'}).then(data=>{if(alive())paint(data)}).catch(err=>{if(alive()){root.innerHTML='<p role="alert">'+e(msg(err))+'</p><button class="primary">다시 시도</button>';root.querySelector('button').onclick=reload}});
 function paint(data,step=99,notice=''){
  const s=data.reviewer;
  root.innerHTML='<div class="cal-sync"><button class="secondary">서버 기록 새로고침</button></div>'+(s?review(data,step,notice):leadHTML(data));
  root.querySelector('.cal-sync button').onclick=reload;
  if(!s){
   root.querySelectorAll('.ixl-reviewer header strong').forEach(el=>{
    const info=PEOPLE.find(p=>p.id===el.textContent);if(info&&info.name!==info.id)el.textContent+=' · '+info.name;
   });
   bindLead(root,data,reload);return
  }
  const p=data.papers[s.submissions.length];
  let pending=false;
  async function write(body){
   if(pending)return;pending=true;
   const buttons=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled)')];
   buttons.forEach(b=>b.disabled=true);
   try{
    const result=await request({rev:s.rev,...body});
    if(!alive())return;
    const r=result.reviewer;
    if(body.action==='draft'||body.action==='block'){
     s.rev=r.rev;s.draft=r.draft;s.blocked=r.blocked;
     if(body.action==='draft'){dirty=false;root.querySelector('#cal-paper [role=status]').textContent='초안 저장됨 · '+when(r.draft.at)}
     else root.querySelector('#cal-block [role=alert]').textContent='보류 사유를 총괄에게 전송했습니다.';
     return;
    }
    dirty=false;paint(result,99,body.action==='finish'?'':receipt(body.action==='train'?r.phase0.at(-1):r.submissions.at(-1)));window.scrollTo(0,0)
   }catch(err){throw Error(msg(err))}finally{pending=false;buttons.forEach(b=>b.disabled=false)}
  }
  root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{if(!dirty||confirm('저장하지 않은 입력을 버릴까요?')){dirty=false;paint(data,+b.dataset.step);window.scrollTo(0,0)}});
  root.querySelectorAll('form,.tr-wrap').forEach(f=>f.oninput=()=>dirty=true);
  if(s.phase0.length<3&&step>=s.phase0.length)bindTraining(root,s.phase0,s.phase0.length,answer=>write({action:'train',step:s.phase0.length,answer}));
  const act=(form,fn)=>async ev=>{ev.preventDefault();let out=form.querySelector('[role=alert]');out.textContent='';try{await fn(new FormData(form))}catch(err){out.textContent=err.message}};
  const form=root.querySelector('#cal-paper');
  if(form){
   const send=action=>act(form,async fd=>{
    const values={...Object.fromEntries(fd),decision:fd.get('decision')||'',prior:fd.has('prior')?fd.get('prior')==='true':null,roles:fd.getAll('roles'),minutes:Number(fd.get('minutes'))};
    if(action==='submit'){
     if(!values.decision||values.prior===null)throw Error('판정과 과거 판정 열람 여부를 선택하세요.');
     if(values.decision==='Include'&&!values.roles.length||values.decision==='Exclude'&&values.roles.length)throw Error('포함은 역할을 선택하고 제외는 역할 선택을 해제하세요.');
     if(values.decision==='Unclear'&&!values.question.trim())throw Error('확인이 필요한 기준을 질문에 적으세요.');
     if(!confirm(p.id+' 판독을 제출할까요? 접수 후에는 변경할 수 없습니다.'))return;
    }
    await write({action,id:p.id,hash:p.hash,...values})
   });
   form.onsubmit=send('submit');root.querySelector('#cal-draft').onclick=send('draft');
   const block=root.querySelector('#cal-block');block.onsubmit=act(block,fd=>write({action:'block',id:p.id,hash:p.hash,text:fd.get('text')}));
  }
  const end=root.querySelector('#cal-end');if(end)end.onsubmit=act(end,fd=>write({action:'finish',text:fd.get('text')}));
 }
}
