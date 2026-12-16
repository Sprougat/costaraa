import { food, other, total, fields, labels, national, missing, valid, rp, pct, difference,
  shares, ranking, describeTrend, describePair, describeHistory } from './stats.js';
import { trendChart, pieChart, rankChart, pairCharts } from './charts.js';

const byId = id => document.getElementById(id);
const text = (id, value) => { byId(id).textContent = value; };
const value = id => byId(id).value;
const unit = 'Rp per kapita per bulan';
const yearInputs = ['year','compare-year','table-year'];
const sortButtons = document.querySelectorAll('[data-sort]');
const dateFormat = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta'
});
const stamp = date => date ? dateFormat.format(new Date(date)) + ' WIB' : 'Belum tersedia';
let data, years, period, index;
let sortKey = 'region', direction = 1;

function series(name) {
  // Sisipkan jeda jika satu tahun penuh hilang dari tabel sumber.
  return years.map(year => index.get(name).get(year) ??
    { region: name, year, [total]: null, [food]: null, [other]: null });
}

function notice(message, retry = false) {
  text('message', message);
  byId('notice').hidden = !message;
  byId('retry').hidden = !retry;
}

function options(id, items, selected) {
  byId(id).replaceChildren(...items.map(item =>
    new Option(item === national ? 'Indonesia (Nasional)' : item, item)));
  byId(id).value = selected;
}

function initialize(dataset) {
  data = dataset;
  const { regions, records, retrievedAt, snapshotAt, warnings } = data;
  const latest = data.years.at(-1);
  years = Array.from({ length: latest - data.years[0] + 1 }, (_,i) => data.years[0] + i);
  period = years[0] + '–' + latest;
  index = new Map(regions.map(name => [name, new Map()]));
  for (const row of records) index.get(row.region).set(row.year, row);

  const provinces = regions.filter(n => n !== national);
  const available = provinces.filter(n => valid(index.get(n).get(latest)?.[total]));
  const origin = available.includes('Jawa Tengah') ? 'Jawa Tengah' : available[0] || provinces[0];
  const destination = available.includes('DKI Jakarta') && origin !== 'DKI Jakarta' ? 'DKI Jakarta'
    : [...available, ...provinces].find(n => n !== origin);
  options('origin', provinces, origin);
  options('destination', provinces, destination);
  options('region', regions, national);
  for (const id of yearInputs) options(id, [...data.years].reverse(), latest);

  const fallback = data.source === 'fallback';
  text('source', fallback ? 'Cadangan' : 'API BPS');
  text('count', provinces.length);
  text('period', period);
  text('latest', latest);
  text('dataset', data.metadata.title);
  text('active', fallback ? 'Cadangan BPS tervalidasi' : 'API resmi BPS');
  text('retrieved', stamp(retrievedAt));
  text('snapshot', stamp(snapshotAt));
  byId('warnings').replaceChildren(...warnings.map(warning => {
    const li = document.createElement('li');
    li.textContent = warning;
    return li;
  }));
  const messages = [];
  if (fallback) messages.push('Data cadangan digunakan karena layanan BPS sedang tidak tersedia.');
  if (!window.Chart) messages.push('Chart.js gagal dimuat. Muat ulang halaman untuk melihat grafik.');
  notice(messages.join(' '), !window.Chart);
  document.querySelectorAll('button:disabled, select:disabled, input:disabled').forEach(el => { el.disabled = false; });
  renderYear(latest);
}

function renderRegion() {
  const region = value('region'), year = Number(value('year'));
  const row = index.get(region).get(year);
  const previous = index.get(region).get(year - 1);
  const diff = difference(row[total], previous?.[total]);
  const parts = shares(row);
  const incomplete = fields.some(key => !valid(row[key]));
  text('availability', incomplete ? 'Data belum tersedia untuk wilayah atau tahun yang dipilih.' : '');
  text('total', rp(row[total]));
  text('total-note', 'Per kapita per bulan');
  text('food', rp(row[food]));
  text('other', rp(row[other]));
  for (const [i,id] of ['food','other'].entries()) {
    text(id + '-note', parts ? pct(parts[i]) + ' dari jumlah komponen' : missing);
  }
  const rate = diff?.rate;
  const change = byId('change');
  change.className = !Number.isFinite(rate) ? 'unavailable' : rate > 0 ? 'up' : rate < 0 ? 'down' : '';
  change.textContent = !Number.isFinite(rate) ? 'Data tidak tersedia.' : (rate > 0 ? '↑ +' : rate < 0 ? '↓ ' : '') + pct(rate);
  text('change-note', 'Dibandingkan ' + (year - 1));

  const history = series(region);
  text('trend-context', [region, period, unit].join(' · '));
  text('trend-text', describeTrend(history, region, year));
  trendChart(history, year);
  text('pie-context', [region, year, unit].join(' · '));
  byId('parts').replaceChildren(...[food,other].map((field,i) => {
    const item = document.createElement('li');
    const amount = document.createElement('strong');
    const share = document.createElement('span');
    amount.textContent = rp(row[field]);
    share.textContent = pct(parts?.[i]);
    item.append(labels[field], amount, share);
    return item;
  }));
  let summary = missing;
  if (parts) {
    const key = parts[0] > parts[1] ? food : other;
    summary = parts[0] === parts[1] ? 'Kedua kategori memiliki porsi yang sama.' :
      labels[key] + ' memiliki porsi lebih besar di ' + region + ', yaitu ' + pct(Math.max(...parts)) + '.';
  }
  text('pie-text', summary);
  pieChart(row, parts);
  renderRank();
  renderTable();
}

function renderRank() {
  const year = Number(value('year')), metric = value('metric'), region = value('region');
  const result = ranking(data.records, year, metric, value('order'), value('limit'));
  const benchmark = index.get(national).get(year)[metric];
  const selected = result.rows.findIndex(r => r.region === region);
  const focus = selected < 0 ? '' : ' ' + region + ' berada di urutan ' + (selected + 1) + ' pada tampilan ini.';
  text('rank-context', [labels[metric], year, unit, 'Nasional ' + rp(benchmark)].join(' · '));
  text('rank-text', result.text + focus);
  rankChart(result.rows, region, metric);
}

function renderComparison() {
  const year = Number(value('year'));
  const a = value('origin'), b = value('destination');
  const left = series(a), right = series(b);
  const rowA = index.get(a).get(year), rowB = index.get(b).get(year);
  text('group-context', [a + ' dan ' + b, year, unit].join(' · '));
  text('group-text', describePair(rowA, rowB, index.get(national).get(year)[total]));
  text('history-context', [a + ' dan ' + b, period, unit].join(' · '));
  text('history-text', describeHistory(left, right));
  pairCharts(left, right, year);
}

function renderTable() {
  const year = Number(value('year'));
  const query = value('search').trim().toLowerCase();
  const exact = query === value('region').toLowerCase();
  const rows = data.records.filter(row => row.year === year &&
    (exact ? row.region === value('region') : row.region.toLowerCase().includes(query)))
    .sort((a,b) => {
      const x = a[sortKey], y = b[sortKey];
      if (x === null || y === null) return Number(x === null) - Number(y === null);
      return direction * (typeof x === 'string' ? x.localeCompare(y,'id') : x - y);
    });
  for (const button of sortButtons) {
    const active = button.dataset.sort === sortKey;
    button.querySelector('span').textContent = active ? (direction === 1 ? '↑' : '↓') : '↕';
    if (active) button.parentElement.setAttribute('aria-sort',direction === 1 ? 'ascending' : 'descending');
    else button.parentElement.removeAttribute('aria-sort');
  }
  const body = byId('rows');
  body.replaceChildren();
  for (const row of rows) {
    const tr = body.insertRow();
    if (row.region === value('region')) tr.className = 'selected';
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = row.region;
    tr.append(name);
    tr.insertCell().textContent = row.year;
    for (const key of fields) tr.insertCell().textContent = rp(row[key]);
  }
  text('table-description', unit + ' · Pilih kolom bertanda panah untuk mengurutkan. Tahun berlaku untuk seluruh dashboard.');
  text('result', rows.length ? rows.length + ' wilayah ditampilkan. Tanda — berarti data belum tersedia.' : 'Wilayah tidak ditemukan.');
  document.querySelector('.scroll').scrollTop = 0;
}

function renderYear(year) {
  for (const id of yearInputs) byId(id).value = year;
  renderRegion();
  renderComparison();
}

function download() {
  const csv = ['Wilayah,Tahun,Makanan,Bukan makanan,Total'];
  for (const row of data.records) csv.push([row.region,row.year,...fields.map(k => row[k])].join(','));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF',csv.join('\r\n')], { type:'text/csv;charset=utf-8' }));
  link.download = 'costara-bps-945.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function load() {
  if (!window.Chart && data) return location.reload();
  notice('Memuat data pengeluaran…');
  try {
    const response = await fetch('/api/expenditure', { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error();
    initialize(await response.json());
  } catch {
    text('source', 'Gagal dimuat');
    notice('Data belum dapat dimuat. Silakan coba kembali.', true);
  }
}

byId('retry').onclick = load;
byId('download').onclick = download;
byId('region').onchange = () => {
  byId('search').value = value('region') === national ? '' : value('region');
  renderRegion();
};
for (const id of yearInputs) byId(id).onchange = () => renderYear(value(id));
for (const id of ['origin','destination']) byId(id).onchange = renderComparison;
for (const id of ['metric','order','limit']) byId(id).onchange = renderRank;
byId('swap').onclick = () => {
  const oldOrigin = value('origin');
  byId('origin').value = value('destination');
  byId('destination').value = oldOrigin;
  renderComparison();
};
byId('reset').onclick = () => {
  byId('region').value = national;
  byId('search').value = '';
  for (const id of ['metric','order','limit']) byId(id).selectedIndex = 0;
  sortKey = 'region';
  direction = 1;
  renderYear(data.years.at(-1));
};
byId('search').oninput = renderTable;
for (const button of sortButtons) button.onclick = () => {
  const key = button.dataset.sort;
  direction = key === sortKey ? -direction : 1;
  sortKey = key;
  renderTable();
};

const menu = byId('menu'), nav = byId('nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const links = [...nav.querySelectorAll('a')];
function highlightSection() {
  const current = links.filter(a => byId(a.hash.slice(1)).getBoundingClientRect().top <= 108).at(-1);
  const bottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const anchor = bottom ? links.at(-1) : current || links[0];
  for (const link of links) {
    if (link === anchor) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlightSection, { passive: true });
document.addEventListener('DOMContentLoaded', load, { once: true });
document.fonts.ready.then(() => {
  if (window.Chart) Object.values(Chart.instances).forEach(c => c.update('none'));
});
