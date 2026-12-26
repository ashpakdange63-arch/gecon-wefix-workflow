const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload');

// @desc    Upload single image/document
// @route   POST /api/upload
// @access  Public
router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file uploaded' });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(200).json({
    success: true,
    message: 'File uploaded successfully',
    url: fileUrl,
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype
  });
});

// @desc    Upload multiple photos (e.g. for damage inspection)
// @route   POST /api/upload/multiple
// @access  Public
router.post('/multiple', upload.array('files', 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, error: 'No files uploaded' });
  }

  const fileUrls = req.files.map(f => `/uploads/${f.filename}`);
  res.status(200).json({
    success: true,
    message: `${req.files.length} files uploaded successfully`,
    urls: fileUrls
  });
});

module.exports = router;
