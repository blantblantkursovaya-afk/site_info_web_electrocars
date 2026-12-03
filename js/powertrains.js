import { loadJSON } from './data.js';
import { formatInt, formatPercent, NO_DATA } from './format.js';
import { applyDefaults, stackedSalesChart, modesBarChart } from './charts.js';
import './modal.js';

const MODE_RU = {
  Cars: 'Легковые',
  Vans: 'Фургоны',
  Buses: 'Автобусы',
  Trucks: 'Грузовики',
  '2 and 3 wheelers': '2 и 3 колеса',
};
const root = document.querySelector('[data-data-section]');
const regionSelect = document.getElementById('region');
let world = null;

function setState(name, message) {
  ['loading', 'error', 'content'].forEach((key) => {
    root.querySelector(`[data-state="${key}"]`).hidden = key !== name;
  });
  root.setAttribute('aria-busy', String(name === 'loading'));
  if (name === 'error') root.querySelector('[data-error-text]').textContent = message;
}

const sumAt = (m, i) => ['BEV', 'PHEV', 'FCEV'].reduce((s, t) => s + (m[t][i] ?? 0), 0);

function render() {
  const key = regionSelect.value;
  const region = world.regions[key];
  const last = world.years.length - 1;
  const year = world.years[last];
  const cars = region.by_mode.Cars;

  stackedSalesChart(document.querySelector('[data-chart-types]'), world.years, cars, 'Продано легковых, шт.');
  const total = cars ? sumAt(cars, last) : 0;
  const pct = (v) => (v !== null && v > 0 && v < 0.1 ? 'менее 0,1\u00A0%' : formatPercent(v));
  const share = (t) => (total > 0 && cars[t][last] !== null ? (cars[t][last] / total) * 100 : null);
  document.querySelector('[data-conclusion-types]').textContent =
    `Регион: ${region.name_ru}. В ${year} году продано ${formatInt(total)} легковых электромобилей: ` +
    `BEV ${pct(share('BEV'))}, PHEV ${pct(share('PHEV'))}, FCEV ${pct(share('FCEV'))} от общей суммы. ` +
    `В ${world.years[0]} году было ${formatInt(sumAt(cars, 0))} легковых электромобилей.`;

  const modes = Object.keys(region.by_mode);
  const totals = modes.map((m) => sumAt(region.by_mode[m], last));
  const rows = modes.map((m, i) => ({ m, v: totals[i] })).filter((r) => r.v > 0).sort((a, b) => b.v - a.v);
  modesBarChart(document.querySelector('[data-chart-modes]'), rows.map((r) => MODE_RU[r.m] || r.m), rows.map((r) => r.v), 'Продано, шт.');
  document.querySelector('[data-conclusion-modes]').textContent = rows.length
    ? `Регион: ${region.name_ru}. Больше всего электрического транспорта в ${year} году продано в категории «${(MODE_RU[rows[0].m] || rows[0].m).toLowerCase()}»: ${formatInt(rows[0].v)} шт. ` +
      `Меньше всего среди категорий с продажами — «${(MODE_RU[rows[rows.length - 1].m] || rows[rows.length - 1].m).toLowerCase()}»: ${formatInt(rows[rows.length - 1].v)} шт.`
    : `Регион: ${region.name_ru}. ${NO_DATA}.`;
}

async function init() {
  setState('loading');
  try {
    world = await loadJSON('data/world.json');
    applyDefaults();
    regionSelect.replaceChildren(...Object.entries(world.regions).map(([k, r]) => new Option(r.name_ru, k)));
    regionSelect.value = 'World';
    setState('content');
    render();
  } catch (error) {
    setState('error', `Не удалось загрузить данные. ${error.message}`);
  }
}

regionSelect.addEventListener('change', render);
document.querySelector('[data-retry]').addEventListener('click', init);
init();
