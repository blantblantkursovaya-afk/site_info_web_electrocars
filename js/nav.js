// Меню-бургер: раскрытие кнопкой, закрытие по Esc, по выбору пункта и при переходе на широкий экран.
const header = document.querySelector('.header');
const toggle = document.querySelector('.header__toggle');
const menu = document.querySelector('.header__menu');

if (header && toggle && menu) {
  const wide = window.matchMedia('(min-width: 64em)');

  function setOpen(open, returnFocus) {
    header.classList.toggle('header--open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (!open && returnFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => {
    setOpen(!header.classList.contains('header--open'), false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('header--open')) {
      setOpen(false, true);
    }
  });

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false, false);
  });

  wide.addEventListener('change', () => setOpen(false, false));
}
