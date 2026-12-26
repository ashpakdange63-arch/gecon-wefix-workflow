const mongoose = require('mongoose');

const WorkerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide worker name'],
    trim: true
  },
  phone: {
    type: String,
    default: '+91 98765 00001'
  },
  category: {
    type: String,
    required: true,
    enum: ['plumbing', 'electrical', 'ac', 'carpentry', 'mechanic', 'cleaning', 'General']
  },
  tradeName: {
    type: String,
    default: 'General Technician'
  },
  rating: {
    type: Number,
    default: 4.85,
    min: 1,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 48
  },
  isOnline: {
    type: Boolean,
    default: true
  },
  activeJobs: {
    type: Number,
    default: 0
  },
  // GeoJSON 2dsphere specification for real geospatial matching
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [76.6508, 14.3129] // Challakere center default
    }
  },
  kycVerified: {
    type: Boolean,
    default: true
  },
  aadhaarNumber: {
    type: String,
    default: 'XXXX-XXXX-8921'
  },
  payoutUpi: {
    type: String,
    default: 'technician@upi'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create 2dsphere index for $near geospatial querying
WorkerSchema.index({ location: '2dsphere' });

module.exports = mongoose.models.Worker || mongoose.model('Worker', WorkerSchema);
