// بيستلم موقع الدخول من صفحة loc.html ويبعته لجوجل (بيتخزن 10 دقايق برقم مؤقت) — لصفحة الأدمن
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise(function (resolve) {
    let data = '';
    req.on('data', function (c) { data += c; if (data.length > 2000) data = ''; });
    req.on('end', function () { try { resolve(JSON.parse(data || '{}')); } catch (e) { resolve({}); } });
    req.on('error', function () { resolve({}); });
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end('{"status":"error"}'); }
  const b = await readBody(req);
  const nonce = String(b.nonce || '');
  const loc = String(b.loc || '');
  if (!/^[a-f0-9]{24,64}$/.test(nonce) || !/^-?\d+(\.\d+)?,-?\d+(\.\d+)?(,\d+)?$/.test(loc)) { res.statusCode = 400; return res.end('{"status":"error"}'); }
  try {
    const ctl = new AbortController();
    const timer = setTimeout(function () { ctl.abort(); }, 20000);
    const r = await fetch(GAS, { method: 'POST', redirect: 'follow', signal: ctl.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'saveLoc', nonce: nonce, loc: loc }) });
    clearTimeout(timer);
    res.statusCode = 200;
    return res.end(await r.text());
  } catch (e) {
    res.statusCode = 200;
    return res.end('{"status":"error"}');
  }
};
