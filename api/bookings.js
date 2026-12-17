// الأصناف المفتوحة للحجز (مدارس / حفلات) — متخزنة دقيقة على Vercel
// أي تعديل من الأدمن بيظهر خلال دقيقة تقريباً.
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';

module.exports = async function handler(req, res) {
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
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=604800');
    res.statusCode = 200;
    res.end(body);
  } else {
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 502;
    res.end(JSON.stringify({ status: 'error' }));
  }
};
