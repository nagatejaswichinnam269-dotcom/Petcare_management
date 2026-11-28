const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Pet = require('../models/Pet');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'owner') filter.owner = req.user._id;
    else if (req.user.role === 'vet') filter.vet = req.user._id;

    const { status, startDate, endDate } = req.query;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.appointmentDate = {};
      if (startDate) filter.appointmentDate.$gte = new Date(startDate);
      if (endDate) filter.appointmentDate.$lte = new Date(endDate);
    }

    const appointments = await Appointment.find(filter)
      .populate('pet', 'name species breed image')
      .populate('owner', 'name email phone')
      .populate('vet', 'name email')
      .sort({ appointmentDate: -1 });
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('pet', 'name species breed image age gender')
      .populate('owner', 'name email phone address')
      .populate('vet', 'name email');
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, authorize('owner', 'admin'), async (req, res) => {
  try {
    const { petId, vetId, appointmentDate, appointmentTime, type, reason, duration } = req.body;
    const pet = await Pet.findById(petId);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    if (req.user.role === 'owner' && pet.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'This pet does not belong to you' });
    }
    const appointment = new Appointment({
      pet: petId,
      owner: req.user.role === 'owner' ? req.user._id : pet.owner,
      vet: vetId,
      appointmentDate,
      appointmentTime,
      type,
      reason,
      duration: duration || 30
    });
    await appointment.save();
    await appointment.populate([
      { path: 'pet', select: 'name species breed' },
      { path: 'owner', select: 'name email' },
      { path: 'vet', select: 'name email' }
    ]);
    res.status(201).json({ appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    if (req.user.role === 'owner') {
      const { appointmentDate, appointmentTime, reason } = req.body;
      if (['completed', 'cancelled'].includes(appointment.status)) {
        return res.status(400).json({ message: 'Cannot modify this appointment' });
      }
      appointment.appointmentDate = appointmentDate || appointment.appointmentDate;
      appointment.appointmentTime = appointmentTime || appointment.appointmentTime;
      appointment.reason = reason || appointment.reason;
    } else if (req.user.role === 'vet' || req.user.role === 'admin') {
      const { status, notes, diagnosis, prescription, followUpDate, sessionStartTime, sessionEndTime, actualDuration } = req.body;
      appointment.status = status || appointment.status;
      appointment.notes = notes !== undefined ? notes : appointment.notes;
      appointment.diagnosis = diagnosis !== undefined ? diagnosis : appointment.diagnosis;
      appointment.prescription = prescription !== undefined ? prescription : appointment.prescription;
      appointment.followUpDate = followUpDate !== undefined ? followUpDate : appointment.followUpDate;
      if (sessionStartTime !== undefined) appointment.sessionStartTime = sessionStartTime;
      if (sessionEndTime !== undefined) appointment.sessionEndTime = sessionEndTime;
      if (actualDuration !== undefined) appointment.actualDuration = Number(actualDuration);
    }
    await appointment.save();
    await appointment.populate([
      { path: 'pet', select: 'name species breed image' },
      { path: 'owner', select: 'name email phone' },
      { path: 'vet', select: 'name email' }
    ]);
    res.json({ appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Doctor starts the consultation session with the pet
router.post('/:id/start-session', authenticate, authorize('vet', 'admin'), async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (req.user.role === 'vet' && appointment.vet.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the assigned veterinarian can start this session' });
    }
    appointment.status = 'in-progress';
    appointment.sessionStartTime = new Date();
    appointment.sessionEndTime = null;
    await appointment.save();
    await appointment.populate([
      { path: 'pet', select: 'name species breed image age gender' },
      { path: 'owner', select: 'name email phone' },
      { path: 'vet', select: 'name email' }
    ]);
    res.json({ appointment, message: 'Consultation session started' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Doctor completes their work and stops the session, recording actual time with the pet
router.post('/:id/stop-session', authenticate, authorize('vet', 'admin'), async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (req.user.role === 'vet' && appointment.vet.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the assigned veterinarian can stop this session' });
    }
    const endTime = new Date();
    appointment.sessionEndTime = endTime;
    const start = appointment.sessionStartTime ? new Date(appointment.sessionStartTime) : endTime;
    const calculatedMinutes = Math.max(1, Math.round((endTime.getTime() - start.getTime()) / 60000));
    const { actualDuration, diagnosis, prescription, notes, followUpDate } = req.body;
    appointment.actualDuration = (actualDuration !== undefined && actualDuration !== null && !isNaN(Number(actualDuration)))
      ? Number(actualDuration)
      : calculatedMinutes;
    appointment.status = 'completed';
    if (diagnosis !== undefined) appointment.diagnosis = diagnosis;
    if (prescription !== undefined) appointment.prescription = prescription;
    if (notes !== undefined) appointment.notes = notes;
    if (followUpDate !== undefined) appointment.followUpDate = followUpDate;

    await appointment.save();
    await appointment.populate([
      { path: 'pet', select: 'name species breed image age gender' },
      { path: 'owner', select: 'name email phone' },
      { path: 'vet', select: 'name email' }
    ]);
    res.json({ appointment, message: 'Session stopped and consultation marked as completed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (req.user.role === 'owner' && appointment.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    res.json({ message: 'Appointment cancelled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
