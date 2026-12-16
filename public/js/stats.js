export const food = 'foodExpenditure';
export const other = 'nonFoodExpenditure';
export const total = 'totalExpenditure';
export const fields = [food, other, total];
export const labels = { [food]: 'Makanan', [other]: 'Bukan makanan', [total]: 'Total' };
export const national = 'Indonesia';
export const missing = 'Data belum tersedia.';
export const valid = value => Number.isFinite(value) && value >= 0;
const number = new Intl.NumberFormat('id-ID');
const decimal = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const rp = value => valid(value) ? 'Rp' + number.format(value) : '—';
export const pct = value => Number.isFinite(value) ? decimal.format(value) + '%' : '—';

export function difference(value, base) {
  if (!valid(value) || !valid(base)) return null;
  const delta = value - base;
  return { delta, rate: base > 0 ? delta / base * 100 : null };
}

export function shares(row) {
  const a = row?.[food];
  const b = row?.[other];
  if (!valid(a) || !valid(b) || a + b <= 0) return null;
  return [a / (a + b) * 100, b / (a + b) * 100];
}

export function ranking(records, year, metric, order, limit) {
  const sorted = records.filter(r => r.year === year && r.regionType === 'province' && fields.every(k => valid(r[k])))
    .sort((a,b) => (order === 'asc' ? 1 : -1) * (a[metric] - b[metric]));
  const rows = limit === 'all' ? sorted : sorted.slice(0, Number(limit));
  if (!rows.length) return { rows, text: missing };
  const high = order === 'asc' ? rows.at(-1) : rows[0];
  const low = order === 'asc' ? rows[0] : rows.at(-1);
  const text = 'Dari ' + rows.length + ' provinsi yang ditampilkan, ' + high.region +
    ' tertinggi (' + rp(high[metric]) + ') dan ' + low.region + ' terendah (' + rp(low[metric]) +
    '). Selisihnya ' + rp(high[metric] - low[metric]) + '.';
  return { rows, text };
}

export function describeTrend(series, region, year) {
  const points = series.filter(row => valid(row?.[total]));
  if (points.length < 2) return 'Data belum cukup untuk membandingkan dua tahun.';
  const first = points[0], last = points.at(-1);
  const delta = last[total] - first[total];
  const change = !delta ? 'sama' : (delta > 0 ? 'naik ' : 'turun ') + rp(Math.abs(delta));
  const focus = series.find(r => r?.year === year);
  return 'Di ' + region + ', total nominal ' + change + ' antara ' + first.year + ' dan ' + last.year +
    '. ' + (valid(focus?.[total]) ? 'Pada ' + year + ' nilainya ' + rp(focus[total]) + '.' : year + ' · ' + missing);
}

export function describePair(a, b, benchmark) {
  const diff = difference(b[total], a[total]);
  if (a.region === b.region) return 'Kedua pilihan sama. Pilih provinsi lain untuk membandingkan pengeluaran.';
  if (!diff) return 'Data belum tersedia untuk wilayah atau tahun yang dipilih.';
  const { delta, rate } = diff;
  const relative = rate === null ? '' : ' (' + pct(Math.abs(rate)) + ')';
  const change = delta === 0 ? 'sama dengan' :
    (delta > 0 ? 'lebih tinggi ' : 'lebih rendah ') + rp(Math.abs(delta)) + relative + ' dibandingkan';
  let text = 'Pada ' + a.year + ', rata-rata di ' + b.region + ' ' + change + ' ' + a.region + '.';
  if (valid(benchmark)) {
    const compare = row => {
      const d = row[total] - benchmark;
      return row.region + (d === 0 ? ' sama dengan rata-rata nasional' :
        ' ' + rp(Math.abs(d)) + (d > 0 ? ' di atas' : ' di bawah') + ' rata-rata nasional');
    };
    text += ' ' + compare(a) + ' dan ' + compare(b) + ' (' + rp(benchmark) + ').';
  }
  return text;
}

export function describeHistory(left, right) {
  if (left[0].region === right[0].region) return 'Wilayah sama, sehingga kedua garis berimpit.';
  const gaps = left.flatMap((r, i) => {
    const diff = difference(r[total], right[i][total]);
    return diff ? [{ year: r.year, gap: Math.abs(diff.delta) }] : [];
  });
  if (gaps.length < 2) return 'Data kedua provinsi belum cukup untuk membandingkan tren.';
  const first = gaps[0], last = gaps.at(-1);
  return 'Selisih pengeluaran kedua provinsi sebesar ' + rp(first.gap) + ' pada ' + first.year +
    ' dan ' + rp(last.gap) + ' pada ' + last.year + '.';
}
