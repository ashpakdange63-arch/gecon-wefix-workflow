const crypto = require('crypto');
const request = require('supertest');
const { app } = require('../server');

describe('💳 Razorpay Signature Verification API Tests', () => {
  const testSecret = process.env.RAZORPAY_KEY_SECRET || 'g3rJ3hS7qM4fN8mP9wK2xY1v';
  const orderId = 'order_test_998877';
  const paymentId = 'pay_test_112233';

  // Generate valid test signature using project's HMAC-SHA256 algorithm
  const validSignature = crypto
    .createHmac('sha256', testSecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  describe('POST /api/verify-payment', () => {
    it('should verify valid Razorpay payment signature without real transaction', async () => {
      const res = await request(app)
        .post('/api/verify-payment')
        .send({
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: validSignature
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.order_id).toBe(orderId);
      expect(res.body.payment_id).toBe(paymentId);
    });

    it('should reject tampered or invalid Razorpay signature', async () => {
      const res = await request(app)
        .post('/api/verify-payment')
        .send({
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: 'invalid_tampered_signature_hex_12345'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Signature verification failed');
    });

    it('should reject request with missing signature parameters', async () => {
      const res = await request(app)
        .post('/api/verify-payment')
        .send({
          razorpay_order_id: orderId
          // Missing payment_id and signature
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
