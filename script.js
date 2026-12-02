(() => {
  const header = document.querySelector('.masthead');
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.getElementById('nav');
  const label = toggle && toggle.querySelector('.burger__label');

  if (!header || !toggle || !nav || !label) return;

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Zamknij' : 'Menu';
  };

  toggle.addEventListener('click', () => {
    setOpen(!header.classList.contains('is-open'));
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) setOpen(false);
  });

  document.querySelectorAll('[data-year]').forEach((node) => {
    node.textContent = new Date().getFullYear();
  });

  // Podium ofert: wybór typu oferty przenosi do formularza i ustawia pole
  const offerCards = [...document.querySelectorAll('.podium-card[data-offer]')];
  const offerSelect = document.getElementById('offer-type');
  if (offerCards.length && offerSelect) {
    const form = document.getElementById('contact-form');
    const status = form ? form.querySelector('.contact-form__status') : null;
    const labels = new Map([...offerSelect.options].map((o) => [o.value, o.textContent.trim()]));

    offerCards.forEach((card) => {
      card.addEventListener('click', () => {
        const value = card.dataset.offer;
        offerSelect.value = value;
        offerCards.forEach((c) => {
          const on = c === card;
          c.classList.toggle('is-selected', on);
          c.setAttribute('aria-pressed', String(on));
        });
        offerSelect.dispatchEvent(new Event('change', { bubbles: true }));
        if (status) status.textContent = 'Wybrana oferta: ' + (labels.get(value) || value) + '. Uzupełnij dane poniżej.';
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (form) form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        window.setTimeout(() => offerSelect.focus({ preventScroll: true }), reduce ? 0 : 600);
      });
    });
  }


  // Pasek postępu przewijania (płynny, bez layoutu w handlerze)
  const progress = document.querySelector('.scroll-progress');
  if (progress) {
    let raf = 0;
    const updateProgress = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = 'scaleX(' + value.toFixed(4) + ')';
    };
    const requestUpdate = () => { if (!raf) raf = requestAnimationFrame(updateProgress); };
    updateProgress();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
  }


  // Wideo poza kadrem ładuje się dopiero przy zbliżeniu (oszczędza transfer)
  const lazyVideos = [...document.querySelectorAll('video[data-lazy-video]')];
  if (lazyVideos.length) {
    const startVideo = (video) => {
      if (video.dataset.started) return;
      video.dataset.started = '1';
      video.querySelectorAll('source[data-src]').forEach((s) => { s.src = s.dataset.src; });
      video.load();
      const played = video.play();
      if (played && played.catch) played.catch(() => {});
    };
    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          startVideo(e.target);
          obs.unobserve(e.target);
        });
      }, { rootMargin: '300px 0px' });
      lazyVideos.forEach((v) => videoObserver.observe(v));
    } else {
      lazyVideos.forEach(startVideo);
    }
  }

})();

  // Formularz kontaktowy + newsletter — na razie bez SMTP (walidacja + zapis lokalnie)
  const form = document.getElementById('contact-form');
  if (form) {
    const status = form.querySelector('.contact-form__status');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('[name="name"]').value.trim();
      const email = form.querySelector('[name="email"]').value.trim();
      const message = form.querySelector('[name="message"]').value.trim();
      const newsletter = form.querySelector('[name="newsletter"]').checked;
      if (!name || !email || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        status.textContent = 'Uzupełnij imię, poprawny e-mail i wiadomość.';
        return;
      }
      // TODO(SMTP): wysyłka przez backend SMTP — na razie zapis lokalny
      const box = JSON.parse(localStorage.getItem('iwantex-forms') || '[]');
      box.push({ name, email, message, newsletter, at: new Date().toISOString() });
      localStorage.setItem('iwantex-forms', JSON.stringify(box));
      status.textContent = newsletter
        ? 'Dziękujemy! Wiadomość zapisana, a newsletter zostanie wysłany po podłączeniu SMTP.'
        : 'Dziękujemy! Wiadomość zapisana. Odezwiemy się wkrótce.';
      form.reset();
    });
  }

  // Delikatne pojawianie się sekcji przy przewijaniu (ciepła, dynamiczna strona)
  const revealEls = document.querySelectorAll('.section, .warm-quote, .hero__media, .about__media');
  revealEls.forEach((el) => el.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
  // Odtwarzaj wideo tylko, gdy widoczne (oszczędność danych)
  document.querySelectorAll('video.media-video').forEach((v) => {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((e) => e.isIntersecting ? v.play().catch(()=>{}) : v.pause());
      }, { threshold: 0.15 }).observe(v);
    }
  });

  // Wykres historii — animacja słupków, linii i liczb
  const chart = document.querySelector('.history-chart');
  const countChartValues = () => {
    document.querySelectorAll('.history-chart__svg .vals text').forEach((el, i) => {
      const target = parseInt(el.dataset.to || el.textContent, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 700;
      setTimeout(() => {
        const t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / duration);
          const eased = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, 250 + i * 120);
    });
  };
  if (chart) {
    const startChart = () => { chart.classList.add('is-visible'); countChartValues(); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries, obs) => {
        entries.forEach((e) => { if (e.isIntersecting) { startChart(); obs.disconnect(); } });
      }, { threshold: 0.25 }).observe(chart);
    } else { startChart(); }
  }

  // Stagger: kolejne elementy w grupie pojawiają się po kolei
  document.querySelectorAll('.services, .plans, .steps, .stats__grid, .gallery-grid').forEach((group) => {
    [...group.children].forEach((child, i) => child.style.setProperty('--d', (i * 0.08) + 's'));
  });
  // Scrollspy: podświetl przycisk nawigacji dla widocznej sekcji
  const spyLinks = [...document.querySelectorAll('.nav a')];
  const spyMap = new Map(spyLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window && spyMap.size) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          spyLinks.forEach((a) => a.classList.remove('is-active'));
          spyMap.get(e.target.id)?.classList.add('is-active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    spyMap.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }
  // Liczniki statystyk: animacja liczby przy pojawieniu
  document.querySelectorAll('.stat strong').forEach((el) => {
    const raw = el.textContent.trim();
    const m = raw.match(/^(\d+)(\D*)$/);
    if (!m) return;
    const target = parseInt(m[1], 10), suffix = m[2];
    new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        const t0 = performance.now(), dur = 1100;
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / dur);
          el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + suffix;
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 }).observe(el);
  });

  // Konfiguracja strony z pliku config.txt (np. link do Facebooka)
  fetch('config.txt', { cache: 'no-store' })
    .then((res) => (res.ok ? res.text() : Promise.reject(new Error('brak config.txt'))))
    .then((text) => {
      const config = {};
      text.split(/\r?\n/).forEach((line) => {
        const clean = line.trim();
        if (!clean || clean.startsWith('#')) return;
        const eq = clean.indexOf('=');
        if (eq > 0) config[clean.slice(0, eq).trim()] = clean.slice(eq + 1).trim();
      });
      document.querySelectorAll('[data-config]').forEach((el) => {
        const value = config[el.getAttribute('data-config')];
        if (!value) return;
        if (el.tagName === 'A') el.setAttribute('href', value);
        else el.textContent = value;
      });
    })
    .catch(() => { /* brak pliku — zostają wartości zapisane w HTML */ });

  // Przycisk "wróć na górę"
  const toTop = document.querySelector('[data-to-top]');
  if (toTop) {
    const toggleToTop = () => toTop.classList.toggle('is-visible', window.scrollY > 400);
    toggleToTop();
    window.addEventListener('scroll', toggleToTop, { passive: true });
    toTop.addEventListener('click', () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      const brand = document.querySelector('.masthead .brand');
      if (brand) brand.focus({ preventScroll: true });
    });
  }
