const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
  complaintId: {
    type: String,
    unique: true,
    default: () => 'CMP-' + Math.floor(100000 + Math.random() * 900000)
  },
  originalBookingId: {
    type: String,
    required: true
  },
  serviceName: {
    type: String,
    required: true
  },
  customerName: {
    type: String,
    default: 'Citizen User'
  },
  customerPhone: {
    type: String,
    default: '+91 98765 43210'
  },
  workerName: {
    type: String,
    required: true
  },
  problemDescription: {
    type: String,
    required: true
  },
  proofImage: {
    type: String,
    default: ''
  },
  workerProofImage: {
    type: String,
    default: ''
  },
  workerNotes: {
    type: String,
    default: ''
  },
  cost: {
    type: Number,
    default: 0 // ₹0 Free warranty rework
  },
  warrantyStatus: {
    type: String,
    default: '5_DAY_FREE_WARRANTY'
  },
  status: {
    type: String,
    enum: ['COMPLAINT_RAISED', 'ASSIGNED_TO_WORKER', 'REWORK_IN_PROGRESS', 'RESOLVED'],
    default: 'COMPLAINT_RAISED'
  },
  preferredSlot: {
    type: String,
    default: 'Tomorrow Morning'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: {
    type: Date
  }
});

module.exports = mongoose.models.Complaint || mongoose.model('Complaint', ComplaintSchema);
