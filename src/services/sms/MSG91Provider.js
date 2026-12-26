const https = require('https');
const SMSProvider = require('./SMSProvider');

class MSG91Provider extends SMSProvider {
  constructor(authKey, templateId) {
    super('MSG91');
    this.authKey = authKey || process.env.MSG91_AUTH_KEY;
    this.templateId = templateId || process.env.MSG91_TEMPLATE_ID;
  }

  async sendOtp(phone, otp, options = {}) {
    if (!this.authKey) {
      throw new Error('MSG91 Auth Key is missing. Set MSG91_AUTH_KEY in .env');
    }

    const { digits10 } = this.normalizePhone(phone);
    if (!digits10 || digits10.length !== 10) {
      throw new Error('Valid 10-digit Indian phone number required for MSG91');
    }

    const formattedMobile = `91${digits10}`;
    const templateId = this.templateId || options.templateId || '';

    return new Promise((resolve, reject) => {
      const queryParams = new URLSearchParams({
        authkey: this.authKey,
        mobile: formattedMobile,
        otp: String(otp),
        otp_expiry: '5'
      });
      if (templateId) queryParams.append('template_id', templateId);

      const pathUrl = `/api/v5/otp?${queryParams.toString()}`;

      const reqOptions = {
        hostname: 'control.msg91.com',
        path: pathUrl,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authkey': this.authKey
        }
      };

      const req = https.request(reqOptions, (res) => {
        let responseBody = '';
        res.on('data', chunk => { responseBody += chunk; });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(responseBody);
            if (parsed.type === 'success' || res.statusCode === 200) {
              console.log(`✅ [MSG91] Successfully dispatched OTP to ${formattedMobile}:`, parsed.message);
              resolve({
                success: true,
                provider: 'MSG91',
                messageId: parsed.request_id || parsed.message,
                rawResponse: parsed
              });
            } else {
              console.error(`❌ [MSG91 Gateway Error]:`, parsed);
              resolve({
                success: false,
                provider: 'MSG91',
                error: parsed.message || 'MSG91 dispatch failed',
                rawResponse: parsed
              });
            }
          } catch (err) {
            console.error('❌ [MSG91 Parse Error]:', responseBody);
            resolve({
              success: false,
              provider: 'MSG91',
              error: 'Invalid response from MSG91 Gateway',
              rawResponse: responseBody
            });
          }
        });
      });

      req.on('error', (err) => {
        console.error('❌ [MSG91 Network Error]:', err.message);
        reject(err);
      });

      req.end();
    });
  }
}

module.exports = MSG91Provider;
