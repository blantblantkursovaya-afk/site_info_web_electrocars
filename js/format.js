const integerFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const percentFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export const NO_DATA = 'нет данных';

export function formatInt(value) {
  return value === null || value === undefined ? NO_DATA : integerFormat.format(value);
}

export function formatPercent(value) {
  return value === null || value === undefined
    ? NO_DATA
    : `${percentFormat.format(value)} %`;
}
