const express = require('express');
const mongoose = require('mongoose');
const compression = require('compression');
const glob = require('glob');
const bodyParser = require('body-parser');
const next = require('next');

const config = require('./config/config');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

// Database connection with modern mongoose options
const db = mongoose.connection;

mongoose.connect(config.dbUrl, {
  serverSelectionTimeoutMS: 5000
}).catch(err => {
  console.error('Initial connection error:', err.message);
  if (!dev) {
    process.exit(1);
  }
});

db.on('error', (err) => {
  console.error(`Database connection error: ${err.message}`);
});

db.once('open', () => {
  console.log(`Connected to database`);
});

db.on('disconnected', () => {
  console.log('Disconnected from database');
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close(() => {
    console.log('Database connection closed through app termination');
    process.exit(0);
  });
});

app.prepare()
  .then(() => {
    const server = express();

    // Middleware
    server.use(compression());
    server.use(bodyParser.json({ limit: '1mb' }));

    // Security: Add basic headers
    server.use((req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      next();
    });

    // Load routes
    const routeList = glob.sync('./routes/*.js');
    routeList.forEach(route => {
      server.use('/api', require(route));
    });

    // Handle all other routes with Next.js
    server.get('*', (req, res) => {
      return handle(req, res);
    });

    server.listen(config.port, (err) => {
      if (err) {
        console.error('Server startup error:', err);
        process.exit(1);
      }
      console.log(`Server running on port ${config.port}`);
    });
  })
  .catch(err => {
    console.error('Next.js preparation error:', err.stack);
    process.exit(1);
  });
