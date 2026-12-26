const User = require('../models/User');

// @desc    Register or update a user in MongoDB
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role, addresses, currentLocation, permanentLocation } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide name, email, and password'
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: cleanEmail });

    if (user) {
      // Update existing user with new details and password
      user.name = name.trim();
      user.password = password; // Will trigger bcrypt pre-save hash
      if (phone) user.phone = phone.trim();
      if (role) user.role = role;
      if (currentLocation) user.currentLocation = currentLocation;
      if (permanentLocation) user.permanentLocation = permanentLocation;
      if (addresses && Array.isArray(addresses)) user.addresses = addresses;
      await user.save();
    } else {
      // Create new user in MongoDB
      user = await User.create({
        name: name.trim(),
        email: cleanEmail,
        phone: phone ? phone.trim() : '+91 98765 43210',
        password,
        role: role || 'customer',
        currentLocation: currentLocation || '',
        permanentLocation: permanentLocation || '',
        addresses: addresses || []
      });
    }

    const token = user.getSignedJwtToken();

    res.status(201).json({
      success: true,
      message: 'Account registered and synchronized with MongoDB successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        currentLocation: user.currentLocation,
        permanentLocation: user.permanentLocation,
        avatar: user.avatar,
        addresses: user.addresses
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Server error during registration'
    });
  }
};

// @desc    Get all registered users in MongoDB
// @route   GET /api/auth/users
// @access  Public
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Batch sync accounts from localStorage to MongoDB
// @route   POST /api/auth/sync
// @access  Public
exports.syncUsers = async (req, res) => {
  try {
    const { accounts } = req.body;
    if (!accounts || !Array.isArray(accounts)) {
      return res.status(400).json({ success: false, error: 'Accounts array is required' });
    }

    let syncedCount = 0;
    for (const acc of accounts) {
      if (!acc.email || !acc.password) continue;
      const cleanEmail = acc.email.toLowerCase().trim();
      let user = await User.findOne({ email: cleanEmail });
      if (!user) {
        await User.create({
          name: acc.name || 'WeFix User',
          email: cleanEmail,
          phone: acc.phone || '+91 98765 43210',
          password: acc.password,
          role: acc.role || 'customer',
          currentLocation: acc.currentLocation || '',
          permanentLocation: acc.permanentLocation || ''
        });
        syncedCount++;
      }
    }

    res.status(200).json({
      success: true,
      message: `Synchronized ${syncedCount} account(s) to MongoDB`,
      syncedCount
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password'
      });
    }

    // Check for user and include password in query
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials. No user found with this email.'
      });
    }

    // Check password match
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid password. Please try again.'
      });
    }

    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        addresses: user.addresses
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Server error during login'
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private (Bearer token)
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        addresses: user.addresses
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Update user profile & avatar & addresses
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar, addresses, role } = req.body;
    const updateData = {};

    if (name) updateData.name = name.trim();
    if (phone) updateData.phone = phone;
    if (avatar) updateData.avatar = avatar;
    if (addresses) updateData.addresses = addresses;
    if (role && ['customer', 'technician', 'admin'].includes(role)) updateData.role = role;

    const user = await User.findByIdAndUpdate(req.user.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        addresses: user.addresses
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
