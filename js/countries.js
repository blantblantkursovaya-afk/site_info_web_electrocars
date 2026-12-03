import { loadJSON } from './data.js';
import { formatInt, formatPercent } from './format.js';
import { getFavorites } from './favorites.js';

const PAGE_SIZE = 12;
const state = { countries: [], query: '', region: '', sort: 'share-desc', page: 1 };

const el = {
  search: document.getElementById('search'),
  region: document.getElementById('region'),
  sort: document.getElementById('sort'),
  list: document.querySelector('[data-list]'),
  count: document.querySelector('[data-count]'),
  pagination: document.querySelector('[data-pagination]'),
  empty: document.querySelector('[data-empty]'),
  section: document.querySelector('[data-data-section]'),
};

function setState(name, message) {
  ['loading', 'error', 'content'].forEach((key) => {
    el.section.querySelector(`[data-state="${key}"]`).hidden = key !== name;
  });
  el.section.setAttribute('aria-busy', String(name === 'loading'));
  if (name === 'error') {
    el.section.querySelector('[data-error-text]').textContent = message;
  }
}

// null всегда в конце списка при любой сортировке по числу.
function compareNumbers(a, b, direction) {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return direction * (a - b);
}

function filtered() {
  const q = state.query.trim().toLowerCase();
  const list = state.countries.filter((c) =>
    (!state.region || c.region === state.region) &&
    (!q || c.name_ru.toLowerCase().includes(q) || c.name_en.toLowerCase().includes(q)));
  const sorters = {
    'share-desc': (a, b) => compareNumbers(a.share, b.share, -1),
    'share-asc': (a, b) => compareNumbers(a.share, b.share, 1),
    'sales-desc': (a, b) => compareNumbers(a.sales, b.sales, -1),
    'name-asc': (a, b) => a.name_ru.localeCompare(b.name_ru, 'ru'),
  };
  return list.sort(sorters[state.sort]);
}

function card(country, favorites) {
  const item = document.createElement('li');
  item.className = 'card';
  if (favorites.includes(country.name_en)) {
    const badge = document.createElement('p');
    badge.className = 'badge';
    badge.textContent = '★ В избранном';
    item.append(badge);
  }
  const title = document.createElement('h3');
  title.className = 'card__title';
  title.textContent = country.name_ru;
  const region = document.createElement('p');
  region.className = 'card__note';
  region.textContent = country.region;
  const value = document.createElement('p');
  value.className = 'card__value';
  value.textContent = formatPercent(country.share);
  const note = document.createElement('p');
  note.className = 'card__note';
  note.textContent =
    `доля электромобилей в продажах легковых (${country.share_year ?? 'нет данных'}). ` +
    `Продано: ${formatInt(country.sales)} шт. Парк: ${formatInt(country.stock)} шт.`;
  const link = document.createElement('a');
  link.className = 'card__link';
  link.href = `country.html?name=${encodeURIComponent(country.name_en)}`;
  link.textContent = `Открыть: ${country.name_ru}`;
  item.append(title, region, value, note, link);
  return item;
}

function pageButton(label, page, { current = false, disabled = false, aria } = {}) {
  const li = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'pagination__button' + (current ? ' pagination__button--current' : '');
  button.textContent = label;
  button.disabled = disabled;
  if (aria) button.setAttribute('aria-label', aria);
  if (current) button.setAttribute('aria-current', 'page');
  button.addEventListener('click', () => {
    state.page = page;
    render();
    el.list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  li.append(button);
  return li;
}

function render() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  state.page = Math.min(state.page, pages);
  const slice = list.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
  const favorites = getFavorites();

  el.count.textContent = `Найдено стран: ${list.length}`;
  el.list.replaceChildren(...slice.map((c) => card(c, favorites)));
  el.empty.hidden = list.length > 0;

  const items = [pageButton('←', state.page - 1, { disabled: state.page === 1, aria: 'Предыдущая страница' })];
  for (let p = 1; p <= pages; p += 1) {
    items.push(pageButton(String(p), p, { current: p === state.page, aria: `Страница ${p}` }));
  }
  items.push(pageButton('→', state.page + 1, { disabled: state.page === pages, aria: 'Следующая страница' }));
  el.pagination.replaceChildren(...items);
  el.pagination.parentElement.hidden = pages === 1;
}

function bind() {
  el.search.addEventListener('input', () => { state.query = el.search.value; state.page = 1; render(); });
  el.region.addEventListener('change', () => { state.region = el.region.value; state.page = 1; render(); });
  el.sort.addEventListener('change', () => { state.sort = el.sort.value; state.page = 1; render(); });
  document.querySelectorAll('form').forEach((form) => form.addEventListener('submit', (event) => event.preventDefault()));
}

async function init() {
  setState('loading');
  try {
    state.countries = await loadJSON('data/countries.json');
    const regions = [...new Set(state.countries.map((c) => c.region))].sort((a, b) => a.localeCompare(b, 'ru'));
    el.region.replaceChildren(new Option('Все регионы', ''), ...regions.map((r) => new Option(r, r)));
    render();
    setState('content');
  } catch (error) {
    setState('error', `Не удалось загрузить данные. ${error.message}`);
  }
}

bind();
document.querySelector('[data-retry]').addEventListener('click', init);
init();
