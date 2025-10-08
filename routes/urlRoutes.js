const express = require('express');
const router = express.Router();
const Url = require('../models/Url');
const shortid = require('shortid');
const mongoose = require('mongoose');
const connectDB = require('../config/db');

// Helper function to ensure DB connection
const ensureDBConnection = async () => {
  if (mongoose.connection.readyState !== 1) {
    console.log('🔄 Database not connected, attempting to connect...');
    await connectDB();
  }
};

// GET /api/urls - Get all URLs (for history)
router.get('/api/urls', async (req, res) => {
  try {
    // Ensure database connection
    await ensureDBConnection();
    
    console.log('📦 Fetching all URLs from database...');
    const urls = await Url.find().sort({ createdAt: -1 });
    console.log(`✅ Found ${urls.length} URLs`);
    
    res.json(urls);
  } catch (error) {
    console.error('❌ Error fetching URLs:', error);
    res.status(503).json({ 
      error: 'Database connection failed',
      message: 'Unable to connect to database',
      details: process.env.NODE_ENV === 'production' ? 'Please try again later' : error.message
    });
  }
});

// POST /shorten - Create short URL
router.post('/shorten', async (req, res) => {
  try {
    const { longUrl } = req.body;
    
    if (!longUrl) {
      return res.status(400).json({ error: 'Long URL is required' });
    }

    // Ensure database connection
    await ensureDBConnection();

    // Validate URL format
    try {
      new URL(longUrl);
    } catch (err) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Check if URL already exists
    let url = await Url.findOne({ longUrl });
    
    if (url) {
      const baseUrl = `https://${req.get('host')}`;
      return res.json({
        longUrl: url.longUrl,
        shortCode: url.shortCode,
        shortUrl: `${baseUrl}/${url.shortCode}`,
        visits: url.visits,
        createdAt: url.createdAt
      });
    }

    // Generate unique short code
    const shortCode = shortid.generate();
    
    // Create new URL document
    url = new Url({
      longUrl,
      shortCode
    });

    await url.save();

    const baseUrl = `https://${req.get('host')}`;
    res.status(201).json({
      longUrl: url.longUrl,
      shortCode: url.shortCode,
      shortUrl: `${baseUrl}/${url.shortCode}`,
      visits: url.visits,
      createdAt: url.createdAt
    });

  } catch (error) {
    console.error('❌ Error creating short URL:', error);
    res.status(503).json({ 
      error: 'Database connection failed',
      message: 'Unable to save URL',
      details: process.env.NODE_ENV === 'production' ? 'Please try again later' : error.message
    });
  }
});

// GET /:shortCode - Redirect to original URL
router.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    
    // Ensure database connection
    await ensureDBConnection();

    const url = await Url.findOne({ shortCode });
    
    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    // Increment visit count
    url.visits += 1;
    await url.save();

    res.redirect(url.longUrl);

  } catch (error) {
    console.error('❌ Error redirecting:', error);
    res.status(503).json({ 
      error: 'Database connection failed',
      message: 'Unable to redirect',
      details: process.env.NODE_ENV === 'production' ? 'Please try again later' : error.message
    });
  }
});

// Keep your existing test and health endpoints...
router.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend is working!',
    timestamp: new Date().toISOString()
  });
});

router.get('/api/debug-db', async (req, res) => {
  try {
    const dbState = mongoose.connection.readyState;
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    
    const result = {
      database: states[dbState],
      connectionString: process.env.MONGODB_URI ? 'Set' : 'Not set',
      environment: process.env.NODE_ENV || 'development',
      mongooseState: dbState
    };
    
    if (dbState === 1) {
      result.urlCount = await Url.countDocuments();
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: 'Database test failed',
      message: error.message
    });
  }
});

module.exports = router;