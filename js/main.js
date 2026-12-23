// Life App site behaviour: mobile nav, header state, feature tabs, scroll reveal. No dependencies.
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');

  // Mobile navigation
  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); toggle.focus(); }
  });

  // Header border once the page scrolls
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Accessible tabs (WAI-ARIA tabs pattern, automatic activation)
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        const t = tabs[(next + tabs.length) % tabs.length];
        select(t);
        t.focus();
      });
    });
  });

  // Highlight the nav link of the section in view
  const links = new Map([...nav.querySelectorAll('.nav__link[href^="#"]')].map((a) => [a.hash.slice(1), a]));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.removeAttribute('aria-current'));
        links.get(en.target.id)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach((el) => spy.observe(el));
  }

  // Reveal on scroll (CSS keeps content visible when reduced motion is preferred)
  const items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-visible'));
  }

  // App mock-ups are laid out at 360px wide; scale each one to fill its phone screen
  const apps = document.querySelectorAll('.app');
  const fitApp = (app) => {
    const box = app.parentElement;
    if (!box.clientWidth) return; // hidden tab panel: fitted when it is shown
    const s = box.clientWidth / 360;
    app.style.setProperty('--s', s);
    app.style.height = `${box.clientHeight / s}px`;
  };
  apps.forEach(fitApp);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver((entries) => entries.forEach((en) => fitApp(en.target.querySelector('.app'))));
    apps.forEach((app) => ro.observe(app.parentElement));
  }

  // 3D stage follows the pointer (mouse only, motion allowed)
  const canTilt = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
  if (canTilt) {
    document.querySelectorAll('[data-tilt]').forEach((stage) => {
      const rig = stage.querySelector('.stage3d__rig');
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        rig.style.setProperty('--ry', `${-18 + x * 24}deg`);
        rig.style.setProperty('--rx', `${6 - y * 14}deg`);
      });
      stage.addEventListener('pointerleave', () => { rig.style.removeProperty('--ry'); rig.style.removeProperty('--rx'); });
    });
  }

  // Features: pin the section and move the app screens sideways as the page scrolls (wide screens, motion allowed).
  // Elsewhere the track is a normal swipeable row.
  const hs = document.querySelector('[data-hscroll]');
  if (hs) {
    const pinMQ = matchMedia('(min-width: 861px) and (prefers-reduced-motion: no-preference)');
    const bar = hs.querySelector('.hscroll__progress i');
    let track, dist = 0;
    const distOf = (t) => Math.max(0, t.scrollWidth - document.documentElement.clientWidth);
    const update = () => {
      if (!hs.classList.contains('is-pinned')) return;
      const max = hs.offsetHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, -hs.getBoundingClientRect().top / max)) : 0;
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      bar.style.transform = `scaleX(${p})`;
    };
    const layout = () => {
      hs.querySelectorAll('.hscroll__track').forEach((t) => { t.style.transform = ''; });
      track = hs.querySelector('.tabs__panel:not([hidden]) .hscroll__track');
      hs.classList.toggle('is-pinned', pinMQ.matches);
      if (!pinMQ.matches) { hs.style.height = ''; return; }
      // Height comes from the longest row (both tabs), so switching tabs never changes the page length or scroll position
      let longest = 0;
      hs.querySelectorAll('.tabs__panel').forEach((panel) => {
        const wasHidden = panel.hidden;
        panel.hidden = false;
        longest = Math.max(longest, distOf(panel.querySelector('.hscroll__track')));
        panel.hidden = wasHidden;
      });
      dist = distOf(track);
      hs.style.height = `${innerHeight + longest}px`;
      update();
    };
    layout();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', layout);
    pinMQ.addEventListener('change', layout);
    // Tab switch (runs after the tabs code): the new row slides to the same progress point instead of the page jumping
    const onTabChange = () => {
      const before = track;
      requestAnimationFrame(() => {
        if (hs.querySelector('.tabs__panel:not([hidden]) .hscroll__track') === before) return;
        track = hs.querySelector('.tabs__panel:not([hidden]) .hscroll__track');
        dist = distOf(track);
        if (!hs.classList.contains('is-pinned')) { track.scrollLeft = 0; return; }
        track.style.transform = 'translate3d(0,0,0)';
        track.getBoundingClientRect(); // start from the first screen
        track.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
        update();
        const slid = track;
        setTimeout(() => { slid.style.transition = ''; }, 650); // back to scroll-locked movement
      });
    };
    const tablist = hs.querySelector('[role="tablist"]');
    tablist.addEventListener('click', onTabChange);
    tablist.addEventListener('keydown', onTabChange);
    // Keyboard users: bring a focused screen into view
    hs.addEventListener('focusin', (e) => {
      const slide = e.target.closest('.fslide');
      if (!slide || !hs.classList.contains('is-pinned') || !dist) return;
      const p = Math.min(1, Math.max(0, (slide.offsetLeft - 40) / dist));
      scrollTo({ top: hs.getBoundingClientRect().top + scrollY + p * (hs.offsetHeight - innerHeight), behavior: 'instant' });
    });
  }

  // Vision video: load the player only when someone presses play (no YouTube requests before that besides the thumbnail)
  document.querySelectorAll('.vplayer').forEach((v) => {
    v.querySelector('button').addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
      f.title = 'Vision video: Boyle’s Balloon';
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      v.replaceChildren(f);
    });
  });

  // Sample quiz: pick an answer, see the result
  document.querySelectorAll('.q-opts').forEach((group) => {
    const out = group.parentElement.querySelector('.q-result');
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('.q-opt');
      if (!btn) return;
      group.querySelectorAll('.q-opt').forEach((b) => b.classList.remove('is-right', 'is-wrong'));
      const right = btn.dataset.correct === '1';
      btn.classList.add(right ? 'is-right' : 'is-wrong');
      if (!right) group.querySelector('[data-correct="1"]').classList.add('is-right');
      out.textContent = right ? 'Correct! +10 coins' : 'Not quite: you need a source of light.';
    });
  });

  // Gabo Run strip: Gappu runs across, then Bobo skates across (never both at once).
  // Each hops the low hurdles and ducks under the high barrier, like in the game.
  const runner = document.querySelector('[data-runner]');
  if (runner && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const riders = [
      { el: runner.querySelector('.rider--gappu'), speed: 190, hop: 64, reach: 70 },
      { el: runner.querySelector('.rider--bobo'), speed: 280, hop: 56, reach: 90, lean: 4 },
    ];
    const PAUSE = 1.4; // seconds with nobody on the track between turns
    let turn = 0, x = -120, wait = 0, last = 0, raf = 0, obstacles = [];
    const measure = () => {
      const r0 = runner.getBoundingClientRect().left;
      obstacles = [...runner.querySelectorAll('.obstacle')].filter((o) => o.offsetParent).map((o) => {
        const r = o.getBoundingClientRect();
        return { x: r.left - r0 + r.width / 2, high: o.classList.contains('obstacle--high') };
      });
    };
    const place = (rd, px, y, squash, tilt) => {
      rd.el.style.transform = `translate3d(${px}px, ${y}px, 0) rotate(${tilt}deg) scaleY(${squash})`;
    };
    const frame = (t) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      const rd = riders[turn];
      if (wait > 0) {
        wait -= dt;
      } else {
        x += rd.speed * dt;
        const w = rd.el.offsetWidth, cx = x + w / 2;
        let y = 0, squash = 1, tilt = rd.lean || 0;
        for (const o of obstacles) {
          const d = (cx - o.x) / rd.reach;
          if (Math.abs(d) >= 1) continue;
          if (o.high) squash = Math.min(squash, 0.78 + 0.22 * Math.abs(d) ** 2); // duck under the bar
          else { y = -rd.hop * (1 - d * d); tilt = (rd.lean || 0) - 8 * d; } // hop the hurdle
        }
        place(rd, x, y, squash, tilt);
        if (x > runner.offsetWidth + 20) { // off screen: next rider's turn
          place(rd, -200, 0, 1, 0);
          turn = (turn + 1) % riders.length;
          x = -120; wait = PAUSE;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    runner.classList.add('is-live');
    riders.forEach((rd) => place(rd, -200, 0, 1, 0));
    measure();
    addEventListener('resize', measure);
    // Only animate while the strip is on screen
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !raf) { last = 0; measure(); raf = requestAnimationFrame(frame); }
      else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
    }).observe(runner);
  }

  // Gabo Run gameplay video: plays (muted, looping) only while on screen and when motion is allowed.
  // The hand replays each recorded swipe just before the character moves.
  document.querySelectorAll('[data-gameplay]').forEach((box) => {
    const video = box.querySelector('video');
    const touch = box.querySelector('.gameplay__touch');
    const gestures = JSON.parse(box.dataset.gestures);
    const LEAD = 0.45; // the swipe lands ~0.45 s into the hand animation, when the game reacts
    video.muted = true; // never any sound
    if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return; // poster only
    let last = 0, raf = 0;
    const tick = () => {
      const t = video.currentTime;
      if (t < last) last = -1; // looped back to the start
      for (const g of gestures) {
        const start = g.t - LEAD;
        if (start > last && start <= t) {
          touch.className = 'gameplay__touch';
          void touch.offsetWidth; // restart the animation
          touch.classList.add(`is-${g.g}`);
        }
      }
      last = t;
      raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        video.preload = 'auto';
        video.play().then(() => { if (!raf) { last = video.currentTime; raf = requestAnimationFrame(tick); } }).catch(() => {});
      } else {
        video.pause(); cancelAnimationFrame(raf); raf = 0;
      }
    }, { threshold: 0.25 }).observe(box);
  });
});

// Explore Life App: open the live app in its own phone-sized window (the link's new tab is the fallback)
document.querySelectorAll('[data-open-app]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const h = Math.min(screen.availHeight - 40, 920);
    const w = Math.min(screen.availWidth - 40, Math.round(h * 0.95)); // room for Gappu and Bobo beside the phone
    const win = window.open(a.href, 'lifeapp-explore', `popup,width=${w},height=${h},left=${Math.round((screen.availWidth - w) / 2)},top=20`);
    if (win) { e.preventDefault(); win.focus(); }
  });
});
