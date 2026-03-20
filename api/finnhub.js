const TOKEN = process.env.FINNHUB_TOKEN;
const BASE = 'https://finnhub.io/api/v1';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const { path, ...params } = req.query;
  if (!path) return res.status(400).json({ error: 'Missing path' });

  const endpoint = Array.isArray(path) ? path.join('/') : path;
  const qs = new URLSearchParams({ ...params, token: TOKEN }).toString();
  const url = `${BASE}/${endpoint}?${qs}`;

  try {
    const upstream = await fetch(url);
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
