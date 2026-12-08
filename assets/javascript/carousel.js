(() => {
  const carousels = document.querySelectorAll('.carousel');
  if (!carousels.length) return;

  // One shared dialog for every carousel on the page
  const dialog = document.createElement('dialog');
  dialog.className = 'carousel-dialog';
  dialog.innerHTML = `
    <div class="cd-body">
      <button type="button" class="cd-close" aria-label="Close">×</button>
      <button type="button" class="cd-prev" aria-label="Previous">‹</button>
      <div class="cd-media"></div>
      <button type="button" class="cd-next" aria-label="Next">›</button>
      <p class="cd-caption"></p>
    </div>`;
  document.body.appendChild(dialog);

  const media = dialog.querySelector('.cd-media');
  const caption = dialog.querySelector('.cd-caption');
  let items = [];
  let index = 0;

  const show = i => {
    index = (i + items.length) % items.length;
    const el = items[index];
    const d = el.dataset;
    media.replaceChildren();

    if (d.youtube) {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${d.youtube}?rel=0&playsinline=1&autoplay=1`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      media.append(f);
    } else if (d.video) {
      const v = document.createElement('video');
      Object.assign(v, { src: d.video, controls: true, autoplay: true, loop: true, playsInline: true });
      media.append(v);
    } else {
      const img = document.createElement('img');
      const thumb = el.querySelector('img');
      img.src = d.full || thumb.src;
      img.alt = thumb.alt;
      media.append(img);
    }
    caption.textContent = d.caption || '';
  };

  const close = () => dialog.close();
  dialog.addEventListener('close', () => media.replaceChildren());          // stops any playing video
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
  dialog.querySelector('.cd-close').addEventListener('click', close);
  dialog.querySelector('.cd-prev').addEventListener('click', () => show(index - 1));
  dialog.querySelector('.cd-next').addEventListener('click', () => show(index + 1));
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  const COPIES = 2;   // extra full sets of slides on each side

  carousels.forEach(c => {
    const track = c.querySelector('.carousel-track');
    const originals = [...c.querySelectorAll('.slide')];
    const slides = originals.map(f => f.querySelector('.slide-open'));   // what the popup steps through
    const n = originals.length;
    const loop = n > 1;

    // Surround the real slides with copies: [copies][real slides][copies]
    if (loop) {
      const makeSet = () => originals.map(f => {
        const copy = f.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelector('.slide-open').tabIndex = -1;
        return copy;
      });
      const first = originals[0];
      const last = originals[n - 1];
      for (let k = 0; k < COPIES; k++) {
        first.before(...makeSet());
        last.after(...makeSet());
      }
    }

    const figs = [...track.querySelectorAll('.slide')];
    const base = loop ? COPIES * n : 0;     // index of the first real slide
    let active = base;

    // Scroll so slide i sits in the middle of the track
    const centerOn = (i, behavior = 'smooth') => {
      const f = figs[i];
      track.scrollTo({ left: f.offsetLeft - (track.clientWidth - f.offsetWidth) / 2, behavior });
    };

    // Mark the slide closest to the middle as active
    const update = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bestDist = Infinity;
      figs.forEach((f, i) => {
        const d = Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      active = best;
      figs.forEach((f, i) => f.classList.toggle('is-active', i === best));
    };

    // If we've drifted into a copy set, jump (invisibly) to the same slide in the real set
   const recenter = () => {
      if (!loop) return false;
      update();
      if (active >= base && active < base + n) return false;

      figs.forEach(f => { f.style.transition = 'none'; });                      // turn off the grow/shrink transitions
      track.style.scrollSnapType = 'none';
      centerOn(base + (active % n), 'auto');
      update();                                         // move is-active over to the real slide
      void c.offsetWidth;                               // apply that change while transitions are off
      requestAnimationFrame(() => {
        track.style.scrollSnapType = '';
        c.classList.remove('jumping');
      });
      return true;
    };

    // Wait until scrolling has stopped before jumping, and never while a finger is down
    let ticking = false, settleTimer, touching = false;
    const scheduleRecenter = () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => { if (!touching) recenter(); }, 150);
    };
    track.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => { update(); ticking = false; figs.forEach(f => { f.style.transition = ''; });});
      }
      scheduleRecenter();
    }, { passive: true });
    track.addEventListener('touchstart', () => { touching = true; }, { passive: true });
    const release = () => { touching = false; scheduleRecenter(); };
    track.addEventListener('touchend', release, { passive: true });
    track.addEventListener('touchcancel', release, { passive: true });
    window.addEventListener('resize', () => centerOn(active, 'auto'));

    // Clicks: side slide -> bring to the middle; middle slide -> open the popup
    figs.forEach((f, j) => {
      const btn = f.querySelector('.slide-open');
      if (btn.dataset.video || btn.dataset.youtube) btn.classList.add('is-video');
      btn.addEventListener('click', () => {
        if (j !== active) { centerOn(j); return; }
        items = slides;
        show(j % n);                                     // copies map back to the real slide
        dialog.showModal();
      });
    });

    // Arrows
    [['prev', '‹', -1], ['next', '›', 1]].forEach(([cls, label, dir]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `carousel-nav ${cls}`;
      b.setAttribute('aria-label', cls === 'prev' ? 'Previous slide' : 'Next slide');
      b.textContent = label;
      b.addEventListener('click', () => {
        centerOn(Math.max(0, Math.min(figs.length - 1, active + dir)));
      });
      c.append(b);
    });

    // Start on the first real slide
    centerOn(base, 'auto');
    update();
  });
})();