const https = require('https');
const SMSProvider = require('./SMSProvider');

class Fast2SMSProvider extends SMSProvider {
  constructor(apiKey) {
    super('Fast2SMS');
    this.apiKey = apiKey || process.env.FAST2SMS_API_KEY;
  }

  async sendOtp(phone, otp, options = {}) {
    if (!this.apiKey) {
      throw new Error('Fast2SMS API Key is missing. Set FAST2SMS_API_KEY in .env');
    }

    const { digits10, e164 } = this.normalizePhone(phone);
    if (!digits10 || digits10.length !== 10) {
      throw new Error('Valid 10-digit Indian phone number required for Fast2SMS');
    }

    // Try route: 'otp' first, fallback to route: 'q'
    return new Promise((resolve) => {
      const payloadOtp = JSON.stringify({
        route: 'otp',
        variables_values: String(otp),
        numbers: digits10
      });

      const optOtp = {
        hostname: 'www.fast2sms.com',
        path: '/dev/bulkV2',
        method: 'POST',
        headers: {
          'authorization': this.apiKey,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payloadOtp)
        }
      };

      const req = https.request(optOtp, (res) => {
        let responseBody = '';
        res.on('data', chunk => { responseBody += chunk; });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(responseBody);
            if (parsed.return === true || parsed.status_code === 200) {
              console.log(`✅ [Fast2SMS] Successfully dispatched OTP to ${digits10}:`, parsed.message || parsed.request_id);
              return resolve({
                success: true,
                provider: 'Fast2SMS',
                messageId: parsed.request_id || parsed.message_id || 'fast2sms_sent',
                rawResponse: parsed
              });
            }

            console.warn(`⚠️ [Fast2SMS Route 'otp' Notice]:`, parsed.message);

            // Attempt Quick SMS route ('q')
            const payloadQ = JSON.stringify({
              route: 'q',
              message: `Your GECON-WeFix verification OTP is: ${otp}. Valid for 5 minutes.`,
              language: 'english',
              flash: 0,
              numbers: digits10
            });

            const optQ = {
              hostname: 'www.fast2sms.com',
              path: '/dev/bulkV2',
              method: 'POST',
              headers: {
                'authorization': this.apiKey,
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payloadQ)
              }
            };

            const reqQ = https.request(optQ, (resQ) => {
              let qBody = '';
              resQ.on('data', c => { qBody += c; });
              resQ.on('end', () => {
                try {
                  const qParsed = JSON.parse(qBody);
                  if (qParsed.return === true || qParsed.status_code === 200) {
                    console.log(`✅ [Fast2SMS Quick Route] Successfully dispatched OTP to ${digits10}`);
                    return resolve({
                      success: true,
                      provider: 'Fast2SMS (Quick Route)',
                      messageId: qParsed.request_id || 'fast2sms_q_sent',
                      rawResponse: qParsed
                    });
                  }
                  console.error(`❌ [Fast2SMS Gateway Error]:`, qParsed);
                  return resolve({
                    success: false,
                    provider: 'Fast2SMS',
                    error: qParsed.message || parsed.message || 'Fast2SMS dispatch failed',
                    rawResponse: qParsed,
                    mockOtp: otp // Provide fallback code in error payload so user workflow is never blocked
                  });
                } catch (e) {
                  return resolve({
                    success: false,
                    provider: 'Fast2SMS',
                    error: 'Error communicating with Fast2SMS',
                    mockOtp: otp
                  });
                }
              });
            });

            reqQ.on('error', (e) => {
              resolve({ success: false, provider: 'Fast2SMS', error: e.message, mockOtp: otp });
            });

            reqQ.write(payloadQ);
            reqQ.end();

          } catch (err) {
            resolve({
              success: false,
              provider: 'Fast2SMS',
              error: 'Invalid response from Fast2SMS',
              mockOtp: otp
            });
          }
        });
      });

      req.on('error', (err) => {
        resolve({
          success: false,
          provider: 'Fast2SMS',
          error: err.message,
          mockOtp: otp
        });
      });

      req.write(payloadOtp);
      req.end();
    });
  }
}

module.exports = Fast2SMSProvider;
