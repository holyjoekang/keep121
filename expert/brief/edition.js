import {translateBrief} from './localization.js?v=2';
export function personalEdition(data, owner) {
  const entries = [...(data.profiles || []), ...(data.showcases || [])];
  const matches = entries.filter(entry => entry.profileId === owner.person && entry.slug === owner.slug && (entry.name === owner.owner || (entry.profileId === 'harry-kang' && entry.name === 'Harry KANG' && owner.owner === 'Harry (BS) KANG')));
  if (data.schemaVersion !== 2 || matches.length !== 1) return null;
  const brief = matches[0];
  if (!brief.anchor || !brief.summary?.signal || !brief.summary?.action || brief.sections?.length !== 6) return null;
  return translateBrief(brief.profileId==='harry-kang'?{...brief,name:owner.owner}:brief);
}

export async function readEdition(day) {
  if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw Error('Invalid date');
  const file = day ? 'archive/' + day + '.json' : 'latest.json';
  const response = await fetch(new URL(file, import.meta.url), {cache: 'no-store'});
  if (!response.ok) throw Error('Edition unavailable');
  const data = await response.json();
  if (day && data.date !== day) throw Error('Edition date mismatch');
  return data;
}
