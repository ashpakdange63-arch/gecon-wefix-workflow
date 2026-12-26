const request = require('supertest');
const { app } = require('../server');

describe('🛡️ Global Error & 404 Handling Tests', () => {
  it('should return 404 JSON for non-existent API routes', async () => {
    const res = await request(app).get('/api/non-existent-endpoint-12345');

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('Endpoint not found');
  });

  it('should return 400 for bad MongoDB ObjectId parameter', async () => {
    const res = await request(app).put('/api/workers/invalid_object_id_123/location').send({
      isOnline: true
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
