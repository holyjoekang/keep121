(() => {
  const toggle = document.querySelector('header .menu-toggle');
  const nav = document.getElementById('stock-menu');
  const mobile = matchMedia('(max-width: 1100px)');
  function setOpen(open, restore = false) {
    toggle.hidden = !mobile.matches;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '닫기' : '메뉴';
    nav.hidden = mobile.matches && !open;
    if (restore) toggle.focus();
  }
  toggle.onclick = () => setOpen(nav.hidden);
  mobile.addEventListener('change', () => setOpen(false));
  nav.onclick = e => { if (mobile.matches && e.target.closest('a')) setOpen(false, true); };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobile.matches && !nav.hidden) {
      e.stopImmediatePropagation();
      setOpen(false, true);
    }
  }, true);
  document.addEventListener('click', e => {
    if (mobile.matches && !nav.hidden && !e.target.closest('header')) setOpen(false);
  });
  setOpen(false);
})();
