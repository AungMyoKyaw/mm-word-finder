const word = require('../models/word.model');

// Escape special regex characters to prevent ReDoS attacks
function escapeRegex(text) {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

function addWord(req, res) {
  const { burmese, english, type } = req.body;

  // Input validation
  if (!burmese || !english) {
    return res.status(400).json({ message: 'Both burmese and english fields are required' });
  }

  if (typeof burmese !== 'string' || typeof english !== 'string') {
    return res.status(400).json({ message: 'burmese and english must be strings' });
  }

  // Limit input length to prevent abuse
  if (burmese.length > 500 || english.length > 500) {
    return res.status(400).json({ message: 'Input exceeds maximum length of 500 characters' });
  }

  const newWord = new word({ burmese, english, type });
  newWord.save()
    .then(saved => {
      res.status(201).json(saved);
    })
    .catch(err => {
      const message = err.message || 'Failed to save word';
      res.status(400).json({ message });
    });
}

function findWord(req, res) {
  const text = req.query.word;

  // Input validation
  if (!text || typeof text !== 'string') {
    return res.status(400).json({ message: 'Word query parameter is required' });
  }

  // Limit query length to prevent abuse
  if (text.length > 100) {
    return res.status(400).json({ message: 'Query exceeds maximum length of 100 characters' });
  }

  const escapedText = escapeRegex(text);
  const isMyanmar = /[က-အ]/.test(text);
  const searchQuery = isMyanmar
    ? { burmese: new RegExp(escapedText, 'i') }
    : { english: new RegExp(escapedText, 'i') };

  word.find(searchQuery)
    .limit(10)
    .then(words => {
      res.json(words);
    })
    .catch(err => {
      res.status(500).json({ message: 'Failed to search words' });
    });
}

module.exports = {
  addWord,
  findWord
};
