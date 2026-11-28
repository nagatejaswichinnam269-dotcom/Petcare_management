const express = require('express');
const router = express.Router();
const User = require('../models/User');
const VetProfile = require('../models/VetProfile');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const vetProfiles = await VetProfile.find({ isAcceptingPatients: true })
      .populate('user', 'name email phone avatar')
      .sort({ rating: -1 });
    res.json({ vets: vetProfiles });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/all', authenticate, authorize('admin'), async (req, res) => {
  try {
    const vetProfiles = await VetProfile.find()
      .populate('user', 'name email phone avatar isActive')
      .sort({ createdAt: -1 });
    res.json({ vets: vetProfiles });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/my-profile', authenticate, authorize('vet'), async (req, res) => {
  try {
    const profile = await VetProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Vet profile not found' });
    res.json({ profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const profile = await VetProfile.findById(req.params.id)
      .populate('user', 'name email phone avatar');
    if (!profile) return res.status(404).json({ message: 'Vet not found' });
    res.json({ vet: profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/profile', authenticate, authorize('vet'), async (req, res) => {
  try {
    const existing = await VetProfile.findOne({ user: req.user._id });
    if (existing) return res.status(400).json({ message: 'Profile already exists' });
    const { specialization, licenseNumber, experience, qualifications, availableDays, availableHours, consultationFee, bio } = req.body;
    const profile = new VetProfile({
      user: req.user._id,
      specialization, licenseNumber, experience,
      qualifications, availableDays, availableHours,
      consultationFee, bio
    });
    await profile.save();
    await profile.populate('user', 'name email');
    res.status(201).json({ profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/profile', authenticate, authorize('vet', 'admin'), async (req, res) => {
  try {
    const { specialization, experience, qualifications, availableDays, availableHours, consultationFee, bio, isAcceptingPatients } = req.body;
    const profile = await VetProfile.findOneAndUpdate(
      { user: req.user._id },
      { specialization, experience, qualifications, availableDays, availableHours, consultationFee, bio, isAcceptingPatients },
      { new: true }
    ).populate('user', 'name email');
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json({ profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/admin/users', authenticate, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/admin/users', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, role, phone, address, specialization, experience } = req.body;
    const normalizedEmail = email ? email.toLowerCase().trim() : '';
    if (!normalizedEmail) return res.status(400).json({ message: 'Email is required' });
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    const user = new User({
      name: name?.trim(),
      email: normalizedEmail,
      password: password || 'user123',
      role: role || 'owner',
      phone: phone?.trim(),
      address: address?.trim()
    });
    await user.save();
    if (user.role === 'vet') {
      const vetProfile = new VetProfile({
        user: user._id,
        specialization: specialization || 'General Veterinary Medicine',
        licenseNumber: `VET-${Date.now().toString().slice(-6)}`,
        experience: Number(experience) || 1,
        isAcceptingPatients: true
      });
      await vetProfile.save();
    }
    res.status(201).json({ user: user.toJSON() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/admin/users/:id/status', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
