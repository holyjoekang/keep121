// Build only the case snapshot. Never write these prospects to the live opportunity feed.
'use strict';
const assert = require('node:assert/strict');
const ops = require('../signal/assets/signal-ops.js');
const {agents} = require('../signal/agents/agents.json');
const {targets, profile, groups, checkedAt, rubric} = require('./smart_btu.json');
const axes = ['demand','timing','access','value','evidence'];
const report = ['카스 발표 보도 · 한국경제 2026.12.08','https://www.hankyung.com/article/202612074059O'];
const now = checkedAt + 'T12:00:00+09:00';
const signals = [];
const totals = {};
assert.deepEqual(agents.map(a => a.id), ['diagnosis','signal','matching','gtm','buyer','sales','voucher']);
assert.equal(targets.length, 10);
assert.equal(new Set(targets.map(t => t.id)).size, 10);
assert.equal(new Set(targets.map(t => t.question)).size, 10);
for (const t of targets) {
  assert.match(t.id, /^[a-z]+$/);
  assert.ok(groups[t.group]);
  for (const key of ['fact','why','pain','question','org','route','next','mid','last','metric','go']) {
    assert.ok(t[key]?.trim(), t.id + ' missing ' + key);
  }
  t.refs = t.refs.map(r => r === 'cas' ? report : r);
  for (const [label,url] of [...t.refs,t.channel]) assert.ok(label && new URL(url).protocol === 'https:');
  t.plan = agents.map(({id,no,name,output}) => {
    const task = id === 'buyer' ? t.route : t[id];
    assert.ok(task?.trim(), t.id + ' missing ' + id);
    delete t[id];
    return {id,no,name,task,output};
  });
  t.url = t.channel[1];
  const rules = axes.map((k,i) => rubric[k][t.bands[i]]);
  const assessment = Object.fromEntries(axes.map((k,i) => [k,rules[i][0]]));
  // The case list contains no confirmed buyer contacts or open calls.
  const s = {id:t.id, company:t.name, region:t.country, title:t.site, evidence:t.fact, tags:t.tags,
    status:'active', verifiedAt:checkedAt, date:checkedAt, dateKind:'verified',
    opportunityKind:t.bands[1] === 'standing' ? 'ongoing-program' : 'announced-project',
    contact:{status:'unverified'}, assessment};
  signals.push(s);
  const x = ops.score(s,profile,now);
  assert.ok(x.p[3] <= 4 && x.total === x.p.reduce((a,b)=>a+b,0));
  const match = ['제품 ' + (x.hits.join('·') || '미일치'), '업종 ' + (x.sectors.join('·') || '미일치'), '지역 제한 없음'].join(' / ');
  t.score = {total:x.total, points:x.p, reasons:[match,...rules.map(row => row[1])]};
  if (t.country !== '한국' && x.total >= 50) totals[t.country] = (totals[t.country]||0)+x.total;
  delete t.bands;
  delete t.tags;
  delete t.route;
}
const ranks = ops.rank(signals,{btu:profile},null,now).btu;
for (const t of targets) t.score.rank = ranks[t.id].rank;
const countryTop = Object.keys(totals).sort((a,b)=>totals[b]-totals[a]).slice(0,3);
const priority = targets.filter(t=>t.score.total>=60).length;
const review = {checkedAt,groups,profile,priority,countryTop,axes:ops.names,maxima:ops.maxima,version:ops.version};
process.stdout.write(JSON.stringify({targets,review}));
