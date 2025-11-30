// Google Sheets Writer for parsed reservations
// Writes reservation data to a Google Spreadsheet

const { google } = require('googleapis');

/**
 * Append a reservation row to Google Spreadsheet
 * @param {Object} reservation - Parsed reservation object
 * @param {string} spreadsheetId - Target Spreadsheet ID
 * @param {Object} auth - Authorized Google Auth client
 */
async function appendReservation(reservation, spreadsheetId, auth) {
  const sheets = google.sheets({ version: 'v4', auth });
  
  const values = [
    [
      reservation.reservationDate || '',
      reservation.reservationTime || '',
      reservation.customerName || '',
      reservation.numberOfGuests || '',
      reservation.allergies || '',
      reservation.notes || '',
      reservation.source || ''
    ]
  ];

  const resource = { values };

  try {
    const result = await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: '予約台帳!A:G',
      valueInputOption: 'USER_ENTERED',
      resource,
    });
    return result.data;
  } catch (err) {
    console.error('Sheets API error:', err.message);
    throw err;
  }
}

/**
 * Cloud Function entry point (HTTP)
 */
async function writeToSheet(req, res) {
  const { reservation, spreadsheetId } = req.body;
  
  if (!reservation || !spreadsheetId) {
    res.status(400).json({ error: 'reservation and spreadsheetId required' });
    return;
  }

  try {
    const { authorize } = require('./auth-sample');
    const auth = await authorize();
    const result = await appendReservation(reservation, spreadsheetId, auth);
    
    res.json({ 
      success: true, 
      message: 'Reservation appended',
      updatedCells: result.updates?.updatedCells || 0
    });
  } catch (err) {
    console.error('Error writing to sheet:', err);
    res.status(500).json({ error: err.message });
  }
}

module.exports = { appendReservation, writeToSheet };
