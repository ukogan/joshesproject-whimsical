const bcrypt = require('bcrypt');
const pool = require('../db');

const SALT_ROUNDS = 10;

// Default users to seed - customize these
const users = [
  { username: 'admin', password: 'admin123', displayName: 'Admin User', email: 'admin@example.com' },
  { username: 'josh', password: 'josh123', displayName: 'Josh', email: 'josh@example.com' },
];

// Default departments to seed
const departments = [
  'Engineering',
  'Product',
  'Design',
  'Operations',
  'Sales',
];

async function seedUsers() {
  try {
    console.log('Seeding database...');

    // Seed departments
    for (const name of departments) {
      await pool.query(
        `INSERT INTO departments (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
        [name]
      );
    }
    console.log(`Seeded ${departments.length} departments`);

    // Seed users
    for (const user of users) {
      const passwordHash = await bcrypt.hash(user.password, SALT_ROUNDS);
      await pool.query(
        `INSERT INTO users (username, password_hash, display_name, email)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (username) DO UPDATE SET
           password_hash = $2,
           display_name = $3,
           email = $4`,
        [user.username, passwordHash, user.displayName, user.email]
      );
    }
    console.log(`Seeded ${users.length} users`);

    console.log('Database seeded successfully');
    console.log('Default credentials:');
    users.forEach(u => console.log(`  ${u.username} / ${u.password}`));

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedUsers();
