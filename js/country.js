import { loadJSON } from './data.js';
import { formatInt, formatPercent, NO_DATA } from './format.js';
import { applyDefaults, stackedSalesChart, shareLineChart } from './charts.js';
import { isFavorite, toggleFavorite } from './favorites.js';
import './modal.js';

const section = (name) => document.querySelector(`[data-data-section="${name}"]`);
const $ = (selector) => document.querySelector(selector);

function setState(root, name, message) {
  ['loading', 'error', 'content'].forEach((key) => {
    root.querySelector(`[data-state="${key}"]`).hidden = key !== name;
  });
  root.setAttribute('aria-busy', String(name === 'loading'));
  if (name === 'error') root.querySelector('[data-error-text]').textContent = message;
}

function firstLast(values, years) {
  let first = null;
  let last = null;
  values.forEach((value, i) => {
    if (value === null || value === undefined) return;
    if (first === null) first = { year: years[i], value };
    last = { year: years[i], value };
  });
  return { first, last };
}

function shareSentence(name, years, shares) {
  const { first, last } = firstLast(shares, years);
  if (!first || !last) return `Страна: ${name}. Данных о доле электромобилей в продажах нет.`;
  if (first.year === last.year) {
    return `Страна: ${name}. Доля электромобилей в продажах новых легковых автомобилей в ${last.year} году составила ${formatPercent(last.value)}.`;
  }
  const verb = last.value >= first.value ? 'выросла' : 'снизилась';
  return `Страна: ${name}. Доля электромобилей в продажах новых легковых автомобилей ${verb} с ${formatPercent(first.value)} в ${first.year} году до ${formatPercent(last.value)} в ${last.year} году.`;
}

function salesSentence(name, years, s) {
  const totals = s.total;
  const { last } = firstLast(totals, years);
  if (!last) return `Страна: ${name}. Данных о продажах электромобилей нет.`;
  let peak = null;
  totals.forEach((value, i) => {
    if (value !== null && (peak === null || value > peak.value)) peak = { year: years[i], value };
  });
  const i = years.indexOf(last.year);
  const bev = s.BEV[i];
  const phev = s.PHEV[i];
  const fcev = s.FCEV[i];
  const parts = [`Страна: ${name}. В ${last.year} году продано ${formatInt(last.value)} легковых электромобилей`];
  parts.push(`из них BEV ${bev === null ? NO_DATA : formatInt(bev)}, PHEV ${phev === null ? NO_DATA : formatInt(phev)}, FCEV ${fcev === null ? NO_DATA : formatInt(fcev)}`);
  let text = `${parts.join(': ')}.`;
  text += peak.year === last.year
    ? ' Это максимум за весь период наблюдений.'
    : ` Максимум пришёлся на ${peak.year} год: ${formatInt(peak.value)} шт.`;
  return text;
}

function similar(countries, current) {
  return countries
    .filter((c) => c.name_en !== current.name_en && c.region === current.region && c.share !== null)
    .sort((a, b) => Math.abs(a.share - current.share) - Math.abs(b.share - current.share))
    .slice(0, 3);
}

function similarCard(country) {
  const li = document.createElement('li');
  li.className = 'card';
  const title = document.createElement('h3');
  title.className = 'card__title';
  title.textContent = country.name_ru;
  const value = document.createElement('p');
  value.className = 'card__value';
  value.textContent = formatPercent(country.share);
  const note = document.createElement('p');
  note.className = 'card__note';
  note.textContent = `доля электромобилей в продажах легковых в ${country.share_year} году`;
  const link = document.createElement('a');
  link.className = 'card__link';
  link.href = `country.html?name=${encodeURIComponent(country.name_en)}`;
  link.textContent = `Открыть: ${country.name_ru}`;
  li.append(title, value, note, link);
  return li;
}

function setupFavorite(country) {
  const button = $('[data-favorite]');
  const status = $('[data-favorite-status]');
  const update = () => {
    const active = isFavorite(country.name_en);
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '★ В избранном' : '☆ В избранное';
  };
  button.addEventListener('click', () => {
    const result = toggleFavorite(country.name_en);
    status.textContent = result.message;
    update();
  });
  update();
}

async function init() {
  const root = section('country');
  setState(root, 'loading');
  const name = new URLSearchParams(location.search).get('name');
  try {
    if (!name) throw new Error('Страна не указана. Выберите её в каталоге.');
    const [countries, sales] = await Promise.all([
      loadJSON('data/countries.json'),
      loadJSON('data/sales.json'),
    ]);
    const country = countries.find((c) => c.name_en === name);
    const series = sales.countries[name];
    if (!country || !series) throw new Error(`Страны «${name}» нет в каталоге.`);

    applyDefaults();
    document.title = `${country.name_ru}: продажи электромобилей | EV Data Hub`;
    document.querySelectorAll('[data-country-name]').forEach((n) => { n.textContent = country.name_ru; });
    $('[data-sales]').textContent = formatInt(country.sales);
    $('[data-sales-year]').textContent = String(country.sales_year ?? NO_DATA);
    $('[data-share]').textContent = formatPercent(country.share);
    $('[data-share-year]').textContent = String(country.share_year ?? NO_DATA);
    $('[data-stock]').textContent = formatInt(country.stock);
    $('[data-stock-year]').textContent = String(country.stock_year ?? NO_DATA);
    $('[data-compare-link]').href = `compare.html?a=${encodeURIComponent(name)}`;

    setState(root, 'content');
    const charts = section('charts');
    setState(charts, 'content');
    stackedSalesChart($('[data-chart-sales]'), sales.years, series, 'Продано, шт.');
    shareLineChart($('[data-chart-share]'), sales.years, series.share, `Доля EV в продажах, ${country.name_ru}`);
    $('[data-conclusion-sales]').textContent = salesSentence(country.name_ru, sales.years, series);
    $('[data-conclusion-share]').textContent = shareSentence(country.name_ru, sales.years, series.share);

    const list = $('[data-similar]');
    list.replaceChildren(...similar(countries, country).map(similarCard));
    setupFavorite(country);
  } catch (error) {
    setState(root, 'error', error.message);
    setState(section('charts'), 'error', error.message);
  }
}

document.querySelectorAll('[data-retry]').forEach((b) => b.addEventListener('click', init));
init();
