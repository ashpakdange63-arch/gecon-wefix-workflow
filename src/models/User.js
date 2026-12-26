const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'gecon_wefix_secure_jwt_secret_2026_key';

const AddressSchema = new mongoose.Schema({
  label: { type: String, default: 'Home' },
  street: { type: String, default: '' },
  city: { type: String, default: 'Challakere' },
  state: { type: String, default: 'Karnataka' },
  pincode: { type: String, default: '577522' },
  lat: { type: Number, default: 14.3129 },
  lng: { type: Number, default: 76.6508 }
}, { _id: false });

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide an email or mobile identifier'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    default: '+91 98765 43210'
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    select: false
  },
  role: {
    type: String,
    enum: ['customer', 'worker', 'technician', 'admin'],
    default: 'customer'
  },
  currentLocation: {
    type: String,
    default: ''
  },
  permanentLocation: {
    type: String,
    default: ''
  },
  avatar: {
    type: String,
    default: 'assets/hero_illustration.jpg'
  },
  addresses: [AddressSchema],
  activeRole: {
    type: String,
    default: 'customer'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Encrypt password using bcrypt before saving
UserSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate and return JWT Token
UserSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { id: this._id, name: this.name, email: this.email, role: this.role },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
