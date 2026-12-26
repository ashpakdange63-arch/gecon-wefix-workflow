const mongoose = require('mongoose');

let isConnected = false;

// Register connection lifecycle event listeners
mongoose.connection.on('error', (err) => {
  console.error('⚠️ [MongoDB Connection Event Error]:', err.message);
});

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  if (process.env.NODE_ENV !== 'test') {
    console.warn('⚠️ [MongoDB Notice]: Database disconnected.');
  }
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
  console.log('🍃 [MongoDB Notice]: Database reconnected.');
});

const connectDB = async () => {
  if (isConnected || (mongoose.connection && mongoose.connection.readyState === 1)) {
    isConnected = true;
    return;
  }

  const isTest = process.env.NODE_ENV === 'test';
  const mongoUri = isTest
    ? (process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/wefix_test_db')
    : (process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wefix_db');

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      driverInfo: { name: 'nodejs', version: process.version }
    });
    isConnected = true;
    if (!isTest) {
      console.log(`\n🍃 [MongoDB] Successfully Connected: ${conn.connection.host}/${conn.connection.name}`);
    }
  } catch (err) {
    isConnected = false;
    if (!isTest) {
      console.warn(`\n⚠️ [MongoDB] Connection Notice: ${err.message}. Using memory fallback.`);
    }
  }
};

const disconnectDB = async () => {
  if (mongoose.connection && mongoose.connection.readyState !== 0) {
    try {
      await mongoose.disconnect();
    } catch (e) {}
  }
  isConnected = false;
};

const getDBStatus = async () => {
  const isReady = mongoose.connection && mongoose.connection.readyState === 1;
  let bookingCount = 0;
  let userCount = 0;
  let workerCount = 0;

  if (isReady) {
    try {
      const Booking = mongoose.models.Booking;
      const User = mongoose.models.User;
      const Worker = mongoose.models.Worker;
      if (Booking) bookingCount = await Booking.countDocuments();
      if (User) userCount = await User.countDocuments();
      if (Worker) workerCount = await Worker.countDocuments();
    } catch (e) {}
  }

  return {
    connected: isReady,
    readyState: mongoose.connection ? mongoose.connection.readyState : 0,
    status: isReady ? 'Connected to MongoDB' : 'Disconnected',
    database: process.env.NODE_ENV === 'test' ? 'wefix_test_db' : 'wefix_db',
    stats: {
      bookings: bookingCount,
      users: userCount,
      workers: workerCount
    }
  };
};

module.exports = { connectDB, disconnectDB, getDBStatus, mongoose };

