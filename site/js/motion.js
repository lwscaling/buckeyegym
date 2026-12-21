/* Buckeye Gym V2 Plate-Loaded: multi-page motion, open-now status, menu, lightbox, 360 tour */
(function openNow() {
  const hours = { 0: [540, 960], 1: [270, 1260], 2: [270, 1260], 3: [270, 1260], 4: [270, 1260], 5: [270, 1260], 6: [480, 1020] };
  const label = { 0: '4pm', 6: '5pm' };
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
  const [o, c] = hours[day];
  const open = mins >= o && mins < c;
  const fmt = (m) => { const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1; return h12 + (mm ? ':' + String(mm).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm'); };
  const next = mins < o ? 'opens ' + fmt(o) : 'opens ' + fmt(hours[(day + 1) % 7][0]) + ' tomorrow';
  document.querySelectorAll('[data-open]').forEach((el) => { el.textContent = open ? 'Open now, till ' + (label[day] || '9pm') : 'Closed now, ' + next; el.classList.toggle('is-closed', !open); });
  document.querySelectorAll('.hours [data-days]').forEach((d) => { if (d.dataset.days.split(',').map(Number).includes(day)) d.classList.add('is-today'); });
})();

/* phone action bar: hidden on top of a hero (the hero has the same buttons), shows once you scroll */
(function bar() {
  const el = document.querySelector('.bar');
  if (!el) return;
  if (!document.querySelector('.hero, .phero')) { el.classList.remove('is-off'); return; }
  const set = () => el.classList.toggle('is-off', window.scrollY <= 40);
  set();
  window.addEventListener('scroll', set, { passive: true });
})();

/* hero video: still poster for reduced motion */
document.querySelectorAll('video.hero__img').forEach((v) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); } });

/* mobile menu */
(function menu() {
  const btn = document.querySelector('.nav__menu');
  const drawer = document.getElementById('drawer');
  if (!btn || !drawer) return;
  const set = (on) => { drawer.hidden = !on; btn.setAttribute('aria-expanded', String(on)); btn.textContent = on ? 'Close' : 'Menu'; document.body.style.overflow = on ? 'hidden' : ''; };
  btn.addEventListener('click', () => set(drawer.hidden));
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) set(false); });
})();

/* 360 tour: load the Google embed only on click */
document.querySelectorAll('.tour__frame').forEach((frame) => {
  const btn = frame.querySelector('.tour__poster');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = frame.dataset.tour; f.title = '360 virtual tour of Buckeye Gym'; f.allowFullscreen = true; f.referrerPolicy = 'no-referrer-when-downgrade';
    frame.replaceChildren(f);
  });
});

/* lightbox for every gallery on the page */
(function lightbox() {
  const box = document.querySelector('.lightbox');
  const items = [...document.querySelectorAll('.g__item')];
  if (!box || !items.length) return;
  const img = box.querySelector('img'), cap = box.querySelector('figcaption');
  let i = 0, last = null;
  const show = (n) => { i = (n + items.length) % items.length; img.src = items[i].dataset.full; img.alt = items[i].dataset.alt; cap.textContent = items[i].dataset.alt + '  (' + (i + 1) + ' / ' + items.length + ')'; };
  const open = (n) => { last = document.activeElement; show(n); box.hidden = false; document.body.style.overflow = 'hidden'; box.querySelector('.lightbox__close').focus(); };
  const close = () => { box.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
  items.forEach((b, n) => b.addEventListener('click', () => open(n)));
  box.querySelector('.lightbox__close').addEventListener('click', close);
  box.querySelector('.lightbox__arrow--prev').addEventListener('click', () => show(i - 1));
  box.querySelector('.lightbox__arrow--next').addEventListener('click', () => show(i + 1));
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'ArrowLeft') show(i - 1);
  });
})();

window.addEventListener('DOMContentLoaded', () => {
  const loader = document.querySelector('.loader');
  const seen = sessionStorage.getItem('bg-loader');
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) { document.documentElement.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const mm = gsap.matchMedia();
  const $ = (s) => document.querySelector(s);

  mm.add({
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 768px)',
    fine: '(hover: hover) and (pointer: fine)'
  }, (ctx) => {
    const { motion, desktop, fine } = ctx.conditions;
    if (!motion) { if (loader) loader.style.display = 'none'; return; }

    // Intro: mascot curtain on the first home visit of the session, a quick reveal after that
    const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
    if (loader && !seen) {
      sessionStorage.setItem('bg-loader', '1');
      intro.from('.mascot--loader', { scale: 0.6, rotate: -12, autoAlpha: 0, duration: 0.45, ease: 'back.out(2)' })
        .from('.loader__word', { yPercent: 60, autoAlpha: 0, duration: 0.35 }, '<0.1')
        .to('.loader__bar', { scaleX: 1, duration: 0.35, ease: 'power2.inOut' }, '<0.05')
        .to('.loader', { yPercent: -100, duration: 0.55, ease: 'power4.inOut' })
        .set('.loader', { display: 'none' });
    } else if (loader) {
      loader.style.display = 'none';
    }
    const heroImg = $('.hero__img') || $('.phero__img');
    if (heroImg) intro.from(heroImg, { scale: 1.2, duration: 1.6 }, loader && !seen ? '-=0.55' : 0);
    intro.from('.nav > *', { y: -20, autoAlpha: 0, stagger: 0.06, duration: 0.5 }, '<0.1')
      .from('.hero__open, .hero__offer, .hero__cta, .phero__lead', { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.6 }, '<0.2');

    const title = $('.hero__title') || $('.phero__title');
    if (title) SplitText.create(title, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: 1, stagger: 0.12, ease: 'power4.out', delay: loader && !seen ? 1.05 : 0.15 })
    });

    if (heroImg) gsap.to(heroImg, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: heroImg.parentElement, start: 'top top', end: 'bottom top', scrub: true } });


    // Marquee: one direction, never stops
    if ($('.marquee__inner')) gsap.to('.marquee__inner', { xPercent: -50, repeat: -1, duration: 28, ease: 'none' });

    // Story: 1985 slides across, copy rises
    if ($('.story')) {
      gsap.fromTo('.story__year', { xPercent: 30 }, { xPercent: -10, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from('.story .h2, .story__text p', { y: 50, autoAlpha: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.story', start: 'top 75%' } });
    }

    // Horizontal tour of the floor, desktop only
    const track = $('.h-track');
    if (desktop && track) {
      const dist = () => track.scrollWidth - innerWidth;
      const tour = gsap.to(track, { x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.floor', pin: true, scrub: 1, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true } });
      gsap.utils.toArray('.shot img').forEach((img) => {
        gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: 'none',
          scrollTrigger: { trigger: img, containerAnimation: tour, start: 'left right', end: 'right left', scrub: true } });
      });
    }

    // Motto band: parallax mural, lines punch in one by one
    if ($('.motto')) {
      gsap.fromTo('.motto__img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.motto', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from('.motto__text span', { xPercent: -12, autoAlpha: 0, stagger: 0.18, duration: 0.8, ease: 'power4.out', scrollTrigger: { trigger: '.motto', start: 'top 60%' } });
    }

    // Title bands
    gsap.utils.toArray('.title').forEach((sec, i) => {
      SplitText.create(sec.querySelector('.big'), {
        type: 'chars', autoSplit: true,
        onSplit: (self) => gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 85%', end: 'top 25%', scrub: true } })
          .fromTo(sec.querySelector('.title-container'), { xPercent: i % 2 ? -40 : 40 }, { xPercent: 0, ease: 'none' })
          .fromTo(self.chars, { y: (j) => (j % 2 ? 60 : -60), opacity: 0 }, { y: 0, opacity: 1, stagger: 0.02, ease: 'none' }, 0)
      });
    });

    // Cards and photos rise in batches
    const rise = '.panel, .review, .coach, .g__item, .steps__list li, .faq__list div';
    gsap.set(rise, { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch(rise, { start: 'top 90%', once: true,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' }) });

    // Section headings slide up from a mask
    gsap.utils.toArray('.area .h2, .rates .h2, .reviews .h2, .coaches .h2, .tour .h2, .steps .h2, .faq .h2, .ctaband .h2, .visit .h2').forEach((h) => {
      SplitText.create(h, { type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, { yPercent: 105, duration: 0.9, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%' } }) });
    });

    // Magnetic CTAs
    if (fine) {
      document.querySelectorAll('.magnetic').forEach((b) => {
        const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
        const y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
        b.addEventListener('mousemove', (e) => { const r = b.getBoundingClientRect();
          x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.3); });
        b.addEventListener('mouseleave', () => { x(0); y(0); });
      });
    }
  });

  // Floor page: highlight the area you're in
  const jumps = [...document.querySelectorAll('.jump a')];
  jumps.forEach((a) => {
    const sec = document.querySelector(a.getAttribute('href'));
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => { if (!s.isActive) { a.classList.remove('is-on'); return; } { jumps.forEach((j) => j.classList.remove('is-on')); a.classList.add('is-on'); const bar = a.parentElement; bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); } } });
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
});
