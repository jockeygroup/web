// عدّاد مشاهدات الموديل (بيزوّد خانة Views في الشيت)
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';

module.exports = async function handler(req, res) {
  const id = String((req.query && req.query.id) || '').trim();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (/^[A-Za-z0-9_-]{2,30}$/.test(id)) {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(function () { ctl.abort(); }, 15000);
      await fetch(GAS + '?page=view&id=' + encodeURIComponent(id), { signal: ctl.signal, redirect: 'follow' });
      clearTimeout(timer);
    } catch (e) {}
  }
  res.statusCode = 200;
  res.end('{"status":"success"}');
};
