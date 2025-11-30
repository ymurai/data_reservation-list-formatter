// Safe logger that redacts PII before output
const { redactPII, redactObject } = require('./pii');

function mapArgs(args) {
  return args.map((a) => {
    if (typeof a === 'string') return redactPII(a);
    if (typeof a === 'object') return redactObject(a);
    return a;
  });
}

const safeLog = {
  info: (...args) => console.log(...mapArgs(args)),
  warn: (...args) => console.warn(...mapArgs(args)),
  error: (...args) => console.error(...mapArgs(args)),
};

module.exports = { safeLog };
