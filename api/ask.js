// تسجيل سؤال واتساب على موديل (الموديل والكمية التقريبية) — بيظهر في سجل النشاط في الأدمن
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';

module.exports = async function handler(req, res) {
  const q = req.query || {};
  const id = String(q.id || '').trim();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (/^[A-Za-z0-9_-]{2,30}$/.test(id)) {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(function () { ctl.abort(); }, 15000);
      await fetch(GAS + '?page=ask&id=' + encodeURIComponent(id) + '&q=' + encodeURIComponent(String(q.q || '').slice(0, 40)) +
        '&s=' + encodeURIComponent(String(q.s || '').slice(0, 20)), { signal: ctl.signal, redirect: 'follow' });
      clearTimeout(timer);
    } catch (e) {}
  }
  res.statusCode = 200;
  res.end('{"status":"success"}');
};
