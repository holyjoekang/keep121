export const locale=document.documentElement.lang==='zh'?'zh':document.documentElement.lang==='en'?'en':'ko';
export const t=(ko,en,zh=ko)=>locale==='en'?en:locale==='zh'?zh:ko;
export const harry=()=>document.body.dataset.person==='harry-kang'||!!document.querySelector('[data-person="harry-kang"]');
export const profilePath=()=>harry()&&locale!=='en'?'./'+locale+'.html':'./';
export const briefPath=()=>harry()&&locale!=='en'?'brief-'+locale+'.html':'brief.html';
export const translateBrief=p=>{if(p.profileId!=='harry-kang'||locale==='en')return p;const tr=p.translations?.[locale];return tr?{...p,...tr}: {...p,translationMissing:true};};
export const localizedTrends=(edition,items)=>{const tr=edition.profileId==='harry-kang'&&locale!=='en'?edition.translations?.[locale]:null;return Array.isArray(tr)&&tr.length===items.length?items.map((item,i)=>({...item,...tr[i],url:item.url,date:item.date})):items;};
export const translationNotice=()=>t('이 날짜의 번역본이 없어 영문 원문을 표시합니다.','English original.','该日期暂无译文，显示英文原文。');
