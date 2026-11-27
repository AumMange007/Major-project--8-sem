/**
 * Secure admin provisioning (there is NO public admin registration).
 *
 *   1. Put ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD in backend/.env
 *   2. Run:  npm run seed:admin
 *   3. Remove the ADMIN_* lines from .env
 *
 * To promote an EXISTING user account:  npm run seed:admin -- --promote
 */
import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../config/db.js';
import { ROLES, User } from '../models/User.js';
import { registerSchema } from '../validators/auth.validator.js';

dotenv.config({ quiet: true });
const promote = process.argv.includes('--promote');

async function main() {
  const input = registerSchema.safeParse({
    name: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    phone: process.env.ADMIN_PHONE,
    password: process.env.ADMIN_PASSWORD,
  });
  if (!input.success) {
    console.error('Set valid ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE and ADMIN_PASSWORD in backend/.env:');
    input.error.issues.forEach((i) => console.error(`  - ${i.path.join('.')}: ${i.message}`));
    process.exitCode = 1;
    return;
  }

  await connectDB();
  await User.init();

  const existing = await User.findOne({ email: input.data.email });
  if (existing) {
    if (existing.role === ROLES.ADMIN) {
      console.log(`${existing.email} is already an admin. Nothing to do.`);
    } else if (promote) {
      existing.role = ROLES.ADMIN;
      await existing.save();
      console.log(`Promoted existing user ${existing.email} to admin.`);
    } else {
      console.error(`${existing.email} already exists as a normal user. Re-run with "-- --promote" to upgrade it.`);
      process.exitCode = 1;
    }
    return;
  }

  const admin = await User.create({ ...input.data, role: ROLES.ADMIN });
  console.log(`Admin created: ${admin.email}. You can now remove the ADMIN_* values from .env.`);
}

main()
  .catch((error) => {
    console.error('Failed to create admin:', error.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
