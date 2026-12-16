import { mkdir, writeFile, rename } from 'node:fs/promises';
import { fetchBps } from '../lib/bps.js';

try {
  const data = await fetchBps();
  const path = 'data/expenditure-fallback.json';
  await mkdir('data', { recursive: true });
  await writeFile(path + '.tmp', JSON.stringify({ ...data, snapshotAt: new Date().toISOString() }, null, 2) + '\n');
  await rename(path + '.tmp', path);
  console.log(data.retrievedAt, data.regions.length, 'wilayah,', data.records.length, 'observasi.', data.warnings);
} catch {
  console.error('Gagal memperbarui cadangan. Periksa kunci, koneksi, izin tulis, dan format tabel 945.');
  process.exitCode = 1;
}
