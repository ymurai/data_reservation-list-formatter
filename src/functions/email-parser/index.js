// Minimal prototype for reservation email parsing Cloud Function style & local usage
const fs = require('fs');
const path = require('path');
const tabelogParser = require('./parsers/tabelog');
const gurunaviParser = require('./parsers/gurunavi');
const { normalizeText } = require('./normalize');

// Dispatcher by heuristic (later: from email headers)
function detectSource(body) {
  if (/食べログ/i.test(body)) return 'tabelog';
  if (/ぐるなび|gurunavi/i.test(body)) return 'gurunavi';
  return 'unknown';
}

function parse(body) {
  const normalized = normalizeText(body);
  const source = detectSource(normalized);
  let reservation = null;
  if (source === 'tabelog') {
    reservation = tabelogParser.parse(normalized);
  } else if (source === 'gurunavi') {
    reservation = gurunaviParser.parse(normalized);
  } else {
    reservation = {
      reservationDate: null,
      reservationTime: null,
      customerName: null,
      numberOfGuests: null,
      allergies: null,
      raw: normalized
    };
  }
  return { source, reservation };
}

// Local CLI usage: node index.js path/to/email.txt
if (require.main === module) {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node index.js <email-file>');
    process.exit(1);
  }
  const content = fs.readFileSync(path.resolve(file), 'utf-8');
  const result = parse(content);
  console.log(JSON.stringify(result, null, 2));
}

// Cloud Function HTTP entry (prototype)
// exports.parseEmail = (req, res) => {
//   const body = req.body && req.body.emailBody;
//   if (!body) {
//     res.status(400).json({ error: 'emailBody required' });
//     return;
//   }
//   const result = parse(body);
//   res.json(result);
// };

module.exports = { parse };
