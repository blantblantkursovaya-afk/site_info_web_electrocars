import { loadJSON, lastValue } from './data.js';
import { formatInt, formatPercent } from './format.js';

const sections = document.querySelectorAll('[data-data-section]');

function setState(state, message) {
  sections.forEach((section) => {
    const loading = section.querySelector('[data-state="loading"]');
    const error = section.querySelector('[data-state="error"]');
    const content = section.querySelector('[data-state="content"]');
    loading.hidden = state !== 'loading';
    error.hidden = state !== 'error';
    content.hidden = state !== 'content';
    section.setAttribute('aria-busy', String(state === 'loading'));
    if (state === 'error') {
      error.querySelector('[data-error-text]').textContent = message;
    }
  });
}

function setText(selector, text) {
  document.querySelector(selector).textContent = text;
}

// Суммируем ряды BEV, PHEV, FCEV за год (null считаем отсутствием значения).
function sumAt(modeData, index) {
  return ['BEV', 'PHEV', 'FCEV'].reduce((sum, type) => {
    const value = modeData[type][index];
    return value === null || value === undefined ? sum : sum + value;
  }, 0);
}

function renderWorld(world) {
  const region = world.regions.World;
  const cars = region.by_mode.Cars;
  const index = world.years.length - 1;
  const year = world.years[index];
  const total = sumAt(cars, index);
  const share = lastValue(region.share_cars, world.years);

  setText('[data-hero-lead]',
    `В ${year} году в мире продано ${formatInt(total)} легковых электромобилей. ` +
    `Это ${formatPercent(share && share.value)} всех продаж новых легковых автомобилей.`);

  setText('[data-stat-share]', formatPercent(share && share.value));
  setText('[data-stat-bev]', formatInt(cars.BEV[index]));
  setText('[data-stat-phev]', formatInt(cars.PHEV[index]));
  document.querySelectorAll('[data-year]').forEach((node) => {
    node.textContent = String(year);
  });
}

function renderLeaders(countries) {
  const leaders = countries
    .filter((country) => country.share !== null)
    .sort((a, b) => b.share - a.share)
    .slice(0, 3);

  const list = document.querySelector('[data-leaders]');
  list.replaceChildren(...leaders.map((country, i) => {
    const item = document.createElement('li');
    item.className = 'card';

    const rank = document.createElement('p');
    rank.className = 'card__rank';
    rank.textContent = `№${i + 1}`;

    const title = document.createElement('h3');
    title.className = 'card__title';
    title.textContent = country.name_ru;

    const value = document.createElement('p');
    value.className = 'card__value';
    value.textContent = formatPercent(country.share);

    const note = document.createElement('p');
    note.className = 'card__note';
    note.textContent =
      `доля электромобилей в продажах легковых в ${country.share_year} году; ` +
      `продано ${formatInt(country.sales)} шт.`;

    const link = document.createElement('a');
    link.className = 'card__link';
    link.href = `country.html?name=${encodeURIComponent(country.name_en)}`;
    link.textContent = `Подробнее: ${country.name_ru}`;

    item.append(rank, title, value, note, link);
    return item;
  }));
}

async function init() {
  setState('loading');
  try {
    const [world, countries] = await Promise.all([
      loadJSON('data/world.json'),
      loadJSON('data/countries.json'),
    ]);
    renderWorld(world);
    renderLeaders(countries);
    setState('content');
  } catch (error) {
    setState('error', `Не удалось загрузить данные. ${error.message}`);
  }
}

document.querySelectorAll('[data-retry]').forEach((button) => {
  button.addEventListener('click', init);
});

init();
