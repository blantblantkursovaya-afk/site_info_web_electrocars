import { loadJSON } from './data.js';
import { formatInt, formatPercent, NO_DATA } from './format.js';
import { applyDefaults, scenarioChart } from './charts.js';
import './modal.js';

const root = document.querySelector('[data-data-section]');
const regionSelect = document.getElementById('region');
const metricSelect = document.getElementById('metric');
let data = null;

function setState(name, message) {
  ['loading', 'error', 'content'].forEach((key) => {
    root.querySelector(`[data-state="${key}"]`).hidden = key !== name;
  });
  root.setAttribute('aria-busy', String(name === 'loading'));
  if (name === 'error') root.querySelector('[data-error-text]').textContent = message;
}

function render() {
  const region = data.regions[regionSelect.value];
  const isShare = metricSelect.value === 'share';
  const hist = isShare ? region.history_share_cars : region.history_sales_cars;
  const stepsValue = isShare ? region.steps_2030_share_cars : region.steps_2030_sales_cars;
  const fmt = isShare ? formatPercent : formatInt;
  const startYear = data.years_history[0];
  const endYear = data.years_history[data.years_history.length - 1];
  const labels = [];
  for (let y = startYear; y <= data.scenario_year; y += 1) labels.push(y);
  const historySeries = labels.map((y) => (y <= endYear ? hist[y - startYear] ?? null : null));
  const lastHist = hist[hist.length - 1];
  const scenarioSeries = labels.map((y) => (y === endYear ? lastHist : y === data.scenario_year ? stepsValue : null));

  scenarioChart(document.querySelector('[data-chart]'), labels, historySeries, scenarioSeries,
    isShare ? '% от продаж новых легковых' : 'Продано легковых, шт.', region.name_ru);

  const ratio = !isShare && lastHist && stepsValue ? ` Это в ${(stepsValue / lastHist).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} раза больше, чем в ${endYear} году.` : '';
  document.querySelector('[data-conclusion]').textContent =
    `Регион: ${region.name_ru}. В ${endYear} году — ${lastHist === null || lastHist === undefined ? NO_DATA : fmt(lastHist)} (история). ` +
    `Сценарий МЭА STEPS на ${data.scenario_year} год даёт ${fmt(stepsValue)}.${ratio} Это сценарий, а не прогноз.`;
}

async function init() {
  setState('loading');
  try {
    data = await loadJSON('data/scenarios.json');
    applyDefaults();
    regionSelect.replaceChildren(...Object.entries(data.regions).map(([k, r]) => new Option(r.name_ru, k)));
    regionSelect.value = 'World';
    setState('content');
    render();
  } catch (error) {
    setState('error', `Не удалось загрузить данные. ${error.message}`);
  }
}

regionSelect.addEventListener('change', render);
metricSelect.addEventListener('change', render);
document.querySelector('[data-retry]').addEventListener('click', init);
init();
