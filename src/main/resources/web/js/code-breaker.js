// The code breaker: frequency analysis of all 26 shifts, done by the Java engine.

import { api, engine, latestOnly } from './api.js';
import { LETTERS, mod, svg, toRoman } from './wheel.js';
import { byId, debounce, h, plural, showError } from './dom.js';

// Plain-text examples. "Try an example" encrypts one with a random shift, using the Java engine.
const EXAMPLES = [
  'All Gaul is divided into three parts, one of which the Belgae inhabit, the Aquitani another, '
    + 'those who in their own language are called Celts, in ours Gauls, the third.',
  'Friends, Romans, countrymen, lend me your ears; I come to bury Caesar, not to praise him. '
    + 'The evil that men do lives after them; the good is oft interred with their bones.',
  'Meet me at the north gate of the camp at midnight. Bring three horses and tell no one about the plan.',
];

const CONFIDENCE = {
  strong: 'Strong match: this reads far more like English than any other shift.',
  likely: 'Likely match: the next best shift is not far behind, so check that the reading makes sense.',
  uncertain: 'Uncertain: several shifts look alike. A longer message gives a clearer answer.',
  'too-short': 'Too short to be sure: frequency analysis needs a dozen letters or more.',
};

const RANKING_PREVIEW_ROWS = 8;

export function createCodeBreaker({ openInWorkbench }) {
  const els = {
    input: byId('cb-input'),
    example: byId('cb-example'),
    clear: byId('cb-clear'),
    error: byId('cb-error'),
    verdict: byId('cb-verdict'),
    chart: byId('cb-chart'),
    profileLabel: byId('cb-profile-label'),
    ranking: byId('cb-ranking'),
    rankingBody: document.querySelector('#cb-ranking tbody'),
    rankingEmpty: byId('cb-ranking-empty'),
    showAll: byId('cb-show-all'),
  };

  let analysis = null;
  let selected = 0;
  let showAll = false;
  let nextExample = 0;
  let english = null;

  const analyse = latestOnly((text) => api.analyse(text));

  async function run() {
    const text = els.input.value;
    if (!text.trim()) {
      analysis = null;
      render();
      return;
    }
    try {
      const response = await analyse(text);
      if (!response) return;
      showError(els.error, '');
      analysis = response;
      english = response.englishPercentages;
      selected = response.bestShift;
      render();
    } catch (error) {
      analysis = null;
      render();
      showError(els.error, error.message);
    }
  }

  function select(shift) {
    selected = shift;
    render();
  }

  function render() {
    renderVerdict();
    renderChart();
    renderRanking();
  }

  function renderVerdict() {
    if (!analysis) {
      els.verdict.replaceChildren(
        h('h2', { class: 'plate-title' }, 'Most likely key'),
        h('p', { class: 'verdict-empty' },
          'Paste a message, or try an example. The Java engine scores every shift by how closely its letters match English.'));
      return;
    }
    const rank = analysis.candidates.findIndex((c) => c.shift === selected);
    const candidate = analysis.candidates[rank];
    const isBest = selected === analysis.bestShift;
    const reading = candidate.preview + (candidate.truncated ? '…' : '');

    els.verdict.replaceChildren(
      h('h2', { class: 'plate-title' }, isBest ? 'Most likely key' : 'The shift you picked'),
      h('p', { class: 'verdict-shift' },
        h('span', { class: 'verdict-roman' }, toRoman(selected)),
        h('span', { class: 'verdict-number' }, `shift ${selected}`)),
      h('blockquote', { class: 'verdict-reading' }, reading),
      h('p', { class: 'verdict-confidence' },
        isBest ? CONFIDENCE[analysis.confidence] : `Number ${rank + 1} of 26 for closeness to English.`),
      h('div', { class: 'button-row' },
        h('button', {
          type: 'button',
          class: 'btn btn-primary',
          onclick: () => openInWorkbench({ text: els.input.value, shift: selected }),
        }, 'Open in workbench'),
        isBest ? null : h('button', {
          type: 'button', class: 'btn btn-quiet', onclick: () => select(analysis.bestShift),
        }, 'Back to the best guess')),
    );
  }

  // The chart is drawn at the size it's shown, so its labels stay readable on a phone.
  let chartWidth = 0;

  function renderChart() {
    const width = Math.max(300, Math.round(els.chart.clientWidth) || 960);
    chartWidth = width;
    const compact = width < 560;
    const height = compact ? 220 : Math.min(300, Math.round(width * 0.3));
    const left = compact ? 34 : 42;
    const right = 4;
    const top = 12;
    const bottom = 30;
    const slot = (width - left - right) / 26;
    const barWidth = Math.min(18, slot * 0.62);
    const total = analysis?.letterTotal ?? 0;
    const counts = analysis?.letterCounts ?? new Array(26).fill(0);
    const observed = counts.map((count) => (total ? (count * 100) / total : 0));
    const shift = analysis ? selected : 0;
    const profile = english ? [...LETTERS].map((_, c) => english[mod(c - shift)]) : null;
    const highest = Math.max(15, ...observed, ...(profile ?? []));
    const yMax = Math.ceil(highest / 5) * 5;
    const y = (value) => top + (height - top - bottom) * (1 - value / yMax);
    const centre = (c) => left + c * slot + slot / 2;

    const chart = svg('svg', {
      viewBox: `0 0 ${width} ${height}`,
      class: compact ? 'chart-svg is-compact' : 'chart-svg',
      role: 'img',
      'aria-label': analysis
        ? `Bar chart of how often each letter appears in the message, compared with typical English shifted by ${shift}.`
        : 'Chart of how often each letter appears in typical English.',
    });
    chart.append(svg('defs', {},
      svg('linearGradient', { id: 'cb-bar', x1: 0, y1: 0, x2: 0, y2: 1 },
        svg('stop', { offset: 0, 'stop-color': '#fbe3a0' }),
        svg('stop', { offset: 1, 'stop-color': '#9c6a24' }))));

    for (let value = 0; value <= yMax; value += 5) {
      chart.append(
        svg('line', { x1: left, x2: width - right, y1: y(value), y2: y(value), class: value === 0 ? 'chart-axis' : 'chart-grid' }),
        svg('text', { x: left - 8, y: y(value) + 4, class: 'chart-scale', 'text-anchor': 'end' }, `${value}%`));
    }

    [...LETTERS].forEach((letter, c) => {
      const x = centre(c);
      const bar = svg('rect', {
        x: x - barWidth / 2, y: y(observed[c]), width: barWidth, height: Math.max(0, y(0) - y(observed[c])),
        rx: 2, fill: 'url(#cb-bar)', class: 'chart-bar',
      }, svg('title', {}, `${letter}: ${plural(counts[c], 'time')} (${observed[c].toFixed(1)}% of letters)`));
      chart.append(bar, svg('text', { x, y: height - 10, class: 'chart-letter', 'text-anchor': 'middle' }, letter));
    });

    if (profile) {
      const points = profile.map((value, c) => `${centre(c).toFixed(1)},${y(value).toFixed(1)}`).join(' ');
      chart.append(svg('polyline', { points, class: 'chart-profile' }));
      profile.forEach((value, c) => {
        chart.append(svg('circle', { cx: centre(c), cy: y(value), r: 3.2, class: 'chart-profile-point' },
          svg('title', {}, `In English, ${LETTERS[mod(c - shift)]} makes up ${value.toFixed(1)}% of letters`)));
      });
    }

    els.chart.replaceChildren(chart);
    els.profileLabel.textContent = analysis && shift !== 0 ? `Typical English, shifted by ${shift}` : 'Typical English';
  }

  function renderRanking() {
    if (!analysis) {
      els.ranking.hidden = true;
      els.showAll.hidden = true;
      els.rankingEmpty.hidden = false;
      return;
    }
    const best = analysis.candidates[0].chiSquared;
    const rows = (showAll ? analysis.candidates : analysis.candidates.slice(0, RANKING_PREVIEW_ROWS)).map((candidate) => {
      const fit = Math.round(((best + 1) / (candidate.chiSquared + 1)) * 100);
      const isSelected = candidate.shift === selected;
      const row = h('tr', {
        class: [candidate.shift === analysis.bestShift ? 'is-best' : '', isSelected ? 'is-selected' : ''].join(' ').trim() || null,
      },
      h('th', { scope: 'row' },
        h('button', { type: 'button', class: 'shift-pick', 'aria-pressed': String(isSelected), onclick: () => select(candidate.shift) },
          h('span', { class: 'shift-roman' }, toRoman(candidate.shift)),
          h('span', { class: 'shift-number' }, `shift ${candidate.shift}`))),
      h('td', { class: 'ranking-reading' }, h('span', {}, candidate.preview)),
      h('td', { class: 'fit-cell' },
        h('span', { class: 'fit', role: 'img', 'aria-label': `${fit}% as close to English as the best shift` },
          h('span', { class: 'fit-bar' }))));
      row.querySelector('.fit-bar').style.width = `${fit}%`;
      row.addEventListener('click', (event) => {
        if (!event.target.closest('button')) select(candidate.shift);
      });
      return row;
    });
    els.rankingBody.replaceChildren(...rows);
    els.ranking.hidden = false;
    els.rankingEmpty.hidden = true;
    els.showAll.hidden = false;
    els.showAll.textContent = showAll ? `Show the top ${RANKING_PREVIEW_ROWS} only` : 'Show all 26 shifts';
  }

  async function loadExample() {
    const plainText = EXAMPLES[nextExample];
    nextExample = (nextExample + 1) % EXAMPLES.length;
    const shift = 1 + Math.floor(Math.random() * 25);
    try {
      const { result } = await api.encrypt(plainText, shift);
      els.input.value = result;
      run();
    } catch (error) {
      showError(els.error, error.message);
    }
  }

  new ResizeObserver(() => {
    const width = Math.round(els.chart.clientWidth);
    if (width > 0 && Math.abs(width - chartWidth) > 2) renderChart();
  }).observe(els.chart);

  let wasOnline = true;
  engine.addEventListener('status', ({ detail }) => {
    if (detail.online && !wasOnline && els.input.value.trim()) run();
    wasOnline = detail.online;
  });

  els.input.addEventListener('input', debounce(run, 220));
  els.example.addEventListener('click', loadExample);
  els.clear.addEventListener('click', () => {
    els.input.value = '';
    els.input.focus();
    run();
  });
  els.showAll.addEventListener('click', () => {
    showAll = !showAll;
    renderRanking();
  });

  render();

  return {
    async activate() {
      if (!english) {
        // Fetch the English profile once, so the empty chart can show it.
        try {
          english = (await api.analyse('')).englishPercentages;
          if (!analysis) renderChart();
        } catch {
          // The engine status in the header already explains the problem.
        }
      }
    },
  };
}
