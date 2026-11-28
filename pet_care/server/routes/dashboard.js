const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Pet = require('../models/Pet');
const Appointment = require('../models/Appointment');
const Vaccination = require('../models/Vaccination');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/stats', authenticate, async (req, res) => {
  try {
    if (req.user.role === 'owner') {
      const [totalPets, appointments, vaccinations] = await Promise.all([
        Pet.countDocuments({ owner: req.user._id, isActive: true }),
        Appointment.find({ owner: req.user._id }).lean(),
        Vaccination.find({ owner: req.user._id }).lean()
      ]);
      const upcomingAppointments = appointments.filter(a =>
        new Date(a.appointmentDate) >= new Date() && a.status !== 'cancelled'
      ).length;
      const completedAppointments = appointments.filter(a => a.status === 'completed').length;
      const pendingVaccinations = vaccinations.filter(a =>
        new Date(a.nextDueDate) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      ).length;
      return res.json({ totalPets, upcomingAppointments, completedAppointments, pendingVaccinations });
    }

    if (req.user.role === 'vet') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      const [todayAppointments, pendingAppointments, completedToday, totalPatients] = await Promise.all([
        Appointment.countDocuments({ vet: req.user._id, appointmentDate: { $gte: today, $lt: tomorrow } }),
        Appointment.countDocuments({ vet: req.user._id, status: 'pending' }),
        Appointment.countDocuments({ vet: req.user._id, status: 'completed', appointmentDate: { $gte: today, $lt: tomorrow } }),
        Appointment.distinct('owner', { vet: req.user._id }).then(ids => ids.length)
      ]);
      return res.json({ todayAppointments, pendingAppointments, completedToday, totalPatients });
    }

    if (req.user.role === 'admin') {
      const [totalUsers, totalPets, totalAppointments, pendingAppointments, completedAppointments] = await Promise.all([
        User.countDocuments({ isActive: true }),
        Pet.countDocuments({ isActive: true }),
        Appointment.countDocuments(),
        Appointment.countDocuments({ status: 'pending' }),
        Appointment.countDocuments({ status: 'completed' })
      ]);
      const roleBreakdown = await User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]);
      return res.json({ totalUsers, totalPets, totalAppointments, pendingAppointments, completedAppointments, roleBreakdown });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/recent-appointments', authenticate, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'owner') filter.owner = req.user._id;
    else if (req.user.role === 'vet') filter.vet = req.user._id;

    const appointments = await Appointment.find(filter)
      .populate('pet', 'name species breed image')
      .populate('owner', 'name email')
      .populate('vet', 'name')
      .sort({ createdAt: -1 })
      .limit(5);
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/upcoming-vaccinations', authenticate, async (req, res) => {
  try {
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const filter = req.user.role === 'owner'
      ? { owner: req.user._id, nextDueDate: { $lte: thirtyDaysFromNow } }
      : { nextDueDate: { $lte: thirtyDaysFromNow } };

    const vaccinations = await Vaccination.find(filter)
      .populate('pet', 'name species breed')
      .populate('owner', 'name email')
      .sort({ nextDueDate: 1 })
      .limit(5);
    res.json({ vaccinations });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/appointment-chart', authenticate, authorize('vet', 'admin'), async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const filter = req.user.role === 'vet'
      ? { vet: req.user._id, appointmentDate: { $gte: sixMonthsAgo } }
      : { appointmentDate: { $gte: sixMonthsAgo } };

    const data = await Appointment.aggregate([
      { $match: filter },
      { $group: {
        _id: { month: { $month: '$appointmentDate' }, year: { $year: '$appointmentDate' } },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    res.json({ chartData: data });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
