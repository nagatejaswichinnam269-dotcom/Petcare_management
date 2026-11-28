const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Pet = require('./models/Pet');
const Appointment = require('./models/Appointment');
const VetProfile = require('./models/VetProfile');
const Vaccination = require('./models/Vaccination');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([
    User.deleteMany({}),
    Pet.deleteMany({}),
    Appointment.deleteMany({}),
    VetProfile.deleteMany({}),
    Vaccination.deleteMany({})
  ]);
  console.log('Cleared existing data');

  const adminUser = await User.create({ name: 'Admin User', email: 'admin@petcare.com', password: 'admin123', role: 'admin', phone: '+1-555-0100' });
  const vetUser1 = await User.create({ name: 'Dr. Sarah Mitchell', email: 'sarah@petcare.com', password: 'vet1234', role: 'vet', phone: '+1-555-0101' });
  const vetUser2 = await User.create({ name: 'Dr. James Chen', email: 'james@petcare.com', password: 'vet1234', role: 'vet', phone: '+1-555-0102' });
  const owner1 = await User.create({ name: 'Alice Johnson', email: 'alice@example.com', password: 'owner123', role: 'owner', phone: '+1-555-0201', address: '123 Oak Street, Springfield' });
  const owner2 = await User.create({ name: 'Bob Williams', email: 'bob@example.com', password: 'owner123', role: 'owner', phone: '+1-555-0202', address: '456 Elm Ave, Riverside' });

  await VetProfile.create({
    user: vetUser1._id,
    specialization: 'Small Animal Medicine',
    licenseNumber: 'VET-2020-001',
    experience: 8,
    availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    availableHours: { start: '09:00', end: '17:00' },
    consultationFee: 80,
    bio: 'Dr. Mitchell specializes in small animal medicine with extensive experience in preventive care and chronic disease management.',
    rating: 4.8,
    totalReviews: 124,
    isAcceptingPatients: true
  });

  await VetProfile.create({
    user: vetUser2._id,
    specialization: 'Surgery & Emergency Care',
    licenseNumber: 'VET-2019-002',
    experience: 10,
    availableDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
    availableHours: { start: '08:00', end: '18:00' },
    consultationFee: 120,
    bio: 'Dr. Chen is an expert in surgical procedures and emergency veterinary care with a decade of hands-on experience.',
    rating: 4.9,
    totalReviews: 89,
    isAcceptingPatients: true
  });

  const pet1 = await Pet.create({ name: 'Buddy', species: 'dog', breed: 'Golden Retriever', age: 3, gender: 'male', weight: 28, color: 'Golden', owner: owner1._id });
  const pet2 = await Pet.create({ name: 'Whiskers', species: 'cat', breed: 'Persian', age: 5, gender: 'female', weight: 4.5, color: 'White', owner: owner1._id });
  const pet3 = await Pet.create({ name: 'Rex', species: 'dog', breed: 'German Shepherd', age: 2, gender: 'male', weight: 30, color: 'Black & Tan', owner: owner2._id });

  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const nextWeek = new Date(today); nextWeek.setDate(today.getDate() + 7);
  const lastWeek = new Date(today); lastWeek.setDate(today.getDate() - 7);

  const appt1 = await Appointment.create({
    pet: pet1._id, owner: owner1._id, vet: vetUser1._id,
    appointmentDate: tomorrow, appointmentTime: '10:00',
    type: 'checkup', status: 'confirmed', reason: 'Annual health checkup'
  });

  const appt2 = await Appointment.create({
    pet: pet2._id, owner: owner1._id, vet: vetUser2._id,
    appointmentDate: lastWeek, appointmentTime: '14:00',
    type: 'vaccination', status: 'completed',
    reason: 'Rabies booster', diagnosis: 'Healthy cat, no concerns', notes: 'Vaccinated successfully'
  });

  const appt3 = await Appointment.create({
    pet: pet3._id, owner: owner2._id, vet: vetUser1._id,
    appointmentDate: nextWeek, appointmentTime: '11:30',
    type: 'grooming', status: 'pending', reason: 'Full grooming session'
  });

  const threeMonthsAgo = new Date(today); threeMonthsAgo.setMonth(today.getMonth() - 3);
  const nineMonthsAgo = new Date(today); nineMonthsAgo.setMonth(today.getMonth() - 9);

  await Vaccination.create({
    pet: pet1._id, owner: owner1._id, vet: vetUser1._id,
    vaccineName: 'Rabies', vaccineType: 'core',
    dateAdministered: threeMonthsAgo,
    nextDueDate: new Date(today.getTime() + 9 * 30 * 24 * 60 * 60 * 1000),
    manufacturer: 'VetPharm', batchNumber: 'RB-2024-001', status: 'completed'
  });

  await Vaccination.create({
    pet: pet2._id, owner: owner1._id, vet: vetUser2._id,
    vaccineName: 'FVRCP', vaccineType: 'core',
    dateAdministered: nineMonthsAgo,
    nextDueDate: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000),
    manufacturer: 'AnimalHealth Inc', batchNumber: 'FV-2024-002', status: 'completed'
  });

  console.log('\n✅ Seed data created successfully!\n');
  console.log('Demo Accounts:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔑 Admin:     admin@petcare.com  / admin123');
  console.log('👨‍⚕️ Vet 1:    sarah@petcare.com  / vet1234');
  console.log('👨‍⚕️ Vet 2:    james@petcare.com  / vet1234');
  console.log('🐾 Owner 1:  alice@example.com  / owner123');
  console.log('🐾 Owner 2:  bob@example.com    / owner123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  process.exit(0);
};

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
