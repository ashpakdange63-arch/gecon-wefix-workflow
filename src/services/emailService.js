const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initTransporter();
  }

  initTransporter() {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const user = process.env.SMTP_USER || process.env.EMAIL_USER || process.env.GMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD;
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass }
      });
      console.log(`📧 [Email Service] Initialized with custom SMTP host: ${host}:${port}`);
    } else if (user && pass) {
      // Common webmail preset (e.g. Gmail)
      this.transporter = nodemailer.createTransport({
        service: process.env.SMTP_SERVICE || 'gmail',
        auth: { user, pass }
      });
      console.log(`📧 [Email Service] Initialized with email service for user: ${user}`);
    } else {
      // Local development transporter
      this.transporter = null;
      console.log(`ℹ️ [Email Service] No SMTP credentials in .env. Running in Development/Preview Mode with terminal & client delivery.`);
    }
  }

  async sendOtp(email, otp, options = {}) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const purpose = options.purpose || 'Verification';
    const role = options.role || 'User';
    const configuredSender = process.env.EMAIL_USER || process.env.GMAIL_USER || process.env.SMTP_USER;
    const rawFrom = process.env.EMAIL_FROM || '';
    const isPlaceholderFrom = !rawFrom || rawFrom.includes('no-reply@gecon-wefix.com');
    const fromAddress = (configuredSender && isPlaceholderFrom)
      ? `"GECON WeFix" <${configuredSender}>`
      : (rawFrom || '"GECON-WeFix" <no-reply@gecon-wefix.com>');

    const htmlContent = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 580px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <div style="background: linear-gradient(135deg, #059669 0%, #0d9488 50%, #0284c7 100%); padding: 28px 24px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">GECON WeFix</h1>
          <p style="color: #e6fffa; margin: 6px 0 0 0; font-size: 13px; font-weight: 500;">Intelligent City Service Aggregation System</p>
        </div>
        <div style="padding: 32px 28px; color: #1e293b;">
          <h2 style="font-size: 18px; font-weight: 700; margin-top: 0; color: #0f172a;">${purpose} Code</h2>
          <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px 0;">
            Hello ${role},<br>
            Please use the 4-digit verification code below to complete your authentication on GECON WeFix.
          </p>
          <div style="background-color: #f0fdf4; border: 2px dashed #10b981; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
            <span style="font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #065f46; font-family: monospace;">${otp}</span>
            <p style="font-size: 11px; color: #047857; margin: 8px 0 0 0; font-weight: 600;">Valid for 5 minutes • Single-Use Only</p>
          </div>
          <p style="font-size: 13px; line-height: 1.5; color: #64748b; margin: 0 0 12px 0;">
            If you did not request this OTP code, please safely ignore this email. Do not share this OTP with anyone, including WeFix representatives.
          </p>
        </div>
        <div style="background-color: #f8fafc; border-top: 1px solid #f1f5f9; padding: 16px 24px; text-align: center; font-size: 11px; color: #94a3b8;">
          © ${new Date().getFullYear()} GECON WeFix Municipal Service Network • All rights reserved.
        </div>
      </div>
    `;

    console.log(`\n==================================================`);
    console.log(`📧 [EMAIL GATEWAY DISPATCH]`);
    console.log(`📬 To:      ${cleanEmail}`);
    console.log(`🔑 OTP:     [ ${otp} ] (${purpose})`);
    console.log(`==================================================\n`);

    if (this.transporter) {
      try {
        const info = await this.transporter.sendMail({
          from: fromAddress,
          to: cleanEmail,
          subject: `${otp} is your GECON-WeFix Verification Code`,
          text: `Your GECON-WeFix verification code is: ${otp}. This code is valid for 5 minutes.`,
          html: htmlContent
        });
        console.log(`✅ [Email Service] Real email delivered: ${info.messageId}`);
        return {
          success: true,
          provider: 'SMTP Server',
          messageId: info.messageId,
          email: cleanEmail
        };
      } catch (err) {
        console.warn(`⚠️ [Email Service] Real SMTP delivery notice: ${err.message}. Providing dev fallback.`);
        return {
          success: true,
          provider: 'Email Gateway (Dev Delivery)',
          email: cleanEmail,
          error: err.message
        };
      }
    }

    return {
      success: true,
      provider: 'Email Gateway',
      email: cleanEmail
    };
  }
}

module.exports = new EmailService();
