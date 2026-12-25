/* زرار البرومو الأصفر العايم (بيظهر في صفحات الموقع لما فيديو البرومو يكون شغّال من الأدمن)
   - بياخد البيانات من /api/home المتخزنة على Vercel (مفيش أي ضغط على جوجل)
   - الدوسة عليه بتودّي الرئيسية وتلف القطع لحد الفيديو
   - ✕ بتقفله لحد ما العميل يقفل الموقع ويفتحه تاني
   - مش بيظهر جوه الصفحة الرئيسية (ليها شريطها) ولا لو الصفحة مفتوحة جوه إطار */
(function () {
  try {
    if (window.top !== window) return;
    var me = document.currentScript;
    var bottom = (me && me.getAttribute('data-bottom')) || '18';
    var zi = (me && me.getAttribute('data-z')) || '45';
    var atTop = me && me.getAttribute('data-pos') === 'top';   // صالة العرض: فوق، علشان مايغطيش اسم الموديل والأقسام اللي تحت
    function show(p) {
      if (!p || !p.strip || !/^[\w-]{11}$/.test(p.video || '')) return;
      try { if (sessionStorage.getItem('jg_promo_x') === p.video) return; } catch (e) {}
      var st = document.createElement('style');
      var place = atTop ? 'top:14px;' : 'bottom:' + bottom + 'px;';
      st.textContent = '.jg-promo-pill{position:fixed;' + place + 'left:50%;transform:translateX(-50%);z-index:' + zi + ';display:flex;align-items:center;gap:6px;' +
        'background:#FACC15;color:#1F2937;font-family:inherit;font-weight:900;font-size:.88rem;padding:8px 8px 8px 14px;border-radius:50px;' +
        'box-shadow:0 10px 28px rgba(0,0,0,.5);max-width:calc(100vw - 110px);white-space:nowrap;cursor:pointer;text-decoration:none;animation:jgPop .5s ease}' +
        '.jg-promo-pill span{overflow:hidden;text-overflow:ellipsis}' +
        '.jg-promo-pill b{flex:none;width:24px;height:24px;border-radius:50%;background:rgba(0,0,0,.12);display:flex;align-items:center;justify-content:center;font-size:.8rem}' +
        '@keyframes jgPop{from{transform:translate(-50%,' + (atTop ? '-30px' : '30px') + ');opacity:0}to{transform:translate(-50%,0);opacity:1}}' +
        (atTop ? '.jg-promo-pill{max-width:min(560px,calc(100vw - 440px))}@media (max-width:720px){.jg-promo-pill{top:52px;max-width:calc(100vw - 40px);font-size:.8rem;padding:5px 5px 5px 12px}}' : 'body.jg-has-promo{padding-bottom:72px}');
      document.head.appendChild(st);
      var a = document.createElement('a');
      a.className = 'jg-promo-pill';
      a.href = '/#promo';
      var t = document.createElement('span'); t.textContent = p.strip;
      var x = document.createElement('b'); x.textContent = '✕'; x.setAttribute('aria-label', 'إغلاق');
      x.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        try { sessionStorage.setItem('jg_promo_x', p.video); } catch (er) {}
        a.remove(); document.body.classList.remove('jg-has-promo');
      });
      a.appendChild(t); a.appendChild(x);
      document.body.appendChild(a);
      document.body.classList.add('jg-has-promo');
    }
    function go() {
      fetch('/api/home').then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) { show(d && d.promo); }).catch(function () {});
    }
    setTimeout(go, 1200);   // بعد ما الصفحة تفتح بشوية، علشان مايأخرش أي حاجة
  } catch (e) {}
})();
