require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const users = [
  { username: 'admin', password: 'admin123', role: 'admin', walletBalance: 0 },
  { username: 'alice', password: 'password123', role: 'user', walletBalance: 1000 },
  { username: 'bob', password: 'password123', role: 'user', walletBalance: 1000 },
  { username: 'charlie', password: 'password123', role: 'user', walletBalance: 1000 },
  { username: 'diana', password: 'password123', role: 'user', walletBalance: 1000 },
  { username: 'edward', password: 'password123', role: 'user', walletBalance: 1000 },
  { username: 'fiona', password: 'password123', role: 'user', walletBalance: 1000 },
  { username: 'george', password: 'password123', role: 'user', walletBalance: 1000 },
  { username: 'hannah', password: 'password123', role: 'user', walletBalance: 1000 },
  { username: 'ivan', password: 'password123', role: 'user', walletBalance: 1000 },
  { username: 'julia', password: 'password123', role: 'user', walletBalance: 1000 },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    // Create users (passwords will be hashed by pre-save hook)
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Created user: ${userData.username} (${userData.role})`);
    }

    console.log('\n🎉 Seed complete!');
    console.log('\nCredentials:');
    console.log('  Admin:  admin / admin123');
    console.log('  Users:  alice, bob, charlie, diana, edward, fiona, george, hannah, ivan, julia');
    console.log('  All user passwords: password123');
    console.log('  Starting wallet balance: ₹1000 each');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
