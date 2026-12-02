(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Reveal (jednou)
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { threshold: 0.15 });
  $$('[data-reveal], [data-lines]').forEach((el) => io.observe(el));
  // Menu
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', open);
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('a', menu).focus();
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); }
    if (e.key === 'Tab' && menu.classList.contains('is-open')) {
      const f = [burger, ...$$('a', menu)];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // Video: pauza mimo viewport, tlačítko, reduced motion
  const vid = $('#hv'), vbtn = $('#vpause');
  let userPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setPaused = (p, byUser) => {
    if (byUser) userPaused = p;
    vbtn.setAttribute('aria-pressed', p);
    vbtn.setAttribute('aria-label', p ? 'Spustit video' : 'Pozastavit video');
    if (p) vid.pause(); else vid.play().catch(() => {});
  };
  vbtn.addEventListener('click', () => setPaused(vid.paused ? false : true, true));
  if (userPaused) { vid.removeAttribute('autoplay'); setPaused(true, true); }
  new IntersectionObserver(([e]) => {
    if (userPaused) return;
    if (e.isIntersecting) vid.play().catch(() => {}); else vid.pause();
  }, { threshold: 0.05 }).observe(vid);

  // Rozbalovací seznamy
  [['#toggle', '#fold', null], ['#toggle2', '#fold2', 'Skrýt další realizace']].forEach(([tb, fd, alt]) => {
    const t = $(tb), f = $(fd), l = $('span', t), orig = l.textContent;
    t.addEventListener('click', () => {
      const open = f.classList.toggle('is-open');
      t.setAttribute('aria-expanded', open);
      l.textContent = open ? (alt || 'Skrýt starší stavby') : orig;
    });
  });

  // Formulář (ukázka, bez odeslání)
  const form = $('#form'), status = $('#status');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('input[required], textarea[required]', form).forEach((f) => {
      const bad = !f.value.trim();
      f.closest('.field').classList.toggle('is-bad', bad);
      if (bad && ok) { f.focus(); ok = false; }
    });
    if (!ok) return;
    form.classList.add('is-sent');
    status.hidden = false;
    status.textContent = 'Děkujeme, poptávku jsme přijali. Ozveme se vám co nejdřív.';
  });
})();
