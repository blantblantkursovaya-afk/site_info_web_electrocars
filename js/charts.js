// Общие настройки Chart.js: цвета типов силовых установок постоянны на всех страницах.
// Chart подключается скриптом vendor/chart.umd.js (глобальный объект).
export const COLORS = {
  BEV: '#0B6E4F',
  PHEV: '#08415C',
  FCEV: '#FFC914',
  share: '#08415C',
  scenario: '#0B6E4F',
};

export const LABELS = {
  BEV: 'BEV (электромобили на аккумуляторе)',
  PHEV: 'PHEV (подключаемые гибриды)',
  FCEV: 'FCEV (на водороде)',
};

export function applyDefaults() {
  Chart.defaults.font.family = '"Open Sans", Arial, sans-serif';
  Chart.defaults.font.size = 13;
  Chart.defaults.color = '#1F2933';
  Chart.defaults.locale = 'ru-RU';
}

export function destroyChart(canvas) {
  const existing = Chart.getChart(canvas);
  if (existing) existing.destroy();
}

// Столбцы с накоплением: продажи по типам. datasets без данных (все null) пропускаются.
export function stackedSalesChart(canvas, years, series, unitLabel) {
  destroyChart(canvas);
  const datasets = ['BEV', 'PHEV', 'FCEV']
    .filter((type) => series[type] && series[type].some((v) => v !== null))
    .map((type) => ({
      label: LABELS[type],
      data: series[type],
      backgroundColor: COLORS[type],
      borderColor: '#1F2933',
      borderWidth: type === 'FCEV' ? 1 : 0,
      stack: 'sales',
    }));
  return new Chart(canvas, {
    type: 'bar',
    data: { labels: years, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { stacked: true },
        y: { stacked: true, title: { display: true, text: unitLabel } },
      },
      plugins: { legend: { position: 'bottom' } },
    },
  });
}

// Линия доли (проценты). spanGaps: false, чтобы пропуски были видны как разрыв.
export function shareLineChart(canvas, years, values, label) {
  destroyChart(canvas);
  return new Chart(canvas, {
    type: 'line',
    data: {
      labels: years,
      datasets: [{
        label,
        data: values,
        borderColor: COLORS.share,
        backgroundColor: COLORS.share,
        borderWidth: 3,
        pointRadius: 4,
        pointStyle: 'rectRot',
        spanGaps: false,
        tension: 0.2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, title: { display: true, text: '% от продаж новых легковых' } } },
      plugins: { legend: { position: 'bottom' } },
    },
  });
}
