const env = process.env.NODE_ENV === 'production' ? 'production' : 'development';

const config = {
  development: {
    port: process.env.PORT || 3000,
    dbUrl: process.env.MWF_DB_URL || 'mongodb://localhost:27017/mm-word-finder'
  },
  production: {
    port: process.env.PORT || 80,
    dbUrl: process.env.MWF_DB_URL
  }
};

// Validate required configuration in production
if (env === 'production' && !config.production.dbUrl) {
  console.error('ERROR: MWF_DB_URL environment variable is required in production');
  process.exit(1);
}

module.exports = config[env];
