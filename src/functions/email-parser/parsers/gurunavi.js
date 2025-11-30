// Simple prototype parser for Gurunavi-style reservation emails
const {
  extractTime,
  extractGuests,
  extractAllergies,
  extractName,
  extractDate
} = require('../extract');

function parse(body) {
  const date = extractDate(body);
  const time = extractTime(body);
  const name = extractName(body);
  const guests = extractGuests(body);
  const allergies = extractAllergies(body) || '不明';

  return {
    reservationDate: date,
    reservationTime: time,
    customerName: name,
    numberOfGuests: guests,
    allergies,
    notes: null
  };
}

module.exports = { parse };
