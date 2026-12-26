const Booking = require('../models/Booking');

// @desc    Get all bookings (with sorting & limit)
// @route   GET /api/bookings
// @access  Public / Admin
exports.getBookings = async (req, res) => {
  try {
    const { status, limit } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit) || 100);

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Public / Customer
exports.createBooking = async (req, res) => {
  try {
    const data = req.body;
    
    // Ensure coordinates array format if provided
    if (data.lat && data.lng) {
      data.location = {
        type: 'Point',
        coordinates: [Number(data.lng), Number(data.lat)]
      };
    }

    const newBooking = await Booking.create(data);

    res.status(201).json({
      success: true,
      booking: newBooking
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get single booking by ID or bookingId (e.g. WX-84920)
// @route   GET /api/bookings/:id
// @access  Public
exports.getBookingById = async (req, res) => {
  try {
    const id = req.params.id;
    const booking = await Booking.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { bookingId: id }]
    });

    if (!booking) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Update booking status / assign worker / payment release
// @route   PUT /api/bookings/:id
// @access  Public / Admin / Worker
exports.updateBooking = async (req, res) => {
  try {
    const id = req.params.id;
    const updateData = req.body;

    const booking = await Booking.findOneAndUpdate(
      { $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { bookingId: id }] },
      updateData,
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Submit customer review for completed booking & recalculate worker rating
// @route   POST /api/bookings/:id/review
// @access  Public / Customer
exports.submitReview = async (req, res) => {
  try {
    const id = req.params.id;
    const { rating, reviewFeedback, comment, categoryRatings, qualityBadges } = req.body;

    // 1. Validate Rating Value (must be between 1 and 5)
    const numericRating = Number(rating);
    if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        error: 'Rating must be a valid number between 1 and 5'
      });
    }

    // 2. Find Booking by MongoDB _id or bookingId (e.g. WX-84920)
    const booking = await Booking.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { bookingId: id }]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    // 3. Status Validation: Cannot review cancelled booking
    if (booking.status === 'CANCELLED') {
      return res.status(400).json({
        success: false,
        error: 'Cannot submit a review for a cancelled booking'
      });
    }

    // 4. Duplicate Review Protection: Check if booking is already reviewed
    if (booking.rating && booking.rating >= 1) {
      return res.status(400).json({
        success: false,
        error: 'A review has already been submitted for this booking'
      });
    }

    // 5. Customer Authorization Check (if authenticated user present)
    if (req.user && booking.customerId && String(req.user._id) !== String(booking.customerId) && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'You are not authorized to submit a review for another customer booking'
      });
    }

    // 6. Save Review onto Booking
    const feedbackText = reviewFeedback || comment || booking.reviewFeedback || '';
    booking.rating = numericRating;
    booking.reviewFeedback = feedbackText;
    if (categoryRatings) booking.categoryRatings = categoryRatings;
    if (qualityBadges) booking.qualityBadges = qualityBadges;
    if (!booking.completedAt) booking.completedAt = new Date();
    if (booking.status !== 'COMPLETED') booking.status = 'COMPLETED';

    await booking.save();

    // 7. Find Assigned Worker & Recalculate Worker Rating + totalReviews from stored valid reviews
    const Worker = require('../models/Worker');
    let worker = null;

    if (booking.assignedWorkerId) {
      worker = await Worker.findById(booking.assignedWorkerId);
    }
    if (!worker && booking.assignedWorker && booking.assignedWorker !== 'Unassigned') {
      worker = await Worker.findOne({ name: booking.assignedWorker });
    }

    let updatedWorkerInfo = null;

    if (worker) {
      // Query all completed bookings for this worker with a valid stored rating
      const workerMatchCriteria = [
        { assignedWorker: worker.name }
      ];
      if (worker._id) {
        workerMatchCriteria.push({ assignedWorkerId: worker._id });
      }

      const workerBookings = await Booking.find({
        $or: workerMatchCriteria,
        rating: { $gte: 1, $lte: 5 }
      }).select('rating');

      const reviewCount = workerBookings.length;
      if (reviewCount > 0) {
        const sumRating = workerBookings.reduce((sum, b) => sum + (Number(b.rating) || 0), 0);
        const avgRating = Number((sumRating / reviewCount).toFixed(2));
        
        worker.rating = Math.min(5, Math.max(1, avgRating));
        worker.totalReviews = reviewCount;
        await worker.save();
      }

      updatedWorkerInfo = {
        id: worker._id,
        name: worker.name,
        rating: worker.rating,
        totalReviews: worker.totalReviews
      };
    }

    res.status(200).json({
      success: true,
      message: 'Review submitted and worker rating updated successfully',
      booking,
      worker: updatedWorkerInfo
    });
  } catch (err) {
    console.error('Error submitting review:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Server error while submitting review'
    });
  }
};

