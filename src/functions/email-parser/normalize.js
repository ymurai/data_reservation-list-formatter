// Text normalization utilities: width, colons, spaces, line endings
function normalizeText(input) {
  if (typeof input !== 'string') return '';
  let s = input;
  // Remove BOM
  s = s.replace(/^\uFEFF/, '');
  // Unicode normalization (compatibility)
  try {
    s = s.normalize('NFKC');
  } catch (_) {
    // ignore on environments without normalize
  }
  // Convert ideographic space to normal space
  s = s.replace(/\u3000/g, ' ');
  // Unify colons (in case NFKC didn't)
  s = s.replace(/[：]/g, ':');
  // Normalize line endings
  s = s.replace(/\r\n?/g, '\n');
  // Trim each line and collapse internal spaces
  s = s
    .split('\n')
    .map((line) => line.trim().replace(/[\t ]+/g, ' '))
    .join('\n');
  return s;
}

module.exports = { normalizeText };
