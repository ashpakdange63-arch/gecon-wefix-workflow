const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');

// Load environment variables BEFORE importing routes/services
// so EmailService, auth, and OTP controllers receive .env values on init.
function loadEnvVariables() {
  const envPath = path.join(__dirname, '.env');
  const envVars = {};
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split(/\r?\n/).forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const idx = trimmed.indexOf('=');
          if (idx !== -1) {
            const key = trimmed.slice(0, idx).trim();
            const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
            envVars[key] = val;
          }
        }
      });
    } catch (e) {}
  }
  return envVars;
}

const envVars = loadEnvVariables();
Object.keys(envVars).forEach(k => {
  if (!process.env[k]) process.env[k] = envVars[k];
});

// Database & Socket Modules
const { connectDB, getDBStatus } = require('./src/config/db');
const setupSockets = require('./src/sockets/socketHandler');

// Middlewares
const errorHandler = require('./src/middlewares/errorHandler');

// Routes
const authRoutes = require('./src/routes/authRoutes');
const workerRoutes = require('./src/routes/workerRoutes');
const bookingRoutes = require('./src/routes/bookingRoutes');
const complaintRoutes = require('./src/routes/complaintRoutes');
const paymentRoutes = require('./src/routes/paymentRoutes');
const uploadRoutes = require('./src/routes/uploadRoutes');
const otpRoutes = require('./src/routes/otpRoutes');

const PORT = process.env.PORT || 3000;

// Initialize Express App
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Setup Socket Events
setupSockets(io);

// Make io accessible in request handlers if needed
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static directory for uploaded photos (use /tmp on read-only serverless environments like Vercel)
const uploadsPath = process.env.VERCEL
  ? path.join('/tmp', 'uploads')
  : path.join(__dirname, 'uploads');
try {
  if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
  }
} catch (err) {
  console.warn('Uploads static dir notice:', err.message);
}
app.use('/uploads', express.static(uploadsPath));

// Dynamic Environment Config JS for client
app.get('/env-config.js', (req, res) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const razorpayKeyId = process.env.RAZORPAY_KEY_ID || '';
  const configJS = `window.GECON_ENV = { GOOGLE_MAPS_API_KEY: "${apiKey}", RAZORPAY_KEY_ID: "${razorpayKeyId}" };`;
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.send(configJS);
});

// Ensure MongoDB connection is active in serverless environments (e.g., Vercel)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.warn('DB connect middleware notice:', err.message);
  }
  next();
});

// Database Health Check Endpoint
app.get('/api/db-status', async (req, res) => {
  const status = await getDBStatus();
  res.json(status);
});

// Mount Modular API Routes
app.use('/api/auth', authRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api', paymentRoutes); // /api/create-order, /api/verify-payment
app.use('/api', otpRoutes);     // /api/send-otp

// Centralized Global Express Error Handler Middleware (Catches all async/sync API errors)
app.use(errorHandler);

// Serve Static Frontend Files (HTML, JS, CSS, Assets)
app.use(express.static(path.join(__dirname)));

// Single Page Application Fallback
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
    return res.status(404).json({ success: false, error: 'Endpoint not found' });
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Network IP helper
function getLocalIpAddresses() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

// Start Server & Connect MongoDB
async function startServer() {
  await connectDB();

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n⚠️  Port ${PORT} is currently in use.`);
      const nextPort = Number(PORT) + 1;
      console.log(`💡 Automatically starting on fallback port ${nextPort}...`);
      server.listen(nextPort, '0.0.0.0');
    } else {
      console.error('Server error:', err);
    }
  });

  server.listen(PORT, '0.0.0.0', () => {
    const currentPort = server.address().port;
    const localIps = getLocalIpAddresses();

    console.log('\n==================================================');
    console.log('🚀 GECON WEFIX PRODUCTION EXPRESS + WEBSOCKET SERVER');
    console.log('==================================================');
    console.log(`\n 💻 Local PC Browser:   http://localhost:${currentPort}`);

    if (localIps.length > 0) {
      console.log(`\n 📱 Mobile Phone (Same Wi-Fi Network):`);
      localIps.forEach(ip => {
        console.log(`    👉 http://${ip}:${currentPort}`);
      });
    }

    if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
      console.log('\n 🌐 Establishing Public Global HTTPS Tunnel for Mobile Networks (4G / 5G)...');

      try {
        const tunnelProc = spawn('npx', ['cloudflared', 'tunnel', '--url', `http://127.0.0.1:${currentPort}`], {
          shell: true
        });

        const handleTunnelData = (data) => {
          const str = data.toString();
          const match = str.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
          if (match) {
            console.log(`\n 🌍 DIRECT ONLINE URL (Opens directly with NO passwords / prompts):\n    👉 ${match[0]}\n`);
          }
        };

        tunnelProc.stdout.on('data', handleTunnelData);
        tunnelProc.stderr.on('data', handleTunnelData);
      } catch (err) {
        console.log(" Note: Public Cloudflare Tunnel available via npm run tunnel");
      }
    }

    console.log('\n==================================================\n');
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, server, startServer };

