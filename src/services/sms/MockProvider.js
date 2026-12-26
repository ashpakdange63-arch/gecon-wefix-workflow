const SMSProvider = require('./SMSProvider');

class MockProvider extends SMSProvider {
  constructor() {
    super('MockSMS');
  }

  async sendOtp(phone, otp, options = {}) {
    const { digits10, e164 } = this.normalizePhone(phone);
    const purpose = options.purpose || 'Verification';

    console.log('\n======================================================');
    console.log('📲 [MOCK SMS GATEWAY] Real SMS Simulation Service');
    console.log('======================================================');
    console.log(`📱 Recipient Phone : ${e164} (${digits10})`);
    console.log(`🔑 Live OTP Code   : >>> ${otp} <<<`);
    console.log(`📋 Purpose         : ${purpose}`);
    console.log(`⏱️  Validity        : 5 Minutes`);
    console.log('======================================================\n');

    return {
      success: true,
      provider: 'MockSMS',
      messageId: `mock_msg_${Date.now()}`,
      mockOtp: otp,
      message: `Mock OTP ${otp} dispatched for ${e164}`
    };
  }
}

module.exports = MockProvider;
