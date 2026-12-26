// Global test environment setup
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_wefix_2026';
process.env.SMS_PROVIDER = 'mock';
process.env.MONGODB_TEST_URI = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/wefix_test_db';
process.env.RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder';
process.env.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'test_razorpay_secret_placeholder';

// Fix for Jest VM realm client metadata handshake in MongoDB driver
try {
  const clientMetaModule = require('mongodb/lib/cmap/handshake/client_metadata');
  if (clientMetaModule && clientMetaModule.makeClientMetadata) {
    const origMakeClientMetadata = clientMetaModule.makeClientMetadata;
    clientMetaModule.makeClientMetadata = async function(...args) {
      const res = await origMakeClientMetadata.apply(this, args).catch(() => ({}));
      return {
        ...res,
        driver: (res && res.driver && Object.keys(res.driver).length > 0) ? res.driver : { name: 'nodejs', version: '7.6.0' },
        os: (res && res.os && Object.keys(res.os).length > 0) ? res.os : { name: process.platform, type: 'Windows_NT', architecture: process.arch },
        platform: (res && res.platform) ? res.platform : `Node.js ${process.version}`
      };
    };
  }
} catch (e) {
  console.warn('MongoDB client metadata patch notice:', e.message);
}

const { connectDB, disconnectDB } = require('../src/config/db');

beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await disconnectDB();
});
