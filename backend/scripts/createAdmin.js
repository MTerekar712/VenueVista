/**
 * Secure initial admin setup script.
 * Usage:
 *   Set ADMIN_EMAIL, ADMIN_PASSWORD, and optionally ADMIN_NAME in backend/.env
 *   (or pass via environment variables) and run:
 *   node scripts/createAdmin.js
 *
 * - Promotes an existing user with ADMIN_EMAIL to 'admin' OR creates a new admin account.
 * - Never exposes credentials in frontend code.
 */
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

async function run() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'VenueVista Admin').trim();

  if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    console.error('Error: Valid ADMIN_EMAIL environment variable is required.');
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ email }).select('+passwordHash');
  if (existing) {
    existing.role = 'admin';
    existing.isActive = true;
    if (password && password.length >= 8 && !existing.passwordHash) {
      existing.passwordHash = await bcrypt.hash(password, 12);
      const providers = new Set(existing.authProviders || []);
      providers.add('local');
      existing.authProviders = Array.from(providers);
      existing.authProvider = existing.authProviders.includes('google') ? 'both' : 'local';
    }
    await existing.save();
    console.log(`Existing account (${existing.email}) updated with role='admin'.`);
    process.exit(0);
  }

  if (!password || password.length < 8) {
    console.error('Error: ADMIN_PASSWORD (minimum 8 characters) is required when creating a new admin account.');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const adminUser = await User.create({
    name,
    email,
    passwordHash,
    authProvider: 'local',
    authProviders: ['local'],
    role: 'admin',
    isActive: true,
  });

  console.log(`Admin account created successfully: ${adminUser.email}`);
  process.exit(0);
}

run().catch((err) => {
  console.error('Failed to setup admin:', err.message);
  process.exit(1);
});
