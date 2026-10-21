window._currentTheme = 'dark';

(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
const THEMES_CANVAS = {
    dark: { a: { r:200, g:240, b:96  }, b: { r:96,  g:200, b:240 }, lineA: 0.16, dotA: 0.75 },
    light: { a: { r:65,  g:120, b:0   }, b: { r:0,   g:95,  b:145 }, lineA: 0.22, dotA: 0.50 },
    aurora: { a: { r:195, g:75,  b:245 }, b: { r:50,  g:215, b:175 }, lineA: 0.18, dotA: 0.70 },
  };

  const N_DOTS  = 100;
  const CONNECT = 140;
  const MOUSE_R = 190;
  const SPEED   = 0.32;

  let W, H, dots, mouse = { x: -999, y: -999 };

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randDot() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * SPEED,
      vy: (Math.random() - 0.5) * SPEED,
      r: Math.random() * 1.6 + 0.5,
      side: Math.random() < 0.5 ? 'a' : 'b',  /* which accent color to use */
      pulse: Math.random() * Math.PI * 2,
    };
  }

  function init() { resize(); dots = Array.from({ length: N_DOTS }, randDot); }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function frame() {
    ctx.clearRect(0, 0, W, H);

    const tc = THEMES_CANVAS[window._currentTheme] || THEMES_CANVAS.dark;

    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0) d.x = W;
      if (d.x > W) d.x = 0;
      if (d.y < 0) d.y = H;
      if (d.y > H) d.y = 0;

      const dx = d.x - mouse.x, dy = d.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_R && dist > 0) {
        const force = (1 - dist / MOUSE_R) * 0.55;
        d.x += (dx / dist) * force;
        d.y += (dy / dist) * force;
      }
    }

    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT) {
          const alpha = (1 - dist / CONNECT) * tc.lineA;
          const ci = tc[dots[i].side], cj = tc[dots[j].side];
          ctx.strokeStyle = `rgba(${Math.round(lerp(ci.r,cj.r,0.5))},${Math.round(lerp(ci.g,cj.g,0.5))},${Math.round(lerp(ci.b,cj.b,0.5))},${alpha})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }

    for (const d of dots) {
      d.pulse += 0.018;
      const r  = d.r + Math.sin(d.pulse) * 0.3;
      const dc = tc[d.side];
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${dc.r},${dc.g},${dc.b},${tc.dotA})`;
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', () => { mouse.x = -999; mouse.y = -999; });

  init();
  requestAnimationFrame(frame);
})();

(function initNav() {
  const sidenav   = document.getElementById('sidenav');
  const toggle    = document.getElementById('sn-toggle');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const backdrop  = document.getElementById('sn-backdrop');
  // const navBtns   = document.querySelectorAll('.sn-btn[data-page]');
  const navBtns = document.querySelectorAll('.sn-btn[data-page], .top-nav-btn[data-page]');
  const pages     = document.querySelectorAll('.page');

  function revealPage(id) {
    const page = document.getElementById(id);
    if (!page) return;
    page.querySelectorAll('[data-reveal]').forEach((el, i) => {
      el.classList.remove('revealed');
      setTimeout(() => el.classList.add('revealed'), 60 + i * 80);
    });
  }

  function showPage(id) {
    pages.forEach(p => p.classList.toggle('active', p.id === id));
    document.querySelectorAll('[data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === id));
    window.scrollTo({ top: 0, behavior: 'instant' });
    history.pushState({ page: id }, '', '#' + id);
    revealPage(id);
    const sp = document.getElementById('scroll-progress');
    if (sp) sp.style.width = '0%';
    if (window.innerWidth <= 768) closeSidebar();
    document.getElementById('nav-mobile')?.classList.remove('open');
  }

  navBtns.forEach(btn => btn.addEventListener('click', () => showPage(btn.dataset.page)));

  function openSidebar() {
    sidenav.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    if (window.innerWidth <= 768) {
      backdrop.classList.add('show');
      document.body.style.overflow = 'hidden';
      if (mobileBtn) mobileBtn.classList.add('open');
    }
  }

  function closeSidebar() {
    sidenav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    backdrop.classList.remove('show');
    document.body.style.overflow = '';
    if (mobileBtn) mobileBtn.classList.remove('open');
  }

  toggle.addEventListener('click', () =>
    sidenav.classList.contains('open') ? closeSidebar() : openSidebar()
  );
  if (mobileBtn) mobileBtn.addEventListener('click', () =>
    sidenav.classList.contains('open') ? closeSidebar() : openSidebar()
  );
  if (backdrop) backdrop.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && sidenav.classList.contains('open') && window.innerWidth <= 768)
      closeSidebar();
  });

  const initialHash = location.hash.slice(1);
  const initialPage = initialHash && document.getElementById(initialHash) ? initialHash : 'home';
  showPage(initialPage);
  history.replaceState({ page: initialPage }, '', '#' + initialPage);

  window.addEventListener('popstate', e => {
    const id = e.state?.page || location.hash.slice(1) || 'home';
    if (document.getElementById(id)) {
      pages.forEach(p => p.classList.toggle('active', p.id === id));
      document.querySelectorAll('[data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === id));
      window.scrollTo({ top: 0, behavior: 'instant' });
      revealPage(id);
      const sp = document.getElementById('scroll-progress');
      if (sp) sp.style.width = '0%';
    }
  });

  window.showPage = showPage;
})();

(function initNavLayout() {
  const saved = localStorage.getItem('portfolio-nav') || 'side';
  document.body.dataset.nav = saved;

  const toTop  = document.getElementById('nav-layout-to-top');
  const toSide = document.getElementById('nav-layout-to-side');
  const hamburger = document.getElementById('hamburger');
  const navMobile = document.getElementById('nav-mobile');
  const navClose  = document.getElementById('nav-close');

  function setLayout(mode) {
    document.body.dataset.nav = mode;
    localStorage.setItem('portfolio-nav', mode);
    if (navMobile) navMobile.classList.remove('open');
  }

  if (toTop)  toTop.addEventListener('click',  () => setLayout('top'));
  if (toSide) toSide.addEventListener('click', () => setLayout('side'));

  if (hamburger) hamburger.addEventListener('click', () => navMobile?.classList.toggle('open'));
  if (navClose)  navClose.addEventListener('click',  () => navMobile?.classList.remove('open'));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') navMobile?.classList.remove('open');
  });
})();

window.addEventListener('scroll', function () {
  const sp = document.getElementById('scroll-progress');
  if (!sp) return;
  const total = document.documentElement.scrollHeight - window.innerHeight;
  sp.style.width = total > 0 ? (window.scrollY / total * 100) + '%' : '0%';
}, { passive: true });


(function initGallery() {
  const gallerySection = document.getElementById('gallery');
  if (!gallerySection) return;

  const GALLERY = {
    travel: [
      { src: 'images/gallery/travel/1.jpg', caption: 'Mountains at sunrise' },
      { src: 'images/gallery/travel/2.jpg', caption: 'Coastal cliffs' },
      { src: 'images/gallery/travel/3.jpg', caption: 'Old city streets' },
      { src: 'images/gallery/travel/4.jpg', caption: 'Desert dunes at dusk' },
      { src: 'images/gallery/travel/5.jpg', caption: 'Night market vibes' },
      { src: 'images/gallery/travel/6.jpg', caption: 'Cherry blossom season' },
    ],
    campus: [
      { src: 'images/gallery/campus/1.jpg', caption: 'The Lake — IIT Bombay' },
      { src: 'images/gallery/campus/2.jpg', caption: 'Main Building' },
      { src: 'images/gallery/campus/3.jpg', caption: 'Tech Fest' },
      { src: 'images/gallery/campus/4.jpg', caption: 'Mood Indigo' },
      { src: 'images/gallery/campus/5.jpg', caption: 'Hostel life' },
    ],
    memories: [
      { src: 'images/gallery/memories/1.jpg', caption: 'Good times' },
      { src: 'images/gallery/memories/2.jpg', caption: 'Road trip chronicles' },
      { src: 'images/gallery/memories/3.jpg', caption: 'Birthday chaos' },
      { src: 'images/gallery/memories/4.jpg', caption: 'Late night sessions' },
      { src: 'images/gallery/memories/5.jpg', caption: 'Graduation day' },
      { src: 'images/gallery/memories/6.jpg', caption: 'First snowfall' },
    ],
    art: [
      { src: 'images/gallery/art/1.jpg', caption: 'Sketch — figure study' },
      { src: 'images/gallery/art/2.jpg', caption: 'Digital art' },
      { src: 'images/gallery/art/3.jpg', caption: 'Long-exposure edit' },
      { src: 'images/gallery/art/4.jpg', caption: 'Doodles & drafts' },
    ],
  };
  GALLERY.all = Object.values(GALLERY).flat();
  /* --------------------------------------------------------------- */

  let currentCat = 'all';
  let currentIdx = 0;
  let images = GALLERY.all;

  const carImg     = document.getElementById('car-img');
  const carCaption = document.getElementById('car-caption');
  const carDots    = document.getElementById('car-dots');
  const carCounter = document.getElementById('car-counter');
  const carThumbs  = document.getElementById('car-thumbs');
  const lightbox   = document.getElementById('lightbox');
  const lbImg      = document.getElementById('lb-img');
  const lbCaption  = document.getElementById('lb-caption');

  /* Placeholder SVG when image is missing */
  function placeholder(cat, idx) {
    const map = {
      travel:   { bg: '#0c1e2d', fg: '#60c8f0', label: 'Travel' },
      campus:   { bg: '#0c1c0c', fg: '#c8f060', label: 'Campus' },
      memories: { bg: '#1c0c1c', fg: '#f060c8', label: 'Memories' },
      art:      { bg: '#1c140c', fg: '#f0a060', label: 'Art' },
      all:      { bg: '#0d1117', fg: '#c8f060', label: 'Photo' },
    };
    const p = map[cat] || map.all;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
      <rect width="800" height="450" fill="${p.bg}"/>
      <defs><radialGradient id="g" cx="50%" cy="50%">
        <stop offset="0%" stop-color="${p.fg}" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="${p.fg}" stop-opacity="0"/>
      </radialGradient></defs>
      <rect width="800" height="450" fill="url(#g)"/>
      <text x="400" y="210" text-anchor="middle" font-size="52" fill="${p.fg}" opacity="0.5" font-family="Georgia,serif">${p.label}</text>
      <text x="400" y="268" text-anchor="middle" font-size="20" fill="${p.fg}" opacity="0.3" font-family="monospace">photo ${idx + 1}</text>
      <text x="400" y="310" text-anchor="middle" font-size="13" fill="${p.fg}" opacity="0.18" font-family="monospace">add image path here</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function setImage(idx) {
    currentIdx = ((idx % images.length) + images.length) % images.length;
    const item = images[currentIdx];

    carImg.style.opacity = '0';
    setTimeout(() => {
      carImg.src = item.src;
      carImg.onerror = function () {
        this.onerror = null;
        this.src = placeholder(currentCat, currentIdx);
      };
      carCaption.textContent = item.caption || '';
      carImg.style.opacity = '1';
    }, 150);

    Array.from(carDots.children).forEach((dot, i) => dot.classList.toggle('active', i === currentIdx));
    carCounter.textContent = `${currentIdx + 1} / ${images.length}`;
    Array.from(carThumbs.children).forEach((th, i) => th.classList.toggle('active', i === currentIdx));

    const activeThumb = carThumbs.children[currentIdx];
    if (activeThumb) activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }

  function buildGallery(cat) {
    currentCat = cat;
    images = GALLERY[cat] || GALLERY.all;
    currentIdx = 0;

    /* Dots: only show when ≤ 10 images */
    if (images.length <= 10) {
      carDots.style.display = 'flex';
      carDots.innerHTML = images.map((_, i) =>
        `<button class="car-dot${i === 0 ? ' active' : ''}" data-idx="${i}" aria-label="Image ${i + 1}"></button>`
      ).join('');
      carDots.querySelectorAll('.car-dot').forEach(d =>
        d.addEventListener('click', () => setImage(+d.dataset.idx))
      );
    } else {
      carDots.style.display = 'none';
      carDots.innerHTML = '';
    }

    /* Thumbnails */
    carThumbs.innerHTML = images.map((item, i) =>
      `<div class="car-thumb${i === 0 ? ' active' : ''}" data-idx="${i}" role="button" tabindex="0" aria-label="Image ${i + 1}">
        <img src="${item.src}" alt="${item.caption || ''}" loading="lazy" />
      </div>`
    ).join('');
    carThumbs.querySelectorAll('.car-thumb').forEach(th => {
      th.addEventListener('click', () => setImage(+th.dataset.idx));
      th.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setImage(+th.dataset.idx); }
      });
      th.querySelector('img').onerror = function () {
        this.onerror = null;
        this.src = placeholder(cat, +th.dataset.idx);
      };
    });

    setImage(0);
  }

  /* Tab switching */
  document.querySelectorAll('.gtab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.gtab').forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      buildGallery(tab.dataset.cat);
    });
  });

  /* Prev / Next */
  document.querySelector('.car-prev').addEventListener('click', () => setImage(currentIdx - 1));
  document.querySelector('.car-next').addEventListener('click', () => setImage(currentIdx + 1));

  /* Keyboard (carousel, when gallery active and lightbox closed) */
  document.addEventListener('keydown', e => {
    if (!document.getElementById('gallery').classList.contains('active')) return;
    if (lightbox.classList.contains('open')) return;
    if (e.key === 'ArrowLeft')  setImage(currentIdx - 1);
    if (e.key === 'ArrowRight') setImage(currentIdx + 1);
  });

  /* Touch swipe on stage */
  let touchX = 0;
  const stage = document.querySelector('.car-stage');
  stage.addEventListener('touchstart', e => { touchX = e.changedTouches[0].screenX; }, { passive: true });
  stage.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].screenX - touchX;
    if (Math.abs(dx) > 48) setImage(currentIdx + (dx > 0 ? -1 : 1));
  }, { passive: true });

  /* Click main image → open lightbox */
  stage.addEventListener('click', () => openLightbox(currentIdx));

  /* ── Lightbox ── */
  function openLightbox(idx) {
    lbImg.src = images[idx].src;
    lbImg.onerror = function () {
      this.onerror = null;
      this.src = placeholder(currentCat, idx);
    };
    lbCaption.textContent = images[idx].caption || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.getElementById('lb-close').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  document.getElementById('lb-prev').addEventListener('click', e => {
    e.stopPropagation();
    const ni = ((currentIdx - 1) + images.length) % images.length;
    setImage(ni); openLightbox(ni);
  });
  document.getElementById('lb-next').addEventListener('click', e => {
    e.stopPropagation();
    const ni = (currentIdx + 1) % images.length;
    setImage(ni); openLightbox(ni);
  });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') { closeLightbox(); return; }
    const ni = e.key === 'ArrowLeft'
      ? ((currentIdx - 1) + images.length) % images.length
      : e.key === 'ArrowRight'
        ? (currentIdx + 1) % images.length
        : null;
    if (ni !== null) { setImage(ni); openLightbox(ni); }
  });

  let lbTouchX = 0;
  lightbox.addEventListener('touchstart', e => { lbTouchX = e.changedTouches[0].screenX; }, { passive: true });
  lightbox.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].screenX - lbTouchX;
    if (Math.abs(dx) > 48) {
      const ni = (currentIdx + (dx > 0 ? -1 : 1) + images.length) % images.length;
      setImage(ni); openLightbox(ni);
    }
  }, { passive: true });

  buildGallery('all');
})();


/* ── 4. 3D Card Tilt (project cards only) ──────────────────── */
(function initCardTilt() {
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform =
        `perspective(700px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'border-color 0.3s, transform 0.5s ease, box-shadow 0.3s';
      card.style.transform = '';
      setTimeout(() => { card.style.transition = ''; }, 520);
    });
  });
})();


/* ── 5. Typed Text ─────────────────────────────────────────── */
(function initTyped() {
  const el = document.getElementById('typed-role');
  if (!el) return;

  const roles = [
    'CSE Undergrad, Batch of 2027 @ IIT Bombay',
    'Forever Sleep Deprived',
    'Mostly harmless (until handed root access)',
    'Problem Solver (but creating problems is where I shine)',
  ];
  let ri = 0, ci = 0, deleting = false;

  function tick() {
    const current = roles[ri];
    el.textContent = deleting ? current.slice(0, ci--) : current.slice(0, ci++);

    let delay = deleting ? 42 : 86;
    if (!deleting && ci > current.length)  { deleting = true; delay = 1800; }
    if (deleting  && ci < 0)               { deleting = false; ri = (ri + 1) % roles.length; ci = 0; delay = 420; }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 900);
})();


/* ── 6. Contact Form ───────────────────────────────────────── */
(function initForm() {
  const form   = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form) return;
  // Optional: forward submissions to a Google Form. Populate the URL and entry IDs
  // Example:
  const GOOGLE_FORM_ACTION =
  'https://docs.google.com/forms/d/e/1FAIpQLSdnOzQijuWTUqIavcGYAWT2TO_-d0i0ExgTz_YMjqmCe6LocA/formResponse';

  const GOOGLE_FORM_FIELDS = {
    name: 'entry.642755000',
    email: 'entry.2028078508',
    message: 'entry.1993905586'
  };
  // const GOOGLE_FORM_ACTION = '';
  // const GOOGLE_FORM_FIELDS = { name: '', email: '', message: '' };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = form.querySelector('#f-name').value.trim();
    const email   = form.querySelector('#f-email').value.trim();
    const message = form.querySelector('#f-message').value.trim();

    if (!name || !email || !message) {
      status.textContent = 'Please fill in all fields.';
      status.style.color = '#f06060';
      return;
    }

    // If GOOGLE_FORM_ACTION is configured, submit to Google Forms using a hidden iframe.
    // This avoids CORS issues because the browser performs a normal form POST.
    if (GOOGLE_FORM_ACTION) {
      // Ensure temporary hidden inputs exist for each mapped Google field
      Object.entries(GOOGLE_FORM_FIELDS).forEach(([k, gname]) => {
        if (!gname) return;
        let inp = form.querySelector(`input[name="${gname}"]`) || form.querySelector(`textarea[name="${gname}"]`);
        if (!inp) {
          inp = document.createElement('input');
          inp.type = 'hidden';
          inp.name = gname;
          inp.className = 'gf-temp';
          form.appendChild(inp);
        }
        inp.value = k === 'name' ? name : (k === 'email' ? email : message);
      });

      // Ensure hidden iframe exists (added to index.html) and submit the form to it
      const iframe = document.getElementById('hidden_iframe') || (function () {
        const f = document.createElement('iframe'); f.name = 'hidden_iframe'; f.id = 'hidden_iframe'; f.style.display = 'none'; document.body.appendChild(f); return f;
      })();

      form.action = GOOGLE_FORM_ACTION;
      form.target = 'hidden_iframe';
      form.submit(); // HTMLFormElement.submit() does NOT fire the submit event again

      status.style.color = 'var(--accent)';
      status.textContent = '✔ Message sent — thank you!';
      form.reset();
      setTimeout(() => { status.textContent = ''; }, 5000);

      // Clean up temporary inputs
      form.querySelectorAll('.gf-temp').forEach(n => n.remove());
      return;
    }

    /*
      Default local behaviour: show success message. Replace with your backend POST if desired.
      Example with Formspree:
        fetch('https://formspree.io/f/YOUR_ID', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, message }) });
    */
    status.style.color = 'var(--accent)';
    status.textContent = '✔ Message sent — I\'ll get back to you soon!';
    form.reset();
    setTimeout(() => { status.textContent = ''; }, 5000);
  });
})();


/* ── 7. Toast helper ───────────────────────────────────────── */
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2500);
}


/* ── 8. Email copy-to-clipboard ────────────────────────────── */
(function initEmailCopy() {
  document.querySelectorAll('.email-copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(btn.dataset.copy).then(() => {
        const orig = btn.textContent;
        btn.textContent = '✓';
        btn.classList.add('copied');
        showToast('Email copied to clipboard');
        setTimeout(() => { btn.textContent = orig; btn.classList.remove('copied'); }, 2000);
      }).catch(() => {
        showToast('Could not copy — select the address manually');
      });
    });
  });
})();


/* ── 9. Command Palette (⌘K / Ctrl+K) ─────────────────────── */
(function initCommandPalette() {
  const palette = document.getElementById('cmdpalette');
  const input   = document.getElementById('cmd-input');
  const list    = document.getElementById('cmd-list');
  if (!palette || !input || !list) return;

  const COMMANDS = [
    { label: 'Home',       icon: '⌂',  page: 'home',       sub: 'Intro & hero' },
    { label: 'Education',  icon: '🎓', page: 'education',  sub: 'Background & certifications' },
    { label: 'Experience', icon: '💼', page: 'experience', sub: 'Work history' },
    { label: 'Projects',   icon: '🚀', page: 'projects',   sub: 'Things I\'ve built' },
    { label: 'Gallery',    icon: '🖼',  page: 'gallery',    sub: 'Photo gallery' },
    { label: 'Hobbies',    icon: '🎸', page: 'hobbies',    sub: 'Beyond code' },
    // { label: 'Writing',    icon: '✎',  page: 'writing',    sub: 'Essays and reflections' },
    { label: 'Contact',    icon: '✉️', page: 'contact',    sub: 'Get in touch' },
    { label: 'GitHub',     icon: '🐙', href: 'https://github.com/Io1207',            sub: 'Open GitHub profile' },
    { label: 'LinkedIn',   icon: '💼', href: 'https://linkedin.com/in/abhissuman',   sub: 'Open LinkedIn profile' },
  ];

  let focused  = 0;
  let filtered = [...COMMANDS];

  function open() {
    palette.classList.add('open');
    palette.setAttribute('aria-hidden', 'false');
    input.value = '';
    filtered = [...COMMANDS];
    render();
    input.focus();
    document.body.style.overflow = 'hidden';
  }

  function close() {
    palette.classList.remove('open');
    palette.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function render() {
    focused = 0;
    list.innerHTML = filtered.map((cmd, i) =>
      `<li class="cmd-item${i === 0 ? ' focused' : ''}" data-idx="${i}" role="option">
        <span class="cmd-item-icon">${cmd.icon}</span>
        <span class="cmd-item-label">${cmd.label}</span>
        <span class="cmd-item-sub">${cmd.sub}</span>
      </li>`
    ).join('');
    list.querySelectorAll('.cmd-item').forEach((item, i) => {
      item.addEventListener('click', () => execute(i));
      item.addEventListener('mouseenter', () => setFocus(i));
    });
  }

  function setFocus(idx) {
    focused = Math.max(0, Math.min(idx, filtered.length - 1));
    list.querySelectorAll('.cmd-item').forEach((item, i) =>
      item.classList.toggle('focused', i === focused)
    );
    list.children[focused]?.scrollIntoView({ block: 'nearest' });
  }

  function execute(idx) {
    const cmd = filtered[idx];
    if (!cmd) return;
    close();
    if (cmd.page) window.showPage(cmd.page);
    else if (cmd.href) window.open(cmd.href, '_blank', 'noopener');
  }

  input.addEventListener('input', () => {
    const q = input.value.toLowerCase();
    filtered = q
      ? COMMANDS.filter(c =>
          c.label.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q)
        )
      : [...COMMANDS];
    render();
  });

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      palette.classList.contains('open') ? close() : open();
      return;
    }
    if (!palette.classList.contains('open')) return;
    if (e.key === 'Escape')     { close(); return; }
    if (e.key === 'ArrowDown')  { e.preventDefault(); setFocus(focused + 1); return; }
    if (e.key === 'ArrowUp')    { e.preventDefault(); setFocus(focused - 1); return; }
    if (e.key === 'Enter')      { execute(focused); return; }
  });

  palette.addEventListener('click', e => { if (e.target === palette) close(); });
  document.getElementById('cmd-trigger')?.addEventListener('click', open);
  document.getElementById('cmd-trigger-top')?.addEventListener('click', open);
})();


/* ── 10. Theme Switcher ────────────────────────────────────── */
(function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  const THEMES = [
    { key: 'dark',   icon: '🌙', label: 'Dark'   },
    { key: 'light',  icon: '☀️', label: 'Light'  },
    { key: 'aurora', icon: '✦',  label: 'Aurora' },
  ];

  let idx = 0;
  const saved = localStorage.getItem('portfolio-theme');
  if (saved) {
    const fi = THEMES.findIndex(t => t.key === saved);
    if (fi >= 0) idx = fi;
  }

  const btnTop = document.getElementById('theme-toggle-top');

  function apply(i) {
    idx = i;
    const t = THEMES[idx];
    document.documentElement.dataset.theme = t.key;
    window._currentTheme = t.key;
    const icon = t.icon;
    btn.querySelector('.sn-icon') ? (btn.querySelector('.sn-icon').textContent = icon) : (btn.textContent = icon);
    if (btnTop) btnTop.textContent = icon;
    btn.setAttribute('title', t.label + ' mode — click to change');
    if (btnTop) btnTop.setAttribute('title', t.label + ' mode — click to change');
    localStorage.setItem('portfolio-theme', t.key);
  }

  apply(idx);
  btn.addEventListener('click', () => apply((idx + 1) % THEMES.length));
  if (btnTop) btnTop.addEventListener('click', () => apply((idx + 1) % THEMES.length));
})();


/* ── SUGGESTION: Custom Cursor — see suggestions.md (#5) ────── */
(function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  if (!cursor) return;
  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top  = e.clientY + 'px';
  });
})();

// /* ── SUGGESTION: Mouse Trail — see suggestions.md (#6) ─────── */
// (function initMouseTrail() {
//   const TRAIL_COUNT = 12;
//   const trail = Array.from({ length: TRAIL_COUNT }, (_, i) => {
//     const el = document.createElement('div');
//     el.style.cssText = `position:fixed;pointer-events:none;z-index:9998;border-radius:50%;
//       background:rgba(200,240,96,${0.5 - i * 0.04});width:${8 - i * 0.5}px;height:${8 - i * 0.5}px;
//       transform:translate(-50%,-50%);transition:left ${i * 0.02}s,top ${i * 0.02}s;`;
//     document.body.appendChild(el);
//     return el;
//   });
//   document.addEventListener('mousemove', e => {
//     trail.forEach(dot => { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; });
//   });
// })();
