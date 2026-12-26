const MockProvider = require('./MockProvider');
const Fast2SMSProvider = require('./Fast2SMSProvider');
const MSG91Provider = require('./MSG91Provider');
const TwilioProvider = require('./TwilioProvider');

class SMSServiceFactory {
  constructor() {
    this.provider = null;
  }

  getProvider() {
    const providerName = (process.env.SMS_PROVIDER || '').toLowerCase().trim();
    
    // Auto-detect based on env variables if SMS_PROVIDER not explicitly forced to 'mock'
    if (providerName === 'fast2sms' || (!providerName && process.env.FAST2SMS_API_KEY)) {
      return new Fast2SMSProvider();
    }
    if (providerName === 'msg91' || (!providerName && process.env.MSG91_AUTH_KEY)) {
      return new MSG91Provider();
    }
    if (providerName === 'twilio' || (!providerName && process.env.TWILIO_ACCOUNT_SID)) {
      return new TwilioProvider();
    }

    // Default to Mock for safe, cost-free local testing
    return new MockProvider();
  }

  async sendOtp(phone, otp, options = {}) {
    const provider = this.getProvider();
    console.log(`📡 [SMS Service] Dispatching OTP via Provider: ${provider.name}`);
    return await provider.sendOtp(phone, otp, options);
  }
}

module.exports = new SMSServiceFactory();
