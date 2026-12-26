const Complaint = require('../models/Complaint');

// @desc    Get all warranty complaints
// @route   GET /api/complaints
// @access  Public / Admin
exports.getComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Raise a new 5-Day Free Warranty Complaint
// @route   POST /api/complaints
// @access  Public / Customer
exports.createComplaint = async (req, res) => {
  try {
    const data = req.body;
    const newComplaint = await Complaint.create(data);
    console.log(`\n🛡️ [Complaint Registered in DB] Ticket: ${newComplaint.complaintId} | Service: ${newComplaint.serviceName} | Worker: ${newComplaint.workerName} | Cost: ₹0 (Free Warranty)`);

    res.status(201).json({
      success: true,
      complaint: newComplaint
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Worker Resolve Complaint with Rework Proof
// @route   POST /api/complaints/resolve
// @access  Public / Worker / Admin
exports.resolveComplaint = async (req, res) => {
  try {
    const { complaintId, workerProofImage, workerNotes } = req.body;
    if (!complaintId) {
      return res.status(400).json({ success: false, error: 'complaintId is required' });
    }

    const updated = await Complaint.findOneAndUpdate(
      { complaintId },
      {
        $set: {
          workerProofImage: workerProofImage || '',
          workerNotes: workerNotes || '',
          status: 'RESOLVED',
          resolvedAt: new Date()
        }
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint ticket not found' });
    }

    console.log(`\n✅ [Rework Resolved & Verified in DB] Ticket: ${complaintId} | Resolved with photo proof for Admin!`);
    res.status(200).json({
      success: true,
      complaint: updated
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};
