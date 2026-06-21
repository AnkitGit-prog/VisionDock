/**
 * Seed Script — Creates initial admin account
 * Run once after deployment: node scripts/seedAdmin.js
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Force Google DNS so MongoDB SRV records resolve on restricted networks
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const existingAdmin = await Admin.findOne({ email: process.env.ADMIN_EMAIL });

    if (existingAdmin) {
      console.log('⚠️  Admin already exists:', existingAdmin.email);
      process.exit(0);
    }

    const admin = new Admin({
      email: process.env.ADMIN_EMAIL || 'admin@college.edu',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
      role: 'superadmin',
    });

    await admin.save();
    console.log('✅ Admin created successfully:', admin.email);
    console.log('🔑 Password:', process.env.ADMIN_PASSWORD);
    console.log('\n⚠️  IMPORTANT: Change the password after first login!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
