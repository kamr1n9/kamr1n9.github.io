(() => {
  const tabs = Array.from(document.querySelectorAll('.daq-tabs [role="tab"]'));
  const activate = current => {
    for (const tab of tabs) {
      const selected = tab === current;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    }
  };
  const tabFromHash = () => tabs.find(tab => '#' + tab.getAttribute('aria-controls') === location.hash);
  if (tabs.length) {
    activate(tabFromHash() || tabs[0]);
    tabs[0].parentElement.hidden = false;
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', e => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!Object.hasOwn(keys, e.key)) return;
        e.preventDefault();
        const next = tabs[(keys[e.key] + tabs.length) % tabs.length];
        activate(next);
        next.focus();
      });
    });
    addEventListener('hashchange', () => { if (tabFromHash()) activate(tabFromHash()); });
  }
  const modal = document.querySelector('.daq-zoom');
  const pan = modal.querySelector('.daq-zoom-pan');
  const picture = pan.querySelector('img');
  const plus = modal.querySelector('[data-zoom-in]');
  const minus = modal.querySelector('[data-zoom-out]');
  let zoom = 1;
  function resize(value) {
    const cx = (pan.scrollLeft + pan.clientWidth / 2) / pan.scrollWidth;
    const cy = (pan.scrollTop + pan.clientHeight / 2) / pan.scrollHeight;
    zoom = Math.min(8, Math.max(1, value));
    const width = Math.min(pan.clientWidth, pan.clientHeight * picture.naturalWidth / picture.naturalHeight);
    picture.style.width = Math.floor(width * zoom) + 'px';
    pan.scrollLeft = pan.scrollWidth * cx - pan.clientWidth / 2;
    pan.scrollTop = pan.scrollHeight * cy - pan.clientHeight / 2;
    minus.disabled = zoom <= 1.00001;
    plus.disabled = zoom >= 8;
  }
  for (const link of document.querySelectorAll('.daq-image')) {
    link.addEventListener('click', async () => {
      const img = link.querySelector('img');
      modal.querySelector('#daq-title').textContent = link.dataset.label;
      picture.alt = img.alt;
      picture.src = img.src;
      picture.style.width = '1px';
      try {
        await picture.decode();
      } catch {
        if (picture.src === img.src) window.location.assign(img.src);
        return;
      }
      if (modal.open || picture.src !== img.src) return;
      modal.showModal();
      resize(1);
    });
  }
  modal.querySelector('[data-close]').onclick = () => modal.close();
  modal.querySelector('[data-fit]').onclick = () => resize(1);
  plus.onclick = () => resize(zoom * 1.5);
  minus.onclick = () => resize(zoom / 1.5);
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  modal.addEventListener('keydown', e => {
    if (e.key === '+' || e.key === '=') resize(zoom * 1.5);
    if (e.key === '-') resize(zoom / 1.5);
    if (e.key === '0') resize(1);
  });
  addEventListener('resize', () => { if (modal.open) resize(zoom); });
})();
