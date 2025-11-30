// Gmail Watch renewal function for Cloud Scheduler
const { authorize } = require('./auth');
const { setupGmailWatch } = require('./index');

/**
 * HTTP endpoint to renew Gmail watch
 * Called by Cloud Scheduler every week
 */
async function renewGmailWatch(req, res) {
  try {
    console.log('Starting Gmail watch renewal...');
    
    const auth = await authorize();
    const topicName = process.env.GMAIL_PUBSUB_TOPIC;
    
    if (!topicName) {
      throw new Error('GMAIL_PUBSUB_TOPIC environment variable not set');
    }
    
    const result = await setupGmailWatch(auth, topicName);
    
    console.log('Gmail watch renewed successfully');
    console.log('History ID:', result.historyId);
    console.log('Expiration:', new Date(parseInt(result.expiration)));
    
    res.json({
      success: true,
      message: 'Gmail watch renewed',
      historyId: result.historyId,
      expiration: new Date(parseInt(result.expiration))
    });
    
  } catch (error) {
    console.error('Failed to renew Gmail watch:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

module.exports = { renewGmailWatch };
