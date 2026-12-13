// Progressive enhancement only. Every page is complete without this file:
// it adds project filters and a "copy email" button, nothing else.
(() => {
  'use strict';

  /* ---------- Project filters ---------- */
  const bar = document.querySelector('[data-filters]');
  const grid = document.querySelector('[data-project-grid]');
  const status = document.querySelector('[data-filter-status]');

  if (bar && grid) {
    const cards = Array.from(grid.querySelectorAll('[data-cats]'));
    const buttons = Array.from(bar.querySelectorAll('button[data-filter]'));

    const apply = (filter, button) => {
      let shown = 0;
      for (const card of cards) {
        const match = filter === 'all' || card.dataset.cats.split(' ').includes(filter);
        card.hidden = !match;
        if (match) shown += 1;
      }
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
      if (status) {
        const scope = filter === 'all' ? '' : ` in ${button.dataset.label}`;
        status.textContent = `Showing ${shown} of ${cards.length} projects${scope}.`;
      }
    };

    bar.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-filter]');
      if (button) apply(button.dataset.filter, button);
    });
    bar.hidden = false;
  }

  /* ---------- Copy email ---------- */
  if (navigator.clipboard && window.isSecureContext) {
    for (const button of document.querySelectorAll('[data-copy]')) {
      const label = button.querySelector('[data-copy-label]');
      const original = label ? label.textContent : '';
      let timer;
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(button.dataset.copy);
          if (label) label.textContent = 'Copied!';
        } catch {
          if (label) label.textContent = 'Copy failed. Select it below.';
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (label) label.textContent = original;
        }, 2000);
      });
      button.hidden = false;
    }
  }
})();
