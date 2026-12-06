import {personalEdition, readEdition} from './edition.js';

import {readTrends} from './trends.js?v=10';

async function showTrendIndex(card, day) {
  const items = await readTrends(day, card.dataset);
  if (!items) return;
  const details = document.createElement('details');
  details.className = 'daily-index';
  const summary = document.createElement('summary');
  summary.textContent = '오늘의 핵심 동향 10건';
  const list = document.createElement('ol');
  const href = 'brief.html?date=' + encodeURIComponent(day);
  for (const [index, item] of items.entries()) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href + '#trend-' + (index + 1);
    a.textContent = item.title;
    li.append(a);
    list.append(li);
  }
  details.append(summary, list);
  const more = card.querySelector('.daily-more');
  more.before(details);
  more.href = href + '#section-1';
  more.textContent = '핵심 동향 10건 전체 읽기 →';
}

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
    showTrendIndex(card, data.date).catch(() => { /* Keep the verified summary available. */ });
  } catch {
    signal.textContent = card.dataset.owner + '의 개인 요약을 현재 불러올 수 없습니다.';
  }
}
