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

  carousels.forEach(c => {
    const track = c.querySelector('.carousel-track');
    const slides = [...c.querySelectorAll('.slide-open')];

    slides.forEach((s, i) => {
      if (s.dataset.video || s.dataset.youtube) s.classList.add('is-video');
      s.addEventListener('click', () => {
        items = slides;
        show(i);
        dialog.showModal();
      });
    });

    // Arrow buttons that scroll the strip
    [['prev', '‹', -1], ['next', '›', 1]].forEach(([cls, label, dir]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `carousel-nav ${cls}`;
      b.setAttribute('aria-label', cls === 'prev' ? 'Scroll left' : 'Scroll right');
      b.textContent = label;
      b.addEventListener('click', () => track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: 'smooth' }));
      c.append(b);
    });
  });
})();