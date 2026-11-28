const express = require('express');
const router = express.Router();
const Vaccination = require('../models/Vaccination');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const filter = req.user.role === 'owner' ? { owner: req.user._id } : {};
    const { petId } = req.query;
    if (petId) filter.pet = petId;
    const vaccinations = await Vaccination.find(filter)
      .populate('pet', 'name species breed')
      .populate('owner', 'name email')
      .populate('vet', 'name')
      .sort({ dateAdministered: -1 });
    res.json({ vaccinations });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, authorize('vet', 'admin'), async (req, res) => {
  try {
    const { petId, ownerId, vaccineName, vaccineType, dateAdministered, nextDueDate, batchNumber, manufacturer, notes } = req.body;
    const vaccination = new Vaccination({
      pet: petId,
      owner: ownerId,
      vet: req.user._id,
      vaccineName, vaccineType, dateAdministered,
      nextDueDate, batchNumber, manufacturer, notes
    });
    await vaccination.save();
    await vaccination.populate([
      { path: 'pet', select: 'name species' },
      { path: 'owner', select: 'name email' },
      { path: 'vet', select: 'name' }
    ]);
    res.status(201).json({ vaccination });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authenticate, authorize('vet', 'admin'), async (req, res) => {
  try {
    const { vaccineName, vaccineType, dateAdministered, nextDueDate, batchNumber, manufacturer, notes, status } = req.body;
    const vaccination = await Vaccination.findByIdAndUpdate(
      req.params.id,
      { vaccineName, vaccineType, dateAdministered, nextDueDate, batchNumber, manufacturer, notes, status },
      { new: true }
    ).populate('pet', 'name species');
    if (!vaccination) return res.status(404).json({ message: 'Vaccination not found' });
    res.json({ vaccination });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, authorize('vet', 'admin'), async (req, res) => {
  try {
    const vaccination = await Vaccination.findByIdAndDelete(req.params.id);
    if (!vaccination) return res.status(404).json({ message: 'Vaccination not found' });
    res.json({ message: 'Vaccination record deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
