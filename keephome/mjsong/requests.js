const form = document.querySelector('#improvementForm');
if (form) {
  const copy = form.querySelector('#copyImprovement');
  const preview = form.querySelector('.request-preview');
  const output = form.querySelector('#improvementPreview');
  const feedback = form.querySelector('#request-feedback');
  const id = document.createElement('input');
  id.type = 'hidden'; id.name = '요청_ID';
  id.value = 'KH-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36));
  form.append(id);
  function brief() {
    const data = new FormData(form);
    const selections = [...form.querySelectorAll('.request-categories input:checked')].map(input=>input.value);
    return [
      '홈페이지 디자인 및 개선 요청',
      '요청 ID: ' + id.value,
      '대상: ' + data.get('대상_홈페이지'),
      '화면: ' + data.get('수정할_화면'),
      '제목: ' + (data.get('요청_제목') || '(미입력)'),
      '이름: ' + (data.get('name') || '(미입력)'),
      '답변 이메일: ' + (data.get('email') || '(미입력)'),
      '',
      '선택 항목:',
      selections.length ? selections.map(value=>'• ' + value).join('\n') : '(선택 없음 · 자유 기술)',
      '',
      '자유 기술:',
      data.get('상세_요청') || '(미입력)'
    ].join('\n');
  }
  function update() {
    form.querySelectorAll('.request-dropdown').forEach(dropdown=>{
      const count=dropdown.querySelectorAll('input:checked').length;
      dropdown.dataset.selected=String(count>0);
      const label=dropdown.querySelector('.request-selection-count');
      label.removeAttribute('aria-hidden');
      label.textContent=count?count+'개 선택':'선택';
    });
    output.textContent=brief();
  }
  copy.hidden=false;preview.hidden=false;
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  copy.addEventListener('click',async()=>{
    update();
    try {
      await navigator.clipboard.writeText(brief());
      feedback.textContent='내용을 복사했습니다. ChatGPT 대화창에 붙여넣어 주세요. 이메일로 접수하려면 보내기 버튼을 눌러 주세요.';
    } catch {
      preview.open=true;
      feedback.textContent='복사를 사용할 수 없습니다. 아래 미리보기 내용을 선택해 복사해 주세요.';
    }
  });
  update();
}
