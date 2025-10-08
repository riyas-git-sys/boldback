const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
app.use(cors({
  origin: [
    "https://boldfront.vercel.app",
    "http://localhost:5173"
  ],
  credentials: true
}));

// Middleware
app.use(express.json());

// Connect to database on server start (for non-serverless)
if (process.env.NODE_ENV !== 'production') {
  connectDB().catch(console.error);
}

// Health check with connection test
app.get('/api/health', async (req, res) => {
  try {
    let dbStatus = 'disconnected';
    
    // Try to connect if not connected
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
      dbStatus = 'connected';
    } else {
      dbStatus = 'connected';
    }
    
    res.json({
      status: 'OK',
      database: dbStatus,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  } catch (error) {
    res.status(503).json({
      status: 'ERROR',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend is working!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Routes
app.use('/', require('./routes/urlRoutes'));

// Handle 404
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong!' : error.message
  });
});

// For serverless environments, we don't call app.listen()
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

module.exports = app;