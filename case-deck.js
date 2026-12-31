/* Homepage case studies, one project per screen. Two modes share one layout
   (home.css) and differ in who moves the page:

   Touch: the browser does, the script never touches the scroll position. The
   projects are cards that stick under the header, so the next one slides over
   the last one with the finger, and scroll-snap stops a swipe at every card.

   Wheel, trackpad and keys: one gesture, one project. The projects share a
   stage that sticks inside a taller track, and the script decides what a
   gesture means instead of reading the project off the scroll position:
   - one swipe or notch moves one project. Momentum after the swipe is
     absorbed; a new swipe, or a wheel that keeps turning, moves on.
   - the swipe that reaches the deck stops at its first (or last) project.
   - before the first and after the last project the page scrolls as usual.

   Short windows and reduced motion keep the ordinary list. */
(() => {
  const deck = document.querySelector('.case-deck');
  if (!deck) return;
  const slides = Array.from(deck.querySelectorAll(':scope > .project-showcase'));
  if (slides.length < 2) return;
  const root = document.documentElement;
  const english = root.lang === 'en';
  const last = slides.length - 1;
  const HEADER = 68;
  const STEP = 300;          // track length per project
  const RUNWAY = 320;        // slack before the first and after the last project
  const LOCK = 480;          // a transition is under way
  const SUSTAIN = 720;       // a wheel still turning after this moves on
  const GAP = 160;           // silence that ends a gesture
  const WINDOW = 120;        // speed is summed over this many milliseconds
  const calm = window.matchMedia('(prefers-reduced-motion:no-preference)');
  const touch = window.matchMedia('(pointer:coarse)');

  let mode = '';             // 'stack' on touch, 'stage' elsewhere, '' for the ordinary list
  let index = 0;
  let inside = false;
  let framePending = false;
  let leavingUntil = 0;      // a scripted move out of the deck is running
  let width = innerWidth;

  /* ── Elements ── */
  const stage = document.createElement('div');
  stage.className = 'case-deck-stage';
  // The smallest viewport height: a phone's address bar must not resize the deck.
  const probe = document.createElement('div');
  probe.className = 'deck-probe';
  probe.setAttribute('aria-hidden', 'true');
  const names = slides.map(slide => {
    const name = slide.querySelector('h2 span, h2 img[alt]:not([alt=""])');
    return ((name && (name.textContent || name.alt)) || slide.id).trim();
  });
  const dots = document.createElement('nav');
  dots.className = 'deck-dots';
  dots.setAttribute('aria-label', english ? 'Choose a case study' : 'Vybrat případovou studii');
  slides.forEach((slide, position) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(position + 1).padStart(2, '0');
    button.setAttribute('aria-label', names[position]);
    button.addEventListener('click', () => navigate(position));
    dots.append(button);
  });
  const controls = document.createElement('nav');
  controls.className = 'deck-controls';
  controls.setAttribute('aria-label', english ? 'Browse projects' : 'Procházení projektů');
  const status = document.createElement('output');
  status.className = 'deck-status';
  status.setAttribute('aria-live', 'polite');
  const hint = document.createElement('span');
  hint.className = 'deck-hint';
  hint.textContent = english ? 'Scroll to explore' : 'Pokračujte posunutím';
  const previous = document.createElement('button');
  previous.type = 'button';
  previous.textContent = '↑';
  previous.addEventListener('click', () => navigate(index - 1));
  const next = document.createElement('button');
  next.type = 'button';
  next.textContent = '↓';
  next.addEventListener('click', () => navigate(index + 1));
  controls.append(status, hint, previous, next);
  // Where a touch swipe comes to rest. Cards stick, so they cannot be the snap
  // points themselves.
  const stops = slides.map((slide, position) => {
    const stop = document.createElement('span');
    stop.className = 'deck-stop';
    stop.setAttribute('aria-hidden', 'true');
    stop.style.setProperty('--at', position);
    return stop;
  });

  /* ── Track geometry ── */
  const TRACK = 2 * RUNWAY + last * STEP;
  const start = () => deck.getBoundingClientRect().top + scrollY - HEADER;
  const card = () => slides[0].offsetHeight;
  const rest = project => mode === 'stack' ? project * card() : RUNWAY + project * STEP;
  const clamp = project => Math.max(0, Math.min(last, project));
  const nearest = position => clamp(Math.round(mode === 'stack' ? position / card() : (position - RUNWAY) / STEP));
  const place = position => scrollTo({ top:Math.max(0, start() + position), behavior:'instant' });

  /* ── State on screen ── */
  // On touch only the cards under the current one are out of sight.
  const hidden = position => mode === 'stack' ? position < index : position !== index;
  function paint(selected) {
    const focusMoved = mode === 'stage' && selected !== index && slides[index].contains(document.activeElement);
    index = selected;
    slides.forEach((slide, position) => {
      slide.classList.toggle('is-past', position < index);
      slide.classList.toggle('is-current', position === index);
      slide.classList.toggle('is-next', position > index);
      if (mode === 'stage') {
        slide.inert = position !== index;
        slide.setAttribute('aria-hidden', String(position !== index));
      }
      if (hidden(position)) slide.querySelectorAll('video').forEach(video => video.pause());
    });
    const bounds = slides[index].getBoundingClientRect();
    if (!document.hidden && bounds.top < innerHeight && bounds.bottom > HEADER) {
      slides[index].querySelectorAll('video').forEach(video => {
        if (!video.closest('[hidden]') && video.dataset.userPaused !== '1') video.play().catch(() => {});
      });
    }
    Array.from(dots.children).forEach((button, position) => button.toggleAttribute('aria-current', position === index));
    stage.classList.toggle('is-light', slides[index].classList.contains('case-molecules-new') || slides[index].classList.contains('case-molecules'));
    status.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    status.setAttribute('aria-label', (index + 1) + ' / ' + slides.length + ': ' + names[index]);
    previous.setAttribute('aria-label', index ? (english ? 'Previous project' : 'Předchozí projekt') : (english ? 'Previous section' : 'Předchozí část stránky'));
    next.setAttribute('aria-label', index < last ? (english ? 'Next project' : 'Další projekt') : (english ? 'Continue down the page' : 'Pokračovat dál na stránce'));
    if (focusMoved) {
      const heading = slides[index].querySelector('h2');
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll:true });
    }
  }
  // A clip started by media.js on a hidden slide is held back.
  slides.forEach((slide, position) => slide.querySelectorAll('video').forEach(video => {
    video.addEventListener('play', () => { if (mode && hidden(position)) video.pause(); });
  }));

  function show(project) {
    if (project !== index) paint(project);
    gesture.lockUntil = performance.now() + LOCK;
    place(rest(project));
  }
  function navigate(project) {
    if (project >= 0 && project <= last) { show(project); return; }
    // Leave from the edge of the track, so the move is visible from its first pixel.
    const edge = project < 0 ? 0 : TRACK;
    leavingUntil = performance.now() + 1500;
    place(edge);
    const distance = innerHeight - HEADER;
    scrollTo({ top:Math.max(0, start() + edge + (project < 0 ? -distance : distance)), behavior:'smooth' });
  }

  /* ── Wheel and trackpad ── */
  const gesture = { used:false, page:false, sum:0, dir:0, at:-1e9, seen:-1e9, since:0, lockUntil:0, peak:0, low:0, recent:[] };
  function begin(now, dir) {
    Object.assign(gesture, { used:false, page:false, sum:0, dir, since:now, peak:0, low:0 });
  }
  function track(delta, now) {
    const dir = Math.sign(delta);
    if (now - gesture.at > GAP || (dir !== gesture.dir && Math.abs(delta) > 3)) {
      gesture.recent.length = 0;
      begin(now, dir);
    }
    gesture.at = now;
    gesture.recent.push([now, Math.abs(delta)]);
    while (now - gesture.recent[0][0] > WINDOW) gesture.recent.shift();
    const speed = gesture.recent.reduce((total, [, size]) => total + size, 0);
    // Momentum only dies down. After the transition a clear rise is a new
    // swipe, and a speed that never dropped is a wheel that keeps turning.
    if (gesture.used && performance.now() >= gesture.lockUntil &&
      (speed > gesture.low * 1.6 + 24 || (now - gesture.since > SUSTAIN && speed >= gesture.peak * 0.6))) begin(now, dir);
    if (speed >= gesture.peak) gesture.peak = gesture.low = speed;
    else gesture.low = Math.min(gesture.low, speed);
    gesture.sum += delta;
  }
  // The swipe that reaches the deck is spent on getting there.
  function arrive(dir) {
    inside = true;
    leavingUntil = 0;
    gesture.used = true;
    gesture.since = gesture.at;
    gesture.lockUntil = performance.now() + LOCK;
    const project = dir < 0 ? last : 0;
    if (project !== index) paint(project);
    place(rest(project));
  }
  function onWheel(event) {
    if (mode !== 'stage' || event.ctrlKey || !event.deltaY || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
    const delta = event.deltaMode === 1 ? event.deltaY * 32 : event.deltaMode === 2 ? event.deltaY * innerHeight : event.deltaY;
    track(delta, event.timeStamp || performance.now());
    gesture.seen = performance.now();
    const position = scrollY - start();
    if (position < -1 || position > TRACK + 1 || gesture.page) return;
    if (!inside) arrive(gesture.dir);
    const target = index + gesture.dir;
    if (!gesture.used && (target < 0 || target > last)) {
      gesture.page = true;
      place(target < 0 ? 0 : TRACK);
      return; // the page takes this gesture over
    }
    if (event.cancelable) event.preventDefault();
    if (gesture.used || (Math.abs(delta) < 4 && Math.abs(gesture.sum) < 12)) return;
    gesture.used = true;
    gesture.since = gesture.at;
    show(target);
  }

  /* ── Keyboard ── */
  const KEYS = { ArrowDown:1, PageDown:1, ' ':1, ArrowUp:-1, PageUp:-1 };
  function onKey(event) {
    if (mode !== 'stage' || !inside || !(event.key in KEYS) || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (target.closest && target.closest('input,textarea,select,[contenteditable],[role="tablist"]')) return;
    if (event.key === ' ' && target.closest && target.closest('button,a,summary,video')) return;
    const project = index + (event.key === ' ' && event.shiftKey ? -1 : KEYS[event.key]);
    if (project < 0 || project > last) {
      if (!event.repeat) place(project < 0 ? 0 : TRACK);
      return;
    }
    event.preventDefault();
    if (event.repeat && performance.now() < gesture.lockUntil) return;
    show(project);
  }

  /* ── Scroll position ── */
  function update() {
    if (!mode) return;
    const position = scrollY - start();
    const end = mode === 'stack' ? last * card() : TRACK;
    const within = position >= -1 && position <= end + 1;
    const now = performance.now();
    const wheeling = mode === 'stage' && now - gesture.seen < GAP;
    if (now < leavingUntil || (wheeling && gesture.page)) {
      if (!within) leavingUntil = 0;
    } else if (within && wheeling) {
      if (!inside) arrive(gesture.dir);
      else if (Math.abs(position - rest(index)) > 1) place(rest(index));
    } else {
      const selected = nearest(position);
      if (selected !== index) paint(selected);
    }
    inside = within;
    root.classList.toggle('is-case-deck-active', within);
    // Between two cards a slow drag must settle on one of them. At the outer
    // cards the page is free to scroll away.
    root.classList.toggle('is-between-cards', mode === 'stack' && position > 1 && position < end - 1);
  }

  /* ── On and off ── */
  function measure() {
    // One height for the text under the previews, so nothing shifts between
    // slides. Twice: a narrower gallery can wrap the text once more.
    for (let pass = 0; pass < 2; pass++) {
      const tallest = Math.max(...slides.map(slide => {
        const copy = slide.querySelector('.conversion-case-copy');
        if (!copy) return 0;
        copy.style.setProperty('min-height', '0');
        const height = copy.offsetHeight;
        copy.style.removeProperty('min-height');
        return height;
      }));
      if (tallest) deck.style.setProperty('--deck-copy', `${Math.ceil(tallest)}px`);
    }
    deck.style.setProperty('--deck-track', `${TRACK}px`);
    deck.style.setProperty('--deck-total', `"${String(slides.length).padStart(2, '0')}"`);
  }
  function setMode(wanted) {
    if (mode === wanted) return;
    mode = wanted;
    inside = false;
    stage.remove();
    stops.forEach(stop => stop.remove());
    slides.forEach(slide => {
      slide.inert = false;
      slide.removeAttribute('aria-hidden');
      slide.classList.remove('is-current', 'is-past', 'is-next');
    });
    root.classList.remove('is-case-deck-active', 'is-between-cards');
    root.classList.toggle('has-case-deck', !!mode);
    root.classList.toggle('has-case-stack', mode === 'stack');
    if (mode === 'stage') {
      stage.append(...slides, dots, controls);
      deck.append(stage);
    } else {
      deck.append(...slides);
      if (mode) deck.append(...stops);
    }
  }
  function sync() {
    const height = touch.matches ? probe.offsetHeight || innerHeight : innerHeight;
    const held = inside;
    const fits = calm.matches && innerWidth >= 320 && height >= 600;
    setMode(!fits ? '' : touch.matches ? 'stack' : 'stage');
    if (!mode) return;
    measure();
    paint(index);
    if (held) place(rest(index));
    update();
  }
  function onResize() {
    // On a phone only a turn or a new width matters, not the address bar.
    if (touch.matches && innerWidth === width && mode) return;
    width = innerWidth;
    sync();
  }
  function onHash() {
    const selected = location.hash === '#case-studies' ? 0 : slides.findIndex(slide => '#' + slide.id === location.hash);
    if (mode && selected >= 0) show(selected);
    update();
  }

  document.body.append(probe);
  addEventListener('wheel', onWheel, { passive:false });
  addEventListener('keydown', onKey);
  addEventListener('scroll', () => {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => { framePending = false; update(); });
  }, { passive:true });
  addEventListener('hashchange', onHash);
  addEventListener('resize', onResize);
  calm.addEventListener('change', sync);
  touch.addEventListener('change', sync);
  document.fonts?.ready.then(() => { if (mode) measure(); });
  addEventListener('load', () => { if (mode) measure(); }, { once:true });
  sync();
  onHash();
})();
