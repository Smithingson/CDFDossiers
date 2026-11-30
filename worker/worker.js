// Cloudflare Worker: per-dossier link previews for Discord (and other sites).
// Links look like https://<worker>/?d=CODE. Link-preview bots read the tags below;
// people are sent straight on to the dossier on GitHub Pages.

const SITE = 'https://smithingson.github.io/CDFDossiers/';
const EMBLEM = SITE + 'embed.png';
const RED = '#6d2b2c';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function decode(code) {
  const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return JSON.parse(await new Response(stream).text());
}

// Same file number the dossier page shows.
function fileNo(u, n) {
  let x = 2166136261;
  for (const c of `${u || ''}|${n || ''}`.toLowerCase()) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619) >>> 0; }
  return 'CDF-' + String(x % 10000).padStart(4, '0');
}

function httpsUrl(s) {
  try { const u = new URL(String(s || '').trim()); return u.protocol === 'https:' ? u.href : null; } catch { return null; }
}

export default {
  async fetch(request) {
    const code = new URL(request.url).searchParams.get('d') || '';
    let target = SITE, description = 'Civil Defense Front personnel dossier — Coaltown, Wendover, Utah. Click to open.', image = EMBLEM;
    if (/^[A-Za-z0-9_-]{8,}$/.test(code)) {
      target = SITE + '#d=' + code;
      try {
        const d = await decode(code);
        const player = typeof d.u === 'string' && d.u.trim() ? d.u.trim() : 'Unknown player';
        const name = typeof d.n === 'string' && d.n.trim() ? d.n.trim() : 'Unnamed';
        description = `${player} | ${fileNo(d.u, d.n)}: ${name}`;
        image = httpsUrl(d.ph) || EMBLEM;
      } catch { /* damaged code: generic preview, the page itself shows the error */ }
    }
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>CDF Personnel Dossier</title>
<meta name="theme-color" content="${RED}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Civil Defense Front">
<meta property="og:title" content="CDF Personnel Dossier">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:url" content="${esc(request.url)}">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
</head><body><p>Opening dossier… <a href="${esc(target)}">continue</a></p>
<script>location.replace(${JSON.stringify(target)})</script></body></html>`;
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
  },
};
