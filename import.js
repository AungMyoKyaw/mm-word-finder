const mongoose = require('mongoose');
const config = require('./config/config');
const fs = require('fs');

const filePath = './ornagai/entab_uni.tsv';
const headers = ['english', 'type', 'burmese'];

// Database connection
const db = mongoose.connection;

mongoose.connect(config.dbUrl, {
  serverSelectionTimeoutMS: 5000
}).catch(err => {
  console.error('Connection error:', err.message);
  process.exit(1);
});

db.on('error', (err) => {
  console.error(`Database error: ${err.message}`);
});

db.once('open', () => {
  console.log('Connected to database');
});

db.on('disconnected', () => {
  console.log('Disconnected from database');
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close(() => {
    console.log('Database connection closed');
    process.exit(0);
  });
});

const word = require('./models/word.model');

fs.readFile(filePath, 'utf8', (err, data) => {
  if (err) {
    console.error('Error reading file:', err.message);
    process.exit(1);
    return;
  }

  const stringData = data.toString();
  const result = [];

  stringData.split('\n').forEach(line => {
    const obj = {};
    line.split('\t').forEach((wordValue, index) => {
      if (wordValue !== '') {
        obj[headers[index]] = wordValue;
      }
    });
    if (Object.keys(obj).length > 0) {
      result.push(obj);
    }
  });

  console.log(`Found ${result.length} entries to import`);
  console.log('Importing, please wait...');

  Promise.all(result.map(wordData => save(wordData)))
    .then(() => {
      console.log('Import completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('Import error:', error.message);
      process.exit(1);
    });
});

function save(data) {
  return new Promise((resolve, reject) => {
    const newWord = new word(data);
    newWord.save()
      .then(saved => {
        console.log(`Saved: ${saved.english}`);
        resolve(true);
      })
      .catch(err => {
        console.error(`Failed to save ${data.english}: ${err.message}`);
        resolve(false);
      });
  });
}
