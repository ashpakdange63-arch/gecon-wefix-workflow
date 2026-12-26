const Worker = require('../models/Worker');

// Seed default workers if collection is empty
const seedWorkersIfNeeded = async () => {
  try {
    const count = await Worker.countDocuments();
    if (count === 0) {
      const defaultWorkers = [
        {
          name: "Suresh Patil",
          phone: "+91 98450 11223",
          category: "plumbing",
          tradeName: "🔧 Plumbing & Water Expert",
          rating: 4.9,
          totalReviews: 84,
          isOnline: true,
          location: { type: "Point", coordinates: [76.6520, 14.3140] },
          kycVerified: true,
          payoutUpi: "suresh.patil@okhdfcbank"
        },
        {
          name: "Vikram Singh",
          phone: "+91 98450 44556",
          category: "electrical",
          tradeName: "⚡ Master Electrician",
          rating: 4.88,
          totalReviews: 62,
          isOnline: true,
          location: { type: "Point", coordinates: [76.6490, 14.3110] },
          kycVerified: true,
          payoutUpi: "vikram.singh@okaxis"
        },
        {
          name: "Mohammed Ali",
          phone: "+91 98450 77889",
          category: "mechanic",
          tradeName: "🚗 Auto Engine Mechanic",
          rating: 4.92,
          totalReviews: 110,
          isOnline: true,
          location: { type: "Point", coordinates: [76.6540, 14.3160] },
          kycVerified: true,
          payoutUpi: "ali.mechanic@paytm"
        },
        {
          name: "Deepa N",
          phone: "+91 98450 99001",
          category: "cleaning",
          tradeName: "🧼 Deep Clean Expert",
          rating: 4.95,
          totalReviews: 95,
          isOnline: true,
          location: { type: "Point", coordinates: [76.6500, 14.3120] },
          kycVerified: true,
          payoutUpi: "deepa.clean@ybl"
        },
        {
          name: "Rajesh Kumar",
          phone: "+91 98450 33445",
          category: "ac",
          tradeName: "❄️ AC & HVAC Specialist",
          rating: 4.82,
          totalReviews: 53,
          isOnline: true,
          location: { type: "Point", coordinates: [76.6480, 14.3150] },
          kycVerified: true,
          payoutUpi: "rajesh.ac@ibl"
        }
      ];
      await Worker.insertMany(defaultWorkers);
      console.log('👷 [Worker Seeder] Seeded default certified technicians with GeoJSON spatial coordinates.');
    }
  } catch (err) {
    console.warn('Worker seed notice:', err.message);
  }
};

// @desc    Get all workers or filter by category / online status
// @route   GET /api/workers
// @access  Public
exports.getWorkers = async (req, res) => {
  try {
    await seedWorkersIfNeeded();
    const { category, online } = req.query;
    const filter = {};
    if (category && category !== 'all') filter.category = category.toLowerCase();
    if (online !== undefined) filter.isOnline = online === 'true';

    const workers = await Worker.find(filter).sort({ rating: -1 });
    res.status(200).json({
      success: true,
      count: workers.length,
      workers
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Find nearby certified workers using MongoDB $near 2dsphere Geospatial Index
// @route   GET /api/workers/nearby?lng=...&lat=...&category=...&maxDistance=15000
// @access  Public
exports.getNearbyWorkers = async (req, res) => {
  try {
    await seedWorkersIfNeeded();
    const lng = parseFloat(req.query.lng) || 76.6508;
    const lat = parseFloat(req.query.lat) || 14.3129;
    const maxDistanceMeters = parseInt(req.query.maxDistance) || 20000; // 20km radius default
    const category = req.query.category;

    const query = {
      isOnline: true,
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat]
          },
          $maxDistance: maxDistanceMeters
        }
      }
    };

    if (category && category !== 'all') {
      query.category = category.toLowerCase();
    }

    const nearbyWorkers = await Worker.find(query).limit(10);

    // Calculate approximate distance in km for presentation
    const results = nearbyWorkers.map(w => {
      const wLng = w.location.coordinates[0];
      const wLat = w.location.coordinates[1];
      
      // Haversine formula
      const R = 6371; // Earth radius in km
      const dLat = (wLat - lat) * (Math.PI / 180);
      const dLng = (wLng - lng) * (Math.PI / 180);
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat * (Math.PI / 180)) * Math.cos(wLat * (Math.PI / 180)) * 
        Math.sin(dLng/2) * Math.sin(dLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distanceKm = Math.round((R * c) * 10) / 10;

      return {
        ...w.toObject(),
        distanceKm: distanceKm || 0.8,
        matchScore: Math.round(99 - (distanceKm * 2))
      };
    });

    res.status(200).json({
      success: true,
      count: results.length,
      referenceLocation: { lng, lat },
      workers: results
    });
  } catch (err) {
    console.error('Nearby workers query error:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Update worker location / online status / active jobs
// @route   PUT /api/workers/:id/location
// @access  Public / Technician
exports.updateWorkerLocation = async (req, res, next) => {
  try {
    const { lng, lat, isOnline, activeJobs } = req.body;
    const updateData = {};

    if (lng !== undefined && lat !== undefined) {
      updateData.location = {
        type: 'Point',
        coordinates: [Number(lng), Number(lat)]
      };
    }
    if (isOnline !== undefined) updateData.isOnline = Boolean(isOnline);
    if (activeJobs !== undefined) updateData.activeJobs = Number(activeJobs);

    const worker = await Worker.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!worker) {
      return res.status(404).json({ success: false, error: 'Worker not found' });
    }

    res.status(200).json({
      success: true,
      worker
    });
  } catch (err) {
    if (next) {
      return next(err);
    }
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

