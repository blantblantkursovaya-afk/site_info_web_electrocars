// Загрузка JSON с понятной ошибкой. Пути относительные (работает и на GitHub Pages).
export async function loadJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Не удалось загрузить ${url} (код ${response.status})`);
  }
  return response.json();
}

// Последнее значение ряда, которое не null; вернёт { year, value } или null.
export function lastValue(series, years) {
  for (let i = series.length - 1; i >= 0; i -= 1) {
    if (series[i] !== null && series[i] !== undefined) {
      return { year: years[i], value: series[i] };
    }
  }
  return null;
}
