import {personalEdition, readEdition} from './edition.js?v=harry-bs2';

import {readTrends,updateLabel} from './trends.js?v=rolling10';

import {t,briefPath,translationNotice} from './localization.js?v=2';
async function showTrendIndex(card, day) {
  const items = await readTrends(day, card.dataset);
  if (!items) return;
  const details = document.createElement('details');
  details.className = 'daily-index';
  const summary = document.createElement('summary');
  summary.textContent = t('최신 핵심 동향 10건','Latest 10 key developments','最新十大动态');
  const list = document.createElement('ol');
  const href = briefPath()+'?date=' + encodeURIComponent(day);
  for (const [index, item] of items.entries()) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href + '#trend-' + (index + 1);
    a.textContent = item.title;
    const stamp = document.createElement('time');
    stamp.className = 'trend-updated';
    if (item.updatedAt) stamp.dateTime = item.updatedAt;
    stamp.textContent = updateLabel(item.updatedAt);
    li.append(a, stamp);
    list.append(li);
  }
  details.append(summary, list);
  const more = card.querySelector('.daily-more');
  more.before(details);
  more.href = href + '#section-1';
  more.textContent = t('핵심 동향 10건 전체 읽기 →','Read all 10 developments →','阅读全部十条动态 →');
}

const card = document.querySelector('.daily-card[data-person]');
if (card) {
  const signal = card.querySelector('[data-signal]');
  try {
    const data = await readEdition();
    const brief = personalEdition(data, card.dataset);
    if (!brief) throw Error('No personal edition');
    const issueDay = brief.issueDate || data.date;
    card.querySelector('[data-date]').textContent = issueDay + ((brief.status || data.status) === 'preview' ? t(' · 프리뷰',' · Preview',' · 预览') : '');
    signal.textContent = brief.summary.signal;
    if(brief.translationMissing){const notice=document.createElement('p');notice.className='reader-notice';notice.textContent=translationNotice();signal.before(notice);}
    const action = card.querySelector('[data-action]');
    const label = document.createElement('strong');
    label.textContent = t('오늘 할 일','Today’s action','今日行动');
    action.replaceChildren(label, document.createTextNode(brief.summary.action));
    action.hidden = false;
    showTrendIndex(card, issueDay).catch(() => { /* Keep the verified summary available. */ });
  } catch {
    signal.textContent = t(card.dataset.owner + '의 개인 요약을 현재 불러올 수 없습니다.','The personal summary is temporarily unavailable.','暂时无法加载个人摘要。');
  }
}
