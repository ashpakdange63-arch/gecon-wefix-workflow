const request = require('supertest');
const { app } = require('../server');
const Otp = require('../src/models/Otp');

describe('📱 OTP Generation & Validation API Tests (Mocked SMS Provider)', () => {
  const testPhone = '9876543210';
  let generatedMockOtp;

  afterAll(async () => {
    await Otp.deleteMany({ phone: testPhone });
  });

  describe('POST /api/otp/send', () => {
    it('should generate and dispatch an OTP safely via Mock Provider without sending real SMS', async () => {
      const res = await request(app)
        .post('/api/otp/send')
        .send({
          phone: testPhone,
          purpose: 'general'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.provider).toBeDefined();
      expect(res.body.mockOtp).toBeDefined();
      generatedMockOtp = res.body.mockOtp;
    });

    it('should reject OTP request with invalid or missing phone number', async () => {
      const res = await request(app)
        .post('/api/otp/send')
        .send({
          phone: '123' // Invalid short phone
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/otp/verify', () => {
    it('should accept and verify the correct OTP', async () => {
      expect(generatedMockOtp).toBeDefined();

      const res = await request(app)
        .post('/api/otp/verify')
        .send({
          phone: testPhone,
          otp: generatedMockOtp
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.verified).toBe(true);
    });

    it('should reject an incorrect OTP code', async () => {
      const res = await request(app)
        .post('/api/otp/verify')
        .send({
          phone: testPhone,
          otp: '0000' // Wrong OTP
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject verification request with missing parameters', async () => {
      const res = await request(app)
        .post('/api/otp/verify')
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
