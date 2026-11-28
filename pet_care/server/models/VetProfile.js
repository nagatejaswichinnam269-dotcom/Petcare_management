const mongoose = require('mongoose');

const vetProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  specialization: {
    type: String,
    required: true,
    trim: true
  },
  licenseNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  experience: {
    type: Number,
    required: true,
    min: 0
  },
  qualifications: [{
    degree: String,
    institution: String,
    year: Number
  }],
  availableDays: [{
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  }],
  availableHours: {
    start: { type: String, default: '09:00' },
    end: { type: String, default: '17:00' }
  },
  consultationFee: {
    type: Number,
    default: 0
  },
  bio: {
    type: String,
    trim: true
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  isAcceptingPatients: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('VetProfile', vetProfileSchema);
