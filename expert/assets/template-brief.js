document.addEventListener('DOMContentLoaded',()=>{
 const t=new URLSearchParams(location.search).get('template');
 const field=document.getElementById('preferredTemplate');
 if(t&&field)field.value=t.slice(0,120);
});