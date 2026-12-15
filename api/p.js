// لينك "المختارات": jockey-group.vercel.app/p/MOD-101.MOD-105.MOD-110?to=اسم العميل
// واتساب بيقرا منه عنوان وصورة، والعميل بيتحوّل على طول لصالة العرض على شماعة فيها الموديلات دي بس
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';
const SITE = 'https://jockey-group.vercel.app';
const BOTS = /whatsapp|facebookexternalhit|facebot|meta-externalagent|twitterbot|telegrambot|slackbot|discordbot|linkedinbot|skypeuripreview|pinterest|googlebot|bingbot|applebot|embedly|vkshare|viber|snapchat|redditbot|bot|crawler|spider|preview/i;

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

module.exports = async function handler(req, res) {
  const ids = String((req.query && req.query.ids) || '').split(/[.,\s]+/)
    .map(function (x) { return x.replace(/[^A-Za-z0-9_-]/g, ''); })
    .filter(function (x) { return x.length >= 2 && x.length <= 30; }).slice(0, 30);
  const to = String((req.query && req.query.to) || '').replace(/[<>"]/g, '').trim().slice(0, 60);
  const target = ids.length ? '/?pick=' + ids.join('.') + (to ? '&to=' + encodeURIComponent(to) : '') : '/';
  const ua = String((req.headers && req.headers['user-agent']) || '');
  if (ua && !BOTS.test(ua)) {
    res.statusCode = 302;
    res.setHeader('Location', target);
    res.setHeader('Cache-Control', 'private, no-store');
    return res.end('');
  }
  const title = (to ? 'مختارات لـ ' + to : 'موديلات مختارة لك') + ' | جوكي جروب لليونيفورم';
  const desc = ids.length + ' موديل اخترناهم لك من صالة عرض جوكي جروب. افتح اللينك وشوفهم على الشماعة.';
  let img = SITE + '/images/og-image.jpg';
  if (ids.length) {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(function () { ctl.abort(); }, 9000);
      const r = await fetch(GAS + '?page=share&id=' + encodeURIComponent(ids[0]), { signal: ctl.signal, redirect: 'follow' });
      clearTimeout(timer);
      const j = await r.json();
      if (j && j.status === 'success' && j.img) img = j.img;
    } catch (e) {}
  }
  const html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + esc(title) + '</title>' +
    '<meta name="description" content="' + esc(desc) + '">' +
    '<meta property="og:type" content="website">' +
    '<meta property="og:site_name" content="Jockey Group Uniform">' +
    '<meta property="og:title" content="' + esc(title) + '">' +
    '<meta property="og:description" content="' + esc(desc) + '">' +
    '<meta property="og:image" content="' + esc(img) + '">' +
    '<meta property="og:image:secure_url" content="' + esc(img) + '">' +
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta name="twitter:card" content="summary_large_image">' +
    '<meta name="robots" content="noindex">' +
    '<meta http-equiv="refresh" content="0; url=' + esc(target) + '">' +
    '<script>location.replace(' + JSON.stringify(target) + ');</script>' +
    '</head><body style="background:#0d1724;color:#f5f2eb;font-family:sans-serif;text-align:center;padding-top:40vh;">' +
    '<a href="' + esc(target) + '" style="color:#e6c068;">افتح المختارات في صالة العرض</a></body></html>';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(html);
};
