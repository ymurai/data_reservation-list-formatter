// OAuth 2.0 authentication for Gmail API
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

// OAuth2 configuration
const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify'
];

const TOKEN_PATH = process.env.GMAIL_TOKEN_PATH || './gmail-token.json';
const CREDENTIALS_PATH = process.env.GMAIL_CREDENTIALS_PATH || './gmail-credentials.json';

/**
 * Create OAuth2 client from credentials
 */
function createOAuth2Client() {
  if (!fs.existsSync(CREDENTIALS_PATH)) {
    throw new Error(`Credentials file not found: ${CREDENTIALS_PATH}`);
  }

  const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf-8'));
  const { client_id, client_secret, redirect_uris } = credentials.installed || credentials.web;

  const oAuth2Client = new google.auth.OAuth2(
    client_id,
    client_secret,
    redirect_uris[0]
  );

  return oAuth2Client;
}

/**
 * Get authorization URL for user consent
 */
function getAuthUrl() {
  const oAuth2Client = createOAuth2Client();
  
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
  });

  return authUrl;
}

/**
 * Exchange authorization code for access token
 */
async function getTokenFromCode(code) {
  const oAuth2Client = createOAuth2Client();
  
  const { tokens } = await oAuth2Client.getToken(code);
  oAuth2Client.setCredentials(tokens);
  
  // Save token for future use
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens));
  console.log('Token saved to', TOKEN_PATH);
  
  return tokens;
}

/**
 * Load saved token and create authorized client
 */
async function authorize() {
  const oAuth2Client = createOAuth2Client();
  
  if (!fs.existsSync(TOKEN_PATH)) {
    throw new Error(
      `Token file not found. Please run the authorization flow first.\n` +
      `Get authorization URL with: node auth.js --get-url\n` +
      `Then exchange code with: node auth.js --code YOUR_CODE`
    );
  }

  const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf-8'));
  oAuth2Client.setCredentials(token);
  
  // Refresh token if needed
  if (token.expiry_date && token.expiry_date < Date.now()) {
    console.log('Token expired, refreshing...');
    const { credentials } = await oAuth2Client.refreshAccessToken();
    oAuth2Client.setCredentials(credentials);
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(credentials));
  }
  
  return oAuth2Client;
}

/**
 * CLI usage for initial setup
 */
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--get-url')) {
    // Generate authorization URL
    console.log('Authorization URL:');
    console.log(getAuthUrl());
    console.log('\nVisit this URL, authorize the app, and copy the authorization code.');
    console.log('Then run: node auth.js --code YOUR_CODE');
    
  } else if (args.includes('--code')) {
    // Exchange code for token
    const codeIndex = args.indexOf('--code');
    const code = args[codeIndex + 1];
    
    if (!code) {
      console.error('Error: Authorization code required');
      process.exit(1);
    }
    
    getTokenFromCode(code)
      .then(() => {
        console.log('✅ Authorization successful! Token saved.');
      })
      .catch(err => {
        console.error('❌ Authorization failed:', err.message);
        process.exit(1);
      });
      
  } else if (args.includes('--test')) {
    // Test authorization
    authorize()
      .then(auth => {
        console.log('✅ Authorization test successful!');
        return google.gmail({ version: 'v1', auth }).users.getProfile({ userId: 'me' });
      })
      .then(profile => {
        console.log('Gmail account:', profile.data.emailAddress);
      })
      .catch(err => {
        console.error('❌ Authorization test failed:', err.message);
        process.exit(1);
      });
      
  } else {
    console.log('Gmail OAuth 2.0 Authorization');
    console.log('');
    console.log('Usage:');
    console.log('  node auth.js --get-url          Get authorization URL');
    console.log('  node auth.js --code CODE        Exchange authorization code for token');
    console.log('  node auth.js --test             Test saved authorization');
  }
}

module.exports = {
  createOAuth2Client,
  getAuthUrl,
  getTokenFromCode,
  authorize
};
