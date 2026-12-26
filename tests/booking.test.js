const request = require('supertest');
const { app } = require('../server');
const Booking = require('../src/models/Booking');
const Worker = require('../src/models/Worker');
const User = require('../src/models/User');

describe('📋 Customer Booking API Tests', () => {
  let authToken;
  let customerUser;
  let sampleWorker;
  const testBookingId = `WX-TEST-${Date.now()}`;

  beforeAll(async () => {
    // Create test user and get token
    const testEmail = `booking_cust_${Date.now()}@example.com`;
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Booking Tester',
        email: testEmail,
        password: 'Password123!',
        role: 'customer'
      });
    authToken = regRes.body.token;
    customerUser = regRes.body.user;

    // Ensure at least one worker exists
    sampleWorker = await Worker.findOne();
    if (!sampleWorker) {
      sampleWorker = await Worker.create({
        name: 'Test Technician',
        phone: '+91 98765 43210',
        category: 'plumbing',
        tradeName: '🔧 Master Plumber',
        rating: 4.8,
        totalReviews: 10,
        isOnline: true,
        location: { type: 'Point', coordinates: [76.6508, 14.3129] }
      });
    }
  });

  afterAll(async () => {
    await Booking.deleteMany({ bookingId: { $regex: /WX-TEST-/ } });
    if (customerUser && customerUser.id) {
      await User.deleteOne({ _id: customerUser.id });
    }
  });

  describe('POST /api/bookings', () => {
    it('should create a new booking with valid payload', async () => {
      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          bookingId: testBookingId,
          customerId: customerUser ? customerUser.id : undefined,
          customerName: customerUser ? customerUser.name : 'Booking Tester',
          serviceName: 'Pipe Leakage Repair',
          category: 'plumbing',
          amount: 299,
          address: 'Main Street, Challakere',
          lat: 14.3129,
          lng: 76.6508,
          assignedWorkerId: sampleWorker ? sampleWorker._id : undefined,
          assignedWorker: sampleWorker ? sampleWorker.name : 'Test Technician'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.booking).toBeDefined();
      expect(res.body.booking.serviceName).toBe('Pipe Leakage Repair');
      expect(res.body.booking.amount).toBe(299);
      expect(res.body.booking.location.type).toBe('Point');
    });

    it('should reject booking creation when required fields are missing', async () => {
      const res = await request(app)
        .post('/api/bookings')
        .send({
          // missing serviceName and amount
          address: 'Incomplete Address'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/bookings/:id', () => {
    it('should retrieve a booking by bookingId', async () => {
      const res = await request(app).get(`/api/bookings/${testBookingId}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.booking.bookingId).toBe(testBookingId);
    });

    it('should return 404 for non-existent booking', async () => {
      const res = await request(app).get('/api/bookings/WX-NONEXISTENT-999');

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});
