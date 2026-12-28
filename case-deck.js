/* Homepage case studies: one gesture, one project.

   The projects share a stage that sticks under the header inside a taller
   track, so the page can scroll within the track without anything moving on
   screen. That keeps the scrollbar honest and lets the script decide what a
   gesture means instead of reading the project off the scroll position:

   - wheel and trackpad: one swipe or notch moves one project. Momentum after
     the swipe is absorbed; a new swipe, or a wheel that keeps turning, moves on.
   - touch: a swipe on the stage moves one project as soon as it is clear.
   - the swipe that reaches the deck stops at its first (or last) project.
   - before the first and after the last project the page scrolls as usual.

   The layout is plain CSS with the same rows on every slide (home.css). Short
   windows and reduced motion keep the ordinary list. */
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
  const SWIPE = 32;          // finger travel that counts as a swipe
  const calm = window.matchMedia('(prefers-reduced-motion:no-preference)');
  const touch = window.matchMedia('(hover:none) and (pointer:coarse)');

  let enabled = false;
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

  /* ── Track geometry ── */
  const TRACK = 2 * RUNWAY + last * STEP;
  const start = () => deck.getBoundingClientRect().top + scrollY - HEADER;
  const rest = project => RUNWAY + project * STEP;
  const clamp = project => Math.max(0, Math.min(last, project));
  const nearest = position => clamp(Math.round((position - RUNWAY) / STEP));
  const place = position => scrollTo({ top:Math.max(0, start() + position), behavior:'instant' });

  /* ── State on screen ── */
  function paint(selected) {
    const focusMoved = selected !== index && slides[index].contains(document.activeElement);
    index = selected;
    slides.forEach((slide, position) => {
      slide.classList.toggle('is-past', position < index);
      slide.classList.toggle('is-current', position === index);
      slide.classList.toggle('is-next', position > index);
      slide.inert = position !== index;
      slide.setAttribute('aria-hidden', String(position !== index));
      if (position !== index) slide.querySelectorAll('video').forEach(video => video.pause());
    });
    const bounds = stage.getBoundingClientRect();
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
    video.addEventListener('play', () => { if (enabled && position !== index) video.pause(); });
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
    if (!enabled || event.ctrlKey || !event.deltaY || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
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

  /* ── Touch ── */
  const finger = { down:false, onStage:false, x:0, y:0, used:false, scrolled:false, flingAt:-1e9, y0:0, dir:1 };
  function onTouchStart(event) {
    const point = event.touches[0];
    Object.assign(finger, { down:true, onStage:event.touches.length === 1 && inside && stage.contains(event.target), x:point.clientX, y:point.clientY, used:false, scrolled:false, flingAt:-1e9 });
    leavingUntil = 0;
  }
  function onTouchMove(event) {
    if (!enabled || !finger.onStage || finger.used || root.classList.contains('is-zoomed')) return;
    if (event.touches.length > 1) { finger.used = true; return; }
    const point = event.touches[0];
    const up = finger.y - point.clientY, across = Math.abs(point.clientX - finger.x);
    if (across > SWIPE && across > Math.abs(up)) { finger.used = true; return; }
    if (Math.abs(up) < SWIPE || Math.abs(up) < across * 1.2) return;
    finger.used = true;
    navigate(index + Math.sign(up));
  }
  function onTouchEnd(event) {
    if (event.touches.length) return;
    finger.down = false;
    if (finger.scrolled) finger.flingAt = performance.now(); // momentum may follow
  }

  /* ── Keyboard ── */
  const KEYS = { ArrowDown:1, PageDown:1, ' ':1, ArrowUp:-1, PageUp:-1 };
  function onKey(event) {
    if (!enabled || !inside || !(event.key in KEYS) || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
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
    if (!enabled) return;
    const now = performance.now();
    const position = scrollY - start();
    const within = position >= -1 && position <= TRACK + 1;
    if (scrollY !== finger.y0) finger.dir = Math.sign(scrollY - finger.y0);
    finger.y0 = scrollY;
    if (finger.down) finger.scrolled = true;
    const flinging = finger.scrolled && (finger.down || now - finger.flingAt < 200);
    if (flinging && !finger.down) finger.flingAt = now;
    const wheeling = now - gesture.seen < GAP;
    if (now < leavingUntil || (wheeling && gesture.page)) {
      if (!within) leavingUntil = 0;
    } else if (within && (wheeling || flinging)) {
      if (!inside) arrive(wheeling ? gesture.dir : finger.dir);
      else if (Math.abs(position - rest(index)) > 1) place(rest(index));
    } else {
      const selected = nearest(position);
      if (selected !== index) paint(selected);
    }
    inside = within;
    root.classList.toggle('is-case-deck-active', within);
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
  }
  function disable() {
    if (!enabled) return;
    enabled = false;
    inside = false;
    slides.forEach(slide => {
      deck.append(slide);
      slide.inert = false;
      slide.removeAttribute('aria-hidden');
      slide.classList.remove('is-current', 'is-past', 'is-next');
    });
    stage.remove();
    root.classList.remove('has-case-deck', 'is-case-deck-active');
    deck.style.removeProperty('--deck-copy');
    deck.style.removeProperty('--deck-track');
  }
  function sync() {
    const height = touch.matches ? probe.offsetHeight || innerHeight : innerHeight;
    if (!calm.matches || innerWidth < 320 || height < 600) { disable(); return; }
    const held = inside;
    if (!enabled) {
      enabled = true;
      root.classList.add('has-case-deck');
      stage.append(...slides, dots, controls);
      deck.append(stage);
    }
    measure();
    paint(index);
    if (held) place(rest(index));
    update();
  }
  function onResize() {
    // On a phone only a turn or a new width matters, not the address bar.
    if (touch.matches && innerWidth === width && enabled) return;
    width = innerWidth;
    sync();
  }
  function onHash() {
    const selected = location.hash === '#case-studies' ? 0 : slides.findIndex(slide => '#' + slide.id === location.hash);
    if (enabled && selected >= 0) show(selected);
    update();
  }

  document.body.append(probe);
  addEventListener('wheel', onWheel, { passive:false });
  addEventListener('touchstart', onTouchStart, { passive:true });
  addEventListener('touchmove', onTouchMove, { passive:true });
  addEventListener('touchend', onTouchEnd, { passive:true });
  addEventListener('touchcancel', onTouchEnd, { passive:true });
  // Zoomed in, a finger moves the view, not the slideshow.
  window.visualViewport?.addEventListener('resize', () => root.classList.toggle('is-zoomed', window.visualViewport.scale > 1.05));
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
  document.fonts?.ready.then(() => { if (enabled) measure(); });
  addEventListener('load', () => { if (enabled) measure(); }, { once:true });
  sync();
  onHash();
})();
