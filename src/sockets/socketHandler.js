const Worker = require('../models/Worker');
const Booking = require('../models/Booking');

const setupSockets = (io) => {
  io.on('connection', (socket) => {
    console.log(`⚡ [Socket.io Client Connected]: ${socket.id}`);

    // Join user-specific / role-specific room
    socket.on('join', (data) => {
      if (data && data.room) {
        socket.join(data.room);
        console.log(`🔌 [Socket.io Room Joined]: ${socket.id} joined ${data.room}`);
      }
    });

    // 🛵 Worker emits live GPS telemetry coordinates
    socket.on('worker:update_location', async (data) => {
      try {
        const { workerId, bookingId, lat, lng, heading, speed } = data;
        
        // Broadcast immediately to the booking room (for customer live map)
        if (bookingId) {
          io.to(`booking:${bookingId}`).emit('customer:technician_moved', {
            workerId,
            bookingId,
            lat,
            lng,
            heading: heading || 0,
            speed: speed || 24, // km/h
            timestamp: Date.now()
          });
        }

        // Also broadcast globally to admin dispatch tracking room
        io.to('admin:dispatch_room').emit('admin:worker_moved', {
          workerId,
          lat,
          lng,
          timestamp: Date.now()
        });

        // Async update worker location in MongoDB
        if (workerId) {
          await Worker.findByIdAndUpdate(workerId, {
            location: {
              type: 'Point',
              coordinates: [Number(lng), Number(lat)]
            }
          }).catch(() => {});
        }
      } catch (err) {
        console.error('Socket worker:update_location error:', err.message);
      }
    });

    // 🚨 Admin dispatches a job -> Emit instant alert & audio chime trigger to technician
    socket.on('admin:dispatch_job', (jobData) => {
      console.log(`📢 [Socket.io Admin Dispatch]: Job ${jobData.bookingId || jobData.id} dispatched to ${jobData.workerName || 'Worker'}`);
      
      // Emit to all technicians or specific worker room
      io.emit('job:incoming_alert', {
        ...jobData,
        timestamp: Date.now(),
        requiresAudioAlert: true,
        acceptanceTimeoutSeconds: 60
      });
    });

    // 🔄 Worker accepts or rejects job offer
    socket.on('worker:decision', async (data) => {
      const { bookingId, workerName, decision } = data; // 'ACCEPTED' or 'REJECTED'
      console.log(`🤝 [Socket.io Worker Decision]: ${workerName} -> ${decision} for ${bookingId}`);

      // Broadcast to admin and customer rooms
      io.emit('job:decision_result', {
        bookingId,
        workerName,
        decision,
        timestamp: Date.now()
      });

      // Update in MongoDB
      if (bookingId) {
        await Booking.findOneAndUpdate(
          { bookingId },
          { workerDecision: decision, status: decision === 'ACCEPTED' ? 'ASSIGNED' : 'PENDING' }
        ).catch(() => {});
      }
    });

    // 📋 Live Job Progress Stage Changes (Going to work, Arrived, Working, Completed)
    socket.on('job:status_update', async (data) => {
      const { bookingId, status, stageName } = data;
      console.log(`📊 [Socket.io Status Change]: ${bookingId} is now ${status} (${stageName || ''})`);

      io.emit('job:status_changed', {
        bookingId,
        status,
        stageName,
        timestamp: Date.now()
      });

      if (bookingId) {
        await Booking.findOneAndUpdate({ bookingId }, { status }).catch(() => {});
      }
    });

    socket.on('disconnect', () => {
      console.log(`❌ [Socket.io Client Disconnected]: ${socket.id}`);
    });
  });
};

module.exports = setupSockets;
