// Google Sheets API authentication sample
// This demonstrates how to authenticate with service account

const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

/**
 * Create authenticated client from service account JSON
 */
function authorize() {
  const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './credentials.json';
  
  if (!fs.existsSync(credentialsPath)) {
    throw new Error(`Credentials file not found: ${credentialsPath}`);
  }

  const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf-8'));
  
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: [
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/gmail.readonly'
    ],
  });

  return auth.getClient();
}

/**
 * Test authentication by reading spreadsheet metadata
 */
async function testAuth() {
  const spreadsheetId = process.env.SPREADSHEET_ID;
  
  if (!spreadsheetId) {
    throw new Error('SPREADSHEET_ID environment variable not set');
  }

  try {
    const authClient = await authorize();
    const sheets = google.sheets({ version: 'v4', auth: authClient });
    
    const response = await sheets.spreadsheets.get({
      spreadsheetId,
    });
    
    console.log('✅ Authentication successful!');
    console.log(`Spreadsheet title: ${response.data.properties.title}`);
    console.log(`Sheets: ${response.data.sheets.map(s => s.properties.title).join(', ')}`);
    
  } catch (error) {
    console.error('❌ Authentication failed:', error.message);
    throw error;
  }
}

module.exports = { authorize, testAuth };

// CLI usage
if (require.main === module) {
  testAuth().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
