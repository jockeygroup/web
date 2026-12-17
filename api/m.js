// لينك مشاركة الموديل: jockey-group.vercel.app/m/MOD-115
// ولينك الحجز: jockey-group.vercel.app/b/MOD-125 (نفس الملف، علشان Vercel المجاني أقصاه 12 ملف في api)
// واتساب بيقرا من الصفحة دي اسم الموديل وصورته، والزائر بيتحول على طول للموقع وصالة العرض مفتوحة على الموديل
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';
const SITE = 'https://jockey-group.vercel.app';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// البرامج اللي بتقرا المعاينة (واتساب، فيسبوك، تليجرام...)؛ أي حد تاني إنسان، فبنحوّله على طول من غير ما نستنى جوجل
const BOTS = /whatsapp|facebookexternalhit|facebot|meta-externalagent|twitterbot|telegrambot|slackbot|discordbot|linkedinbot|skypeuripreview|pinterest|googlebot|bingbot|applebot|embedly|vkshare|viber|snapchat|redditbot|bot|crawler|spider|preview/i;

module.exports = async function handler(req, res) {
  const raw = String((req.query && req.query.id) || '');
  const id = raw.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 30);
  const isBook = String((req.query && req.query.kind) || '') === 'book';
  const dest = isBook ? '/book/?id=' : '/?model=';
  const ua = String((req.headers && req.headers['user-agent']) || '');
  if (id && ua && !BOTS.test(ua)) {
    res.statusCode = 302;
    res.setHeader('Location', dest + encodeURIComponent(id));
    res.setHeader('Cache-Control', 'private, no-store');
    res.end('');
    return;
  }
  let title = 'جوكي جروب لليونيفورم | Jockey Group Uniform';
  let desc = isBook ? 'اختار المقاس واحجز في دقيقة، والتأكيد والدفع على الواتساب.' : 'يونيفورم مكانك عندنا. شوف الموديل في صالة العرض واطلب عرض سعر.';
  let img = SITE + '/images/og-image.jpg';
  let w = 1200, h = 630, found = false;

  if (id) {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(function () { ctl.abort(); }, 9000);
      const r = await fetch(GAS + '?page=share&id=' + encodeURIComponent(id), { signal: ctl.signal, redirect: 'follow' });
      clearTimeout(timer);
      const j = await r.json();
      if (j && j.status === 'success') {
        found = true;
        title = isBook ? '📋 احجز: ' + (j.name || id) + ' | جوكي جروب' : (j.name || id) + ' | جوكي جروب لليونيفورم';
        if (j.desc && !isBook) desc = j.desc;
        if (j.img) img = j.img;
      }
    } catch (e) { /* لو حصلت مشكلة، بنستخدم صورة الموقع العادية */ }
  }

  const target = id ? dest + encodeURIComponent(id) : (isBook ? '/book/' : '/');
  const pageUrl = SITE + (isBook ? '/b/' : '/m/') + encodeURIComponent(id);
  const html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + esc(title) + '</title>' +
    '<meta name="description" content="' + esc(desc) + '">' +
    '<meta property="og:type" content="product">' +
    '<meta property="og:site_name" content="Jockey Group Uniform">' +
    '<meta property="og:url" content="' + esc(pageUrl) + '">' +
    '<meta property="og:title" content="' + esc(title) + '">' +
    '<meta property="og:description" content="' + esc(desc) + '">' +
    '<meta property="og:image" content="' + esc(img) + '">' +
    '<meta property="og:image:secure_url" content="' + esc(img) + '">' +
    '<meta property="og:image:width" content="' + w + '">' +
    '<meta property="og:image:height" content="' + h + '">' +
    '<meta name="twitter:card" content="summary_large_image">' +
    '<meta name="twitter:image" content="' + esc(img) + '">' +
    '<meta name="robots" content="noindex">' +
    '<meta http-equiv="refresh" content="0; url=' + esc(target) + '">' +
    '<script>location.replace(' + JSON.stringify(target) + ');</script>' +
    '</head><body style="background:#0d1724;color:#f5f2eb;font-family:sans-serif;text-align:center;padding-top:40vh;">' +
    '<a href="' + esc(target) + '" style="color:#e6c068;">' + (isBook ? 'افتح صفحة الحجز' : 'افتح الموديل في صالة العرض') + '</a></body></html>';

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', found ? 'public, s-maxage=600, stale-while-revalidate=86400' : 'public, s-maxage=60');
  res.statusCode = 200;
  res.end(html);
};
