(() => {
  const section = document.getElementById('firmware');
  if (!section) return;

  const keys = section.querySelectorAll('.fw-key');
  const units = Array.from(section.querySelectorAll('.fw-unit'), element => {
    const label = element.querySelector('.fw-sub');
    return { element, label, original: label.textContent };
  });
  const highlights = {
    cores: { sensor: 'sensorTask', network: 'networkTask' },
    lock: { memory: 'g_data_mux' },
    web: { network: 'GET /api' }
  };

  function highlight(selected) {
    for (const key of keys) key.setAttribute('aria-pressed', String(key === selected));
    for (const { element, label, original } of units) {
      const detail = highlights[selected?.dataset.key]?.[element.dataset.unit];
      element.classList.toggle('is-lit', Boolean(detail));
      label.textContent = detail || original;
    }
  }

  for (const key of keys) {
    key.addEventListener('click', () => highlight(key.getAttribute('aria-pressed') === 'true' ? null : key));
  }

  // The screenshot links directly to the PNG if scripts are disabled.
  const demo = section.querySelector('.fw-demo');
  const shot = demo.querySelector('.fw-open');
  const toggle = demo.querySelector('.fw-toggle');
  const caption = demo.querySelector('.fw-caption > span');
  const defaultCaption = caption.textContent;
  const defaultLabel = shot.getAttribute('aria-label');
  shot.setAttribute('role', 'button');
  shot.setAttribute('aria-expanded', 'false');
  toggle.hidden = false;

  function setExpanded(open) {
    demo.classList.toggle('expanded', open);
    shot.setAttribute('aria-expanded', String(open));
    shot.setAttribute('aria-label', open ? 'Return to the weather readings' : defaultLabel);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('span').textContent = open ? 'Close' : 'Full view';
    caption.textContent = open ? 'Full capture · Battery input at 0.40 V (WARN)' : defaultCaption;
    const target = open ? toggle : shot;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  shot.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setExpanded(!demo.classList.contains('expanded'));
  });
  shot.addEventListener('keydown', event => {
    if (event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) shot.click();
  });
  toggle.addEventListener('click', () => setExpanded(!demo.classList.contains('expanded')));
  section.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (demo.classList.contains('expanded')) setExpanded(false);
    else highlight(null);
  });
})();
