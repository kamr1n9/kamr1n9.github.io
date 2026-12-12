// Projektkarten: Hover-Effekt und Vorschau-Video (<video class="card__video"> in .card__media).
// - Mit Maus: Das Video spielt stumm in Schleife, solange die Maus über der Karte ist oder sie per
//   Tastatur fokussiert ist.
// - Auf Touch-Geräten (kein Hover möglich): Die Karte bekommt .is-inview, solange ihr Bild durch die
//   Bildschirmmitte scrollt – gleicher Look wie beim Hover. Das Video spielt dann ebenfalls, außer
//   bei "Datensparmodus".
// - Bei "Animationen reduzieren" spielt nie ein Video; das Standbild bleibt stehen.
(function () {
  var canHover = window.matchMedia('(hover: hover)').matches;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  // Steuerung für das Video einer Karte (oder null, wenn die Karte keins hat)
  function videoControls(card) {
    var video = card.querySelector('.card__video');
    if (!video || reduceMotion) return null;
    var media = video.parentElement;
    // erst einblenden, wenn das Video wirklich läuft – vorher bleibt das gleiche Standbild sichtbar
    video.addEventListener('playing', function () { media.classList.add('is-playing'); });
    return {
      start: function () {
        var p = video.play();
        if (p && p.catch) p.catch(function () { /* Autoplay blockiert: Standbild bleibt */ });
      },
      stop: function () {
        media.classList.remove('is-playing');
        video.pause();
        video.currentTime = 0;
      }
    };
  }

  var cards = document.querySelectorAll('.card');

  if (canHover) {
    cards.forEach(function (card) {
      var v = videoControls(card);
      if (!v) return;
      card.addEventListener('mouseenter', v.start);
      card.addEventListener('mouseleave', v.stop);
      card.addEventListener('focus', v.start);
      card.addEventListener('blur', v.stop);
    });
    return;
  }

  if (!('IntersectionObserver' in window)) return;

  // Touch: schmales Band (10 % der Bildschirmhöhe) in der Mitte. Die Kartenbilder liegen weiter
  // auseinander, also ist auf dem Handy immer höchstens eine Karte gleichzeitig aktiv.
  var controls = new Map();
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var card = entry.target.closest('.card');
      card.classList.toggle('is-inview', entry.isIntersecting);
      var v = controls.get(card);
      if (v && !saveData) {
        if (entry.isIntersecting) v.start(); else v.stop();
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });

  cards.forEach(function (card) {
    var media = card.querySelector('.card__media');
    if (!media) return;
    controls.set(card, videoControls(card));
    observer.observe(media);
  });
})();
