// دخول العملاء (الكود + الموبايل): بيتبعت لجوجل اللي بيتأكد منهم من شيت العملاء.
// مابيتخزنش أبداً، والبيانات بتتبعت في body مش في اللينك.
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise(function (resolve) {
    let data = '';
    req.on('data', function (c) { data += c; if (data.length > 4000) data = ''; });
    req.on('end', function () { try { resolve(JSON.parse(data || '{}')); } catch (e) { resolve({}); } });
    req.on('error', function () { resolve({}); });
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end('{"status":"error"}'); }
  const b = await readBody(req);
  const clientId = String(b.clientId || '').trim().slice(0, 40);
  const phone = String(b.phone || '').trim().slice(0, 30);
  if (!clientId || !phone) { res.statusCode = 200; return res.end(JSON.stringify({ status: 'error', message: 'يرجى كتابة كود العميل ورقم الموبايل.' })); }
  try {
    const ctl = new AbortController();
    const timer = setTimeout(function () { ctl.abort(); }, 25000);
    const r = await fetch(GAS, {
      method: 'POST', redirect: 'follow', signal: ctl.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'clientLogin', clientId: clientId, phone: phone })
    });
    clearTimeout(timer);
    const text = await r.text();
    const j = JSON.parse(text);
    res.statusCode = 200;
    return res.end(JSON.stringify(j));
  } catch (e) {
    res.statusCode = 200;
    return res.end(JSON.stringify({ status: 'error', message: 'تعذر الاتصال، حاول تاني بعد شوية.' }));
  }
};
