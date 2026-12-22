// Without JavaScript, each figure still links to its full-resolution image.
(() => {
  const controls = document.getElementById('zoom-controls');
  if (!controls) return;

  function setupBoardMarkers(section, centerOn) {
    const caption = section.querySelector('.pcb-context');
    const defaultCaption = caption.textContent;
    const parts = section.querySelectorAll('[data-point]');
    const buttons = section.querySelectorAll('button[data-point]');
    const details = new Map();
    let selected = null;

    for (const heading of section.querySelectorAll('.pcb-keys button')) {
      const id = heading.dataset.point;
      const target = section.querySelector(`.pcb-guides [data-point="${id}"] circle`);
      details.set(id, {
        title: heading.lastElementChild.textContent,
        x: parseFloat(target.getAttribute('cx')) / 100
      });
    }

    function highlight(id) {
      for (const part of parts) part.classList.toggle('is-highlighted', part.dataset.point === id);
      caption.textContent = id ? id + ' · ' + details.get(id).title : defaultCaption;
    }

    for (const button of buttons) {
      const id = button.dataset.point;
      const isPin = button.classList.contains('pcb-pin');
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        selected = selected === id ? null : id;
        for (const control of buttons) control.setAttribute('aria-pressed', String(control.dataset.point === selected));
        if (selected && !isPin) centerOn(details.get(id).x);
        highlight(selected);
      });
      button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') highlight(id);
      });
      button.addEventListener('pointerleave', () => highlight(selected));
      button.addEventListener('focus', () => {
        if (!button.matches(':focus-visible')) return;
        if (isPin) centerOn(parseFloat(button.style.left) / 100);
        highlight(id);
      });
      button.addEventListener('blur', () => highlight(selected));
    }
  }

  // Target widths in pixels, tuned to the source images of each section.
  const drawings = {
    schematic: { initialWidth: 1040, maxWidth: 1600, maxZoom: 6 },
    pcb: { initialWidth: 890, maxWidth: 1350, maxZoom: 5 }
  };
  for (const figure of document.querySelectorAll('.zoom-section .zoom-figure')) {
    const section = figure.closest('.zoom-section');
    const drawing = drawings[section.id];
    const fragment = controls.content.cloneNode(true);
    const tools = fragment.querySelector('.zoom-tools');
    const toggle = fragment.querySelector('.zoom-toggle');
    const output = tools.querySelector('output');
    const smaller = tools.querySelector('[data-step="-1"]');
    const larger = tools.querySelector('[data-step="1"]');
    const link = figure.querySelector('.zoom-image');
    const title = link.getAttribute('aria-label');
    const image = link.querySelector('img');
    const imageWidth = Number(image.getAttribute('width'));
    const surface = document.createElement('button');
    surface.type = 'button';
    surface.className = link.className;
    surface.append(image);
    link.replaceWith(surface);
    // Zoom the whole annotation frame so the markers stay attached to the board.
    const plane = figure.querySelector('.pcb-frame') || image;
    const viewport = figure.querySelector('.pcb-viewport') || surface;
    figure.prepend(tools);
    figure.querySelector('figcaption').append(toggle);

    let zoom = 1;
    let position = 0.5;
    let drag = null;
    let moved = false;

    function render() {
      const limit = drawing
        ? Math.max(2, Math.min(drawing.maxZoom, Math.ceil(drawing.maxWidth / Math.max(270, section.parentElement.clientWidth - 40))))
        : Math.min(7, Math.max(3, Math.ceil(imageWidth / Math.max(1, surface.clientWidth))));
      zoom = Math.max(1, Math.min(limit, zoom));
      position = Math.max(0, Math.min(1, position));
      plane.style.setProperty('--zoom', (100 * zoom) + '%');
      plane.style.setProperty('--pan', (-100 * (1 - 1 / zoom) * position) + '%');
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
      const initialZoom = drawing
        ? Math.round(2 * drawing.initialWidth / Math.max(270, section.parentElement.clientWidth - 50)) / 2
        : Math.max(1.25, Math.round(2880 / Math.max(section.clientWidth, 270)) / 2);
      zoom = open ? initialZoom : 1;
      render();
    }

    function close() {
      setOpen(false);
      surface.focus({ preventScroll: true });
    }

    if (figure.classList.contains('pcb-model')) {
      setupBoardMarkers(section, x => {
        if (zoom <= 1) return;
        position = (zoom * x - 0.5) / (zoom - 1);
        render();
      });
    }
    toggle.addEventListener('click', () => setOpen(tools.hidden));
    tools.querySelector('.zoom-close').addEventListener('click', close);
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
      position = drag.position - delta / (viewport.clientWidth * (zoom - 1));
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
