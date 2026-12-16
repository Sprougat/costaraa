export const fields = ['foodExpenditure', 'nonFoodExpenditure', 'totalExpenditure'];

export function validate({ metadata, retrievedAt, records }) {
  if (metadata?.tableId !== 945 || !/pengeluaran per kapita/i.test(metadata.title)
    || !Number.isFinite(Date.parse(retrievedAt)) || !records?.length) {
    throw new Error('Metadata tabel tidak sesuai.');
  }
  const names = new Set();
  const dates = new Set();
  const seen = new Set();
  const warnings = [];
  let missing = 0;

  for (const row of records) {
    const { region, regionType, year, foodExpenditure: food, nonFoodExpenditure: other, totalExpenditure: total } = row;
    if (typeof region !== 'string' || !/^[\p{L}][\p{L} .'-]{1,70}$/u.test(region)
      || regionType !== (region === 'Indonesia' ? 'national' : 'province')) {
      throw new Error('Nama atau jenis wilayah tidak valid.');
    }
    if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear()) {
      throw new Error('Tahun tidak valid.');
    }
    const id = region.toLowerCase() + year;
    if (seen.has(id)) throw new Error('Wilayah dan tahun duplikat.');
    seen.add(id);
    names.add(region);
    dates.add(year);

    const values = fields.map(field => row[field]);
    if (values.some(v => v !== null && (!Number.isSafeInteger(v) || v < 0))) {
      throw new Error('Nilai pengeluaran tidak valid.');
    }
    if (values.includes(null)) missing++;
    else if (Math.abs(food + other - total) > 1) {
      warnings.push(region + ' (' + year + ') memiliki selisih komponen di atas Rp1. Total resmi BPS dipertahankan.');
    }
  }
  const years = [...dates].sort((a, b) => a - b);
  const provinces = [...names].filter(n => n !== 'Indonesia').sort((a,b) => a.localeCompare(b, 'id'));
  if (!names.has('Indonesia') || provinces.length < 2 || records.length !== names.size * years.length
    || !records.some(r => r.regionType === 'national' && r.totalExpenditure !== null)
    || !records.some(r => r.regionType === 'province' && fields.every(k => r[k] !== null))) {
    throw new Error('Cakupan tabel tidak sesuai.');
  }
  if (missing) warnings.unshift(missing + ' kombinasi wilayah dan tahun memiliki data yang belum lengkap dan dikecualikan dari peringkat.');
  return { metadata, years, regions: ['Indonesia', ...provinces], records, warnings, retrievedAt };
}
