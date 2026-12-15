(function () {
'use strict';

// Strict comma-delimited records. Quoted cells may span physical lines.
function parseCSV(text) {
  const rows = [];
  let row = [], value = '', quoted = false, closed = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i <= source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (c === undefined) throw new SyntaxError('Unclosed quote');
      if (c !== '"') value += c;
      else if (source[i + 1] === '"') { value += '"'; i++; }
      else { quoted = false; closed = true; }
      continue;
    }
    if (c === ',' || c === '\r' || c === '\n' || c === undefined) {
      if (row.length || value || closed || c === ',') row.push(value);
      value = '';
      closed = false;
      if (c !== ',') {
        if (row.length) rows.push(row);
        row = [];
        if (c === '\r' && source[i+1] === '\n') i++;
      }
    } else if (closed) throw new SyntaxError('Unexpected text after quote');
    else if (c === '"') {
      if (value) throw new SyntaxError('Unexpected quote');
      quoted = true;
    } else value += c;
  }
  const headers = (rows.shift() || []).map(h => h.trim());
  if (!headers.length || headers.includes('') || new Set(headers).size !== headers.length)
    throw new SyntaxError('Missing or duplicate CSV headers');
  return rows.map((cells, i) => {
    if (cells.length !== headers.length) throw new SyntaxError('CSV width at record ' + (i+1));
    return Object.fromEntries(headers.map((key,j) => [key, cells[j]]));
  });
}
if (typeof module !== 'undefined') module.exports = { parseCSV };
else globalThis.SocialMetrics.parseCSV = parseCSV;
})();
