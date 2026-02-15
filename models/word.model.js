const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const wordSchema = new Schema({
  burmese: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  english: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    index: true
  },
  type: {
    type: String,
    lowercase: true,
    trim: true
  }
});

wordSchema.pre('save', function(next) {
  const isMyanmar = /[က-အ]/.test(this.burmese);
  const isEnglishValid = this.english && this.english.length > 0;

  if (isMyanmar && isEnglishValid) {
    next();
  } else if (!isMyanmar) {
    next(new Error('Invalid Burmese text: must contain Burmese characters'));
  } else {
    next(new Error('Invalid English text: must be a non-empty string'));
  }
});

module.exports = mongoose.model('Word', wordSchema);
