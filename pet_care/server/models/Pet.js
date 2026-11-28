const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  species: {
    type: String,
    required: true,
    enum: ['dog', 'cat', 'bird', 'rabbit', 'hamster', 'fish', 'reptile', 'other']
  },
  breed: {
    type: String,
    trim: true
  },
  age: {
    type: Number,
    required: true,
    min: 0
  },
  gender: {
    type: String,
    enum: ['male', 'female'],
    required: true
  },
  weight: {
    type: Number,
    min: 0
  },
  color: {
    type: String,
    trim: true
  },
  microchipId: {
    type: String,
    trim: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  image: {
    type: String,
    default: null
  },
  medicalHistory: [{
    date: { type: Date, default: Date.now },
    condition: String,
    treatment: String,
    notes: String,
    vet: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Pet', petSchema);
