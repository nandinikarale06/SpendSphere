/**
 * fix_backticks.js
 * Reads generate_pdf.js, finds all backtick-wrapped words INSIDE the HTML template literal
 * (i.e., not the template literal delimiters themselves or JS template expressions like ${...}),
 * and replaces them with <code>...</code> so Node.js doesn't choke on them.
 */
const fs = require('fs');
const filePath = __dirname + '/generate_pdf.js';
let src = fs.readFileSync(filePath, 'utf8');

// The HTML content is between the opening backtick on line 23 and the closing backtick on line ~1080.
// We need to replace inline `word` patterns that are NOT ${...} template expressions.
// Strategy: replace every `...` that is NOT a JS expression with <code>...</code>
// We do this only inside the htmlContent string (between the outer backtick delimiters).

// Find the start and end of the template literal
const startMarker = 'const htmlContent = `';
const startIdx = src.indexOf(startMarker) + startMarker.length;

// Find the closing backtick (the one on its own line before the semicolon)
// It appears as:\n`;\n
const endMarker = '\n`;\n';
const endIdx = src.indexOf(endMarker, startIdx);

if (startIdx === -1 || endIdx === -1) {
  console.error('Could not locate template literal boundaries!');
  process.exit(1);
}

const before = src.substring(0, startIdx);
let htmlPart = src.substring(startIdx, endIdx);
const after = src.substring(endIdx);

// Replace inline backtick code spans: `something` -> <code>something</code>
// But NOT template expressions like ${...}
// Regex: backtick followed by non-backtick chars (no newlines), followed by backtick
// Negative lookbehind/ahead for $ to avoid template expressions (they start with ${)
let replacements = 0;
htmlPart = htmlPart.replace(/`([^`\n${}]{1,80})`/g, (match, inner) => {
  replacements++;
  return `<code>${inner}</code>`;
});

console.log(`Replaced ${replacements} inline backtick spans with <code> tags.`);

const fixed = before + htmlPart + after;
fs.writeFileSync(filePath, fixed, 'utf8');
console.log('Done! generate_pdf.js has been fixed.');
