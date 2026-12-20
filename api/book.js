// ملف واحد للحجوزات (علشان Vercel المجاني أقصاه 12 ملف في api):
//  GET  /api/bookings (أو /api/book) ← الأصناف المفتوحة للحجز — متخزنة 10 دقايق، وبتتحدّث من ورا من غير ما حد يستنى
//  POST /api/book ← حجز جديد بيتسجل في شيت Bookings في جوجل وبيرجع رقم الحجز — مابيتخزنش أبداً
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

async function listBookings(res) {
  let body = '', ok = false;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(function () { ctl.abort(); }, 25000);
    const r = await fetch(GAS + '?page=bookings', { signal: ctl.signal, redirect: 'follow' });
    clearTimeout(timer);
    body = await r.text();
    const j = JSON.parse(body);
    ok = !!(j && j.status === 'success' && Array.isArray(j.items));
  } catch (e) { ok = false; }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (ok) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=604800');
    res.statusCode = 200;
    return res.end(body);
  }
  res.setHeader('Cache-Control', 'no-store');
  res.statusCode = 502;
  return res.end(JSON.stringify({ status: 'error' }));
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET' || req.method === 'HEAD') return listBookings(res);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end('{"status":"error"}'); }
  const b = await readBody(req);
  // حماية من البرامج الآلية: خانة مخفية محدش بيشوفها غير البرامج، أو فورم اتملى في أقل من 3 ثواني
  if (String(b.hp || '').trim() || (Number(b.t) > 0 && Number(b.t) < 3000)) {
    res.statusCode = 200;
    return res.end(JSON.stringify({ status: 'error', message: 'حصلت مشكلة في الحجز. كلّمنا على واتساب ونحجزلك على طول.' }));
  }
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
