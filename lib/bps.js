import { parseBps } from './bps-parser.js';

export async function fetchBps() {
  const apiKey = process.env.BPS_API_KEY?.trim();
  if (!apiKey) throw new Error('Kunci BPS belum tersedia.');
  const url = 'https://webapi.bps.go.id/v1/api/view/domain/0000/model/statictable/lang/ind/id/945/key/' + encodeURIComponent(apiKey);
  const response = await fetch(url, { signal: AbortSignal.timeout(10000), redirect: 'error' });
  if (!response.ok) throw new Error('BPS tidak dapat diakses.');
  const dataset = parseBps(await response.json());
  if (JSON.stringify(dataset).includes(apiKey)) throw new Error('Respons tidak aman.');
  return dataset;
}
