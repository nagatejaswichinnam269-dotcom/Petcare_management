const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Pet = require('./models/Pet');
const Appointment = require('./models/Appointment');
const VetProfile = require('./models/VetProfile');
const Vaccination = require('./models/Vaccination');

const clearData = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/petcare';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB at:', uri);

  const [usersDeleted, petsDeleted, appointmentsDeleted, vetProfilesDeleted, vaccinationsDeleted] = await Promise.all([
    User.deleteMany({}),
    Pet.deleteMany({}),
    Appointment.deleteMany({}),
    VetProfile.deleteMany({}),
    Vaccination.deleteMany({})
  ]);

  console.log('Deleted records summary:');
  console.log(`- Users: ${usersDeleted.deletedCount}`);
  console.log(`- Pets: ${petsDeleted.deletedCount}`);
  console.log(`- Appointments: ${appointmentsDeleted.deletedCount}`);
  console.log(`- Vet Profiles: ${vetProfilesDeleted.deletedCount}`);
  console.log(`- Vaccinations: ${vaccinationsDeleted.deletedCount}`);
  console.log('\nAll existing data has been successfully cleared.');

  await mongoose.disconnect();
  process.exit(0);
};

clearData().catch((err) => {
  console.error('Error clearing data:', err);
  process.exit(1);
});
