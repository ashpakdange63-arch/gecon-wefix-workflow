const mongoose = require('mongoose');
const crypto = require('crypto');

const OtpSchema = new mongoose.Schema({
  email: {
    type: String,
    trim: true,
    lowercase: true,
    index: true
  },
  phone: {
    type: String,
    trim: true,
    index: true
  },
  otpHash: {
    type: String,
    required: true
  },
  purpose: {
    type: String,
    enum: ['customer_reg', 'worker_reg', 'login', 'auth', 'general'],
    default: 'general'
  },
  attempts: {
    type: Number,
    default: 0
  },
  verified: {
    type: Boolean,
    default: false
  },
  lastSentAt: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: '0s' } // MongoDB TTL index to auto-delete expired documents
  }
});

// Helper static to hash OTP
OtpSchema.statics.hashOtp = function(otp) {
  return crypto.createHash('sha256').update(String(otp).trim()).digest('hex');
};

// Instance method to check OTP
OtpSchema.methods.checkOtp = function(enteredOtp) {
  const hashed = crypto.createHash('sha256').update(String(enteredOtp).trim()).digest('hex');
  return this.otpHash === hashed;
};

module.exports = mongoose.models.Otp || mongoose.model('Otp', OtpSchema);
