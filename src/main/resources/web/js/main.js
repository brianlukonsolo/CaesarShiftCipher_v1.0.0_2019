// Starts the app: the three tools, the tabs between them, and the Java engine status lamp.

import { engine, health } from './api.js';
import { createWorkbench } from './workbench.js';
import { createCodeBreaker } from './code-breaker.js';
import { createChallenge } from './challenge.js';

const workbench = createWorkbench();
const views = {
  workbench,
  'code-breaker': createCodeBreaker({
    openInWorkbench: ({ text, shift }) => {
      workbench.load({ mode: 'decrypt', text, shift });
      select('workbench');
    },
  }),
  challenge: createChallenge(),
};

const tabs = [...document.querySelectorAll('[role="tab"]')];
let current = null;

function select(name, { focus = false } = {}) {
  const view = views[name] ? name : 'workbench';
  // A new tool starts at the top of the page, not wherever the last one was scrolled to.
  if (current && current !== view) window.scrollTo(0, 0);
  current = view;
  for (const tab of tabs) {
    const active = tab.dataset.view === view;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    if (active && focus) tab.focus();
  }
  if (location.hash !== `#${view}`) history.replaceState(null, '', `#${view}`);
  views[view].activate();
}

for (const tab of tabs) {
  tab.addEventListener('click', () => select(tab.dataset.view));
  tab.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(tab);
    const target = {
      ArrowRight: tabs[(index + 1) % tabs.length],
      ArrowLeft: tabs[(index - 1 + tabs.length) % tabs.length],
      Home: tabs[0],
      End: tabs[tabs.length - 1],
    }[event.key];
    if (target) {
      event.preventDefault();
      select(target.dataset.view, { focus: true });
    }
  });
}
window.addEventListener('hashchange', () => select(location.hash.slice(1)));
document.querySelector('.brand').addEventListener('click', (event) => {
  event.preventDefault();
  select('workbench');
});

select(location.hash.slice(1));

// The lamp in the header shows whether the Java engine is reachable, and which Java runs it.
const status = document.getElementById('engine-status');
const statusText = status.querySelector('.engine-text');
engine.addEventListener('status', ({ detail }) => {
  status.classList.toggle('is-online', detail.online);
  status.classList.toggle('is-offline', !detail.online);
  statusText.textContent = detail.online
    ? `Running on Java ${detail.java}`
    : 'Java engine offline';
});
health().catch(() => {});
setInterval(() => health().catch(() => {}), 15000);
