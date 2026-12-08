require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const hubsData = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Surat Diamond Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Rajkot Maintenance Hub', city: 'Rajkot', pincode: '360001', isOperational: false },
];

async function seed() {
  try {
    await connectDB();

    for (const hub of hubsData) {
      await Hub.findOneAndUpdate(
        { name: hub.name },
        { $setOnInsert: hub },
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log('Seeded hubs (at least 3 hubs, including one non-operational hub).');

    // Seed a delivery agent directly in MongoDB (since /register forces role: 'customer')
    const agentEmail = 'agent@swiftparcel.com';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded delivery agent account: agent@swiftparcel.com / Agent@123');
    } else {
      console.log('Delivery agent account already exists.');
    }

    await mongoose.connection.close();
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
