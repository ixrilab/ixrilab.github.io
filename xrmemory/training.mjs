const titles = ['시작 안내와 확인', '기준표 이해 확인', '원문으로 연습하기'];
const questions = [
 {q:'C1에서 자유 시점 탐색은 가능하지만 콘텐츠 반응은 보고되지 않았습니다. 어떻게 확인할까요?', choices:['두 기능이 모두 있어야 하므로 C1 미충족이다','같은 사례의 C1-1~3을 확인하고, 탐색 근거로 C1-4를 판단한다','탐색이 있으므로 전체 적격성을 확정한다'], a:1, why:'C1-4는 공간 탐색 또는 콘텐츠 상호작용 중 하나면 됩니다. 같은 사례의 나머지 요건과 서지 조건도 확인하세요.'},
 {q:'원문에서 정보를 찾지 못했습니다. 바로 제외해도 될까요?', choices:['정보 부족은 확인 필요로 남기고 확인 범위를 적는다','미보고는 언제나 미충족이다','빈칸을 미충족으로 바꾼다'], a:0, why:'미확인, 명시적 미충족, 정보 부족을 구별합니다. 제외 전 다른 경로와 확인 범위를 살피세요.'},
 {q:'일반 기술 논문이 향후 경험 기록에 쓸 수 있다고만 제안합니다. 무엇을 확인할까요?', choices:['활용 가능성만으로 C2를 충족한다','C1이 아니면 모든 경로를 제외한다','C2의 구체적 개발 맥락과 실제 수행 근거를 찾고 다른 경로도 확인한다'], a:2, why:'미래 활용 언급만으로 C2를 충족하지 않습니다. C0~C3는 각각의 요건으로 확인합니다.'}
];
const escape = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function trainingHTML(phase0, step=phase0.length){
 const done=Array.isArray(phase0)?phase0.length:0;
 const i=Math.max(0,Math.min(2,Number(step)||0));
 const readonly=i<done;
 const intro='<p class="tr-kicker">PHASE 0 · 판독 준비</p><h1>'+titles[i]+'</h1>';
 const progress='<ol class="tr-progress" aria-label="준비 단계">'+titles.map((t,n)=>'<li class="'+(n===i?'current':n<done?'complete':'')+'"><span>'+(n<done?'✓':n+1)+'</span> '+t+'</li>').join('')+'</ol>';
 let body='';
 if(i===0) body=`
 <p>기준을 읽고 근거를 남기는 연습입니다. 각자 독립적으로 판단하고, 실제 포함 여부는 연구팀이 결정합니다.</p>
 <div class="tr-card"><h2>진행 순서</h2><ol><li>네 명이 공통 4편을 각자 판독합니다.</li><li>이후 8편은 두 명씩 배정받아 판독합니다. 각자 공통 4편과 교차 4편, 총 8편을 읽습니다.</li><li>8편을 마치면 마지막 의견을 제출하세요. 총괄이 제출본을 비교합니다.</li></ol></div>
 <div class="tr-card"><h2>화면에서 할 일</h2><p>배정된 원문을 열고 유형별 근거와 위치를 적으세요. 초안 저장은 제출이 아닙니다. 제출 후 접수 ID와 서버 시각을 확인하세요. 접수 확인 전에는 완료로 세지 않습니다.</p><p>원문이 열리지 않으면 보류 사유를 전송하고, 기준이 모호하면 확인 필요와 질문을 남기세요. 다른 판독자의 판단을 먼저 보거나 추측하지 마세요.</p></div>
 <label class="tr-check"><input type="checkbox" data-tr-ack> 독립 판독과 접수 절차를 확인했습니다.</label>`;
 if(i===1) body=`
 <p>각 문항에서 답을 고르세요. 설명을 읽고 다시 선택할 수 있습니다.</p>
 <div class="tr-card"><p><b>C0</b> 개념 논증 · <b>C1</b> 직접 재경험 · <b>C2</b> 기반 기술 · <b>C3</b> 인간·사회 실증</p><p>경로 사이는 OR, 경로 안 필수 요건은 AND입니다. C1의 참여 요건은 공간 탐색 또는 콘텐츠 상호작용 중 하나면 됩니다.</p><a href="./#codebook" target="_blank" rel="noopener">기준표 열기 ↗</a></div>
 ${questions.map((q,n)=>'<fieldset class="tr-card tr-question" data-tr-question="'+n+'"><legend>문항 '+(n+1)+'</legend><p>'+q.q+'</p>'+q.choices.map((c,k)=>'<label class="tr-option"><input type="radio" name="tr-q'+n+'" value="'+k+'"> '+c+'</label>').join('')+'<p class="tr-feedback" aria-live="polite"></p></fieldset>').join('')}`;
 if(i===2) body=`
 <p>공개 연습 원문을 읽고 한 경로를 검토하세요. 정답을 맞히는 과제가 아닙니다. 원문에서 확인한 내용과 불확실한 점을 구별해 적으세요.</p>
 <div class="tr-card"><h2>연습 원문</h2><p>XRMR-SCR-0005 · PDF 및 페이지 보기</p><a href="./papers/XRMR-SCR-0005.html" target="_blank" rel="noopener">원문 열기 ↗</a></div>
 <form class="tr-form" data-tr-form>
 <label>검토할 역할<select name="role" required><option value="">선택하세요</option><option>C0</option><option>C1</option><option>C2</option><option>C3</option></select></label>
 <label>판정 연습<select name="decision" required><option value="">선택하세요</option><option>경로 충족</option><option>경로 미충족</option><option>확인 필요</option></select></label>
 <label>근거 위치<input name="locator" required maxlength="250" placeholder="예: PDF p. 4, §3, 그림 2"></label>
 <label>근거와 이유<textarea name="reason" required maxlength="2200" rows="5" placeholder="원문에서 확인한 내용, 해당 요건과의 연결, 확인 범위 또는 남은 의문을 적으세요."></textarea></label>
 </form>`;
 return '<section class="tr-wrap" aria-label="판독 준비">'+intro+progress+'<div class="tr-body">'+body+'</div>'+(readonly?'<p class="tr-status">✓ 완료한 단계입니다.</p>':'<div class="tr-actions"><button type="button" class="primary tr-submit" data-tr-submit>확인하고 완료하기</button><p data-tr-error role="status" aria-live="polite"></p></div>')+(i===2?'<p class="tr-foot">연습 후 남은 질문은 총괄에게 전달하세요. 어떤 요건에서 막혔는지와 원문 위치를 함께 적으세요. 이 기록은 최종 연구 판정에 포함되지 않습니다.</p>':'')+'</section>';
}
export function bindTraining(root,phase0,step,submit){
 const wrap=root.matches?.('.tr-wrap')?root:root.querySelector('.tr-wrap');
 if(!wrap)return;
 if(Number(step)<(Array.isArray(phase0)?phase0.length:0))wrap.querySelectorAll('input,select,textarea,button').forEach(el=>{el.disabled=true;});
 const button=wrap.querySelector('[data-tr-submit]');
 const error=wrap.querySelector('[data-tr-error]');
 wrap.querySelectorAll('.tr-question input').forEach(el=>el.addEventListener('change',()=>{
  const field=el.closest('[data-tr-question]'), q=questions[Number(field.dataset.trQuestion)];
  const correct=Number(el.value)===q.a;
  const fb=field.querySelector('.tr-feedback');
  fb.textContent=(correct?'✓ 맞습니다. ':'다시 확인하세요. ')+q.why;
  fb.classList.toggle('ok',correct);
 }));
 button?.addEventListener('click',async()=>{
  let answer='';
  const fail=msg=>{if(error)error.textContent=msg;};
  if(Number(step)===0){
   if(!wrap.querySelector('[data-tr-ack]')?.checked)return fail('안내 확인란을 선택하세요.');
   answer='독립 판독 및 접수 절차 확인';
  }else if(Number(step)===1){
   const picks=questions.map((q,n)=>wrap.querySelector('input[name="tr-q'+n+'"]:checked'));
   if(picks.some((p,n)=>!p||Number(p.value)!==questions[n].a))return fail('모든 문항의 답을 확인하세요. 설명을 읽고 다시 선택할 수 있습니다.');
   answer=JSON.stringify(picks.map((p,n)=>({question:n+1,answer:Number(p.value)})));
  }else{
   const form=wrap.querySelector('[data-tr-form]');
   if(!form?.reportValidity())return;
   const data=Object.fromEntries(new FormData(form).entries());
   if(Object.values(data).some(v=>!String(v).trim()))return fail('모든 항목을 입력하세요.');
   answer=JSON.stringify(data);
  }
  if(answer.length>3000)return fail('입력 내용을 3,000자 이내로 줄여 주세요.');
  button.disabled=true;
  fail('');
  try{await submit(answer);}catch(e){fail(e?.message||'저장하지 못했습니다. 다시 시도하세요.');}
  finally{button.disabled=false;}
 });
}
