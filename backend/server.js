const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config({ override: true });

const patientRoutes = require('./routes/PatientRoutes');
const hospitalRoutes = require('./routes/HospitalRoutes'); // ✅ Correct file
const insuranceRoutes = require('./routes/Insuranceroutes');

const app = express();
const server = http.createServer(app);

// ✅ Allow multiple frontend origins
const allowedOrigins = [
  'http://localhost:8080',
  'http://localhost:5173',
  process.env.CLIENT_URL
].filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

const PORT = process.env.PORT || 5000;

const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
  'TWILIO_ACCOUNT_SID',
  'TWILIO_AUTH_TOKEN',
  'TWILIO_VERIFY_SERVICE_SID',
];
requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Error: ${envVar} is not defined in the .env file.`);
    process.exit(1);
  }
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() =>
    console.log(
      `[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] ✅ MongoDB connected`
    )
  )
  .catch(err => {
    console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] ❌ MongoDB connection error:`, err.message);
    process.exit(1);
  });

app.use(express.json()); // Parse JSON bodies first
app.use((req, res, next) => {
  console.log(
    `[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Raw request body:`,
    req.body
  );
  next();
});

// ✅ Apply CORS with multiple origins
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`Blocked by CORS: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use((req, res, next) => {
  req.io = io;
  next();
});

app.use((req, res, next) => {
  console.log(
    `[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] ${req.method} ${req.originalUrl}`
  );
  next();
});

// Routes
app.use('/api/patient', patientRoutes);
app.use('/api/hospital', hospitalRoutes); // ✅ Now clean
app.use('/api/insurance', insuranceRoutes);
app.use('/api/contact', require('./routes/contactRoutes'));

// Socket.io events
io.on('connection', socket => {
  console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] 🔗 User connected: ${socket.id}`);
  socket.on('join-room', userId => {
    socket.join(userId);
    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] 👥 User ${socket.id} joined room ${userId}`);
  });
  socket.on('disconnect', () => {
    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] ❌ User disconnected: ${socket.id}`);
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`,
    success: false,
    timestamp: new Date().toISOString(),
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] 🔥 Global error:`, err.stack);
  res.status(err.status || 500).json({
    message: 'Internal server error',
    success: false,
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    timestamp: new Date().toISOString(),
  });
});

server.listen(PORT, () => {
  console.log(
    `[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] 🚀 Server running on port ${PORT}`
  );
});
