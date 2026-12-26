/**
 * Abstract Base SMS Provider Interface
 */
class SMSProvider {
  constructor(name = 'BaseSMSProvider') {
    this.name = name;
  }

  /**
   * Clean and normalize Indian mobile numbers to 10 digits or E.164 (+91...)
   * @param {string} phone
   * @returns {{ raw: string, digits10: string, e164: string }}
   */
  normalizePhone(phone) {
    const raw = String(phone || '').trim();
    const digitsOnly = raw.replace(/\D/g, '');
    const digits10 = digitsOnly.slice(-10);
    const e164 = `+91${digits10}`;
    return { raw, digits10, e164 };
  }

  /**
   * Send OTP via SMS
   * @param {string} phone 
   * @param {string} otp 
   * @param {object} options 
   * @returns {Promise<{ success: boolean, messageId?: string, provider: string, rawResponse?: any }>}
   */
  async sendOtp(phone, otp, options = {}) {
    throw new Error(`sendOtp method not implemented in ${this.name}`);
  }
}

module.exports = SMSProvider;
