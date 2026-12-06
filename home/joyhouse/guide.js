function selectPrompt(code) {
  const selection = window.getSelection();
  if (!selection) return false;

  const range = document.createRange();
  range.selectNodeContents(code);
  selection.removeAllRanges();
  selection.addRange(range);
  return true;
}

async function copyPrompt(button, code, status) {
  try {
    await navigator.clipboard.writeText(code.textContent);
    status.textContent = '프롬프트를 복사했습니다.';
    return;
  } catch {
    // Some browsers and embedded previews block the asynchronous clipboard.
  }

  if (!selectPrompt(code)) {
    status.textContent = '프롬프트 본문을 직접 선택해 복사해 주세요.';
    return;
  }

  try {
    if (document.execCommand('copy')) {
      window.getSelection()?.removeAllRanges();
      button.focus({ preventScroll: true });
      status.textContent = '프롬프트를 복사했습니다.';
      return;
    }
  } catch {
    // Keep the text selected when the operating system must perform the copy.
  }
  status.textContent = '본문을 선택했습니다. 복사 메뉴나 Ctrl+C(⌘C)를 이용하세요.';
}

for (const button of document.querySelectorAll('.copy-prompt')) {
  const panel = button.closest('.prompt-panel');
  const code = panel?.querySelector('pre code');
  const status = panel?.querySelector('.copy-status');
  if (!code || !status) continue;

  status.setAttribute('role', 'status');
  button.hidden = false;
  button.addEventListener('click', () => copyPrompt(button, code, status));
}

function addPromptEditor(panel, template) {
  const code = panel.querySelector('pre code');
  const fields = [...new Set(template.match(/\[[^\]\n]+\]/g) || [])];
  if (!code || !fields.length) return;

  const editor = document.createElement('details');
  editor.className = 'prompt-editor';
  const toggle = document.createElement('summary');
  toggle.textContent = '내 자료로 빈칸 채우기';
  const hint = document.createElement('p');
  hint.textContent = '아래에 입력하면 복사할 문장이 바뀝니다. 입력한 자료는 이 페이지 안에서만 사용합니다.';
  editor.append(toggle, hint);

  const values = new Map();
  for (const field of fields) {
    const label = document.createElement('label');
    label.textContent = field.slice(1, -1);
    const input = document.createElement('textarea');
    input.rows = 2;
    input.autocomplete = 'off';
    input.addEventListener('input', () => {
      values.set(field, input.value.trim());
      code.textContent = template.replace(/\[[^\]\n]+\]/g, token => values.get(token) || token);
      panel.querySelector('.copy-status').textContent = '';
    });
    label.append(input);
    editor.append(label);
  }
  code.textContent = template;
  panel.insertBefore(editor, code.closest('pre'));
}

async function loadEditors() {
  const panels = document.querySelectorAll('.prompt-panel');
  let room;
  try {
    const response = await fetch('rooms.json');
    if (response.ok) {
      const rooms = await response.json();
      room = rooms.find(item => item.slug === document.body.dataset.room);
    }
  } catch {
    // The pre-rendered examples also work offline.
  }
  for (const panel of panels) {
    const fallback = panel.querySelector('pre code')?.textContent;
    const template = room?.[panel.dataset.prompt] || fallback;
    if (template) addPromptEditor(panel, template);
  }
}

loadEditors();
