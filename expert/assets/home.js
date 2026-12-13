// Common KeepExpert navigation. Bind once on the static document, independent of media.
const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('site-nav');
if (menu && nav) {
  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.addEventListener('click', e => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && !nav.contains(e.target)) setOpen(false);
  });
  document.addEventListener('focusin', e => {
    if (!menu.contains(e.target) && !nav.contains(e.target)) setOpen(false);
  });
  matchMedia('(max-width: 1100px)').addEventListener('change', () => setOpen(false));
  function currentLink() {
    for (const link of nav.querySelectorAll('a[href^="#"]')) {
      if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  currentLink();
  window.addEventListener('hashchange', currentLink);
}
