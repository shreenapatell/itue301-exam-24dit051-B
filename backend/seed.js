// Usage: npm run seed
require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Pune Central Hub', city: 'Pune', pincode: '411001', isOperational: true },
    { name: 'Mumbai Andheri Hub', city: 'Mumbai', pincode: '400053', isOperational: true },
    { name: 'Nashik Road Hub', city: 'Nashik', pincode: '422101', isOperational: false },
  ]);

  const hash = await bcrypt.hash('agent123', 10);
  await Customer.updateOne(
    { email: 'agent@swiftparcel.com' },
    { $set: { name: 'Demo Agent', email: 'agent@swiftparcel.com', password: hash, phone: '9999999999', role: 'agent' } },
    { upsert: true }
  );

  console.log('Seeded 3 hubs (1 non-operational) and agent@swiftparcel.com / agent123');
  await mongoose.disconnect();
})();
