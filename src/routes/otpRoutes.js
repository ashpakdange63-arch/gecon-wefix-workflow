const express = require('express');
const router = express.Router();
const {
  sendOtp,
  verifyOtp,
  resendOtp,
  legacySendOtp
} = require('../controllers/otpController');

// Standardized Modular OTP Endpoints
router.post('/otp/send', sendOtp);
router.post('/otp/verify', verifyOtp);
router.post('/otp/resend', resendOtp);

// Legacy Backward-Compatible Endpoint
router.post('/send-otp', legacySendOtp);

module.exports = router;
