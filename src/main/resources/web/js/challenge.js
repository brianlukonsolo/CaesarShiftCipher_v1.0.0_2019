// The challenge: decode intercepted Roman messages against the clock.
// The Java engine picks the message and checks the answer; the browser only keeps the score.

import { api, engine, latestOnly } from './api.js';
import { CipherWheel, LETTERS, laurelBranch, mod, svg, toRoman } from './wheel.js';
import { byId, h, letterIndex, plural } from './dom.js';

const BEST_SCORE_KEY = 'caesar-shift-cipher.best-score';
const HINT_COST = 25;
const WRONG_GUESS_COST = 10;

/** A laurel wreath, drawn exactly as on the logo: the reward for a decoded message. */
function laurelIcon(earned) {
  return svg('svg', { viewBox: '140 140 232 232', class: `laurel-icon${earned ? ' is-earned' : ''}`, 'aria-hidden': 'true' },
    laurelBranch(false, 'currentColor'),
    laurelBranch(true, 'currentColor'));
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function createChallenge() {
  const els = {
    wheel: byId('ch-wheel'),
    shift: byId('ch-shift'),
    minus: byId('ch-minus'),
    plus: byId('ch-plus'),
    score: byId('ch-score'),
    streak: byId('ch-streak'),
    best: byId('ch-best'),
    time: byId('ch-time'),
    cipher: byId('ch-cipher'),
    reading: byId('ch-reading'),
    check: byId('ch-check'),
    hint: byId('ch-hint'),
    reveal: byId('ch-reveal'),
    next: byId('ch-next'),
    feedback: byId('ch-feedback'),
  };

  const state = {
    challenge: null,
    finished: false,
    hintUsed: false,
    wrongGuesses: 0,
    startedAt: 0,
    score: 0,
    streak: 0,
    best: Number(localStorage.getItem(BEST_SCORE_KEY)) || 0,
  };
  let timer = 0;
  let started = false;

  const wheel = new CipherWheel(els.wheel, {
    label: 'Cipher wheel: turn it until the message makes sense',
    ribbon: 'DECODE',
    onChange: (shift) => onTurn(shift),
  });

  const decode = latestOnly((text, shift) => api.decrypt(text, shift));

  async function onTurn(shift) {
    els.shift.textContent = String(mod(shift));
    if (!state.challenge || state.finished) return;
    try {
      const response = await decode(state.challenge.cipherText, shift);
      if (response) els.reading.textContent = response.result;
    } catch (error) {
      say('miss', error.message);
    }
  }

  function turn(shift) {
    wheel.setShift(shift, { duration: 260 });
    onTurn(wheel.shift);
  }

  function elapsedSeconds() {
    return Math.floor((performance.now() - state.startedAt) / 1000);
  }

  function tick() {
    els.time.textContent = formatTime(elapsedSeconds());
  }

  function renderScores() {
    els.score.textContent = String(state.score);
    els.streak.textContent = String(state.streak);
    els.best.textContent = String(state.best);
  }

  /** Shows a message in the feedback panel. Kind is success, miss or info. */
  function say(kind, ...content) {
    els.feedback.hidden = false;
    els.feedback.className = `feedback is-${kind}`;
    els.feedback.replaceChildren(...content);
  }

  function setPlaying(playing) {
    els.check.hidden = !playing;
    els.hint.hidden = !playing;
    els.reveal.hidden = !playing;
    els.next.hidden = playing;
    els.hint.disabled = state.hintUsed;
    els.hint.textContent = state.hintUsed ? 'Hint used' : `Get a hint (costs ${HINT_COST})`;
  }

  async function newChallenge() {
    clearInterval(timer);
    els.feedback.hidden = true;
    els.check.disabled = true;
    try {
      const challenge = await api.challenge(state.challenge?.id);
      Object.assign(state, { challenge, finished: false, hintUsed: false, wrongGuesses: 0, startedAt: performance.now() });
      els.cipher.textContent = challenge.cipherText;
      els.reading.textContent = challenge.cipherText;
      els.shift.textContent = '0';
      wheel.setShift(0, { duration: 500 });
      setPlaying(true);
      els.check.disabled = false;
      tick();
      timer = setInterval(tick, 1000);
    } catch (error) {
      say('miss', error.message);
    }
  }

  async function check() {
    if (!state.challenge || state.finished) return;
    try {
      const { correct, plainText, source } = await api.check(state.challenge.id, state.challenge.cipherText, wheel.shift);
      if (correct) {
        win(plainText, source);
      } else {
        state.wrongGuesses += 1;
        say('miss', h('p', {}, 'Not quite. That reading isn\'t the original message, so keep turning the wheel.'));
        els.feedback.classList.remove('shake');
        void els.feedback.offsetWidth;
        els.feedback.classList.add('shake');
      }
    } catch (error) {
      say('miss', h('p', {}, error.message));
    }
  }

  function win(plainText, source) {
    clearInterval(timer);
    const seconds = elapsedSeconds();
    const penalties = (state.hintUsed ? HINT_COST : 0) + state.wrongGuesses * WRONG_GUESS_COST;
    const speedBonus = Math.max(0, 50 - Math.max(0, seconds - 10));
    const points = Math.max(10, 100 - penalties) + speedBonus;
    const laurels = points >= 120 ? 3 : points >= 80 ? 2 : 1;

    state.finished = true;
    state.score += points;
    state.streak += 1;
    if (state.score > state.best) {
      state.best = state.score;
      localStorage.setItem(BEST_SCORE_KEY, String(state.best));
    }
    renderScores();
    els.reading.textContent = plainText;

    const details = [`Decoded in ${plural(seconds, 'second')}`];
    if (state.hintUsed) details.push('with a hint');
    if (state.wrongGuesses) details.push(`after ${plural(state.wrongGuesses, 'wrong guess', 'wrong guesses')}`);
    say('success',
      h('div', { class: 'laurels', role: 'img', 'aria-label': `${laurels} of 3 laurels` },
        laurelIcon(true), laurelIcon(laurels >= 2), laurelIcon(laurels >= 3)),
      h('p', { class: 'feedback-title' }, `+${points} points`),
      h('p', {}, `${details.join(', ')}. The key was shift ${mod(wheel.shift)} (${toRoman(wheel.shift)}).`),
      h('blockquote', { class: 'feedback-quote' }, plainText, h('cite', {}, source)));
    setPlaying(false);
    els.next.focus();
  }

  async function hint() {
    if (!state.challenge || state.finished || state.hintUsed) return;
    try {
      const { cipherLetter, plainLetter } = await api.hint(state.challenge.id, state.challenge.cipherText);
      state.hintUsed = true;
      setPlaying(true);
      say('info',
        h('p', {}, `The message starts with the letter ${plainLetter}. Code breakers call a known piece like this a crib. `
          + `Turn the wheel until ${cipherLetter} on the inner ring sits under ${plainLetter} on the outer ring.`));
    } catch (error) {
      say('miss', h('p', {}, error.message));
    }
  }

  async function reveal() {
    if (!state.challenge || state.finished) return;
    try {
      const { plainText, source, shift } = await api.reveal(state.challenge.id, state.challenge.cipherText);
      clearInterval(timer);
      state.finished = true;
      state.streak = 0;
      renderScores();
      wheel.setShift(shift, { duration: 900 });
      els.shift.textContent = String(shift);
      els.reading.textContent = plainText;
      say('info',
        h('p', {}, `The key was shift ${shift} (${toRoman(shift)}). No points this time, and your streak starts again.`),
        h('blockquote', { class: 'feedback-quote' }, plainText, h('cite', {}, source)));
      setPlaying(false);
      els.next.focus();
    } catch (error) {
      say('miss', h('p', {}, error.message));
    }
  }

  els.minus.addEventListener('click', () => turn(wheel.shift - 1));
  els.plus.addEventListener('click', () => turn(wheel.shift + 1));
  els.check.addEventListener('click', check);
  els.hint.addEventListener('click', hint);
  els.reveal.addEventListener('click', reveal);
  els.next.addEventListener('click', newChallenge);
  wheel.svg.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (state.finished) newChallenge();
      else check();
    }
  });

  // If the first message couldn't be fetched because the engine was unreachable, fetch it on reconnect.
  engine.addEventListener('status', ({ detail }) => {
    if (detail.online && started && !state.challenge) newChallenge();
  });

  renderScores();

  return {
    activate() {
      if (!started) {
        started = true;
        newChallenge();
      }
    },
  };
}

