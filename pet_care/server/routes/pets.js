const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Pet = require('../models/Pet');
const { authenticate, authorize } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/pets/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'pet-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/', authenticate, async (req, res) => {
  try {
    const filter = req.user.role === 'owner' ? { owner: req.user._id, isActive: true } : { isActive: true };
    const pets = await Pet.find(filter)
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ pets });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id)
      .populate('owner', 'name email phone')
      .populate('medicalHistory.vet', 'name');
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    if (req.user.role === 'owner' && pet.owner._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json({ pet });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, authorize('owner', 'admin'), upload.single('image'), async (req, res) => {
  try {
    const { name, species, breed, age, gender, weight, color, microchipId } = req.body;
    const pet = new Pet({
      name, species, breed, age, gender, weight, color, microchipId,
      owner: req.user._id,
      image: req.file ? `/uploads/pets/${req.file.filename}` : null
    });
    await pet.save();
    await pet.populate('owner', 'name email');
    res.status(201).json({ pet });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authenticate, upload.single('image'), async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    if (req.user.role === 'owner' && pet.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const { name, species, breed, age, gender, weight, color, microchipId } = req.body;
    const updateData = { name, species, breed, age, gender, weight, color, microchipId };
    if (req.file) updateData.image = `/uploads/pets/${req.file.filename}`;
    const updatedPet = await Pet.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('owner', 'name email');
    res.json({ pet: updatedPet });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    if (req.user.role === 'owner' && pet.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    pet.isActive = false;
    await pet.save();
    res.json({ message: 'Pet removed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/medical-history', authenticate, authorize('vet', 'admin'), async (req, res) => {
  try {
    const { condition, treatment, notes } = req.body;
    const pet = await Pet.findByIdAndUpdate(
      req.params.id,
      { $push: { medicalHistory: { condition, treatment, notes, vet: req.user._id, date: new Date() } } },
      { new: true }
    ).populate('medicalHistory.vet', 'name');
    res.json({ pet });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
