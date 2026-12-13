// Tiny, safe HTML templating.
//
//   html`<p>${userText}</p>`   -> userText is escaped
//   html`<div>${raw(svg)}</div>` -> trusted markup passes through
//
// Every interpolation is escaped unless it is already SafeHtml (the result of
// another html`` call or raw()). Arrays are flattened, and null/false/undefined
// render as nothing, so conditionals and .map() read naturally.

export class SafeHtml {
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

/** Mark a string as trusted markup. Only use for markup this codebase generates. */
export function raw(value) {
  return new SafeHtml(String(value));
}

function renderValue(value) {
  if (value === null || value === undefined || value === false) return '';
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(renderValue).join('');
  return esc(value);
}

export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) {
    out += renderValue(values[i]) + strings[i + 1];
  }
  return new SafeHtml(out);
}

/** JSON for a <script type="application/ld+json"> block, safe against </script> breakouts. */
export function jsonForScript(data) {
  return raw(
    JSON.stringify(data)
      .replaceAll('<', '\\u003c')
      .replaceAll('>', '\\u003e')
      .replaceAll('&', '\\u0026')
      .replaceAll('\u2028', '\\u2028')
      .replaceAll('\u2029', '\\u2029'),
  );
}
