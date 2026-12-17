// حجز جديد من صفحة الحجز: بيتسجل في شيت Bookings في جوجل وبيرجع رقم الحجز — مابيتخزنش أبداً
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise(function (resolve) {
    let data = '';
    req.on('data', function (c) { data += c; if (data.length > 6000) data = ''; });
    req.on('end', function () { try { resolve(JSON.parse(data || '{}')); } catch (e) { resolve({}); } });
    req.on('error', function () { resolve({}); });
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end('{"status":"error"}'); }
  const b = await readBody(req);
  const lines = (Array.isArray(b.lines) ? b.lines : []).slice(0, 30).map(function (l) {
    return { size: String((l && l.size) || '').slice(0, 20), qty: Math.max(0, Math.min(50, Math.floor(Number(l && l.qty) || 0))) };
  });
  const payload = {
    action: 'book',
    id: String(b.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 30),
    name: String(b.name || '').slice(0, 80),
    phone: String(b.phone || '').slice(0, 25),
    note: String(b.note || '').slice(0, 200),
    lines: lines
  };
  try {
    const ctl = new AbortController();
    const timer = setTimeout(function () { ctl.abort(); }, 25000);
    const r = await fetch(GAS, { method: 'POST', redirect: 'follow', signal: ctl.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
    clearTimeout(timer);
    const j = JSON.parse(await r.text());
    res.statusCode = 200;
    return res.end(JSON.stringify(j));
  } catch (e) {
    res.statusCode = 200;
    return res.end(JSON.stringify({ status: 'error', message: 'تعذر الاتصال، حاول تاني بعد شوية.' }));
  }
};
