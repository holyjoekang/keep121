// Keep the selected edition date/section when changing language on a brief.
for(const link of document.querySelectorAll('.harry-language a')){if(document.body.dataset.person==='harry-kang'){const dest=new URL(link.href);dest.search=location.search;dest.hash=location.hash;link.href=dest.href;}else if(location.hash){link.hash=location.hash;}}
