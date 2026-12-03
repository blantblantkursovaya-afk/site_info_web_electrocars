// Четыре модальных окна. Кнопка: <button data-modal="metric|types|history|source">.
// Esc и клик по фону закрывают окно, фокус возвращается на кнопку, Tab не выходит за пределы окна.
const MODALS = {
  metric: {
    title: 'Что измеряют показатели',
    html: `<p><strong>Продажи</strong> — сколько новых электромобилей продано за год, в штуках.</p>
      <p><strong>Доля в продажах</strong> — какую часть всех новых легковых автомобилей составляют электромобили, в процентах.</p>
      <p><strong>Парк</strong> — сколько электромобилей уже ездит по дорогам страны на конец года, в штуках.</p>
      <p>Эти единицы нельзя смешивать: штуки и проценты показываются на разных графиках.</p>`,
  },
  types: {
    title: 'Типы электромобилей',
    html: `<p><strong>BEV</strong> — только аккумулятор и электродвигатель.</p>
      <p><strong>PHEV</strong> — подключаемый гибрид: аккумулятор и двигатель внутреннего сгорания.</p>
      <p><strong>FCEV</strong> — топливные элементы на водороде.</p>
      <p>В данных МЭА общая сумма продаж легковых электромобилей считается как BEV + PHEV + FCEV. Если у страны нет значений по типу, на сайте показано «нет данных», а не нуль.</p>`,
  },
  history: {
    title: 'Как читать историю и сценарий',
    html: `<p>Сплошная линия — <strong>исторические данные</strong>: так было на самом деле (последний год может быть предварительным).</p>
      <p>Пунктир и отдельная точка на 2030 год — <strong>сценарий МЭА STEPS</strong>: он показывает, что получится, если страны будут выполнять уже объявленные меры политики.</p>
      <p>Это <strong>сценарий, а не прогноз</strong>. Годов 2025–2029 в наборе нет, поэтому между 2024 и 2030 годом линия лишь соединяет две точки.</p>`,
  },
  source: {
    title: 'Источник и лицензия данных',
    html: `<p>Первоисточник: Международное энергетическое агентство (МЭА), Global EV Data Explorer, данные к докладу Global EV Outlook 2025.</p>
      <p>Копия набора на Kaggle (Global Electric Vehicle Dataset) распространяется по лицензии MIT. Условия использования данных МЭА указаны на страницах продуктов МЭА, их необходимо соблюдать при повторном использовании.</p>
      <p>Подробнее — на странице «О данных».</p>`,
  },
};

let active = null;
let opener = null;

function focusable(root) {
  return [...root.querySelectorAll('button, [href], input, select, [tabindex]:not([tabindex="-1"])')];
}

function close() {
  if (!active) return;
  active.classList.remove('modal--open');
  const node = opener;
  active = null;
  opener = null;
  if (node) node.focus();
}

function open(key, button) {
  const def = MODALS[key];
  if (!def) return;
  let modal = document.getElementById(`modal-${key}`);
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = `modal-${key}`;
    modal.innerHTML = `<div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modal-${key}-title">
      <button class="modal__close" type="button" aria-label="Закрыть окно">✕</button>
      <h2 class="modal__title" id="modal-${key}-title">${def.title}</h2>
      <div>${def.html}</div></div>`;
    modal.addEventListener('click', (event) => { if (event.target === modal) close(); });
    modal.querySelector('.modal__close').addEventListener('click', close);
    document.body.append(modal);
  }
  active = modal;
  opener = button;
  modal.classList.add('modal--open');
  modal.querySelector('.modal__close').focus();
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-modal]');
  if (button) open(button.dataset.modal, button);
});

document.addEventListener('keydown', (event) => {
  if (!active) return;
  if (event.key === 'Escape') { close(); return; }
  if (event.key === 'Tab') {
    const items = focusable(active);
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
