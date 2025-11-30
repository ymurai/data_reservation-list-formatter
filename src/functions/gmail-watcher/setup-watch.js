// Script to setup Gmail Push notifications
const { authorize } = require('./auth');
const { setupGmailWatch, stopGmailWatch } = require('./index');

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  try {
    console.log('Authorizing...');
    const auth = await authorize();
    
    if (command === 'stop') {
      // Stop watch
      await stopGmailWatch(auth);
      console.log('✅ Gmail watch stopped');
      
    } else {
      // Setup watch (default)
      const topicName = process.env.GMAIL_PUBSUB_TOPIC;
      
      if (!topicName) {
        console.error('❌ Error: GMAIL_PUBSUB_TOPIC environment variable not set');
        console.log('Set it in .env file or export:');
        console.log('export GMAIL_PUBSUB_TOPIC=projects/YOUR_PROJECT_ID/topics/gmail-notifications');
        process.exit(1);
      }
      
      console.log(`Setting up Gmail watch with topic: ${topicName}`);
      const result = await setupGmailWatch(auth, topicName);
      
      console.log('✅ Gmail watch setup successful');
      console.log('History ID:', result.historyId);
      console.log('Expiration:', new Date(parseInt(result.expiration)));
      console.log('');
      console.log('⚠️  Note: Watch expires in 7 days. Set up Cloud Scheduler to renew automatically.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();
