// Preserve matching section anchors between language editions where available.
for(const a of document.querySelectorAll('.global-language a'))a.addEventListener('click',()=>{if(/^#(?:about|research|field|publications|news|teaching|contact|requests|daily-brief)$/.test(location.hash))a.hash=location.hash;});
