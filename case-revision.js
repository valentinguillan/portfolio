(() => {
  'use strict';
  const page = document.querySelector('.revision-case');
  if (!page) return;
  page.querySelector('[data-case-year]').textContent = String(new Date().getFullYear());

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionImages = [...page.querySelectorAll('[data-gif-src]')];
  const motionButton = page.querySelector('[data-motion-toggle]');
  let manualPlayback = null;
  let playing = !preference.matches;
  const applyMotion = () => {
    playing = manualPlayback ?? !preference.matches;
    motionImages.forEach(img => {
      img.parentElement.querySelector('source').media = playing ? 'not all' : 'all';
      const src = playing ? img.dataset.gifSrc : img.dataset.motionPoster;
      if (img.getAttribute('src') !== src) img.src = src;
    });
    motionButton.textContent = playing ? 'Pausar animaciones' : 'Reproducir animaciones';
    motionButton.setAttribute('aria-pressed', String(!playing));
  };
  if (motionImages.length && motionButton) {
    motionButton.hidden = false;
    motionButton.addEventListener('click', () => { manualPlayback = !playing; applyMotion(); });
    preference.addEventListener?.('change', applyMotion);
    applyMotion();
  }

  const dialog = page.querySelector('.case-lightbox');
  const dialogImage = dialog.querySelector('img');
  const caption = dialog.querySelector('[data-zoom-caption]');
  const fullImageLink = dialog.querySelector('[data-full-image]');
  let lastTrigger = null;
  if (typeof dialog.showModal === 'function') {
    page.querySelectorAll('[data-case-zoom]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const image = link.querySelector('img');
        if (!image) return;
        dialogImage.src = link.href;
        dialogImage.alt = image.alt;
        caption.textContent = link.dataset.caption;
        fullImageLink.href = link.href;
        try { dialog.showModal(); } catch { return; }
        event.preventDefault();
        lastTrigger = link;
        document.body.classList.add('case-dialog-open');
        dialog.querySelector('button').focus();
      });
    });
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('case-dialog-open');
      if (lastTrigger?.isConnected) lastTrigger.focus();
    });
  }

  if ('IntersectionObserver' in window) {
    const links = [...page.querySelectorAll('.case-chapters a')];
    const targets = links.map(a => page.querySelector(a.hash)).filter(Boolean);
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target));
      const current = targets.find(t => visible.has(t));
      if (!current) return;
      links.forEach(a => a.hash === '#' + current.id ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
    }, { rootMargin:'-12% 0px -45% 0px' });
    targets.forEach(t => observer.observe(t));
  }
})();
