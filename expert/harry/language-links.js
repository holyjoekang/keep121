// Preserve the current archive date and section when selecting another language.
function syncLanguageLink(link){
  const dest=new URL(link.href);
  dest.search=document.body.dataset.person==='harry-kang'?location.search:'';
  dest.hash=location.hash;
  link.href=dest.href;
}
for(const link of document.querySelectorAll('.harry-language a')){
  syncLanguageLink(link);
  link.addEventListener('click',()=>syncLanguageLink(link));
}
