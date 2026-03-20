const TOKEN = process.env.GNEWS_TOKEN;
const BASE = 'https://gnews.io/api/v4/search';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Missing query' });
  if (!TOKEN) return res.status(500).json({ error: 'GNEWS_TOKEN not configured' });

  try {
    const url = `${BASE}?q=${encodeURIComponent(q)}&lang=en&max=10&sortby=publishedAt&token=${TOKEN}`;
    const upstream = await fetch(url);
    const data = await upstream.json();
    // Forward error messages from GNews so client can surface them
    res.status(upstream.ok ? 200 : upstream.status).json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
