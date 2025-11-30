// Gmail API integration for watching reservation emails
// This Cloud Function is triggered by Gmail Push notifications via Pub/Sub

const { google } = require('googleapis');
const { PubSub } = require('@google-cloud/pubsub');

/**
 * Setup Gmail Push notifications
 * This should be called once during initial setup or periodically (every 7 days)
 */
async function setupGmailWatch(auth, topicName) {
  const gmail = google.gmail({ version: 'v1', auth });
  
  const watchRequest = {
    userId: 'me',
    requestBody: {
      topicName: topicName,
      labelIds: ['INBOX'],
      labelFilterAction: 'include'
    }
  };

  try {
    const response = await gmail.users.watch(watchRequest);
    console.log('Gmail watch setup successful:', response.data);
    return response.data;
  } catch (error) {
    console.error('Failed to setup Gmail watch:', error.message);
    throw error;
  }
}

/**
 * Stop Gmail Push notifications
 */
async function stopGmailWatch(auth) {
  const gmail = google.gmail({ version: 'v1', auth });
  
  try {
    await gmail.users.stop({ userId: 'me' });
    console.log('Gmail watch stopped');
  } catch (error) {
    console.error('Failed to stop Gmail watch:', error.message);
    throw error;
  }
}

/**
 * Fetch email content by message ID
 */
async function getEmailContent(auth, messageId) {
  const gmail = google.gmail({ version: 'v1', auth });
  
  try {
    const message = await gmail.users.messages.get({
      userId: 'me',
      id: messageId,
      format: 'full'
    });
    
    const headers = message.data.payload.headers;
    const subject = headers.find(h => h.name === 'Subject')?.value || '';
    const from = headers.find(h => h.name === 'From')?.value || '';
    const date = headers.find(h => h.name === 'Date')?.value || '';
    
    // Extract body text
    let body = '';
    if (message.data.payload.body.data) {
      body = Buffer.from(message.data.payload.body.data, 'base64').toString('utf-8');
    } else if (message.data.payload.parts) {
      // Handle multipart messages
      for (const part of message.data.payload.parts) {
        if (part.mimeType === 'text/plain' && part.body.data) {
          body += Buffer.from(part.body.data, 'base64').toString('utf-8');
        }
      }
    }
    
    return {
      id: messageId,
      subject,
      from,
      date,
      body
    };
  } catch (error) {
    console.error('Failed to fetch email:', error.message);
    throw error;
  }
}

/**
 * List emails matching query
 */
async function listEmails(auth, query = '', maxResults = 10) {
  const gmail = google.gmail({ version: 'v1', auth });
  
  try {
    const response = await gmail.users.messages.list({
      userId: 'me',
      q: query,
      maxResults: maxResults
    });
    
    return response.data.messages || [];
  } catch (error) {
    console.error('Failed to list emails:', error.message);
    throw error;
  }
}

/**
 * Check if email is from a reservation site
 */
function isReservationEmail(emailData) {
  const { subject, from, body } = emailData;
  
  // Check for tabelog
  if (/食べログ|tabelog/i.test(from) || /食べログ.*予約/i.test(subject) || /食べログ/i.test(body)) {
    return true;
  }
  
  // Check for gurunavi
  if (/ぐるなび|gurunavi/i.test(from) || /ぐるなび.*予約/i.test(subject) || /ぐるなび/i.test(body)) {
    return true;
  }
  
  return false;
}

/**
 * Cloud Function entry point for Pub/Sub trigger
 * Triggered when Gmail sends a push notification
 */
async function processGmailNotification(event, context) {
  const pubsubMessage = event.data 
    ? Buffer.from(event.data, 'base64').toString() 
    : '{}';
  
  const notification = JSON.parse(pubsubMessage);
  console.log('Received Gmail notification:', notification);
  
  // Gmail notification contains emailAddress and historyId
  // We need to fetch new messages since last historyId
  
  try {
    // TODO: Get auth from OAuth or service account
    // const auth = await getAuth();
    
    // For now, log the notification
    console.log('Email notification received, historyId:', notification.historyId);
    
    // Fetch recent reservation emails
    // const messages = await listEmails(auth, 'from:tabelog OR from:gurunavi is:unread');
    
    // Process each message
    // for (const message of messages) {
    //   const email = await getEmailContent(auth, message.id);
    //   if (isReservationEmail(email)) {
    //     // Call email-parser function
    //     // Call sheets-writer function
    //   }
    // }
    
    return { success: true };
  } catch (error) {
    console.error('Error processing Gmail notification:', error);
    throw error;
  }
}

/**
 * HTTP endpoint to manually trigger email processing
 */
async function processEmailsHTTP(req, res) {
  try {
    const { query, maxResults } = req.query;
    
    // TODO: Get auth from OAuth
    // const auth = await getAuth();
    
    // const messages = await listEmails(auth, query || 'from:tabelog OR from:gurunavi', maxResults || 10);
    
    res.json({ 
      success: true,
      message: 'Email processing triggered (stub)',
      // count: messages.length 
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  setupGmailWatch,
  stopGmailWatch,
  getEmailContent,
  listEmails,
  isReservationEmail,
  processGmailNotification,
  processEmailsHTTP
};
