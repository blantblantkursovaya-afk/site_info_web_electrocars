import { loadJSON } from './data.js';
import { formatInt, formatPercent, NO_DATA } from './format.js';
import { applyDefaults, compareShareChart } from './charts.js';
import './modal.js';

const $ = (selector) => document.querySelector(selector);
const state = { countries: [], sales: null };

function setState(name, message) {
  document.querySelectorAll('[data-data-section]').forEach((root) => {
    ['loading', 'error', 'content'].forEach((key) => {
      root.querySelector(`[data-state="${key}"]`).hidden = key !== name;
    });
    root.setAttribute('aria-busy', String(name === 'loading'));
    if (name === 'error') root.querySelector('[data-error-text]').textContent = message;
  });
}

const find = (nameEn) => state.countries.find((c) => c.name_en === nameEn);
const withYear = (value, year, fmt) => (value === null || value === undefined ? NO_DATA : `${fmt(value)} (${year} г.)`);

function lastOf(series) {
  const i = series.length - 1;
  return series[i];
}

function rows(country) {
  const s = state.sales.countries[country.name_en];
  const year = state.sales.years[state.sales.years.length - 1];
  const type = (key) => (s ? lastOf(s[key]) : null);
  return {
    'Регион': country.region,
    'Продажи легковых электромобилей': withYear(country.sales, country.sales_year, formatInt),
    'Доля в продажах новых легковых': withYear(country.share, country.share_year, formatPercent),
    'Парк электромобилей': withYear(country.stock, country.stock_year, formatInt),
    'BEV': withYear(type('BEV'), year, formatInt),
    'PHEV': withYear(type('PHEV'), year, formatInt),
    'FCEV': withYear(type('FCEV'), year, formatInt),
  };
}

function renderTable(a, b) {
  const ra = rows(a);
  const rb = rows(b);
  $('[data-col-a]').textContent = a.name_ru;
  $('[data-col-b]').textContent = b.name_ru;
  $('[data-table-body]').replaceChildren(...Object.keys(ra).map((label) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.className = 'table__cell table__cell--head';
    th.scope = 'row';
    th.textContent = label;
    const tdA = document.createElement('td');
    tdA.className = 'table__cell';
    tdA.dataset.label = a.name_ru;
    tdA.textContent = ra[label];
    const tdB = document.createElement('td');
    tdB.className = 'table__cell';
    tdB.dataset.label = b.name_ru;
    tdB.textContent = rb[label];
    tr.append(th, tdA, tdB);
    return tr;
  }));
}

function differenceText(a, b) {
  const parts = [];
  if (a.share !== null && b.share !== null) {
    const [hi, lo] = a.share >= b.share ? [a, b] : [b, a];
    const gap = Math.abs(a.share - b.share);
    parts.push(hi.share === lo.share
      ? `Доли электромобилей в продажах у стран «${a.name_ru}» и «${b.name_ru}» одинаковы: ${formatPercent(a.share)}.`
      : `Доля электромобилей в продажах выше у страны «${hi.name_ru}»: ${formatPercent(hi.share)} против ${formatPercent(lo.share)} у страны «${lo.name_ru}», разница ${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(gap)} п. п.`);
  } else {
    parts.push('Долю электромобилей в продажах сравнить нельзя: по одной из стран нет данных.');
  }
  if (a.sales !== null && b.sales !== null) {
    const [hi, lo] = a.sales >= b.sales ? [a, b] : [b, a];
    parts.push(`По числу проданных легковых электромобилей впереди «${hi.name_ru}»: ${formatInt(hi.sales)} шт. против ${formatInt(lo.sales)} шт.`);
  } else {
    parts.push('Продажи в штуках сравнить нельзя: по одной из стран нет данных.');
  }
  parts.push('Большая доля не всегда означает большой рынок, поэтому оба показателя нужно читать вместе.');
  return parts.join(' ');
}

function renderChart(a, b) {
  const years = state.sales.years;
  const get = (c) => {
    const s = state.sales.countries[c.name_en];
    return { label: c.name_ru, values: s ? s.share : years.map(() => null) };
  };
  compareShareChart($('[data-chart-compare]'), years, get(a), get(b));
}

function render() {
  const a = find($('#country-a').value);
  const b = find($('#country-b').value);
  const status = $('[data-same]');
  if (!a || !b) return;
  status.hidden = a !== b;
  if (a === b) status.textContent = 'Выбрана одна и та же страна: выберите разные страны, чтобы увидеть различия.';
  renderTable(a, b);
  $('[data-difference]').textContent = a === b ? '' : differenceText(a, b);
  renderChart(a, b);
  $('[data-conclusion-compare]').textContent = chartConclusion(a, b);
  $('[data-link-a]').href = `country.html?name=${encodeURIComponent(a.name_en)}`;
  $('[data-link-a]').textContent = `Карточка: ${a.name_ru}`;
  $('[data-link-b]').href = `country.html?name=${encodeURIComponent(b.name_en)}`;
  $('[data-link-b]').textContent = `Карточка: ${b.name_ru}`;
  const url = new URL(location.href);
  url.searchParams.set('a', a.name_en);
  url.searchParams.set('b', b.name_en);
  history.replaceState(null, '', url);
}

function chartConclusion(a, b) {
  const years = state.sales.years;
  const peak = (c) => {
    const s = state.sales.countries[c.name_en];
    if (!s) return null;
    let best = null;
    s.share.forEach((v, i) => { if (v !== null && (best === null || v > best.v)) best = { v, y: years[i] }; });
    return best;
  };
  const pa = peak(a);
  const pb = peak(b);
  const text = (c, p) => (p ? `у страны «${c.name_ru}» наибольшая доля ${formatPercent(p.v)} в ${p.y} году` : `по стране «${c.name_ru}» нет данных о доле`);
  return `Линии показывают долю электромобилей в продажах по годам: ${text(a, pa)}, ${text(b, pb)}. Пропуски в линии означают годы без данных, а не нулевые значения.`;
}

function fillSelect(select, value) {
  select.replaceChildren(...state.countries
    .slice().sort((x, y) => x.name_ru.localeCompare(y.name_ru, 'ru'))
    .map((c) => {
      const option = document.createElement('option');
      option.value = c.name_en;
      option.textContent = c.name_ru;
      return option;
    }));
  select.value = value;
}

async function init() {
  setState('loading');
  try {
    applyDefaults();
    const [countries, sales] = await Promise.all([loadJSON('data/countries.json'), loadJSON('data/sales.json')]);
    state.countries = countries;
    state.sales = sales;
    const params = new URLSearchParams(location.search);
    const pick = (key, fallback) => (find(params.get(key)) ? params.get(key) : fallback);
    fillSelect($('#country-a'), pick('a', 'Norway'));
    fillSelect($('#country-b'), pick('b', 'Germany'));
    setState('content');
    render();
  } catch (error) {
    setState('error', `Не удалось загрузить данные. ${error.message}`);
  }
}

$('#country-a').addEventListener('change', render);
$('#country-b').addEventListener('change', render);
document.querySelectorAll('[data-retry]').forEach((button) => button.addEventListener('click', init));
document.querySelector('form').addEventListener('submit', (event) => event.preventDefault());
init();
