const https = require('https');
const SMSProvider = require('./SMSProvider');

class TwilioProvider extends SMSProvider {
  constructor(accountSid, authToken, fromNumber) {
    super('Twilio');
    this.accountSid = accountSid || process.env.TWILIO_ACCOUNT_SID;
    this.authToken = authToken || process.env.TWILIO_AUTH_TOKEN;
    this.fromNumber = fromNumber || process.env.TWILIO_PHONE_NUMBER;
  }

  async sendOtp(phone, otp, options = {}) {
    if (!this.accountSid || !this.authToken || !this.fromNumber) {
      throw new Error('Twilio credentials missing. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env');
    }

    const { e164 } = this.normalizePhone(phone);
    const body = `Your GECON-WeFix verification OTP is: ${otp}. Valid for 5 minutes. Do not share this code.`;

    const postData = new URLSearchParams({
      To: e164,
      From: this.fromNumber,
      Body: body
    }).toString();

    const authHeader = 'Basic ' + Buffer.from(`${this.accountSid}:${this.authToken}`).toString('base64');

    return new Promise((resolve, reject) => {
      const reqOptions = {
        hostname: 'api.twilio.com',
        path: `/2010-04-01/Accounts/${this.accountSid}/Messages.json`,
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = https.request(reqOptions, (res) => {
        let responseBody = '';
        res.on('data', chunk => { responseBody += chunk; });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(responseBody);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              console.log(`✅ [Twilio] Successfully dispatched OTP to ${e164}: SID=${parsed.sid}`);
              resolve({
                success: true,
                provider: 'Twilio',
                messageId: parsed.sid,
                rawResponse: parsed
              });
            } else {
              console.error(`❌ [Twilio Gateway Error]:`, parsed);
              resolve({
                success: false,
                provider: 'Twilio',
                error: parsed.message || 'Twilio dispatch failed',
                rawResponse: parsed
              });
            }
          } catch (err) {
            console.error('❌ [Twilio Parse Error]:', responseBody);
            resolve({
              success: false,
              provider: 'Twilio',
              error: 'Invalid response from Twilio Gateway',
              rawResponse: responseBody
            });
          }
        });
      });

      req.on('error', (err) => {
        console.error('❌ [Twilio Network Error]:', err.message);
        reject(err);
      });

      req.write(postData);
      req.end();
    });
  }
}

module.exports = TwilioProvider;
