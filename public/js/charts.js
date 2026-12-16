import { food, other, total, labels, rp, pct, valid } from './stats.js';

const colors = { [total]: '#172554', [food]: '#2563EB', [other]: '#93C5FD' };
const navy = colors[total], blue = colors[food], sky = colors[other];
const instances = new Map();
const shortNumber = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
function compact(value) {
  if (value >= 1e6) return 'Rp' + shortNumber.format(value / 1e6) + ' jt';
  if (value >= 1000) return 'Rp' + shortNumber.format(value / 1000) + ' rb';
  return rp(value);
}

function options(id) {
  const horizontal = id === 'rank';
  const pie = id === 'pie';
  const line = ['trend','history'].includes(id);
  const amountAxis = {
    beginAtZero: true, border: { display: false }, grid: { color: '#e9eef6' },
    ticks: { callback: compact, maxTicksLimit: 6, padding: 6 }
  };
  const categoryAxis = {
    grid: { display: false }, border: { display: false },
    ticks: { autoSkip: !horizontal, maxRotation: 0, padding: 6 }
  };
  return {
    responsive: true, maintainAspectRatio: false,
    animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 480 },
    indexAxis: horizontal ? 'y' : 'x',
    interaction: { mode: pie ? 'nearest' : 'index', intersect: pie, axis: pie ? 'xy' : horizontal ? 'y' : 'x' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: navy, padding: 12, cornerRadius: 10, usePointStyle: true,
        callbacks: {
          label(ctx) {
            if (!pie) return ' ' + ctx.dataset.label + ' · ' + rp(ctx.raw);
            const sum = ctx.dataset.data.reduce((s,n) => s + n, 0);
            return ' ' + ctx.label + ' · ' + rp(ctx.raw) + ' (' + pct(ctx.raw / sum * 100) + ')';
          }
        }
      }
    },
    ...(pie ? {} : { scales: horizontal ? { x: amountAxis, y: categoryAxis } : { x: categoryAxis, y: amountAxis } }),
    ...(line ? { spanGaps: false } : {})
  };
}

// Tombol HTML membuat legenda dapat digunakan lewat papan ketik.
function updateLegend(chart) {
  const plot = chart.canvas.parentElement;
  let legend = plot.parentElement.querySelector('.legend');
  if (!legend) {
    legend = document.createElement('div');
    legend.className = 'legend';
    plot.before(legend);
  }
  legend.replaceChildren(...chart.data.datasets.map((dataset, i) => {
    const button = document.createElement('button');
    button.style.setProperty('--series', dataset.backgroundColor);
    button.textContent = dataset.label;
    button.setAttribute('aria-pressed', String(chart.isDatasetVisible(i)));
    button.onclick = () => {
      const visible = !chart.isDatasetVisible(i);
      chart.setDatasetVisibility(i, visible);
      button.setAttribute('aria-pressed', String(visible));
      chart.update('none');
    };
    return button;
  }));
}

function draw(id, type, labels, datasets) {
  const canvas = document.getElementById(id);
  const hasData = datasets.some(series => series.data.some(valid));
  canvas.parentElement.classList.toggle('empty', !hasData || !window.Chart);
  canvas.parentElement.dataset.message = window.Chart ? 'Data belum tersedia.' : 'Grafik tidak dapat dimuat.';
  if (!window.Chart) return;
  const data = { labels, datasets };
  const chart = instances.get(id);
  if (chart) {
    chart.data = data;
    chart.resize();
    chart.update('none');
  } else {
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    Chart.defaults.color = '#475569';
    instances.set(id, new Chart(canvas, { type, data, options: options(id) }));
  }
  if (datasets.length > 1) updateLegend(instances.get(id));
}

function line(label, series, key, color, year, shape, dash = []) {
  return {
    label, data: series.map(r => r[key]), borderColor: color, backgroundColor: color,
    borderWidth: 2.8, tension: 0, pointStyle: shape, borderDash: dash,
    pointRadius: series.map(r => r.year === year ? 4.5 : 2.4),
    pointHoverRadius: 5, pointBorderWidth: 1, pointBorderColor: '#fff'
  };
}

export function trendChart(series, year) {
  draw('trend', 'line', series.map(r => r.year), [total,food,other].map((key,i) =>
    line(labels[key], series, key, colors[key], year, ['circle','rect','triangle'][i], i === 2 ? [6,3] : [])));
}

export function pieChart(row, parts) {
  draw('pie','pie',[labels[food], labels[other]], [{
    data: parts ? [row[food], row[other]] : [],
    backgroundColor: [blue, sky], borderWidth: 3, hoverOffset: 4
  }]);
}

export function rankChart(rows, region, metric) {
  const canvas = document.getElementById('rank');
  canvas.parentElement.style.height = Math.max(180, rows.length * 42 + 46) + 'px';
  const wrap = name => name.length > 15 ? name.replace(/ (?!.* )/, '\n').split('\n') : name;
  draw('rank','bar',rows.map(r => wrap(r.region)), [{
    label: labels[metric], data: rows.map(r => r[metric]),
    backgroundColor: rows.map(r => r.region === region ? (metric === total ? blue : navy) : colors[metric]),
    borderRadius: 6, maxBarThickness: 23
  }]);
}

export function pairCharts(left, right, year) {
  const selected = [left,right].map(series => series.find(r => r.year === year));
  const colors = [blue, navy];
  draw('group','bar',['Makanan',['Bukan','makanan'],'Total'],selected.map((row,i) => ({
    label: row.region, data: [row[food],row[other],row[total]],
    backgroundColor: colors[i], borderRadius: 5, maxBarThickness: 38, pointStyle: i ? 'rect' : 'circle'
  })));
  draw('history','line',left.map(r => r.year),[left,right].map((series,i) =>
    line(series[0].region, series, total, colors[i], year, i ? 'rect' : 'circle', i ? [7,3] : [])));
}
