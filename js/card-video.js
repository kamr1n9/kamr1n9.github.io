// Projektkarten mit Vorschau-Video (<video class="card__video"> in .card__media):
// Das Video spielt stumm in Schleife, solange die Maus über der Karte ist oder sie per Tastatur
// fokussiert ist. Auf Touch-Geräten und bei "Animationen reduzieren" bleibt das Standbild stehen.
(function () {
  if (!window.matchMedia('(hover: hover)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.card').forEach(function (card) {
    var video = card.querySelector('.card__video');
    if (!video) return;
    var media = video.parentElement;

    // erst einblenden, wenn das Video wirklich läuft – vorher bleibt das gleiche Standbild sichtbar
    video.addEventListener('playing', function () { media.classList.add('is-playing'); });

    function start() {
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* Autoplay blockiert: Standbild bleibt */ });
    }
    function stop() {
      media.classList.remove('is-playing');
      video.pause();
      video.currentTime = 0;
    }

    card.addEventListener('mouseenter', start);
    card.addEventListener('mouseleave', stop);
    card.addEventListener('focus', start);
    card.addEventListener('blur', stop);
  });
})();
