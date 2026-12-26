const express = require('express');
const router = express.Router();
const { getBookings, createBooking, getBookingById, updateBooking, submitReview } = require('../controllers/bookingController');

router.route('/')
  .get(getBookings)
  .post(createBooking);

router.route('/:id')
  .get(getBookingById)
  .put(updateBooking);

router.route('/:id/review')
  .post(submitReview);

module.exports = router;

