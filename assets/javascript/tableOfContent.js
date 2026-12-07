(() => {
  const nav = document.getElementById('page-toc');
  if (!nav) return;

  // Same rule as before: skip headings inside accordions
  const headings = [...document.querySelectorAll('.project-content h1, .project-content h2, .project-content h3')]
    .filter(h => h.id && !h.closest('details'));
  if (!headings.length) { nav.remove(); return; }

  // Move it out of .project-content, so fixed positioning is never clipped by it
  document.body.appendChild(nav);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'toc-toggle';
  toggle.setAttribute('aria-label', 'Contents');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'toc-list');
  toggle.innerHTML = '<span></span><span></span><span></span>';

  const title = document.createElement('p');
  title.className = 'toc-title';
  title.textContent = 'Contents';

  const list = document.createElement('ul');
  const level = h => Number(h.tagName[1]);
  const topLevel = Math.min(...headings.map(level));

  list.id = 'toc-list';
  headings.forEach(h => {
    const li = document.createElement('li');
    li.className = level(h) > topLevel ? 'toc-sub' : 'toc-main';
    const a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = h.textContent;
    li.appendChild(a);
    list.appendChild(li);
  });

  nav.append(toggle, title, list);

  // Open / close (mobile)
  const setOpen = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  list.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

    // Highlight the section you're reading
  const links = new Map([...list.querySelectorAll('a')].map(a => [a.getAttribute('href').slice(1), a]));

  // Must be a bit larger than the headings' scroll-margin-top (1.5rem = 24px),
  // so a heading you just jumped to counts as "reached"
  const OFFSET = 48;

  let locked = false;      // true while a link-click scroll is in progress
  let lockTimer;

  const setActive = id => {
    links.forEach(a => a.classList.remove('active'));
    links.get(id)?.classList.add('active');
  };

  const update = () => {
    let current = headings[0];
    for (const h of headings) {
      if (h.getBoundingClientRect().top <= OFFSET) current = h;
      else break;
    }
    // At the very bottom, the last heading may never reach the top, so force it
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = headings[headings.length - 1];
    }
    setActive(current.id);
  };

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (locked) {
      // Still scrolling from a click: unlock once the scrolling has stopped
      clearTimeout(lockTimer);
      lockTimer = setTimeout(() => { locked = false; }, 150);
      return;
    }
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });

  // Clicking a link: highlight it immediately and ignore the scroll-spy until the smooth scroll settles
  list.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    setActive(a.getAttribute('href').slice(1));
    locked = true;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => { locked = false; }, 150);
  });

  update();
})();