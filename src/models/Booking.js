const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    unique: true,
    default: () => 'WX-' + Math.floor(10000 + Math.random() * 90000)
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  customerName: {
    type: String,
    default: 'Citizen User'
  },
  customerPhone: {
    type: String,
    default: '+91 98765 43210'
  },
  serviceName: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'General'
  },
  tradeName: {
    type: String,
    default: 'General Service'
  },
  amount: {
    type: Number,
    required: true
  },
  address: {
    type: String,
    default: 'Rock Cafe Road, Challakere'
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [lng, lat]
      default: [76.6508, 14.3129]
    }
  },
  urgency: {
    type: String,
    default: 'HIGH SLA (Immediate)'
  },
  status: {
    type: String,
    enum: ['PENDING', 'ASSIGNED', 'IN_TRANSIT', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
    default: 'PENDING'
  },
  otp: {
    type: String,
    default: () => String(Math.floor(1000 + Math.random() * 9000))
  },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'ESCROW_LOCKED', 'RELEASED', 'REFUNDED'],
    default: 'PENDING'
  },
  paymentMethod: {
    type: String,
    default: 'UPI'
  },
  razorpayOrderId: {
    type: String,
    default: ''
  },
  razorpayPaymentId: {
    type: String,
    default: ''
  },
  assignedWorkerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker'
  },
  assignedWorker: {
    type: String,
    default: 'Unassigned'
  },
  workerPhone: {
    type: String,
    default: ''
  },
  workerDecision: {
    type: String,
    enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
    default: 'PENDING'
  },
  // Photos for damage, work completion & proof
  damagePhotos: [{ type: String }],
  beforeImg: {
    type: String,
    default: 'assets/customer_booking_ui_1785781260868.jpg'
  },
  afterImg: {
    type: String,
    default: 'assets/nexus_wefix_workflow_1785780573828.jpg'
  },
  customerSignature: {
    type: String,
    default: ''
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  reviewFeedback: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  }
});

BookingSchema.index({ location: '2dsphere' });

module.exports = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
