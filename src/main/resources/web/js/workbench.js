// The workbench: turn the wheel, type a message, and watch every letter move.

import { api, engine, latestOnly } from './api.js';
import { CipherWheel, LETTERS, mod } from './wheel.js';
import { byId, confirmOn, copyText, debounce, h, letterIndex, plural, showError } from './dom.js';

const MAX_LETTER_CELLS = 600;

const MODES = {
  encrypt: { ribbon: 'ENCRYPT', input: 'Message to encrypt', output: 'Encrypted message', direction: 'forward' },
  decrypt: { ribbon: 'DECRYPT', input: 'Message to decrypt', output: 'Decrypted message', direction: 'back' },
};

export function createWorkbench() {
  const els = {
    wheel: byId('wb-wheel'),
    shift: byId('wb-shift'),
    minus: byId('wb-minus'),
    plus: byId('wb-plus'),
    presets: document.querySelectorAll('#view-workbench [data-shift]'),
    modes: document.querySelectorAll('#view-workbench [data-mode]'),
    input: byId('wb-input'),
    inputLabel: byId('wb-input-label'),
    output: byId('wb-output'),
    outputLabel: byId('wb-output-label'),
    copy: byId('wb-copy'),
    swap: byId('wb-swap'),
    error: byId('wb-error'),
    interlinear: byId('wb-interlinear'),
    summary: byId('wb-summary'),
    key: byId('wb-key'),
  };

  let mode = 'encrypt';
  let result = '';

  const wheel = new CipherWheel(els.wheel, {
    label: 'Cipher wheel: turn it to choose the shift',
    ribbon: MODES.encrypt.ribbon,
    onChange: (shift) => {
      showShift(shift);
      update();
    },
  });

  const transform = latestOnly((text, shift) => api[mode](text, shift));

  async function update() {
    const text = els.input.value;
    const shift = wheel.shift;
    renderKey(text);
    try {
      const response = await transform(text, shift);
      if (!response) return;
      showError(els.error, '');
      result = response.result;
      els.output.textContent = result;
      renderInterlinear(text, result);
      renderSummary(text, shift);
    } catch (error) {
      // Clear the old result, so it can't be mistaken for the answer to the new message.
      result = '';
      els.output.textContent = '';
      els.interlinear.replaceChildren();
      els.summary.textContent = '';
      showError(els.error, error.message);
    }
  }

  function showShift(shift) {
    if (document.activeElement !== els.shift) els.shift.value = String(shift);
  }

  function setShift(shift, options) {
    wheel.setShift(shift, options);
    showShift(shift);
    update();
  }

  function setMode(next) {
    mode = next;
    for (const button of els.modes) button.setAttribute('aria-checked', String(button.dataset.mode === mode));
    els.inputLabel.textContent = MODES[mode].input;
    els.outputLabel.textContent = MODES[mode].output;
    wheel.setRibbon(MODES[mode].ribbon);
    update();
  }

  /** Lights up the plain letter of a pair on the wheel. The outer ring is always the plain alphabet. */
  function lightPair(top, bottom) {
    const plain = mode === 'encrypt' ? top : bottom;
    wheel.highlight(plain < 0 ? null : plain);
  }

  function renderInterlinear(source, output) {
    const tops = Array.from(source).slice(0, MAX_LETTER_CELLS);
    const bottoms = Array.from(output);
    const fragment = document.createDocumentFragment();
    let word = null;

    tops.forEach((top, i) => {
      if (top === '\n') {
        fragment.append(h('span', { class: 'line-break' }));
        word = null;
      } else if (/\s/.test(top)) {
        word = null;
      } else {
        if (!word) {
          word = h('span', { class: 'word' });
          fragment.append(word);
        }
        const bottom = bottoms[i] ?? '';
        const topIndex = letterIndex(top);
        const bottomIndex = letterIndex(bottom);
        const isLetter = topIndex >= 0;
        const cell = h('span', { class: `cell${isLetter ? ' is-letter' : ''}` },
          h('span', { class: 'cell-top' }, top),
          h('span', { class: 'cell-bottom' }, bottom));
        if (isLetter) cell.addEventListener('pointerenter', () => lightPair(topIndex, bottomIndex));
        word.append(cell);
      }
    });

    if (Array.from(source).length > MAX_LETTER_CELLS) {
      fragment.append(h('span', { class: 'cell-note' }, `Showing the first ${MAX_LETTER_CELLS} characters.`));
    }
    els.interlinear.replaceChildren(fragment);
  }

  function renderSummary(text, shift) {
    if (!text.trim()) {
      els.summary.textContent = 'Type a message to see how each letter changes.';
      return;
    }
    const characters = Array.from(text);
    const letters = characters.filter((c) => letterIndex(c) >= 0).length;
    const others = characters.filter((c) => letterIndex(c) < 0 && !/\s/.test(c)).length;
    const effective = mod(shift);
    const sentences = [];
    if (shift !== effective) {
      sentences.push(`A shift of ${shift} works the same as ${effective}, because the alphabet wraps around every 26 letters.`);
    }
    if (effective === 0) {
      sentences.push('A shift of 0 leaves every letter where it is.');
    } else {
      sentences.push(`${plural(letters, 'letter')} moved ${MODES[mode].direction} ${plural(effective, 'place')}.`);
    }
    if (others > 0) {
      sentences.push(`${plural(others, 'other character')} left as ${others === 1 ? 'it is' : 'they are'}.`);
    }
    els.summary.textContent = sentences.join(' ');
  }

  function renderKey(text) {
    const shift = wheel.effectiveShift;
    const used = new Set();
    for (const character of text) {
      const index = letterIndex(character);
      if (index < 0) continue;
      // Highlight the plain letter: in decrypt mode the message is cipher text.
      used.add(mode === 'encrypt' ? index : mod(index - shift));
    }
    const cells = [...LETTERS].map((letter, i) => {
      const cell = h('span', { class: `key-cell${used.has(i) ? ' is-used' : ''}` },
        h('span', { class: 'key-plain' }, letter),
        h('span', { class: 'key-cipher' }, LETTERS[mod(i + shift)]));
      cell.addEventListener('pointerenter', () => wheel.highlight(i));
      return cell;
    });
    els.key.replaceChildren(...cells);
    els.key.setAttribute('role', 'img');
    els.key.setAttribute('aria-label',
      `Every letter moves ${plural(shift, 'place')} along the alphabet, so A becomes ${LETTERS[shift]} and Z becomes ${LETTERS[mod(25 + shift)]}.`);
  }

  // Shift controls.
  els.shift.addEventListener('input', () => {
    const typed = els.shift.value.trim();
    if (/^-?\d{1,9}$/.test(typed)) {
      wheel.setShift(Number(typed));
      update();
    }
  });
  els.shift.addEventListener('blur', () => {
    els.shift.value = String(wheel.shift);
  });
  els.shift.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      setShift(wheel.shift + (event.key === 'ArrowUp' ? 1 : -1));
      els.shift.value = String(wheel.shift);
    }
  });
  els.minus.addEventListener('click', () => setShift(wheel.shift - 1));
  els.plus.addEventListener('click', () => setShift(wheel.shift + 1));
  for (const preset of els.presets) {
    preset.addEventListener('click', () => {
      if (preset.dataset.shift === 'random') {
        const current = wheel.effectiveShift;
        let next;
        do next = 1 + Math.floor(Math.random() * 25); while (next === current);
        setShift(next, { duration: 700 });
      } else {
        setShift(Number(preset.dataset.shift), { duration: 700 });
      }
    });
  }

  // Message controls.
  for (const button of els.modes) button.addEventListener('click', () => setMode(button.dataset.mode));
  els.modes[0].parentElement.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const next = mode === 'encrypt' ? 'decrypt' : 'encrypt';
      setMode(next);
      [...els.modes].find((button) => button.dataset.mode === next).focus();
    }
  });
  els.input.addEventListener('input', debounce(update, 40));
  els.interlinear.addEventListener('pointerleave', () => wheel.highlight(null));
  els.key.addEventListener('pointerleave', () => wheel.highlight(null));
  els.copy.addEventListener('click', async () => {
    confirmOn(els.copy, (await copyText(result)) ? 'Copied' : 'Copy failed');
  });
  els.swap.addEventListener('click', () => {
    els.input.value = result;
    setMode(mode === 'encrypt' ? 'decrypt' : 'encrypt');
    els.input.focus();
  });

  // When the Java engine comes back after being unreachable, bring the result up to date.
  let wasOnline = true;
  engine.addEventListener('status', ({ detail }) => {
    if (detail.online && !wasOnline) update();
    wasOnline = detail.online;
  });

  // The opening moment: the inner ring turns from A to Caesar's own shift of three.
  els.shift.value = '3';
  wheel.setShift(3, { duration: 1600 });
  update();

  return {
    /** Opens a message in the workbench, for example from the code breaker. */
    load({ mode: nextMode, text, shift }) {
      els.input.value = text;
      wheel.setShift(shift, { duration: 900 });
      showShift(shift);
      setMode(nextMode);
    },
    activate() {},
  };
}
