import { readFile } from 'node:fs/promises';
import { fetchBps } from '../lib/bps.js';
import { validate } from '../lib/data-validator.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Gunakan metode GET.' });
  }

  let snapshot;
  try {
    const file = JSON.parse(await readFile('data/expenditure-fallback.json', 'utf8'));
    if (Number.isFinite(Date.parse(file.snapshotAt))) {
      snapshot = { ...validate(file), snapshotAt: file.snapshotAt };
    }
  } catch {
    // Cadangan yang rusak tidak boleh menghalangi akses ke BPS.
  }
  try {
    const dataset = await fetchBps();
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400');
    return res.status(200).json({ ...dataset, source: 'bps', snapshotAt: snapshot?.snapshotAt ?? null });
  } catch {
    if (snapshot) return res.status(200).json({ ...snapshot, source: 'fallback' });
    return res.status(503).json({ error: 'Data belum dapat dimuat. Silakan coba kembali.' });
  }
}
