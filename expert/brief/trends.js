import {localizedTrends,t} from './localization.js?v=2';
const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
export const firstTrendDay = '2026-12-07';

function validItem(item, day) {
  if (!item || !['title','fact','implication','sourceTitle','url','date'].every(key => typeof item[key] === 'string' && item[key].trim())) return false;
  try {
    return new URL(item.url).protocol === 'https:' && dayPattern.test(item.date) && item.date <= day && (item.updatedAt == null || (dayPattern.test(item.updatedAt) && item.updatedAt >= item.date && item.updatedAt <= day));
  } catch {
    return false;
  }
}

export async function readTrends(day, owner) {
  if (!dayPattern.test(day) || !/^[a-z0-9-]+$/.test(owner.person)) throw Error('Invalid trend edition');
  if (day < firstTrendDay) return null;
  const url = new URL('./trends/' + day + '/' + owner.person + '.json', import.meta.url);
  const response = await fetch(url, {cache:'no-cache'});
  if (!response.ok) throw Error('Trend edition unavailable');
  const edition = await response.json();
  const items = edition.trends;
  if (edition.date !== day || edition.profileId !== owner.person || edition.slug !== owner.slug ||
      (edition.name !== owner.owner && !(owner.person==='harry-kang'&&edition.name==='Harry KANG'&&owner.owner==='Harry (BS) KANG')) || !Array.isArray(items) || items.length !== 10 ||
      !items.every(item => validItem(item, day)) || new Set(items.map(item => item.title)).size !== 10 ||
      new Set(items.map(item => item.url)).size !== 10) throw Error('Trend edition mismatch');
  const dated = items.map(item => ({...item, updatedAt: item.updatedAt || (day === firstTrendDay ? firstTrendDay : null)}));
  return localizedTrends(edition,dated);
}

export function updateLabel(updatedAt) {
  return t('업데이트 ','Updated ','更新 ') + (updatedAt || t('날짜 미확인','date unknown','日期未确认'));
}

export function sourceLabel(published, edition) {
  const days = (Date.parse(edition + 'T00:00:00Z') - Date.parse(published + 'T00:00:00Z')) / 86400000;
  const label = days <= 1 ? t('최근 공개','Recent','近期发布') : days <= 6 ? t('지난 7일 공개','Past week','过去7天') : t('배경 자료','Background','背景资料');
  return label + ' · ' + published;
}
