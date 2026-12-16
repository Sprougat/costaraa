import { load } from 'cheerio';
import { fields, validate } from './data-validator.js';

const clean = value => value.replace(/\s+/g, ' ').trim();
const categories = new Map([['makanan', fields[0]], ['bukan makanan', fields[1]], ['jumlah', fields[2]]]);

export function amount(value) {
  const text = clean(value).replace(/^Rp\s*/i, '');
  if (/^(?:[-–—…]|\.{1,3}|n\/?a)?$/i.test(text)) return null;
  if (!/^(?:\d+|\d{1,3}([ .,])\d{3}(?:\1\d{3})*)$/.test(text)) {
    throw new Error('Format angka tidak dikenali.');
  }
  return Number(text.replace(/[ .,]/g, ''));
}

// Bentangkan sel gabungan Excel agar setiap kolom memiliki kategori dan tahun.
function grid($, table) {
  const rows = [];
  $(table).find('tr').each((y, tr) => {
    rows[y] ??= [];
    let x = 0;
    $(tr).children('th,td').each((_, cell) => {
      const el = $(cell);
      const width = Number(el.attr('colspan') || 1);
      const height = Number(el.attr('rowspan') || 1);
      if (![width, height].every(n => Number.isInteger(n) && n > 0 && n <= 500)) {
        throw new Error('Ukuran sel tidak valid.');
      }
      const text = clean(el.text());
      while (rows[y][x] !== undefined) x++;
      for (let i = y; i < y + height; i++) {
        rows[i] ??= [];
        for (let j = x; j < x + width; j++) rows[i][j] = text;
      }
      x += width;
    });
  });
  return rows;
}

export function parseBps(payload, retrievedAt = new Date().toISOString()) {
  const { data } = payload;
  if (payload.status !== 'OK' || payload['data-availability'] !== 'available'
    || Number(data?.table_id) !== 945 || typeof data.table !== 'string') {
    throw new Error('Respons BPS tidak sesuai.');
  }
  const $ = load(data.table);
  $('script,style,sup').remove();
  for (const table of $('table').toArray()) {
    const rows = grid($, table);
    const header = rows.findIndex(row => /^provinsi$/i.test(row[0])
      && [...categories.keys()].every(label => row.some(v => v.toLowerCase() === label)));
    if (header < 0) continue;
    const columns = new Map();
    rows[header].forEach((title, i) => {
      const field = categories.get(title.toLowerCase());
      if (!field) return;
      const label = rows[header + 1]?.[i];
      if (!/^\d{4}$/.test(label)) throw new Error('Label tahun tidak valid.');
      const year = Number(label);
      if (!columns.has(year)) columns.set(year, {});
      const mapping = columns.get(year);
      if (field in mapping) throw new Error('Kolom tahun duplikat.');
      mapping[field] = i;
    });
    const records = [];
    for (const row of rows.slice(header + 2)) {
      const name = row[0]?.replace(/\s*(?:\d+\)|\*+)$/, '').trim();
      if (!name && !row.some(Boolean)) continue;
      if (/^(catatan|sumber)\b/i.test(name)) break;
      const region = /^indonesia$/i.test(name) ? 'Indonesia' : name;
      const regionType = region === 'Indonesia' ? 'national' : 'province';
      for (const [year, mapping] of columns) {
        const record = { region, regionType, year };
        for (const field of fields) {
          const cell = row[mapping[field]];
          if (cell === undefined) throw new Error('Kolom data tidak lengkap.');
          record[field] = amount(cell);
        }
        records.push(record);
      }
    }
    return validate({
      metadata: { tableId: 945, title: clean(data.title), source: 'Badan Pusat Statistik', unit: 'Rupiah per kapita per bulan' },
      retrievedAt, records
    });
  }
  throw new Error('Tabel pengeluaran tidak ditemukan.');
}
