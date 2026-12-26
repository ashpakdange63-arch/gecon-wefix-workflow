const express = require('express');
const router = express.Router();
const { register, login, getMe, updateProfile, getAllUsers, syncUsers } = require('../controllers/authController');
const { protect } = require('../middlewares/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/sync', syncUsers);
router.get('/users', getAllUsers);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

module.exports = router;
