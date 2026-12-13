// jockey-group.vercel.app/llms.txt — ملخص الشركة والموديلات لبرامج الذكاء الاصطناعي، بيتعمل لوحده من الشيت
const GAS = 'https://script.google.com/macros/s/AKfycbwkLd5qQw5PXegelQRANzgR-SS_O6SYJoofiFrAZXeDw7eclZV5e3UV5hKhV62RZ4tNSg/exec';
const FALLBACK = [
  '# جوكي جروب لليونيفورم (Jockey Group Uniform)',
  '',
  '> شركة مصرية متخصصة في تصميم وتصنيع وتوريد الزي الموحد (اليونيفورم) للمطاعم والمستشفيات والمصانع والشركات والمدارس والفعاليات، وتوريدات المناقصات. المقر في بورسعيد، والتوريد لكل محافظات مصر.',
  '',
  '- الموقع وصالة العرض: https://jockey-group.vercel.app/',
  '- واتساب: https://wa.me/201276789476',
  '- تليفون: 066 3223333',
  '- العنوان: 73 تقاطع شارع سعد زغلول ومختار سعيد، برج الحرية، بورسعيد، مصر'
].join('\n');

module.exports = async function handler(req, res) {
  let text = '';
  try {
    const ctl = new AbortController();
    const timer = setTimeout(function () { ctl.abort(); }, 8000);
    const r = await fetch(GAS + '?page=llms', { signal: ctl.signal, redirect: 'follow' });
    clearTimeout(timer);
    if (r.ok) text = await r.text();
  } catch (e) { text = ''; }
  if (!text || text.indexOf('# ') !== 0) text = FALLBACK;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(text);
};
