// Without JavaScript, both screenshots still link to the original WebP files.
(() => {
  const section = document.getElementById('pspice');
  const controls = document.getElementById('pspice-controls');
  if (!section || !controls) return;

  for (const figure of section.querySelectorAll('.pspice-figure')) {
    const fragment = controls.content.cloneNode(true);
    const tools = fragment.querySelector('.pspice-tools');
    const toggle = fragment.querySelector('.pspice-toggle');
    const output = tools.querySelector('output');
    const smaller = tools.querySelector('[data-step="-1"]');
    const larger = tools.querySelector('[data-step="1"]');
    const link = figure.querySelector('.pspice-image');
    const title = link.getAttribute('aria-label');
    const image = link.querySelector('img');
    const imageWidth = Number(image.getAttribute('width'));
    const surface = document.createElement('button');
    surface.type = 'button';
    surface.className = link.className;
    surface.append(image);
    link.replaceWith(surface);
    figure.prepend(tools);
    figure.querySelector('figcaption').append(toggle);

    let zoom = 1;
    let position = 0.5;
    let drag = null;
    let moved = false;

    function render() {
      const limit = Math.min(7, Math.max(3, Math.ceil(imageWidth / Math.max(1, surface.clientWidth))));
      zoom = Math.max(1, Math.min(limit, zoom));
      position = Math.max(0, Math.min(1, position));
      image.style.setProperty('--zoom', (100 * zoom) + '%');
      image.style.setProperty('--pan', (-100 * (1 - 1 / zoom) * position) + '%');
      output.textContent = Math.round(100 * zoom) + '%';
      smaller.disabled = zoom <= 1;
      larger.disabled = zoom >= limit;
    }

    function setOpen(open, focus = 0.5) {
      figure.classList.toggle('is-open', open);
      tools.hidden = !open;
      toggle.querySelector('span').textContent = open ? 'Close' : 'Zoom';
      for (const button of [surface, toggle]) {
        button.setAttribute('aria-label', open ? 'Close enlarged view' : title);
        button.setAttribute('aria-expanded', String(open));
      }
      position = focus;
      // Keep the selected point in view as the figure grows to page width.
      zoom = open ? Math.max(1.25, Math.round(2880 / Math.max(section.clientWidth, 270)) / 2) : 1;
      render();
    }

    function close() {
      setOpen(false);
      surface.focus({ preventScroll: true });
    }

    toggle.addEventListener('click', () => setOpen(tools.hidden));
    tools.querySelector('.pspice-close').addEventListener('click', close);
    for (const button of [smaller, larger]) {
      button.addEventListener('click', () => {
        zoom += Number(button.dataset.step) * 0.5;
        render();
      });
    }
    surface.addEventListener('click', event => {
      if (moved && event.detail) return;
      const box = surface.getBoundingClientRect();
      const focus = event.detail ? (event.clientX - box.left) / box.width : 0.5;
      setOpen(tools.hidden, focus);
    });
    surface.addEventListener('pointerdown', event => {
      moved = false;
      if (!event.isPrimary || tools.hidden || zoom <= 1) return;
      drag = { x: event.clientX, position, pointer: event.pointerId };
      surface.setPointerCapture(event.pointerId);
    });
    surface.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const delta = event.clientX - drag.x;
      if (Math.abs(delta) > 3) moved = true;
      if (!moved) return;
      position = drag.position - delta / (surface.clientWidth * (zoom - 1));
      render();
    });
    surface.addEventListener('lostpointercapture', () => { drag = null; });
    figure.addEventListener('keydown', event => {
      if (tools.hidden) return;
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        position += event.key === 'ArrowRight' ? 0.16 : -0.16;
        render();
      }
    });
    window.addEventListener('resize', () => { if (!tools.hidden) render(); });
    setOpen(false);
  }
})();
