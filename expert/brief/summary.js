import {personalEdition, readEdition} from './edition.js';

const card = document.querySelector('.daily-card[data-person]');
if (card) {
  const signal = card.querySelector('[data-signal]');
  try {
    const data = await readEdition();
    const brief = personalEdition(data, card.dataset);
    if (!brief) throw Error('No personal edition');
    card.querySelector('[data-date]').textContent = data.date + (data.status === 'preview' ? ' · 프리뷰' : '');
    signal.textContent = brief.summary.signal;
    const action = card.querySelector('[data-action]');
    const label = document.createElement('strong');
    label.textContent = '오늘 할 일';
    action.replaceChildren(label, document.createTextNode(brief.summary.action));
    action.hidden = false;
  } catch {
    signal.textContent = card.dataset.owner + '의 개인 요약을 현재 불러올 수 없습니다.';
  }
}
