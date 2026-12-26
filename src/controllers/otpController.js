const crypto = require('crypto');
const Otp = require('../models/Otp');
const emailService = require('../services/emailService');
const smsService = require('../services/sms');

const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES || '5', 10);
const OTP_COOLDOWN_SECONDS = parseInt(process.env.OTP_COOLDOWN_SECONDS || '30', 10);
const OTP_MAX_ATTEMPTS = parseInt(process.env.OTP_MAX_ATTEMPTS || '5', 10);

// Helper to normalize phone
function cleanPhoneNumber(phone) {
  const raw = String(phone || '').trim();
  const digitsOnly = raw.replace(/\D/g, '');
  const digits10 = digitsOnly.slice(-10);
  return {
    raw,
    digits10,
    formatted: `+91 ${digits10}`
  };
}

// Generate cryptographically secure numeric OTP
function generateSecureOtp(length = 4) {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return String(crypto.randomInt(min, max + 1));
}

// @desc    Generate and Send Real Email / SMS OTP
// @route   POST /api/otp/send
// @access  Public
exports.sendOtp = async (req, res) => {
  try {
    const { email, phone, purpose = 'general', role = 'customer' } = req.body;

    const cleanEmail = email ? String(email).trim().toLowerCase() : '';
    const isEmailMode = Boolean(cleanEmail && cleanEmail.includes('@'));

    // Primary: Email OTP dispatch
    if (isEmailMode) {
      // Check Cooldown: Avoid spamming Email Gateway
      const existingOtp = await Otp.findOne({ email: cleanEmail }).sort({ createdAt: -1 });
      if (existingOtp) {
        const elapsedSeconds = (Date.now() - new Date(existingOtp.lastSentAt).getTime()) / 1000;
        if (elapsedSeconds < OTP_COOLDOWN_SECONDS && !existingOtp.verified) {
          const remaining = Math.ceil(OTP_COOLDOWN_SECONDS - elapsedSeconds);
          return res.status(429).json({
            success: false,
            error: `Please wait ${remaining}s before requesting a new OTP.`,
            retryAfter: remaining
          });
        }
      }

      // Generate 4-digit code
      const otp = generateSecureOtp(4);
      const otpHash = Otp.hashOtp(otp);
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

      // Remove any previous unverified OTP records for this email
      await Otp.deleteMany({ email: cleanEmail, verified: false });

      // Store in MongoDB
      await Otp.create({
        email: cleanEmail,
        phone: phone ? cleanPhoneNumber(phone).digits10 : undefined,
        otpHash,
        purpose,
        attempts: 0,
        verified: false,
        lastSentAt: new Date(),
        expiresAt
      });

      // Dispatch via Email Service
      const emailResult = await emailService.sendOtp(cleanEmail, otp, { purpose, role });
      const deliveredViaRealSmtp = emailResult.provider === 'SMTP Server';

      return res.status(200).json({
        success: true,
        email: cleanEmail,
        message: `OTP dispatched to ${cleanEmail} via ${emailResult.provider}`,
        provider: emailResult.provider,
        emailDelivered: !!emailResult.success,
        expiresInMinutes: OTP_EXPIRY_MINUTES,
        ...(deliveredViaRealSmtp ? {} : { mockOtp: otp })
      });
    }

    // Fallback: SMS OTP dispatch if phone provided
    if (!phone) {
      return res.status(400).json({ success: false, error: 'Email address is required' });
    }

    const { digits10, formatted } = cleanPhoneNumber(phone);
    if (!digits10 || digits10.length !== 10) {
      return res.status(400).json({ success: false, error: 'Please enter a valid 10-digit mobile number or email address' });
    }

    // Check Cooldown
    const existingOtp = await Otp.findOne({ phone: digits10 }).sort({ createdAt: -1 });
    if (existingOtp) {
      const elapsedSeconds = (Date.now() - new Date(existingOtp.lastSentAt).getTime()) / 1000;
      if (elapsedSeconds < OTP_COOLDOWN_SECONDS && !existingOtp.verified) {
        const remaining = Math.ceil(OTP_COOLDOWN_SECONDS - elapsedSeconds);
        return res.status(429).json({
          success: false,
          error: `Please wait ${remaining}s before requesting a new OTP.`,
          retryAfter: remaining
        });
      }
    }

    const otp = generateSecureOtp(4);
    const otpHash = Otp.hashOtp(otp);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await Otp.deleteMany({ phone: digits10, verified: false });

    await Otp.create({
      phone: digits10,
      otpHash,
      purpose,
      attempts: 0,
      verified: false,
      lastSentAt: new Date(),
      expiresAt
    });

    const smsResult = await smsService.sendOtp(digits10, otp, { purpose, role });

    return res.status(200).json({
      success: true,
      phone: formatted,
      message: smsResult.success ? `OTP dispatched via ${smsResult.provider}` : `SMS Gateway Notice: ${smsResult.error}`,
      provider: smsResult.provider,
      smsDelivered: !!smsResult.success,
      smsError: smsResult.error || null,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      mockOtp: otp
    });
  } catch (error) {
    console.error('❌ [Send OTP Controller Error]:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to dispatch OTP'
    });
  }
};

// @desc    Verify OTP
// @route   POST /api/otp/verify
// @access  Public
exports.verifyOtp = async (req, res) => {
  try {
    const { email, phone, otp, purpose } = req.body;
    if (!otp) {
      return res.status(400).json({ success: false, error: 'OTP code is required' });
    }

    const cleanEmail = email ? String(email).trim().toLowerCase() : '';
    const isEmailMode = Boolean(cleanEmail && cleanEmail.includes('@'));
    const enteredOtp = String(otp).trim();

    let query = { expiresAt: { $gt: new Date() } };
    if (isEmailMode) {
      query.email = cleanEmail;
    } else if (phone) {
      const { digits10 } = cleanPhoneNumber(phone);
      query.phone = digits10;
    } else {
      return res.status(400).json({ success: false, error: 'Email address or phone number is required' });
    }

    // Query active OTP record
    const otpRecord = await Otp.findOne(query).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        error: 'OTP has expired or was not requested. Please request a new code.'
      });
    }

    // Check Max Attempts
    if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        success: false,
        error: 'Maximum verification attempts exceeded. Please request a new OTP.'
      });
    }

    // Verify Hash
    const isMatch = otpRecord.checkOtp(enteredOtp);
    if (!isMatch) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      const remaining = OTP_MAX_ATTEMPTS - otpRecord.attempts;
      return res.status(400).json({
        success: false,
        error: `Invalid OTP code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
      });
    }

    // Mark verified
    otpRecord.verified = true;
    await otpRecord.save();

    return res.status(200).json({
      success: true,
      verified: true,
      message: isEmailMode ? 'Email address verified successfully' : 'Mobile number verified successfully'
    });
  } catch (error) {
    console.error('❌ [Verify OTP Controller Error]:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to verify OTP'
    });
  }
};

// @desc    Resend OTP (with cooldown check)
// @route   POST /api/otp/resend
// @access  Public
exports.resendOtp = exports.sendOtp;

// @desc    Legacy Send OTP route support (/api/send-otp)
// @route   POST /api/send-otp
// @access  Public
exports.legacySendOtp = async (req, res) => {
  return exports.sendOtp(req, res);
};
