// Shared extraction utilities for reservation email parsing

// Label normalization mapping: various synonyms -> canonical key
const LABEL_SYNONYMS = {
  name: ['お名前', '予約者', 'ご予約者', 'お名前様', '名前', 'Name'],
  time: ['日時', 'ご予約日時', '予約日時', '時間', '来店時間', 'Time'],
  guests: ['人数', 'ご人数', '来店人数', 'Guests'],
  allergies: ['アレルギー', 'アレルギー情報', 'Allergies'],
  notes: ['備考', 'ご要望', '要望', 'Notes', 'その他']
};

// Build reverse map: synonym -> canonical
const LABEL_MAP = {};
for (const [canonical, syns] of Object.entries(LABEL_SYNONYMS)) {
  for (const s of syns) {
    LABEL_MAP[s.toLowerCase()] = canonical;
  }
}

// Extract field by label synonyms
function extractField(text, canonicalKey) {
  const syns = LABEL_SYNONYMS[canonicalKey] || [];
  for (const label of syns) {
    // Try with colon delimiter
    const re = new RegExp(`${label}[:：]\\s*([^\\n]+)`, 'i');
    const m = text.match(re);
    if (m) return m[1].trim();
  }
  return null;
}

function matchFirst(regex, text) {
  const m = text.match(regex);
  return m ? m[1].trim() : null;
}

function extractTime(text) {
  // First try label-based extraction
  const labeled = extractField(text, 'time');
  if (labeled) {
    // extract HH:MM or H時MM from labeled value
    const m = labeled.match(/([01]?\d|2[0-3]):[0-5]\d|([01]?\d|2[0-3])時[0-5]?\d?分?/);
    if (m) {
      const raw = m[0];
      if (/時/.test(raw)) {
        const h = raw.match(/([01]?\d|2[0-3])時/)[1];
        const minMatch = raw.match(/([0-5]\d)分/);
        const minutes = minMatch ? minMatch[1] : '00';
        return `${h.padStart(2,'0')}:${minutes}`;
      }
      return raw;
    }
  }
  // Fallback: global match
  const m = text.match(/([01]?\d|2[0-3]):[0-5]\d|([01]?\d|2[0-3])時[0-5]?\d?分?/);
  if (!m) return null;
  const raw = m[0];
  if (/時/.test(raw)) {
    const h = raw.match(/([01]?\d|2[0-3])時/)[1];
    const minMatch = raw.match(/([0-5]\d)分/);
    const minutes = minMatch ? minMatch[1] : '00';
    return `${h.padStart(2,'0')}:${minutes}`;
  }
  return raw;
}

function extractGuests(text) {
  const labeled = extractField(text, 'guests');
  if (labeled) {
    const m = labeled.match(/(\d{1,2})/);
    if (m) return parseInt(m[1], 10);
  }
  // Fallback: global
  const m = text.match(/(\d{1,2})\s*名/);
  return m ? parseInt(m[1], 10) : null;
}

function extractAllergies(text) {
  const labeled = extractField(text, 'allergies');
  if (labeled) {
    if (/なし|特になし|無し/.test(labeled)) return 'なし';
    return labeled;
  }
  // Fallback: also check notes field
  const notes = extractField(text, 'notes');
  if (notes && /アレルギー/i.test(notes)) return notes;
  return null;
}

function extractName(text) {
  const labeled = extractField(text, 'name');
  if (labeled) return labeled.trim();
  // Fallback: line containing 様
  const m = text.match(/^.*?([^\s\n]{1,20}様).*$/m);
  if (m) return m[1].trim();
  return null;
}

function extractDate(text) {
  // Try label-based first
  const labeled = extractField(text, 'time');
  let target = labeled || text;
  
  // Pattern: YYYY年MM月DD日 or YYYY-MM-DD or YYYY/MM/DD
  const patterns = [
    /(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/,
    /(\d{4})-(\d{1,2})-(\d{1,2})/,
    /(\d{4})\/(\d{1,2})\/(\d{1,2})/
  ];
  
  for (const re of patterns) {
    const m = target.match(re);
    if (m) {
      const year = m[1];
      const month = m[2].padStart(2, '0');
      const day = m[3].padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
  
  return null;
}

module.exports = { matchFirst, extractField, extractTime, extractGuests, extractAllergies, extractName, extractDate };
