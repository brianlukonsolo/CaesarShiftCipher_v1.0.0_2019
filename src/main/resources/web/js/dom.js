// Small helpers for building the page safely. Text is always set as text, never as HTML.

export const byId = (id) => document.getElementById(id);

/** Creates an HTML element. Attributes starting with "on" become event listeners. */
export function h(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  node.append(...children.flat().filter((child) => child != null && child !== false));
  return node;
}

export function debounce(fn, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/** The letter's place in the alphabet (A = 0), or -1 if it isn't an English letter. */
export function letterIndex(character) {
  const code = character.charCodeAt(0);
  if (code >= 65 && code <= 90) return code - 65;
  if (code >= 97 && code <= 122) return code - 97;
  return -1;
}

export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** Copies text, falling back to the older API where the clipboard API isn't allowed. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const scratch = h('textarea', { class: 'visually-hidden', 'aria-hidden': 'true' });
    scratch.value = text;
    document.body.append(scratch);
    scratch.select();
    const copied = document.execCommand('copy');
    scratch.remove();
    return copied;
  }
}

/** Briefly changes a button's label to confirm an action, then puts it back. */
export function confirmOn(button, message, duration = 1600) {
  if (!button.dataset.label) button.dataset.label = button.textContent;
  button.textContent = message;
  clearTimeout(Number(button.dataset.timer));
  button.dataset.timer = String(setTimeout(() => {
    button.textContent = button.dataset.label;
  }, duration));
}

/** Shows an error message in an element, or hides it when message is empty. */
export function showError(element, message) {
  element.textContent = message || '';
  element.hidden = !message;
}
