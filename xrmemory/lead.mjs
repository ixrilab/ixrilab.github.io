const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arr = value => Array.isArray(value) ? value : [];
const decision = {Include:'포함',Exclude:'제외',Unclear:'추가 확인'};
const label = value => decision[value] || value || '미제출';
const date = value => { if (!value) return '—'; const d = new Date(value); return Number.isNaN(d.getTime()) ? esc(value) : esc(d.toLocaleString('ko-KR')); };
const roles = s => arr(s?.roles).slice().sort().join(' · ') || '—';
const submitted = r => arr(r.submissions);
const complete = r => submitted(r).length >= 8 && !!r.feedback;
const option = (value, text) => `<option value="${esc(value)}">${esc(text)}</option>`;
const pill = (text, tone='') => `<span class="ixl-pill ${tone}">${esc(text)}</span>`;
const field = (name, value) => `<div class="ixl-field"><dt>${esc(name)}</dt><dd>${esc(value || '—')}</dd></div>`;
function responseText(p,i){
 try{
  if(i===1)return '기준 문제 3개 정답 확인 완료';
  if(i===2){const v=JSON.parse(p.answer);return [v.role,v.decision,v.locator,v.reason].join(' · ')}
 }catch{}
 return p.answer;
}
function practice(r) {
  return `<details class="ixl-details"><summary>교육 응답과 피드백</summary>
    ${arr(r.phase0).length ? arr(r.phase0).map((p,i)=>`<div class="ixl-note"><strong>교육 응답 ${i+1}</strong><small>${date(p.at)}</small><p>${esc(responseText(p,i))}</p></div>`).join('') : '<p>아직 교육 응답이 없습니다.</p>'}
    <div class="ixl-note"><strong>보정 피드백</strong><small>${date(r.feedback?.at)}</small><p>${esc(r.feedback?.text || '아직 기록되지 않았습니다.')}</p></div></details>`;
}
function submission(s) {
  if (!s) return '<p class="ixl-muted">접수된 제출이 없습니다.</p>';
  return `<div class="ixl-result-head">${pill(label(s.decision),s.decision==='Unclear'?'warn':'')} <span>역할 ${esc(roles(s))}</span></div>
    <dl class="ixl-fields">${field('읽은 판본',s.source)}${field('근거 위치',s.location)}${field('판정 이유',s.reason)}${field('질문',s.question)}${field('소요 시간',s.minutes == null ? '—' : s.minutes+'분')}${field('과거 판정 노출',s.prior ? '있음':'없음')}${field('접수 ID',s.receipt)}${field('규칙 버전',s.version)}${field('원문 해시',s.hash)}</dl>
    <small>${date(s.at)}</small>`;
}
function comparison(data, reviewer, paper) {
  const rs=arr(data.reviewers).filter(r=>!reviewer||r.id===reviewer);
  const ps=arr(data.papers).filter(p=>!paper||p.id===paper);
  const rows=ps.map(p=>{
    const entries=rs.map(r=>({r,s:submitted(r).find(s=>s.id===p.id)})).filter(x=>x.s || arr(x.r.tasks).includes(p.id));
    const actual=arr(data.reviewers).map(r=>({r,s:submitted(r).find(s=>s.id===p.id)})).filter(x=>x.s);
    const differing=actual.length>=2 && new Set(actual.map(x=>JSON.stringify([x.s.decision,roles(x.s)]))).size>1;
    const comparable=actual.length===data.reviewers.filter(r=>r.tasks.includes(p.id)).length;
    return `<article class="ixl-paper"><header><div><small>${esc(p.id)} · ${p.common?'공통 문헌':'개별 배정'}</small><h3>${esc(p.title)}</h3></div>${differing ? pill('판정·역할 차이','warn') : comparable ? pill('판정·역할 일치') : pill('비교 대기','neutral')}</header>
      <div class="ixl-entries">${entries.length ? entries.map(({r,s})=>`<section class="ixl-entry"><h4>${esc(r.id)}</h4>${submission(s)}</section>`).join('') : '<p class="ixl-muted">배정된 검토자가 없습니다.</p>'}</div></article>`;
  });
  return rows.join('') || '<p class="ixl-muted">조건에 맞는 문헌이 없습니다.</p>';
}
export function leadHTML(data={}) {
  const rs=arr(data.reviewers), ps=arr(data.papers);
  const n0=rs.filter(r=>arr(r.phase0).length>=3).length;
  const n1=rs.filter(complete).length;
  const blocks=rs.filter(r=>r.blocked);
  return `<div class="ixl-lead">
    <div class="ixl-eyebrow">IXRI LAB · 총괄 작업 공간</div>
    <h1>교육·보정 대시보드</h1>
    <p class="ixl-intro">팀의 교육 진행과 독립 보정 제출을 확인합니다. 보정 결과는 본 판독의 적격성 판정이나 최종 합의가 아닙니다.</p>
    <div class="ixl-metrics">
      <section><small>Phase 0 · 교육 완료</small><strong>${n0}<em> / ${rs.length}</em></strong><progress value="${n0}" max="${Math.max(rs.length,1)}"></progress></section>
      <section><small>Phase 1 · 보정 완료</small><strong>${n1}<em> / ${rs.length}</em></strong><progress value="${n1}" max="${Math.max(rs.length,1)}"></progress></section>
      <section><small>현재 보류</small><strong>${blocks.length}<em> 명</em></strong><span>사유를 확인해 주세요</span></section>
    </div>
    <section class="ixl-panel"><h2>검토자별 진행</h2><p class="ixl-muted">교육 응답 3개, 보정 제출 8건과 피드백을 기준으로 표시합니다.</p>
    <div class="ixl-reviewers">${rs.map(r=>`<article class="ixl-reviewer"><header><strong>${esc(r.id)}</strong>${r.blocked ? pill('보류','warn') : complete(r) ? pill('보정 완료') : pill(r.phase0.length?'진행 중':'시작 전','neutral')}</header>
      <div class="ixl-progress"><span>교육 ${arr(r.phase0).length}/3</span><progress value="${Math.min(arr(r.phase0).length,3)}" max="3"></progress></div>
      <div class="ixl-progress"><span>보정 제출 ${submitted(r).length}/8</span><progress value="${Math.min(submitted(r).length,8)}" max="8"></progress></div>
      <p class="ixl-muted">피드백 ${r.feedback?'기록됨':'대기'} · 배정 ${arr(r.tasks).length}건${r.draftId?' · 초안 있음':''}</p>
      ${r.blocked?`<div class="ixl-alert"><strong>${esc(r.blocked.id)}</strong><p>${esc(r.blocked.text)}</p><small>${date(r.blocked.at)}</small></div>`:''}
      ${practice(r)}</article>`).join('') || '<p>등록된 검토자가 없습니다.</p>'}</div></section>
    <section class="ixl-panel"><div class="ixl-section-head"><div><h2>보정 제출 비교</h2><p class="ixl-muted">제출된 문헌의 판정과 역할 차이를 살펴보세요. 근거와 질문을 확인한 뒤 사람이 해석합니다.</p></div>
      <button type="button" data-ixl-export>제출 JSON 내보내기</button></div>
      <div class="ixl-filters"><label>검토자<select data-ixl-reviewer>${option('','전체 검토자')}${rs.map(r=>option(r.id,r.id)).join('')}</select></label>
      <label>문헌<select data-ixl-paper>${option('','전체 문헌')}${ps.map(p=>option(p.id,p.id+' · '+p.title)).join('')}</select></label></div>
      <div data-ixl-results>${comparison(data,'','')}</div>
    </section></div>`;
}
export function bindLead(root,data,refresh) {
  const scope=root.querySelector('.ixl-lead') || root;
  const reviewer=scope.querySelector('[data-ixl-reviewer]');
  const paper=scope.querySelector('[data-ixl-paper]');
  const results=scope.querySelector('[data-ixl-results]');
  const update=()=>{ if(results) results.innerHTML=comparison(data,reviewer?.value || '',paper?.value || ''); };
  reviewer?.addEventListener('change',update);
  paper?.addEventListener('change',update);
  scope.querySelector('[data-ixl-export]')?.addEventListener('click',()=>{
    // Export only accepted submissions and feedback. Draft identifiers and content are excluded.
    const snapshot={version:data.version,papers:arr(data.papers).map(({id,gid,title,hash,common})=>({id,gid,title,hash,common})),
      reviewers:arr(data.reviewers).map(r=>({id:r.id,phase0:arr(r.phase0),tasks:arr(r.tasks),submissions:submitted(r),feedback:r.feedback,blocked:r.blocked}))};
    const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='ixri-calibration-submissions.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
}
