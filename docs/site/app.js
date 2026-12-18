(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const normalise = shift => ((shift % 26) + 26) % 26;

  function transform(text, shift) {
    const offset = normalise(shift);
    return Array.from(text, character => {
      const code = character.charCodeAt(0);
      const base = code >= 65 && code <= 90 ? 65 : code >= 97 && code <= 122 ? 97 : null;
      return base === null ? character : String.fromCharCode(base + (code - base + offset) % 26);
    }).join('');
  }

  function update() {
    const raw = $('#shift').value;
    const shift = Number(raw);
    const valid = raw.trim() !== '' && Number.isInteger(shift) && shift >= -2147483648 && shift <= 2147483647;
    $('#shift').setAttribute('aria-invalid', String(!valid));
    $('#input-status').classList.toggle('error', !valid);
    $('#copy').disabled = !valid;
    $('#swap').disabled = !valid;
    if (!valid) {
      $('#input-status').textContent = 'Use a whole number between −2147483648 and 2147483647.';
      $('#result').textContent = 'Choose a valid shift to continue.';
      $('#operation').textContent = 'WAITING FOR A VALID KEY';
      return;
    }
    const decrypt = $('#mode').value === 'decrypt';
    const effective = normalise(decrypt ? -shift : shift);
    $('#result').textContent = transform($('#message').value, effective);
    $('#letter-count').textContent = `${Array.from($('#message').value).length} CHARACTERS`;
    $('#input-status').textContent = `Effective key: ${normalise(shift)} of 26. Case and non-letter characters are preserved.`;
    $('#operation').textContent = `${decrypt ? 'DECRYPT' : 'ENCRYPT'} / ${effective === 0 ? '0' : '+' + effective}`;
    const mapping = document.createDocumentFragment();
    for (const letter of alphabet) {
      const pair = document.createElement('div');
      pair.className = 'letter-pair';
      const plain = document.createElement('span');
      plain.textContent = letter;
      const shifted = document.createElement('strong');
      shifted.textContent = transform(letter, effective);
      pair.append(plain, shifted);
      mapping.append(pair);
    }
    $('#alphabet').replaceChildren(mapping);
    const readings = document.createDocumentFragment();
    for (let key = 0; key < 26; key++) {
      const row = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = String(key).padStart(2, '0');
      const reading = document.createElement('code');
      reading.textContent = transform($('#message').value, -key) || '(empty message)';
      row.append(label, reading);
      readings.append(row);
    }
    $('#all-shifts').replaceChildren(readings);
  }

  for (const id of ['message', 'shift', 'mode']) $('#' + id).addEventListener('input', update);
  document.querySelectorAll('[data-sample]').forEach(button => button.addEventListener('click', () => {
    $('#message').value = button.dataset.sample;
    update();
  }));
  $('#rot13').addEventListener('click', () => { $('#shift').value = 13; update(); });
  $('#swap').addEventListener('click', () => {
    $('#message').value = $('#result').textContent;
    $('#mode').value = $('#mode').value === 'encrypt' ? 'decrypt' : 'encrypt';
    update();
  });
  $('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#result').textContent);
      $('#copy').textContent = 'Copied ✓';
    } catch {
      $('#copy').textContent = 'Select result to copy';
    }
    setTimeout(() => { $('#copy').textContent = 'Copy result ⧉'; }, 2000);
  });
  update();
})();
