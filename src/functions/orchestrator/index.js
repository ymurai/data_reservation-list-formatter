// Orchestrator: Coordinates email-parser and sheets-writer
// This function receives Pub/Sub messages from Gmail and orchestrates the flow

const { authorize: authorizeGmail } = require('./gmail-watcher/auth');
const { getEmailContent, isReservationEmail, listEmails } = require('./gmail-watcher/index');
const { parse } = require('./email-parser/index');
const { authorize: authorizeSheets } = require('./sheets-writer/auth-sample');
const { appendReservation } = require('./sheets-writer/index');

/**
 * Main orchestration function
 * Triggered by Pub/Sub when new email arrives
 */
async function processReservationEmail(event, context) {
  const pubsubMessage = event.data 
    ? Buffer.from(event.data, 'base64').toString() 
    : '{}';
  
  const notification = JSON.parse(pubsubMessage);
  console.log('Processing Gmail notification:', notification);
  
  try {
    // 1. Authorize Gmail API
    const gmailAuth = await authorizeGmail();
    console.log('Gmail authorized');
    
    // 2. Get recent unread emails from reservation sites
    const messages = await listEmails(
      gmailAuth, 
      'from:tabelog.com OR from:gurunavi.jp is:unread',
      5
    );
    
    console.log(`Found ${messages.length} unread reservation emails`);
    
    // 3. Authorize Sheets API
    const sheetsAuth = await authorizeSheets();
    const spreadsheetId = process.env.SPREADSHEET_ID;
    
    if (!spreadsheetId) {
      throw new Error('SPREADSHEET_ID environment variable not set');
    }
    
    // 4. Process each message
    let processedCount = 0;
    
    for (const message of messages) {
      try {
        // Get email content
        const email = await getEmailContent(gmailAuth, message.id);
        console.log(`Processing email: ${email.subject}`);
        
        // Check if it's a reservation email
        if (!isReservationEmail(email)) {
          console.log('Not a reservation email, skipping');
          continue;
        }
        
        // Parse email body
        const parsed = parse(email.body);
        
        if (!parsed.reservation) {
          console.log('Failed to parse reservation data');
          continue;
        }
        
        console.log('Parsed reservation:', parsed);
        
        // Write to Spreadsheet
        await appendReservation(parsed.reservation, spreadsheetId, sheetsAuth);
        console.log('✅ Reservation appended to Spreadsheet');
        
        processedCount++;
        
        // TODO: Mark email as read
        // await markAsRead(gmailAuth, message.id);
        
      } catch (error) {
        console.error(`Error processing message ${message.id}:`, error.message);
        // Continue processing other messages
      }
    }
    
    console.log(`Processed ${processedCount} reservations`);
    
    return {
      success: true,
      processed: processedCount
    };
    
  } catch (error) {
    console.error('Error in orchestration:', error);
    throw error;
  }
}

/**
 * HTTP endpoint for manual trigger
 */
async function processReservationEmailHTTP(req, res) {
  try {
    const result = await processReservationEmail({ data: null }, {});
    res.json(result);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  processReservationEmail,
  processReservationEmailHTTP
};
