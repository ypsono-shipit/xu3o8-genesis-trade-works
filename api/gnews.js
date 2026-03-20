const TOKEN = process.env.GNEWS_TOKEN;
const BASE = 'https://gnews.io/api/v4/search';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Missing query' });

  try {
    const url = `${BASE}?q=${encodeURIComponent(q)}&lang=en&max=10&token=${TOKEN}`;
    const upstream = await fetch(url);
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
