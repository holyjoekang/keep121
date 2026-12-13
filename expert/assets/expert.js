// The public page and form are in the HTML. Each enhancement is independent of Three.js.
const form = document.getElementById('briefForm');
const field = name => form.elements.namedItem(name);
const result = document.getElementById('briefResult');
const preview = document.getElementById('briefText');
const details = document.getElementById('options');
const plans = {personal:'개인 제작', team:'기관·팀 제작', update:'운영·수정'};
const placeholders = {
  '개인 제작':'어떤 분야의 경력과 실적을 누구에게 소개하고 싶으신가요?',
  '기관·팀 제작':'소속 전문가의 분야, 공통 양식과 희망 공개 일정을 알려주세요.',
  '운영·수정':'변경할 부분과 자료의 양, 희망하는 수정 주기를 알려주세요.'
};
function refresh() {
  result.hidden = true;
  preview.textContent = '';
  const plan = field('maintenance').value;
  for (const label of form.querySelectorAll('[data-for-plan]')) {
    const active = label.dataset.forPlan === plan;
    label.hidden = !active;
    const input = label.querySelector('input');
    input.disabled = !active;
    input.required = active;
  }
  field('request').placeholder = placeholders[plan];
  const choices = [
    field('template').value.trim() && '디자인',
    field('profileEdition').selectedIndex && '다국어',
    form.querySelector('[name="room"]:checked') && '콘텐츠',
    field('subscription').checked && 'Daily Brief'
  ].filter(Boolean);
  document.getElementById('optionSummary').textContent = choices.join(' · ') || '선택 사항';
}
const template = new URLSearchParams(location.search).get('template');
if (template) {
  field('template').value = template.slice(0, 120);
  details.open = true;
}
for (const link of document.querySelectorAll('a[data-plan]')) {
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    field('maintenance').value = plans[link.dataset.plan];
    refresh();
  });
}
form.addEventListener('input', e => {
  const input = e.target;
  if (['name','request','website'].includes(input.name)) {
    input.setCustomValidity(input.value && !input.value.trim() ? '공백을 제외한 내용을 입력해 주세요.' : '');
  }
  refresh();
});
form.addEventListener('change', refresh);
window.addEventListener('pageshow', refresh);
refresh();

function quoteText() {
  const d = new FormData(form);
  const rows = [
    ['상담 유형',d.get('maintenance')],['주요 목적',d.get('purpose')],
    ['예상 인원', d.get('teamSize')],['기존 홈페이지', d.get('website')],
    ['이름',d.get('name')],['이메일',d.get('email')],['상담 내용',d.get('request')],
    ['선호 디자인',d.get('template')],['언어',d.get('profileEdition')],
    ['콘텐츠',d.getAll('room').join(', ')],['선택 서비스',d.get('subscription')]
  ];
  return ['KeepExpert 제작·운영 상담',...rows.filter(([,v])=>v).map(([k,v])=>k+'  '+v)].join('\n');
}
const show = document.getElementById('previewBrief');
show.hidden = false;
show.addEventListener('click', () => {
  preview.textContent = quoteText();
  result.hidden = false;
  result.focus();
});
document.getElementById('saveBrief').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([quoteText()],{type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'KeepExpert-consultation.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
});

const group = document.querySelector('.intent-nav');
const buttons = [...group.querySelectorAll('button')];
function recommend(button) {
  for (const option of buttons) {
    option.setAttribute('aria-pressed',String(option===button));
    document.getElementById(option.getAttribute('aria-controls')).hidden = option!==button;
  }
}
group.hidden = false;
recommend(buttons[0]);
buttons.forEach(button=>button.addEventListener('click',()=>{
  recommend(button);
  if (field('purpose').selectedIndex === 0 || field('purpose').dataset.suggested) {
    field('purpose').selectedIndex = buttons.indexOf(button)+1;
    field('purpose').dataset.suggested = 'true';
    refresh();
  }
}));
field('purpose').addEventListener('change',()=>delete field('purpose').dataset.suggested);
import('./profile-orbit.js?v=20261214').then(module => module.mountProfileOrbit(document.querySelector('.profile-stage')))
  .catch(error => console.warn('KeepExpert profile preview fallback',error));
