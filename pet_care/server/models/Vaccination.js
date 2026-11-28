const mongoose = require('mongoose');

const vaccinationSchema = new mongoose.Schema({
  pet: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pet',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vet: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  vaccineName: {
    type: String,
    required: true,
    trim: true
  },
  vaccineType: {
    type: String,
    enum: ['core', 'non-core', 'lifestyle'],
    default: 'core'
  },
  dateAdministered: {
    type: Date,
    required: true
  },
  nextDueDate: {
    type: Date,
    required: true
  },
  batchNumber: {
    type: String,
    trim: true
  },
  manufacturer: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['completed', 'overdue', 'upcoming'],
    default: 'completed'
  }
}, { timestamps: true });

module.exports = mongoose.model('Vaccination', vaccinationSchema);
