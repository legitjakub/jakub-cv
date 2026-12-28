/* Homepage details that move: the portrait scene, the portrait behind the
   closing button and the store previews next to the services. Everything is
   decoration on top of finished markup, so without this file, or with reduced
   motion, the page simply shows the end state. */
(() => {
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const scene = document.querySelector('[data-dev-scene]');
  const targets = document.querySelectorAll('[data-dev-scene],[data-pop]');

  /* Switches spring back: those settings are not negotiable. */
  scene?.querySelectorAll('.dev-switch').forEach((item) => {
    const on = item.classList.contains('is-on');
    let timer = 0;
    item.addEventListener('click', () => {
      item.classList.toggle('is-on', !on);
      clearTimeout(timer);
      timer = setTimeout(() => item.classList.toggle('is-on', on), 700);
    });
  });
  if (calm || !('IntersectionObserver' in window)) return;

  root.classList.add('has-scenes');
  const enter = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    enter.unobserve(entry.target);
  }), { rootMargin:'0px 0px -28% 0px' });
  targets.forEach((target) => enter.observe(target));

  const mouse = window.matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)');
  if (scene) {
    new IntersectionObserver(([entry]) => scene.classList.toggle('is-live', entry.isIntersecting)).observe(scene);
    const area = scene.closest('section') || scene;
    let frame = 0;
    area.addEventListener('pointermove', (event) => {
      if (!mouse.matches || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = scene.getBoundingClientRect();
        const lean = (value) => Math.max(-1, Math.min(1, value)).toFixed(3);
        scene.style.setProperty('--px', lean((event.clientX - box.left - box.width / 2) / box.width));
        scene.style.setProperty('--py', lean((event.clientY - box.top - box.height / 2) / box.height));
      });
    });
    area.addEventListener('pointerleave', () => { scene.style.setProperty('--px', 0); scene.style.setProperty('--py', 0); });
  }

  /* Each service names a project; its preview is the poster from the slide. */
  const rows = [...document.querySelectorAll('.service-proof')].map((link) => {
    const more = document.querySelector(`.case-more[href="${link.getAttribute('href')}"]`);
    const video = more && more.closest('.project-showcase').querySelector('video[poster]');
    return video && { row:link.closest('article'), poster:video.getAttribute('poster') };
  }).filter(Boolean);
  if (!rows.length) return;
  let pop = null, x = 0, y = 0, tx = 0, ty = 0, running = false;
  const build = () => {
    pop = document.createElement('div');
    pop.className = 'service-pop';
    pop.setAttribute('aria-hidden', 'true');
    rows.forEach((item) => {
      item.image = new Image();
      item.image.alt = '';
      item.image.src = item.poster;
      pop.append(item.image);
    });
    document.body.append(pop);
  };
  // It sits above its row, so the text being pointed at stays readable.
  const aim = (event, row) => {
    const width = pop.offsetWidth, height = pop.offsetHeight, top = row.getBoundingClientRect().top;
    tx = Math.min(event.clientX + 28, innerWidth - width - 16);
    ty = Math.max(76, top - height + 10 + (event.clientY - top) * .12);
  };
  const follow = () => {
    const dx = tx - x;
    x += dx * .16;
    y += (ty - y) * .16;
    pop.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${Math.max(-7, Math.min(7, dx * .05)).toFixed(2)}deg)`;
    running = pop.classList.contains('is-on') || Math.abs(dx) > .5;
    if (running) requestAnimationFrame(follow);
  };
  const hide = () => pop?.classList.remove('is-on');
  rows.forEach((item) => {
    item.row.addEventListener('pointerenter', (event) => {
      if (!mouse.matches || event.pointerType !== 'mouse') return;
      if (!pop) build();
      aim(event, item.row);
      if (!pop.classList.contains('is-on')) { x = tx; y = ty + 30; }
      rows.forEach((other) => other.image.classList.toggle('is-on', other === item));
      pop.classList.add('is-on');
      if (!running) { running = true; requestAnimationFrame(follow); }
    });
    item.row.addEventListener('pointermove', (event) => { if (pop) aim(event, item.row); });
    item.row.addEventListener('pointerleave', hide);
  });
  addEventListener('scroll', hide, { passive:true });
})();
