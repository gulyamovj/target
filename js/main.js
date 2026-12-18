/* Target Design — общий скрипт всех страниц.
   Главная: первый экран, стопка кейсов, услуги, «О нас», большая кнопка.
   Внутренние: фильтр портфолио, превью следующего кейса, плашка аудита.
   Везде: хедер при прокрутке, буквы у курсора, перебор букв в меню, магнитные кнопки, курсор-прицел, футер, окно заявки. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const hero = $('.v2');
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();

  /* ---------- Большие заголовки по буквам ---------- */
  const zones = $$('[data-prox]').map(zone => {
    const title = $('[data-split]', zone);
    const chars = [];
    if (!title) return { zone, chars };
    const rowsText = $$('.v2__row', title).map(r => r.textContent.trim());
    title.setAttribute('aria-label', (rowsText.length ? rowsText.join(' ') : title.textContent).replace(/\s+/g, ' ').trim());
    let idx = 0;
    $$('.v2__row', title).forEach(row => {
      row.setAttribute('aria-hidden', 'true');
      const frag = document.createDocumentFragment();
      [...row.childNodes].forEach(node => {
        if (node.nodeType === 3) {
          node.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
            const word = document.createElement('span');
            word.className = 'v2__word';
            [...part].forEach(ch => {
              const c = document.createElement('span');
              c.className = 'v2__char';
              c.textContent = ch;
              c.style.setProperty('--i', idx++);
              word.append(c);
              chars.push({ el: c, p: 0 });
            });
            frag.append(word);
          });
        } else {
          node.classList.add('v2__char');
          node.style.setProperty('--i', idx++);
          chars.push({ el: node, p: 0 });
          frag.append(node);
        }
      });
      row.replaceChildren(frag);
    });
    return { zone, chars };
  });

  /* ---------- Счётчики ---------- */
  const countUp = (el, to, delay, dur = 1600) => {
    setTimeout(() => {
      const t0 = performance.now();
      const tick = now => {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = String(Math.round(to * (p === 1 ? 1 : 1 - Math.pow(2, -10 * p))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, delay);
  };
  const loadCounters = $$('[data-count-v]');
  if (!reduce) loadCounters.forEach(el => { el.textContent = '0'; });

  /* ---------- Появление первого экрана после загрузки шрифтов ---------- */
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.classList.add('is-loaded');
      $$('[data-load]').forEach(el => el.classList.add('is-in'));
      if (!reduce) loadCounters.forEach((el, i) => countUp(el, Number(el.dataset.countV), 900 + i * 140));
    }));
  };
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1400))]).then(start);

  /* ---------- Буквы толстеют и краснеют у курсора, сетка подсвечивается ---------- */
  if (fine && !reduce) {
    zones.forEach(({ zone, chars }) => {
      const glow = $('.v2__glow', zone);
      const m = { x: -9999, y: -9999, gx: 0, gy: 0, inside: false };
      let running = false;
      const frame = () => {
        const r = zone.getBoundingClientRect();
        m.gx = lerp(m.gx, m.x, 0.1);
        m.gy = lerp(m.gy, m.y, 0.1);
        if (glow) glow.style.transform = `translate3d(${m.gx.toFixed(1)}px, ${m.gy.toFixed(1)}px, 0)`;
        zone.style.setProperty('--x', `${m.x}px`);
        zone.style.setProperty('--y', `${m.y}px`);
        const rects = chars.map(c => c.el.getBoundingClientRect());
        let moving = Math.abs(m.gx - m.x) > 0.5 || Math.abs(m.gy - m.y) > 0.5;
        chars.forEach((c, i) => {
          const b = rects[i];
          const dx = b.left + b.width / 2 - (r.left + m.x);
          const dy = b.top + b.height / 2 - (r.top + m.y);
          let t = m.inside ? Math.max(0, 1 - Math.hypot(dx, dy) / 300) : 0;
          t = t * t * (3 - 2 * t);
          const next = lerp(c.p, t, 0.16);
          if (Math.abs(next - c.p) > 0.002) moving = true;
          c.p = next;
          c.el.style.setProperty('--p', next.toFixed(3));
        });
        if (moving) requestAnimationFrame(frame); else running = false;
      };
      const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
      zone.addEventListener('pointermove', e => {
        const r = zone.getBoundingClientRect();
        m.x = e.clientX - r.left;
        m.y = e.clientY - r.top;
        if (!m.inside) { m.gx = m.x; m.gy = m.y; m.inside = true; zone.classList.add('is-pointer'); }
        kick();
      });
      zone.addEventListener('pointerleave', () => { m.inside = false; zone.classList.remove('is-pointer'); kick(); });
    });
  }

  /* ---------- Перебор букв в меню ---------- */
  const glyphs = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789#*';
  $$('[data-scramble]').forEach(el => {
    const orig = el.textContent;
    const host = el.closest('a') || el;
    let raf = 0;
    host.addEventListener('mouseenter', () => {
      if (reduce) return;
      el.style.minWidth = el.offsetWidth + 'px';
      cancelAnimationFrame(raf);
      let frame = 0;
      const total = orig.length * 2 + 8;
      const run = () => {
        frame++;
        const shown = Math.floor((frame / total) * orig.length);
        el.textContent = [...orig].map((ch, i) => (i < shown || /[\s\-+]/.test(ch)) ? ch : glyphs[(Math.random() * glyphs.length) | 0]).join('');
        if (frame < total) raf = requestAnimationFrame(run); else el.textContent = orig;
      };
      run();
    });
  });

  /* ---------- Магнитные кнопки ---------- */
  if (fine && !reduce) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - (r.left + r.width / 2)) * 0.22).toFixed(1) + 'px');
        el.style.setProperty('--my', ((e.clientY - (r.top + r.height / 2)) * 0.32).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }

  /* ---------- Курсор-прицел ---------- */
  if (fine && !reduce) {
    const cursor = $('.cursor');
    const ring = $('.cursor__ring', cursor);
    const dot = $('.cursor__dot', cursor);
    root.classList.add('has-cursor');
    const c = { x: -200, y: -200, rx: -200, ry: -200 };
    let shown = false;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      c.x = e.clientX; c.y = e.clientY;
      if (!shown) { c.rx = c.x; c.ry = c.y; shown = true; cursor.classList.add('is-visible'); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => { shown = false; cursor.classList.remove('is-visible'); });
    addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    document.addEventListener('pointerover', e => {
      const card = e.target.closest('[data-cursor="card"]');
      const link = e.target.closest('a, button');
      cursor.classList.toggle('is-card', !!card);
      cursor.classList.toggle('is-link', !!link && !card);
    });
    const loop = () => {
      c.rx = lerp(c.rx, c.x, 0.2);
      c.ry = lerp(c.ry, c.y, 0.2);
      ring.style.transform = `translate3d(${c.rx.toFixed(1)}px, ${c.ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
      dot.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Появление блока один раз, когда он на экране ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      en.target.dispatchEvent(new Event('inview'));
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -18% 0px' });
  $$('[data-inview]').forEach(el => io.observe(el));

  /* ---------- Хедер при прокрутке ---------- */
  const topbar = $('[data-topbar]');
  let lastY = scrollY;
  const updTopbar = y => {
    if (!topbar) return;
    if (hero) {
      /* главная: на первом экране свой хедер, плашка появляется ниже при скролле вверх */
      if (y < hero.offsetHeight - 40) topbar.classList.remove('is-shown');
      else if (y < lastY - 2) topbar.classList.add('is-shown');
      else if (y > lastY + 2) topbar.classList.remove('is-shown');
    } else {
      /* внутренние: видна сверху, прячется при скролле вниз, возвращается при скролле вверх */
      if (y < 80 || y < lastY - 2) topbar.classList.add('is-shown');
      else if (y > lastY + 2) topbar.classList.remove('is-shown');
    }
    topbar.inert = !topbar.classList.contains('is-shown');
    lastY = y;
  };
  if (topbar) topbar.addEventListener('focusin', () => topbar.classList.add('is-shown'));

  /* ---------- Главная: карточки работ ложатся стопкой ---------- */
  const cases = $$('.case');
  const updStack = () => {
    if (reduce || !cases.length) return;
    const vh = innerHeight;
    cases.forEach((card, i) => {
      const next = cases[i + 1];
      if (!next) return;
      const stick = parseFloat(getComputedStyle(next).top) || 110;
      const p = clamp((vh - next.getBoundingClientRect().top) / (vh - stick), 0, 1);
      card.style.setProperty('--s', (1 - p * 0.06).toFixed(4));
      card.style.setProperty('--dim', (p * 0.55).toFixed(3));
    });
  };

  /* ---------- Главная, «О нас»: слова загораются по мере прокрутки ---------- */
  const big = $('[data-words]');
  const words = [];
  if (big) {
    const splitWords = (node, acc, frag) => {
      node.childNodes.forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = acc ? 'w acc' : 'w';
            w.textContent = part;
            frag.append(w);
            words.push(w);
          });
        } else {
          splitWords(n, acc || n.tagName === 'EM', frag);
        }
      });
    };
    const wf = document.createDocumentFragment();
    splitWords(big, false, wf);
    big.replaceChildren(wf);
  }
  const updWords = () => {
    if (!big) return;
    if (reduce) { words.forEach(w => w.classList.add('is-lit')); return; }
    const r = big.getBoundingClientRect();
    const vh = innerHeight;
    const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('is-lit', i < n));
  };

  let ticking = false;
  const onScroll = () => {
    updTopbar(Math.max(0, scrollY));
    updStack();
    updWords();
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Главная: услуги-аккордеон (у каждого списка свой) ---------- */
  $$('.svc-list').forEach(list => {
    const items = $$('.svc', list);
    items.forEach(item => {
      const btn = $('.svc__head', item);
      btn.addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        items.forEach(other => {
          other.classList.remove('is-open');
          $('.svc__head', other).setAttribute('aria-expanded', 'false');
        });
        item.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  });

  /* ---------- Большая круглая кнопка тянется за курсором ---------- */
  if (fine && !reduce) {
    $$('.cta').forEach(cta => {
      const btn = $('.cta__btn', cta);
      if (!btn) return;
      const s = { x: 0, y: 0, tx: 0, ty: 0 };
      let running = false;
      const frame = () => {
        s.x = lerp(s.x, s.tx, 0.08);
        s.y = lerp(s.y, s.ty, 0.08);
        btn.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
        if (Math.abs(s.x - s.tx) > 0.2 || Math.abs(s.y - s.ty) > 0.2) requestAnimationFrame(frame); else running = false;
      };
      const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
      cta.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        s.tx = clamp((e.clientX - (r.left + r.width / 2 - s.x)) * 0.3, -140, 140);
        s.ty = clamp((e.clientY - (r.top + r.height / 2 - s.y)) * 0.3, -140, 140);
        kick();
      });
      cta.addEventListener('pointerleave', () => { s.tx = 0; s.ty = 0; kick(); });
    });
  }

  /* ---------- Счётчики, которые стартуют при появлении блока ---------- */
  $$('[data-inview]').forEach(block => {
    const nums = $$('[data-count-a]', block);
    if (!nums.length) return;
    if (!reduce) nums.forEach(el => { el.textContent = '0'; });
    block.addEventListener('inview', () => {
      if (reduce) return;
      nums.forEach((el, i) => countUp(el, Number(el.dataset.countA), 300 + i * 150, 1800));
    });
  });

  /* ---------- Футер: логотип проявляется под курсором, точка тянется к нему ---------- */
  const mark = $('.footer__mark');
  if (mark && fine && !reduce) {
    const fill = $('.fw--fill', mark);
    const dot = $('.fw-dot', mark);
    const d = { x: 0, y: 0, sc: 1, tx: 0, ty: 0, tsc: 1 };
    let running = false;
    const frame = () => {
      d.x = lerp(d.x, d.tx, 0.1);
      d.y = lerp(d.y, d.ty, 0.1);
      d.sc = lerp(d.sc, d.tsc, 0.1);
      dot.style.transform = `translate(${d.x.toFixed(2)}px, ${d.y.toFixed(2)}px) scale(${d.sc.toFixed(3)})`;
      if (Math.abs(d.x - d.tx) > 0.01 || Math.abs(d.y - d.ty) > 0.01 || Math.abs(d.sc - d.tsc) > 0.002) requestAnimationFrame(frame); else running = false;
    };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
    mark.addEventListener('pointermove', e => {
      const r = mark.getBoundingClientRect();
      fill.style.setProperty('--fx', `${e.clientX - r.left}px`);
      fill.style.setProperty('--fy', `${e.clientY - r.top}px`);
      const unit = r.width / 134;
      const dx = e.clientX - (r.left + (126 + 2) * unit);
      const dy = e.clientY - (r.top + (20 + 2) * unit);
      const pull = Math.max(0, 1 - Math.hypot(dx, dy) / 700);
      d.tx = clamp(dx / unit * 0.12, -5, 5);
      d.ty = clamp(dy / unit * 0.12, -5, 5);
      d.tsc = 1 + pull * 0.7;
      kick();
    });
    mark.addEventListener('pointerleave', () => {
      fill.style.setProperty('--fx', '-999px');
      fill.style.setProperty('--fy', '-999px');
      d.tx = 0; d.ty = 0; d.tsc = 1;
      kick();
    });
  }

  /* ---------- Портфолио: фильтр кейсов ---------- */
  const filters = $('.filters');
  if (filters) {
    const thumb = $('.filters__thumb', filters);
    const btns = $$('.filter', filters);
    const cards = $$('.pcard');
    const place = (b, instant) => {
      if (instant) thumb.classList.add('no-anim');
      thumb.style.width = b.offsetWidth + 'px';
      thumb.style.transform = `translateX(${b.offsetLeft - 5}px)`;
      if (instant) { thumb.offsetWidth; thumb.classList.remove('no-anim'); }
    };
    const shift = () => {
      let k = 0;
      cards.forEach(c => { if (!c.hidden) { c.classList.toggle('is-shift', k % 2 === 1); k++; } });
    };
    fontsReady.then(() => place($('.filter.is-active', filters), true));
    addEventListener('resize', () => place($('.filter.is-active', filters), true));
    btns.forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('is-active')) return;
      btns.forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      place(b);
      const f = b.dataset.filter;
      cards.filter(c => !c.hidden).forEach(c => c.classList.add('is-out'));
      setTimeout(() => {
        cards.forEach(c => {
          const show = f === 'all' || c.dataset.cat.split(' ').includes(f);
          c.hidden = !show;
          c.classList.add('is-out');
          if (show) c.classList.add('is-in');
        });
        shift();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          cards.filter(c => !c.hidden).forEach((c, i) => setTimeout(() => c.classList.remove('is-out'), i * 80));
        }));
      }, reduce ? 0 : 340);
    }));
    shift();
  }

  /* ---------- Плашка «Бесплатный аудит»: блик за курсором ---------- */
  $$('.audit').forEach(a => {
    a.addEventListener('pointermove', e => {
      const r = a.getBoundingClientRect();
      a.style.setProperty('--x', `${e.clientX - r.left}px`);
      a.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Кейс: превью следующего кейса летит за курсором ---------- */
  const nextSec = $('.next');
  if (nextSec && fine && !reduce) {
    const link = $('.next__link', nextSec);
    const prev = $('.next__preview', nextSec);
    const p = { x: 0, y: 0, tx: 0, ty: 0, rot: 0 };
    let running = false;
    const frame = () => {
      const px = p.x;
      p.x = lerp(p.x, p.tx, 0.14);
      p.y = lerp(p.y, p.ty, 0.14);
      p.rot = lerp(p.rot, clamp((p.x - px) * 0.9, -14, 14), 0.12);
      prev.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.rot.toFixed(2)}deg)`;
      if (Math.abs(p.x - p.tx) > 0.3 || Math.abs(p.y - p.ty) > 0.3 || Math.abs(p.rot) > 0.05) requestAnimationFrame(frame); else running = false;
    };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
    link.addEventListener('pointermove', e => {
      const r = nextSec.getBoundingClientRect();
      p.tx = e.clientX - r.left;
      p.ty = e.clientY - r.top;
      if (!nextSec.classList.contains('is-preview')) { p.x = p.tx; p.y = p.ty; nextSec.classList.add('is-preview'); }
      kick();
    });
    link.addEventListener('pointerleave', () => nextSec.classList.remove('is-preview'));
  }

  /* ---------- Мобильное меню (до 900 px) ---------- */
  const mmenu = $('#mmenu');
  if (mmenu) {
    const burgers = $$('[data-burger]');
    let opener = null;
    const setMenu = (open, trigger) => {
      if (open && trigger) {
        const r = trigger.getBoundingClientRect();
        mmenu.style.setProperty('--cx', `${r.left + r.width / 2}px`);
        mmenu.style.setProperty('--cy', `${r.top + r.height / 2}px`);
        opener = trigger;
      }
      mmenu.classList.toggle('is-open', open);
      burgers.forEach(b => b.setAttribute('aria-expanded', String(open)));
      const modalOpen = $('#contact') && $('#contact').classList.contains('is-open');
      if (open) root.style.overflow = 'hidden';
      else if (!modalOpen) root.style.overflow = '';
      if (open) setTimeout(() => $('.mmenu__link', mmenu).focus({ preventScroll: true }), 380);
      else if (opener && !modalOpen) opener.focus({ preventScroll: true });
    };
    burgers.forEach(b => b.addEventListener('click', () => setMenu(true, b)));
    $('[data-mclose]', mmenu).addEventListener('click', () => setMenu(false));
    mmenu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => {
      if (!mmenu.classList.contains('is-open')) return;
      if (e.key === 'Escape') { setMenu(false); return; }
      if (e.key === 'Tab') {
        const f = $$('a[href], button', mmenu);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* ---------- Окно «Обсудить проект» (макет, отправка не подключена) ---------- */
  const modal = $('#contact');
  if (modal) {
    const form = $('form', modal);
    const note = $('.modal__note', modal);
    let lastFocus = null;
    const focusables = () => $$('button, input, a[href]', modal);
    const openModal = trigger => {
      const r = trigger.getBoundingClientRect();
      modal.style.setProperty('--cx', `${r.left + r.width / 2}px`);
      modal.style.setProperty('--cy', `${r.top + r.height / 2}px`);
      modal.classList.add('is-open');
      root.style.overflow = 'hidden';
      lastFocus = trigger;
      setTimeout(() => $('input', modal).focus({ preventScroll: true }), 420);
    };
    const closeModal = () => {
      modal.classList.remove('is-open');
      root.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    $$('[data-modal]').forEach(t => t.addEventListener('click', e => { e.preventDefault(); openModal(t); }));
    $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));
    addEventListener('keydown', e => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key === 'Tab') {
        const f = focusables();
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('.field', form).forEach(field => {
        const input = $('input', field);
        const err = $('.field__err', field);
        const empty = !input.value.trim();
        const badPhone = input.type === 'tel' && !empty && input.value.replace(/\D/g, '').length < 9;
        const msg = empty ? (input.name === 'name' ? 'Введите имя' : 'Введите номер телефона') : (badPhone ? 'Проверьте номер телефона' : '');
        field.classList.toggle('is-error', !!msg);
        err.textContent = msg;
        if (msg && ok) { input.focus(); ok = false; }
      });
      note.textContent = ok ? 'Это макет: отправка заявки пока не подключена.' : '';
    });
  }
})();
