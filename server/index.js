import express from 'express';
import { Readable } from 'node:stream';
import { Readable } from 'node:stream';

// Lightweight Express server to extract downloadable video from Pinterest pins
// No API key needed; parses Pin page JSON or oEmbed to resolve video URL

const app = express();
// Use env PORT if provided, otherwise default to 4000
const PORT = Number(process.env.PORT) || 4000;

// CORS for local dev; vite proxy is preferred but keep permissive fallback
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

function isValidPinterestUrl(input) {
  try {
    const u = new URL(input);
    return /(^|\.)pinterest\.[a-z.]+$/i.test(u.hostname) && /\/pin\//.test(u.pathname);
  } catch {
    return false;
  }
}

async function fetchText(url, headers = {}) {
  const resp = await fetch(url, { headers, redirect: 'follow' });
  if (!resp.ok) {
    const text = await resp.text().catch(() => '');
    throw new Error(`Upstream error ${resp.status}: ${text.slice(0, 200)}`);
  }
  return await resp.text();
}

async function fetchJson(url, headers = {}) {
  const resp = await fetch(url, { headers, redirect: 'follow' });
  if (!resp.ok) {
    const text = await resp.text().catch(() => '');
    throw new Error(`Upstream error ${resp.status}: ${text.slice(0, 200)}`);
  }
  return await resp.json();
}

function extractVideoCandidatesFromHtml(html) {
  const candidates = [];
  // Look for JSON-LD blocks containing contentUrl
  const ldMatches = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi) || [];
  for (const block of ldMatches) {
    try {
      const jsonText = block.replace(/^[\s\S]*?>/, '').replace(/<\/script>[\s\S]*$/, '');
      const data = JSON.parse(jsonText);
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (item && typeof item === 'object') {
          if (item.contentUrl && /\.mp4($|\?)/i.test(item.contentUrl)) {
            candidates.push({ url: item.contentUrl, source: 'jsonld' });
          }
          if (item.video && item.video.contentUrl) {
            candidates.push({ url: item.video.contentUrl, source: 'jsonld.video' });
          }
        }
      }
    } catch {}
  }

  // Pinterest often embeds JSON state in <script id="__PWS_DATA__"> window.P... style
  const stateMatch = html.match(/<script id="__PWS_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
  if (stateMatch) {
    try {
      const jsonText = stateMatch[1];
      const data = JSON.parse(jsonText);
      const maybeResources = JSON.stringify(data);
      const urlMatches = [...maybeResources.matchAll(/https?:\/\/v\.pinimg\.com[^"]+\.mp4[^"]*/gi)];
      for (const m of urlMatches) {
        candidates.push({ url: m[0].replace(/\\\//g, '/'), source: 'pws_data' });
      }
    } catch {}
  }

  // fallback: any mp4 from pinimg
  const genericMatches = [...html.matchAll(/https?:\/\/v\.pinimg\.com[^\"']+\.mp4[^\"']*/gi)];
  for (const m of genericMatches) {
    candidates.push({ url: m[0], source: 'generic' });
  }

  // de-dup by URL
  const unique = [];
  const seen = new Set();
  for (const c of candidates) {
    if (!seen.has(c.url)) { seen.add(c.url); unique.push(c); }
  }
  return unique;
}

app.get('/api/pinterest/resolve', async (req, res) => {
  const pinUrl = req.query.url;
  if (!pinUrl || typeof pinUrl !== 'string' || !isValidPinterestUrl(pinUrl)) {
    return res.status(400).json({ error: 'Invalid Pinterest pin URL' });
  }
  try {
    // Use a desktop UA to avoid lightweight pages
    const html = await fetchText(pinUrl, {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9'
    });

    const candidates = extractVideoCandidatesFromHtml(html);
    if (candidates.length === 0) {
      // Try oEmbed as a backup
      const oembedUrl = `https://www.pinterest.com/oembed.json?url=${encodeURIComponent(pinUrl)}`;
      try {
        const oembed = await fetchJson(oembedUrl);
        if (oembed && typeof oembed.html === 'string') {
          const iframeHtml = oembed.html;
          const iframeSrcMatch = iframeHtml.match(/src=\"([^\"]+)\"/i);
          if (iframeSrcMatch) {
            const embedHtml = await fetchText(iframeSrcMatch[1], {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            });
            const more = extractVideoCandidatesFromHtml(embedHtml);
            if (more.length > 0) {
              return res.json({ url: more[0].url, candidates: more });
            }
          }
        }
      } catch {}
      return res.status(404).json({ error: 'No downloadable video found' });
    }

    return res.json({ url: candidates[0].url, candidates });
  } catch (e) {
    return res.status(500).json({ error: e instanceof Error ? e.message : 'Unknown error' });
  }
});

app.get('/api/pinterest/download', async (req, res) => {
  const videoUrl = req.query.url;
  if (!videoUrl || typeof videoUrl !== 'string' || !/^https?:\/\//i.test(videoUrl)) {
    return res.status(400).json({ error: 'Invalid video URL' });
  }
  try {
    const upstream = await fetch(videoUrl, { redirect: 'follow' });
    if (!upstream.ok) {
      return res.status(upstream.status).end();
    }
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'video/mp4');
    res.setHeader('Content-Disposition', 'attachment; filename="pinterest-video.mp4"');
    const body = upstream.body;
    try {
      if (body && typeof body.getReader === 'function') {
        Readable.fromWeb(body).pipe(res);
      } else if (body && typeof body.pipe === 'function') {
        body.pipe(res);
      } else {
        const arrayBuffer = await upstream.arrayBuffer();
        res.end(Buffer.from(arrayBuffer));
      }
    } catch {
      const arrayBuffer = await upstream.arrayBuffer();
      res.end(Buffer.from(arrayBuffer));
    }
  } catch (e) {
    return res.status(500).json({ error: e instanceof Error ? e.message : 'Unknown error' });
  }
});

app.get('/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Pinterest downloader API listening on http://localhost:${PORT}`);
});
