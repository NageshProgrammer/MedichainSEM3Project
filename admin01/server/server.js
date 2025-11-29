const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import routes
const hospitalRoutes = require('./routes/hospital');
const patientRoutes = require('./routes/patient');
const insuranceRoutes = require('./routes/insurance');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/AdminRoutes');

const app = express();

// Utility for timestamped logs
const logTime = () =>
  `[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}]`;

// =======================
// Middleware
// =======================
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:8080',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`${logTime()} ❌ Blocked by CORS: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use(express.json());

// =======================
// MongoDB connection
// =======================
const mongoURI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medichain01';

mongoose
  .connect(mongoURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 30000,
  })
  .then(() => {
    console.log(`${logTime()} ✅ MongoDB connected to: ${mongoURI}`);
  })
  .catch((e) => {
    console.error(`${logTime()} ❌ MongoDB connection error:`, e.message);
    console.error(`${logTime()} Attempted URI: ${mongoURI}`);
    process.exit(1);
  });

// =======================
// Routes
// =======================

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'API is running 🚀', success: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/insurance', insuranceRoutes);
app.use('/api/admin', adminRoutes);

// =======================
// 404 handler
// =======================
app.use((req, res) => {
  console.log(`${logTime()} 404: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`,
    success: false,
    timestamp: new Date().toISOString(),
  });
});

// =======================
// Global error handler
// =======================
app.use((err, req, res, next) => {
  console.error(`${logTime()} 🔥 Server error:`, err.stack || err.message);
  res.status(err.status || 500).json({
    message: 'Internal server error',
    success: false,
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    timestamp: new Date().toISOString(),
  });
});

// =======================
// Server startup
// =======================
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 5000;

const startServer = (port) => {
  app
    .listen(port, () => {
      console.log(`${logTime()} 🚀 Server listening on port ${port}`);
    })
    .on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(
          `${logTime()} ⚠️ Port ${port} in use, trying ${port + 1}...`
        );
        startServer(port + 1);
      } else {
        console.error(`${logTime()} ❌ Server startup error:`, err.message);
        process.exit(1);
      }
    });
};

startServer(DEFAULT_PORT);