// The interactive cipher wheel: the project's logo, brought to life.
// The outer ring holds the plain alphabet and never moves. The crimson inner ring holds the
// cipher alphabet and turns: for a shift of 3 it turns three places, so A sits above D.
// The geometry matches docs/images/logo.svg (a 512 by 512 drawing centred on 256, 256).

const SVG_NS = 'http://www.w3.org/2000/svg';
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const ALPHABET_SIZE = LETTERS.length;

const STEP = 360 / ALPHABET_SIZE;
const C = 256;
const GOLD = '#e0b35a';
const HIGHLIGHT = '#ffe7a8';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Wraps any whole number into the range 0 to 25. */
export const mod = (n, m = ALPHABET_SIZE) => ((n % m) + m) % m;

const NUMERALS = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];

/** The shift as a Roman numeral. Romans wrote N (nulla) for nothing. */
export function toRoman(shift) {
  let n = mod(shift);
  if (n === 0) return 'N';
  let numeral = '';
  for (const [value, letters] of NUMERALS) {
    while (n >= value) {
      numeral += letters;
      n -= value;
    }
  }
  return numeral;
}

/** Creates an SVG element with attributes and children. */
export function svg(name, attributes = {}, ...children) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) {
    if (value != null) node.setAttribute(key, String(value));
  }
  node.append(...children);
  return node;
}

const round = (n) => Number(n.toFixed(2));

/** The point at a radius and an angle measured clockwise from twelve o'clock. */
function point(radius, degrees) {
  const angle = (degrees * Math.PI) / 180;
  return [C + radius * Math.sin(angle), C - radius * Math.cos(angle)];
}

function sectorPath(inner, outer, from, to) {
  const [x1, y1] = point(outer, from);
  const [x2, y2] = point(outer, to);
  const [x3, y3] = point(inner, to);
  const [x4, y4] = point(inner, from);
  return `M${round(x1)} ${round(y1)}A${outer} ${outer} 0 0 1 ${round(x2)} ${round(y2)}`
    + `L${round(x3)} ${round(y3)}A${inner} ${inner} 0 0 0 ${round(x4)} ${round(y4)}Z`;
}

function dividerPath(inner, outer) {
  let d = '';
  for (let i = 0; i < ALPHABET_SIZE; i++) {
    const angle = i * STEP + STEP / 2;
    const [x1, y1] = point(inner, angle);
    const [x2, y2] = point(outer, angle);
    d += `M${round(x1)} ${round(y1)}L${round(x2)} ${round(y2)}`;
  }
  return d;
}

function gradient(type, id, attributes, stops) {
  return svg(type, { id, ...attributes },
    ...stops.map(([offset, color]) => svg('stop', { offset, 'stop-color': color })));
}

/** A ring of 26 letters, each turned to face outwards. */
function letterRing(radius, size, letters, className) {
  const group = svg('g', { 'font-size': size, 'font-weight': 'bold', 'text-anchor': 'middle' });
  const nodes = [...letters].map((letter, i) => svg('text', {
    x: C,
    y: round(C - radius + size * 0.36),
    transform: `rotate(${round(i * STEP)} ${C} ${C})`,
    class: `wheel-letter ${className}`,
  }, letter));
  group.append(...nodes);
  return { group, nodes };
}

/** One side of the logo's laurel wreath, rising from the bottom of the medallion (centred on 256, 256). */
export function laurelBranch(mirror, fill) {
  const radius = 100;
  const start = 184;
  const end = 322;
  const [sx, sy] = point(radius, start);
  const [ex, ey] = point(radius, end);
  const branch = svg('g', mirror ? { transform: `translate(${2 * C} 0) scale(-1 1)` } : {});
  branch.append(svg('path', {
    d: `M${round(sx)} ${round(sy)}A${radius} ${radius} 0 0 1 ${round(ex)} ${round(ey)}`,
    fill: 'none', stroke: fill, 'stroke-width': 2.2, 'stroke-linecap': 'round',
  }));
  const leaves = svg('g', { fill });
  const count = 8;
  for (let k = 0; k < count; k++) {
    const t = k / (count - 1);
    const angle = start + 16 + t * (end - start - 12);
    const size = 1 - 0.35 * t;
    const [bx, by] = point(radius, angle);
    const outward = ((angle - 90) * Math.PI) / 180;
    for (const [side, tilt] of [[1, -38], [-1, 38]]) {
      const offset = 8.5 * size;
      const lx = bx + side * offset * Math.cos(outward);
      const ly = by + side * offset * Math.sin(outward);
      leaves.append(svg('ellipse', {
        cx: round(lx), cy: round(ly), rx: round(11.5 * size), ry: round(4.6 * size),
        transform: `rotate(${round(angle + tilt)} ${round(lx)} ${round(ly)})`,
      }));
    }
  }
  const [tx, ty] = point(radius, end + 3);
  leaves.append(svg('ellipse', {
    cx: round(tx), cy: round(ty), rx: 8, ry: 3.4, transform: `rotate(${end + 3} ${round(tx)} ${round(ty)})`,
  }));
  branch.append(leaves);
  return branch;
}

// Approximate widths of Georgia bold capitals, in ems, used to fit the numeral in the medallion.
const GLYPH_WIDTHS = { I: 0.39, V: 0.72, X: 0.73, N: 0.82 };

let wheelCount = 0;

export class CipherWheel {
  #value = 0;
  #rotation = 0;
  #frame = 0;
  #drag = null;
  #lit = null;
  #scroll = 0;

  /**
   * @param {HTMLElement} mount where to put the wheel
   * @param {{label?: string, ribbon?: string, onChange?: (shift: number) => void}} options
   *        onChange is called when the person turns the wheel (not when code sets the shift)
   */
  constructor(mount, { label = 'Cipher wheel', ribbon = '', onChange = () => {} } = {}) {
    this.id = `wheel-${++wheelCount}`;
    this.onChange = onChange;
    this.#build(label, ribbon);
    mount.append(this.svg);
    this.#bindEvents();
    this.#render();
  }

  /** The shift as typed, which may be negative or larger than 25. */
  get shift() {
    return this.#value;
  }

  /** The shift wrapped into the range 0 to 25. */
  get effectiveShift() {
    return mod(this.#value);
  }

  /** Turns the inner ring to a shift, taking the shortest way round. */
  setShift(value, { animate = true, duration = 420 } = {}) {
    this.#value = Math.trunc(value);
    const resting = -this.effectiveShift * STEP;
    const target = resting + 360 * Math.round((this.#rotation - resting) / 360);
    this.#render();
    this.#animateTo(target, animate ? duration : 0);
  }

  /** Sets the word on the ribbon under the numeral. */
  setRibbon(text) {
    this.ribbonText.textContent = text;
  }

  /** Lights up a plain letter (0 to 25) and the cipher letter beneath it, or clears with null. */
  highlight(plainIndex) {
    this.#lit = plainIndex;
    this.#applyHighlight();
  }

  #build(label, ribbon) {
    const id = (name) => `${this.id}-${name}`;
    const url = (name) => `url(#${id(name)})`;

    this.svg = svg('svg', {
      class: 'wheel',
      viewBox: '-40 -40 592 592',
      role: 'slider',
      tabindex: 0,
      'aria-label': label,
      'aria-valuemin': 0,
      'aria-valuemax': 25,
      'font-family': "Georgia, 'Times New Roman', Times, serif",
    });

    const defs = svg('defs', {},
      gradient('radialGradient', id('night'), { cx: '50%', cy: '38%', r: '65%' }, [['0', '#2d2340'], ['1', '#130f1b']]),
      gradient('radialGradient', id('crimson'), { cx: '50%', cy: '35%', r: '70%' }, [['0', '#a32f3e'], ['1', '#5a1220']]),
      gradient('radialGradient', id('medallion'), { cx: '50%', cy: '40%', r: '65%' }, [['0', '#2a2038'], ['1', '#120e18']]),
      gradient('linearGradient', id('gold'), { x1: 0, y1: 0, x2: 0, y2: 1 },
        [['0', '#fbe3a0'], ['.5', GOLD], ['1', '#9c6a24']]),
      svg('filter', { id: id('shadow'), x: '-20%', y: '-20%', width: '140%', height: '140%' },
        svg('feDropShadow', { dx: 0, dy: 3, stdDeviation: 4, 'flood-color': '#000', 'flood-opacity': 0.55 })),
    );

    // The outer rim: each letter's position in the alphabet, A = 0 to Z = 25.
    const rim = svg('g', { class: 'wheel-rim', 'aria-hidden': 'true' },
      svg('circle', { cx: C, cy: C, r: 288, fill: 'none', stroke: GOLD, 'stroke-opacity': 0.3 }),
      svg('path', { d: dividerPath(280, 288), stroke: GOLD, 'stroke-opacity': 0.45 }),
      ...[...LETTERS].map((_, i) => svg('text', {
        x: C, y: C - 268 + 4.5, transform: `rotate(${round(i * STEP)} ${C} ${C})`,
        class: 'wheel-index', 'text-anchor': 'middle',
      }, String(i))));

    // The fixed outer ring: the plain alphabet.
    const outer = letterRing(211, 27, LETTERS, 'wheel-letter-outer');
    this.outerLetters = outer.nodes;
    const outerRing = svg('g', {},
      svg('circle', { cx: C, cy: C, r: 252, fill: url('night') }),
      svg('circle', { cx: C, cy: C, r: 246, fill: 'none', stroke: url('gold'), 'stroke-width': 6 }),
      svg('circle', { cx: C, cy: C, r: 236, fill: 'none', stroke: GOLD, 'stroke-opacity': 0.55, 'stroke-width': 1.2 }),
      svg('path', { d: dividerPath(188, 233), stroke: GOLD, 'stroke-opacity': 0.32, 'stroke-width': 1.4, 'stroke-linecap': 'round' }),
      outer.group);

    // The turning inner ring: the cipher alphabet.
    const inner = letterRing(158, 22, LETTERS, 'wheel-letter-inner');
    this.innerLetters = inner.nodes;
    this.ring = svg('g', { class: 'wheel-ring' },
      svg('g', { filter: url('shadow') }, svg('circle', { cx: C, cy: C, r: 184, fill: url('crimson') })),
      svg('circle', { cx: C, cy: C, r: 184, fill: 'none', stroke: url('gold'), 'stroke-width': 3.5 }),
      svg('path', { d: dividerPath(134, 180), stroke: '#f3c98b', 'stroke-opacity': 0.28, 'stroke-width': 1.4, 'stroke-linecap': 'round' }),
      inner.group);

    // The window at twelve o'clock shows where A goes; the beam follows whichever letter is lit.
    const sector = sectorPath(132, 236, -STEP / 2, STEP / 2);
    const keyWindow = svg('path', { d: sector, fill: HIGHLIGHT, 'fill-opacity': 0.16, stroke: url('gold'), 'stroke-width': 2, 'stroke-linejoin': 'round' });
    this.beam = svg('path', { d: sector, class: 'wheel-beam', visibility: 'hidden' });

    // The centre medallion: laurel wreath, coffee cup, numeral and ribbon, as on the logo.
    this.numeral = svg('text', { x: C, y: 282, 'font-size': 64, 'font-weight': 'bold', 'text-anchor': 'middle', fill: url('gold') });
    this.barTop = svg('rect', { y: 228, height: 4.5, rx: 1.5, fill: url('gold') });
    this.barBottom = svg('rect', { y: 288.5, height: 4.5, rx: 1.5, fill: url('gold') });
    this.ribbonText = svg('text', {
      x: C + 1.5, y: 340, 'font-size': 15, 'font-weight': 'bold', 'letter-spacing': 3,
      'text-anchor': 'middle', fill: HIGHLIGHT,
    }, ribbon);
    const medallion = svg('g', { 'aria-hidden': 'true' },
      svg('g', { filter: url('shadow') }, svg('circle', { cx: C, cy: C, r: 130, fill: url('medallion') })),
      svg('circle', { cx: C, cy: C, r: 130, fill: 'none', stroke: url('gold'), 'stroke-width': 3.5 }),
      svg('circle', { cx: C, cy: C, r: 121, fill: 'none', stroke: GOLD, 'stroke-opacity': 0.45, 'stroke-width': 1 }),
      laurelBranch(false, url('gold')),
      laurelBranch(true, url('gold')),
      svg('g', { filter: url('shadow') },
        svg('path', { d: 'M206 328H182l8 15-8 15h24zM306 328h24l-8 15 8 15h-24z', fill: '#5a1220', stroke: GOLD, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }),
        svg('path', { d: 'M196 350l10 8v-8zM316 350l-10 8v-8z', fill: '#33091a' }),
        svg('rect', { x: 196, y: 320, width: 120, height: 30, fill: url('crimson'), stroke: url('gold'), 'stroke-width': 1.6 })),
      this.ribbonText,
      svg('g', { fill: 'none', stroke: GOLD, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-opacity': 0.9 },
        svg('path', { d: 'M244 191c-4-4 4-7 0-11s4-7 0-10' }),
        svg('path', { d: 'M252 189c-4-4 4-7 0-11s4-7 0-10' }),
        svg('path', { d: 'M260 191c-4-4 4-7 0-11s4-7 0-10' })),
      svg('path', { d: 'M267 198h3.5a5.5 5.5 0 0 1 0 11h-5', fill: 'none', stroke: url('gold'), 'stroke-width': 3 }),
      svg('path', { d: 'M237 194h30v4c0 8-6 13-14 13h-2c-8 0-14-5-14-13z', fill: url('gold') }),
      svg('ellipse', { cx: 252, cy: 214, rx: 21, ry: 2.8, fill: url('gold') }),
      this.barTop, this.barBottom, this.numeral);

    this.svg.append(defs, rim, outerRing, this.ring, keyWindow, this.beam, medallion);
  }

  #render() {
    const shift = this.effectiveShift;
    const numeral = toRoman(shift);
    const ems = [...numeral].reduce((width, glyph) => width + GLYPH_WIDTHS[glyph], 0) + (numeral.length - 1) * 0.04;
    const size = Math.min(64, 116 / ems);
    const width = Math.max(84, Math.min(136, ems * size + 24));
    this.numeral.textContent = numeral;
    this.numeral.setAttribute('font-size', round(size));
    this.numeral.setAttribute('y', round(259 + size * 0.345));
    for (const bar of [this.barTop, this.barBottom]) {
      bar.setAttribute('x', round(C - width / 2));
      bar.setAttribute('width', round(width));
    }

    this.svg.setAttribute('aria-valuenow', shift);
    this.svg.setAttribute('aria-valuetext', `Shift ${this.#value}: A becomes ${LETTERS[shift]}`);
    this.innerLetters.forEach((node, i) => node.classList.toggle('is-key', i === shift));
    this.outerLetters[0].classList.add('is-key');
    this.#applyHighlight();
  }

  #applyHighlight() {
    for (const node of this.outerLetters) node.classList.remove('is-lit');
    for (const node of this.innerLetters) node.classList.remove('is-lit');
    if (this.#lit == null) {
      this.beam.setAttribute('visibility', 'hidden');
      return;
    }
    this.beam.setAttribute('visibility', 'visible');
    this.beam.setAttribute('transform', `rotate(${round(this.#lit * STEP)} ${C} ${C})`);
    this.outerLetters[this.#lit].classList.add('is-lit');
    this.innerLetters[mod(this.#lit + this.effectiveShift)].classList.add('is-lit');
  }

  #setRotation(degrees) {
    this.#rotation = degrees;
    this.ring.setAttribute('transform', `rotate(${round(degrees)} ${C} ${C})`);
  }

  #animateTo(target, duration) {
    cancelAnimationFrame(this.#frame);
    if (duration <= 0 || reducedMotion.matches) {
      this.#setRotation(target);
      return;
    }
    const from = this.#rotation;
    const started = performance.now();
    const ease = (t) => 1 - (1 - t) ** 3;
    const tick = (now) => {
      const t = Math.min(1, (now - started) / duration);
      this.#setRotation(from + (target - from) * ease(t));
      if (t < 1) this.#frame = requestAnimationFrame(tick);
    };
    this.#frame = requestAnimationFrame(tick);
  }

  /** A change made by the person, so it is reported through onChange. */
  #turnTo(value) {
    this.setShift(value, { duration: 260 });
    this.onChange(this.#value);
  }

  #pointer(event) {
    const box = this.svg.getBoundingClientRect();
    const dx = event.clientX - (box.left + box.width / 2);
    const dy = event.clientY - (box.top + box.height / 2);
    return {
      angle: (Math.atan2(dx, -dy) * 180) / Math.PI,
      radius: Math.hypot(dx, dy) * (592 / box.width),
    };
  }

  #bindEvents() {
    this.svg.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const { angle, radius } = this.#pointer(event);
      if (radius > 252) return;
      event.preventDefault();
      this.svg.focus({ preventScroll: true });
      this.svg.setPointerCapture(event.pointerId);
      cancelAnimationFrame(this.#frame);
      this.#drag = { angle, rotation: this.#rotation };
      this.svg.classList.add('is-dragging');
    });

    this.svg.addEventListener('pointermove', (event) => {
      if (!this.#drag) return;
      const { angle } = this.#pointer(event);
      const delta = ((angle - this.#drag.angle + 540) % 360) - 180;
      this.#drag.angle = angle;
      this.#drag.rotation += delta;
      this.#setRotation(this.#drag.rotation);
      const shift = mod(-Math.round(this.#drag.rotation / STEP));
      if (shift !== this.effectiveShift) {
        this.#value = shift;
        this.#render();
        this.onChange(shift);
      }
    });

    const release = () => {
      if (!this.#drag) return;
      const steps = Math.round(-this.#drag.rotation / STEP);
      this.#drag = null;
      this.svg.classList.remove('is-dragging');
      this.#animateTo(-steps * STEP, 180);
    };
    this.svg.addEventListener('pointerup', release);
    this.svg.addEventListener('pointercancel', release);

    this.svg.addEventListener('keydown', (event) => {
      const steps = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[event.key];
      if (steps) {
        event.preventDefault();
        this.#turnTo(this.#value + steps);
      } else if (event.key === 'Home') {
        event.preventDefault();
        this.#turnTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        this.#turnTo(25);
      }
    });

    // Scrolling turns the wheel only once it has focus, so it never hijacks page scrolling.
    this.svg.addEventListener('wheel', (event) => {
      if (document.activeElement !== this.svg) return;
      event.preventDefault();
      this.#scroll += event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      while (Math.abs(this.#scroll) >= 60) {
        const direction = Math.sign(this.#scroll);
        this.#scroll -= direction * 60;
        this.#turnTo(this.#value + direction);
      }
    }, { passive: false });
  }
}
