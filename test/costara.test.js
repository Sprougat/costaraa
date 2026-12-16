import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { load } from 'cheerio';
import { amount, parseBps } from '../lib/bps-parser.js';
import { validate } from '../lib/data-validator.js';
import handler from '../api/expenditure.js';
import { difference, shares, ranking, total, food, other, pct, rp, describePair } from '../public/js/stats.js';

const snapshot = JSON.parse(await readFile('data/expenditure-fallback.json', 'utf8'));
const get = (name, year) => snapshot.records.find(row => row.region === name && row.year === year);

test('Angka Excel dan penanda kosong', () => {
  for (const s of ['1 153 404', '1\u00a0153 404', 'Rp1.153.404', '1,153,404']) assert.equal(amount(s), 1153404);
  for (const s of ['', '—', '-', '...', 'n/a']) assert.equal(amount(s), null);
  for (const s of ['-123', '12x', '12,45', '1 00']) assert.throws(() => amount(s));
});

test('Parser mengenali header gabungan dan catatan dari potongan tabel asli', () => {
  const regions = ['DKI Jakarta','Kalimantan Utara','Indonesia'];
  const years = [2011, 2025];
  const cells = regions.map(name => {
    const values = [food,other,total].flatMap(k => years.map(y => get(name,y)[k]));
    return '<tr><td>' + (name === 'Kalimantan Utara' ? name + ' 1)' : name) + '</td>' +
      values.map(n => '<td>' + (n ?? '-') + '</td>').join('') + '</tr>';
  });
  const data = {
    table_id: 945, title: snapshot.metadata.title,
    table: '<table><tr><td>Judul</td></tr></table><table><tr><th rowspan=2>Provinsi</th>' +
      '<th colspan=2>Makanan</th><th colspan=2>Bukan&nbsp;makanan</th><th colspan=2>Jumlah</th></tr>' +
      '<tr>' + '<td>2011</td><td>2025</td>'.repeat(3) + '</tr>' + cells.join('') +
      '<tr><td>Catatan:</td></tr></table>'
  };
  const result = parseBps({ status: 'OK', 'data-availability': 'available', data });
  assert.deepEqual(result.years, years);
  assert.equal(result.records.length, 6);
  for (const row of result.records) assert.deepEqual(row, get(row.region, row.year));
  assert.throws(() => parseBps({ status: 'OK', data }));
});

test('Cadangan, angka pembanding Jakarta dan agregat nasional', () => {
  const validated = validate(snapshot);
  assert.equal(validated.records.length, validated.regions.length * validated.years.length);
  const jakarta = get('DKI Jakarta', 2025);
  assert.deepEqual([jakarta[food],jakarta[other],jakarta[total]], [1153404,1809008,2962412]);
  const nation = get('Indonesia', 2025);
  assert.equal(nation.regionType, 'national');
  assert.equal(nation[total], 1569088);
  assert.equal(get('Kalimantan Utara',2011)[total], null);
  assert.equal(rp(null), '—');
  assert.equal(pct(difference(nation[total],get('Indonesia',2024)[total]).rate), '4,57%');
  assert.equal(difference(nation[total],0).rate, null);
  assert.equal(difference(null,0), null);
  assert.equal(shares(get('Kalimantan Utara',2011)), null);
  assert.ok(Math.abs(shares(nation)[0] + shares(nation)[1] - 100) < 1e-8);
  assert.ok(describePair(nation, jakarta, nation[total]).includes('Rp1.393.324'));
});

test('Validasi menolak duplikat, tahun rusak, angka negatif dan nama kosong', () => {
  for (const patch of [{ region: '' }, { year: -1 }, { [total]: -1 }, { [total]: NaN }, snapshot.records[1]]) {
    const bad = structuredClone(snapshot);
    Object.assign(bad.records[0], patch);
    assert.throws(() => validate(bad));
  }
  const changed = structuredClone(snapshot);
  changed.records[0][total] += 10;
  const checked = validate(changed);
  assert.equal(checked.records[0][total], snapshot.records[0][total] + 10);
  assert.ok(checked.warnings.some(w => w.includes(changed.records[0].region)));
});

test('Peringkat mengecualikan data nasional dan baris tidak lengkap', () => {
  for (const year of snapshot.years) {
    for (const field of [food, other, total]) {
      const all = ranking(snapshot.records,year,field,'asc','all').rows;
      const high = ranking(snapshot.records,year,field,'desc',10).rows;
      assert.ok(all.every(r => r.region !== 'Indonesia' && [food,other,total].every(k => r[k] !== null)));
      assert.equal(high[0][field], all.at(-1)[field]);
      assert.equal(high.length, Math.min(all.length,10));
    }
  }
});

test('Endpoint menolak POST dan memakai stempel waktu cadangan jika kunci kosong', async () => {
  const res = {
    setHeader(k,v) { this[k] = v; },
    status(code) { this.code = code; return this; },
    json(body) { return body; }
  };
  await handler({ method: 'POST' }, res);
  assert.equal(res.code, 405);
  const old = process.env.BPS_API_KEY;
  try {
    delete process.env.BPS_API_KEY;
    const data = await handler({ method: 'GET' }, res);
    assert.equal(res.code, 200);
    assert.equal(res['Cache-Control'], 'no-store');
    assert.equal(data.source, 'fallback');
    assert.equal(data.retrievedAt, snapshot.retrievedAt);
    assert.equal(data.snapshotAt, snapshot.snapshotAt);
  } finally {
    if (old !== undefined) process.env.BPS_API_KEY = old;
  }
});

test('Halaman memiliki lima kanvas, target navigasi dan ID unik', async () => {
  const $ = load(await readFile('public/index.html','utf8'));
  const ids = $('[id]').toArray().map(el => el.attribs.id);
  assert.equal(ids.length, new Set(ids).size);
  assert.equal($('canvas').length,5);
  $('a[href^="#"],use').each((_,el) => assert.ok(ids.includes(el.attribs.href.slice(1))));
});
