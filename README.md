# ⚙ Backend Documentation - URL Shortener API

## 📋 Overview

A robust Node.js backend API for the URL Shortener application built with Express.js and MongoDB, featuring RESTful endpoints, real-time analytics, and production-ready architecture.

![](https://img.shields.io/badge/Node.js-18+-green)
![](https://img.shields.io/badge/Express.js-4.18.2-lightgrey)
![](https://img.shields.io/badge/MongoDB-5.0+-green)
![](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

### 🔗 Core API Features

1 URL Shortening: RESTful endpoint for creating short URLs

2 Redirection System: Efficient 302 redirects to original URLs

3 Visit Tracking: Real-time analytics with MongoDB increments

4 Data Persistence: MongoDB Atlas cloud database

5 CORS Enabled: Cross-origin request support

## 🛡 Production Features

1 Error Handling: Comprehensive error management

2 Input Validation: URL format and data validation

3 Rate Limiting Ready: Prepared for request limiting

4 Health Monitoring: API health check endpoints

5 Serverless Ready: Optimized for Vercel deployment

## 🏗 Architecture
text
```
backend/
├── 📁 models/
│   └── Url.js                 # MongoDB schema and model
├── 📁 routes/
│   └── urlRoutes.js           # Express route handlers
├── 📁 config/
│   └── db.js                  # MongoDB connection setup
├── server.js                  # Express application entry point
├── package.json
├── vercel.json
└── .env
```

## 🗄 Database Schema
URL Model

javascript
```
const urlSchema = new mongoose.Schema({
    longUrl: {
        type: String,
        required: true
    },
    shortCode: {
        type: String,
        required: true,
        unique: true
    },
    visits: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});
```

### Fields:

1 longUrl: Original URL (required)

2 shortCode: Unique short identifier (auto-generated)

3 visits: Visit counter with auto-increment

4 createdAt: Automatic timestamp

## 🌐 API Endpoints

### 🔍 Health Check
http
### GET /api/health
Response:

json
``` 
{
  "status": "OK",
  "database": "connected",
  "timestamp": "2025-10-08T10:06:11.940Z",
  "environment": "production"
}
```

## 📋 Get All URLs

http
### GET /api/urls
Response: Array of URL objects

json
```
[
  {
    "_id": "68e61b33c98b2d3f58a0caed",
    "longUrl": "https://example.com",
    "shortCode": "Y8B7YzIS0",
    "visits": 2,
    "createdAt": "2025-10-08T08:05:07.366Z",
    "__v": 0
  }
]
```

## ➕ Create Short URL

http
### POST /shorten
Content-Type: application/json
```
{
  "longUrl": "https://example.com/very-long-url-path"
}
```

Response:

json
```
{
  "longUrl": "https://example.com/very-long-url-path",
  "shortCode": "abc123def",
  "shortUrl": "https://boldback.vercel.app/abc123def",
  "visits": 0,
  "createdAt": "2025-10-08T10:15:30.123Z"
}
```

## 🔄 Redirect to Original URL
http
### GET /:shortCode

### Behavior:

302 Redirect to original URL

Auto-increments visit counter

404 if short code not found

## 🐛 Debug Endpoint
http
### GET /api/debug-db
```
Response: Database connection details and statistics
```

## ⚙ Configuration

Environment Variables
env
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/urlshortener
PORT=5000
NODE_ENV=production
CLIENT_URL=https://boldfront.vercel.app
```

Server Configuration
```
File: server.js
```

## Key Features:

CORS configuration for frontend domains

Express middleware setup

Error handling middleware

Production optimizations

javascript
```
// CORS Configuration
app.use(cors({
    origin: [
        "https://boldfront.vercel.app",
        "http://localhost:5173"
    ],
    credentials: true
}));
```

## 🗃 Database Layer
Connection Management
```
File: config/db.js
```

## Features:

Connection caching for serverless environments

Error handling and retry logic

Production-ready connection pooling

javascript
```
// Serverless-optimized connection
const connectDB = async () => {
  if (cached.conn) return cached.conn;
  
  cached.promise = mongoose.connect(process.env.MONGODB_URI, {
    bufferCommands: false,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });
  
  cached.conn = await cached.promise;
  return cached.conn;
};
```

## 🛡 Security Features
Input Validation
URL format validation

MongoDB injection prevention

Request body sanitization

CORS Configuration
javascript
```
app.use(cors({
    origin: function (origin, callback) {
        const allowedOrigins = ["https://boldfront.vercel.app"];
        if (!origin || allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
```

## 📊 Error Handling
HTTP Status Codes
```
200: Success

201: Created

302: Redirect

400: Bad Request (invalid URL)

404: Not Found (short code not found)

500: Internal Server Error

503: Service Unavailable (database issues)
```

Error Responses
json
```
{
  "error": "Database not connected",
  "message": "Please check MongoDB connection",
  "mongooseState": 0
}
```

## 🚀 Installation & Setup
Prerequisites
Node.js 18+

MongoDB Atlas account
```
npm or yarn
```

Local Development
bash
```
# Clone repository
git clone <repository-url>
cd backend

# Install dependencies
npm install

# Set environment variables
echo "MONGODB_URI=your_mongodb_connection_string" > .env
echo "PORT=5000" >> .env
echo "CLIENT_URL=http://localhost:5173" >> .env

# Start development server
npm run dev
Production Setup
bash
# Start production server
npm start
🌐 Deployment
Vercel Deployment
bash
# Install Vercel CLI
npm install -g vercel

# Deploy to Vercel
vercel --prod

# Set environment variables in Vercel dashboard
Vercel Configuration
json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ]
}
```

## 🛠 Dependencies
Production Dependencies
json
```
{
  "express": "^4.18.2",
  "mongoose": "^8.0.3",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "shortid": "^2.2.16"
}
```

Development Dependencies
json
```
{
  "nodemon": "^3.0.2"
}
```

## 📈 Performance Optimizations
Database Optimizations
Connection pooling

Query optimization

Indexed shortCode field

Efficient visit counting

Server Optimizations
Middleware optimization

Response compression ready

Efficient error handling

Serverless function optimization

## 🔍 Monitoring & Logging
Health Endpoints
/api/health: Basic API health

/api/debug-db: Database connection details

Logging
Request logging for debugging

Error logging with context

Database connection logs

## 🤝 API Usage Examples
Using curl
bash
```
# Health check
curl https://boldback.vercel.app/api/health
```
```
# Create short URL
curl -X POST https://boldback.vercel.app/shorten \
  -H "Content-Type: application/json" \
  -d '{"longUrl":"https://example.com"}'

# Redirect test
curl -I https://boldback.vercel.app/abc123def
Using JavaScript
javascript
const response = await fetch('https://boldback.vercel.app/shorten', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({longUrl: 'https://example.com'})
});
const data = await response.json();
```

## 🐛 Troubleshooting
Common Issues
MongoDB Connection Failed

Check MONGODB_URI environment variable

Verify network access in MongoDB Atlas

Check database user permissions

CORS Errors

Verify CLIENT_URL environment variable

Check frontend domain in CORS configuration

Short Code Collisions

shortid generates unique codes

MongoDB unique index prevents duplicates

## 📄 License
MIT License - see LICENSE file for details.
----
### Built with Node.js & Express | Deployed on Vercel | Database: MongoDB Atlas
