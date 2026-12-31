const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const START = 1132, RUNWAY = 320, STEP = 300, LAST = 5, TRACK = 2 * RUNWAY + LAST * STEP;
const stop = project => START + RUNWAY + project * STEP;
const CARD = 760, card = project => START + project * CARD; // touch: one screen per project

function page({ width = 1440, height = 900, reduced = false, touch = false } = {}) {
  const state = { width, height, reduced, touch, y: 0, deckTop:1200, time: 1000, hash: '#posedla' };
  const names = ['posedla','facederma','bohemian','molecules','peaceofalm','surprisedrinks'];
  const media = [];
  let activeElement;
  class Element {
    constructor(tag = 'div', classes = '') {
      this.tagName = tag.toUpperCase(); this.children = []; this.dataset = {}; this.attrs = {}; this.handlers = {}; this.parentElement = null;
      this.classes = new Set(classes.split(' ').filter(Boolean));
      this.classList = { add: (...s) => s.forEach(v => this.classes.add(v)), remove: (...s) => s.forEach(v => this.classes.delete(v)), contains: s => this.classes.has(s), toggle: (s, force) => { const yes = force ?? !this.classes.has(s); yes ? this.classes.add(s) : this.classes.delete(s); return yes; } };
      const props = {};
      this.style = { setProperty: (k,v) => props[k] = String(v), getPropertyValue: k => props[k] || '', removeProperty: k => delete props[k] };
    }
    set className(v) { this.classes = new Set(v.split(' ').filter(Boolean)); }
    get className() { return [...this.classes].join(' '); }
    addEventListener(t,f) { (this.handlers[t] ||= new Set()).add(f); }
    removeEventListener(t,f) { this.handlers[t]?.delete(f); }
    emit(t,e) { this.handlers[t]?.forEach(f => f(e)); }
    append(...children) { children.forEach(c => { c.remove(); c.parentElement = this; this.children.push(c); }); }
    remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(c => c !== this); this.parentElement = null; }
    setAttribute(k,v) { this.attrs[k] = String(v); if (k.startsWith('data-')) this.dataset[k.slice(5).replace(/-([a-z])/g, (_,c) => c.toUpperCase())] = String(v); }
    getAttribute(k) { return this.attrs[k] ?? null; }
    removeAttribute(k) { delete this.attrs[k]; }
    toggleAttribute(k,on = !(k in this.attrs)) { on ? this.setAttribute(k,'') : this.removeAttribute(k); }
    contains(e) { return e === this || this.children.some(c => c.contains(e)); }
    matches(selector) { return selector.split(',').some(s => { s = s.trim(); if (s === '*') return true; if (s[0] === '.') return this.classes.has(s.slice(1)); if (s[0] === '[') { const m = s.match(/^\[([^=\]]+)(?:=["']?([^"'\]]+)["']?)?\]$/); return m && (m[2] ? this.getAttribute(m[1]) === m[2] : this.getAttribute(m[1]) !== null); } return s.toUpperCase() === this.tagName; }); }
    closest(s) { return this.matches(s) ? this : this.parentElement?.closest(s) || null; }
    querySelectorAll(s) { return this.children.flatMap(c => [...(c.matches(s) ? [c] : []), ...c.querySelectorAll(s)]); }
    querySelector(s) { return this.querySelectorAll(s)[0] || null; }
    focus() { activeElement = this; }
    getBoundingClientRect() { const place = state.touch && this.classes.has('project-showcase') ? this.parentElement.children.indexOf(this) : -1; const top = place < 0 ? state.deckTop - state.y : Math.max(68, state.deckTop + place * CARD - state.y); return { top, bottom:top + state.height - 68, height:state.height - 68, width:state.width }; }
    get scrollHeight() { return 500; }
    get clientHeight() { return state.height - 68; }
    get offsetHeight() { return this.classes.has('project-gallery') ? 260 : this.classes.has('deck-probe') ? state.height : this.classes.has('project-showcase') ? CARD : this.clientHeight; }
    scrollIntoView() { state.y = 1132; }
    set innerHTML(html) {
      this.children = [];
      for (const m of html.matchAll(/<(button|output|span)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
        const e = new Element(m[1]);
        for (const a of m[2].matchAll(/([\w-]+)="([^"]*)"/g)) e.setAttribute(a[1],a[2]);
        e.textContent = m[3].replace(/<[^>]*>/g,''); this.append(e);
      }
    }
  }
  const root = new Element('html'); root.lang = 'cs';
  const deck = new Element('div','case-deck');
  const slides = names.map(id => {
    const s = new Element('section','project-showcase' + (id === 'molecules' ? ' case-molecules-new' : '')); s.id = id;
    const h = new Element('h2'); const label = new Element('span'); label.textContent = id; h.append(label); s.append(h);
    const gallery = new Element('div','project-gallery');
    const v = new Element('video'); v.paused = true; v.play = () => { v.paused = false; v.emit('play',{}); return Promise.resolve(); }; v.pause = () => { v.paused = true; };
    gallery.append(v); s.append(gallery); deck.append(s);
    const query = s.querySelector.bind(s);
    s.querySelector = q => q.startsWith('h2 ') ? label : query(q);
    return s;
  });
  const queryDeck = deck.querySelectorAll.bind(deck);
  deck.querySelectorAll = s => s.includes(':scope') ? slides : queryDeck(s);
  const body = new Element('body'); body.append(deck);
  const window = new Element('window');
  window.matchMedia = q => {
    const m = { get matches() { const w = q.match(/min-width:\s*(\d+)/), h = q.match(/min-height:\s*(\d+)/); return (!w || state.width >= +w[1]) && (!h || state.height >= +h[1]) && (!q.includes('prefers-reduced-motion:no-preference') || !state.reduced) && (!q.includes('prefers-reduced-motion:reduce') || state.reduced) && (!q.includes('hover:hover') || state.width >= 1024) && (!q.includes('pointer:coarse') || state.touch); }, handlers:[], addEventListener: (_,f) => m.handlers.push(f) }; media.push(m); return m;
  };
  const document = { documentElement:root, body, hidden:false, get activeElement() { return activeElement || body; }, createElement:t => new Element(t), querySelector:s => s === '.case-deck' ? deck : body.querySelector(s), querySelectorAll:s => body.querySelectorAll(s), addEventListener:(...a) => window.addEventListener(...a), removeEventListener:(...a) => window.removeEventListener(...a) };
  const context = { window, document, performance:{now:() => state.time}, location:{get hash() { return state.hash; }}, addEventListener:window.addEventListener.bind(window), removeEventListener:window.removeEventListener.bind(window), scrollTo:o => { state.y = o.top; }, requestAnimationFrame:f => { f(); return 1; }, cancelAnimationFrame() {}, setTimeout, clearTimeout, console };
  for (const [key, getter] of Object.entries({innerWidth:() => state.width, innerHeight:() => state.height, scrollY:() => state.y})) { Object.defineProperty(context,key,{get:getter}); Object.defineProperty(window,key,{get:getter}); }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../case-deck.js'),'utf8'),context);
  const event = (target,fields) => ({target,defaultPrevented:false,cancelable:true,preventDefault() { this.defaultPrevented = true; },...fields});
  return {
    slides, deck, root, state,
    get listeners() { return Object.keys(window.handlers); },
    at(project) { state.y = stop(project); state.time += 1000; window.emit('scroll',{}); state.time += 1000; },
    scrollEvent() { window.emit('scroll',{}); },
    get current() { return slides.findIndex(s => s.classList.contains('is-current')); },
    wheel(y, gap = 200, fields = {}) { state.time += gap; const e = event(deck,{deltaY:y,deltaX:0,deltaMode:0,timeStamp:state.time,...fields}); window.emit('wheel',e); if (!e.defaultPrevented) state.y += y; window.emit('scroll',{}); return e; },
    key(key,fields = {}) { const e = event(body,{key,...fields}); window.emit('keydown',e); return e; },
    // Touch: the browser scrolls, the page only hears about it.
    pan(y) { state.time += 16; state.y = y; window.emit('scroll',{}); },
    // A trackpad swipe: fingers speed up, then momentum dies down for a second or so.
    flick(peak,dir = 1) {
      const sizes = [.3,.5,.75,1].map(k => peak*k); for (let d = peak*.95; d > 1; d *= .95) sizes.push(d);
      return sizes.map(d => this.wheel(dir*d,16));
    },
    addressBar(h) { state.height = h; window.emit('resize',{}); window.emit('scroll',{}); },
    resize(w,h,reduced = state.reduced) { state.width=w;state.height=h;state.reduced=reduced; media.forEach(m => m.handlers.forEach(f => f())); window.emit('resize',{}); },
    buttonTarget:() => new Element('button'),
    goHash(id) { state.hash = '#'+id; window.emit('hashchange',{}); }
  };
}


test('one trackpad swipe moves exactly one project, however strong it is', () => {
  for (const peak of [25,60,140,300]) {
    const p=page();p.at(0);p.flick(peak);
    assert.equal(p.current,1,`peak ${peak}`);assert.equal(p.state.y,stop(1));
  }
});
test('swiping back is the mirror of swiping forward', () => {
  const p=page();p.at(3);p.flick(60,-1);assert.equal(p.current,2);
  assert.ok(p.slides[3].classList.contains('is-next'));assert.ok(p.slides[1].classList.contains('is-past'));
});
test('a second swipe moves on once the first transition is over', () => {
  const p=page();p.at(0);p.flick(60);p.state.time+=200;p.flick(60);assert.equal(p.current,2);
});
test('a new swipe during the momentum of the last one counts', () => {
  const p=page();p.at(0);for(const d of [20,40,60,...Array.from({length:40},(_,k)=>55*.95**k)])p.wheel(d,16);
  assert.equal(p.current,1);for(const d of [20,45,70,80,70,60,50])p.wheel(d,16);assert.equal(p.current,2);
});
test('every mouse wheel notch moves one project', () => {
  const p=page();p.at(0);for(let i=1;i<=5;i++){p.wheel(100,260);assert.equal(p.current,i);assert.equal(p.state.y,stop(i))}
});
test('a wheel that keeps turning goes on at a readable pace', () => {
  const p=page();p.at(0);for(let i=0;i<25;i++)p.wheel(100,60);
  assert.ok(p.current>=2&&p.current<=3,`reached ${p.current}`);
});
test('the swipe that reaches the deck stops at its first project, and at the last one from below', () => {
  const p=page();p.state.y=START-400;p.scrollEvent();p.flick(160);assert.equal(p.current,0);assert.equal(p.state.y,stop(0));
  const q=page();q.state.y=START+TRACK+400;q.scrollEvent();q.flick(160,-1);assert.equal(q.current,5);assert.equal(q.state.y,stop(5));
});
test('past the last and before the first project the page scrolls at once', () => {
  const p=page();p.at(5);assert.ok(p.flick(60).every(e=>!e.defaultPrevented));assert.ok(p.state.y>START+TRACK);assert.equal(p.root.classList.contains('is-case-deck-active'),false);
  const q=page();q.at(0);assert.ok(q.flick(60,-1).every(e=>!e.defaultPrevented));assert.ok(q.state.y<START);
});
test('zooming and sideways movement are left to the browser', () => {
  const p=page();p.at(1);
  assert.equal(p.wheel(-80,200,{ctrlKey:true}).defaultPrevented,false);
  assert.equal(p.wheel(10,200,{deltaX:80}).defaultPrevented,false);
  assert.equal(p.current,1);
});
test('on touch the browser scrolls and the script never moves the page', () => {
  const p=page({width:390,height:664,touch:true});
  p.pan(START-300);assert.equal(p.current,0);assert.equal(p.root.classList.contains('is-case-deck-active'),false);
  for(let i=0;i<6;i++){p.pan(card(i));assert.equal(p.current,i);assert.equal(p.state.y,card(i))}
  p.pan(card(3)-300);assert.equal(p.current,3);p.pan(card(3)-460);assert.equal(p.current,2);
  assert.equal(p.state.y,card(3)-460);
  assert.equal(p.listeners.some(type=>type.startsWith('touch')),false);
});
test('on touch a card settles between projects and lets go at the ends', () => {
  const p=page({width:390,height:664,touch:true});const settles=()=>p.root.classList.contains('is-between-cards');
  p.pan(card(0));assert.equal(settles(),false);p.pan(card(0)+200);assert.equal(settles(),true);
  p.pan(card(5));assert.equal(settles(),false);p.pan(card(5)+200);assert.equal(settles(),false);
});
test('on touch every card stays reachable and only covered clips stop', () => {
  const p=page({width:390,height:664,touch:true});p.pan(card(2));
  assert.ok(p.slides.every(s=>!s.inert&&s.getAttribute('aria-hidden')===null));
  assert.equal(p.deck.querySelectorAll('.deck-stop').length,6);assert.equal(p.deck.querySelector('.case-deck-stage'),null);
  const clip=i=>p.slides[i].querySelector('video');clip(3).play();clip(1).play();
  assert.equal(clip(2).paused,false);assert.equal(clip(3).paused,false);assert.equal(clip(1).paused,true);
});
test('the address bar of a phone neither moves nor rebuilds the cards', () => {
  const p=page({width:390,height:664,touch:true});p.pan(card(3));const y=p.state.y;
  p.addressBar(760);assert.equal(p.current,3);assert.equal(p.state.y,y);p.addressBar(664);assert.equal(p.current,3);assert.equal(p.state.y,y);
});
test('keys move one project and leave the deck at its ends', () => {
  const p=page();p.at(0);
  assert.equal(p.key('ArrowDown').defaultPrevented,true);assert.equal(p.current,1);
  assert.equal(p.key(' ',{shiftKey:true}).defaultPrevented,true);assert.equal(p.current,0);
  assert.equal(p.key('PageUp').defaultPrevented,false);
  p.at(5);assert.equal(p.key('PageDown').defaultPrevented,false);
  const q=page();q.state.y=0;q.scrollEvent();assert.equal(q.key('ArrowDown').defaultPrevented,false);
  q.at(2);assert.equal(q.key(' ',{target:q.buttonTarget()}).defaultPrevented,false);assert.equal(q.current,2);
});
test('dragging the scrollbar still selects the matching project', () => {
  const p=page();for(let i=0;i<6;i++){p.state.time+=400;p.state.y=stop(i)+90;p.scrollEvent();assert.equal(p.current,i)}
});
test('deep links open the corresponding project and make it accessible', () => {
  const t=page({width:390,height:664,touch:true});t.goHash('peaceofalm');assert.equal(t.current,4);assert.equal(t.state.y,card(4));
  const p=page();p.goHash('peaceofalm');assert.equal(p.current,4);
  assert.equal(p.slides[4].inert,false);assert.ok(p.slides.filter((_,i)=>i!==4).every(s=>s.inert));
});
test('a manually paused video stays paused after moving away and back', () => {
  const p=page();p.at(0);const v=p.slides[0].querySelector('video');v.dataset.userPaused='1';v.pause();
  p.wheel(100,300);p.wheel(-100,700);assert.equal(p.current,0);assert.equal(v.paused,true);
});
test('reduced motion and short viewports retain the ordinary list', () => {
  const p=page({reduced:true});assert.equal(p.current,-1);
  const q=page();q.resize(390,500);assert.equal(q.current,-1);assert.ok(q.slides.every(s=>!s.inert));
  const r=page({width:390,height:500,touch:true});assert.equal(r.current,-1);assert.equal(r.root.classList.contains('has-case-stack'),false);
});
