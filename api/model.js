// موديل واحد بلينك المشاركة (بيفتح حتى الموديل الخاص) — للصالة اللي جوه الموقع
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';

module.exports = async function handler(req, res) {
  const id = String((req.query && req.query.id) || '').trim();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!/^[A-Za-z0-9_-]{2,30}$/.test(id)) { res.statusCode = 400; res.setHeader('Cache-Control', 'no-store'); return res.end('{"status":"error"}'); }
  let body = '', ok = false;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(function () { ctl.abort(); }, 20000);
    const r = await fetch(GAS + '?page=model&id=' + encodeURIComponent(id), { signal: ctl.signal, redirect: 'follow' });
    clearTimeout(timer);
    body = await r.text();
    ok = JSON.parse(body).status === 'success';
  } catch (e) { ok = false; }
  res.setHeader('Cache-Control', ok ? 'public, max-age=0, s-maxage=120, stale-while-revalidate=86400' : 'no-store');
  res.statusCode = ok ? 200 : 404;
  res.end(ok ? body : '{"status":"error"}');
};
