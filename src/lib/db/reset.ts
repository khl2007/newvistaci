
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { db } from './index';
import { sql } from 'drizzle-orm';

const tables = [
  'account',
  'booking',
  'cinema',
  'movie',
  'page',
  'session',
  'settings',
  'showtime',
  'slider',
  'user',
  'verificationToken',
  '__drizzle_migrations'
];

async function main() {
  console.log('Resetting database by dropping all tables...');
  try {
    for (const table of tables) {
      console.log(`Dropping table: ${table}`);
      await db.run(sql.raw(`DROP TABLE IF EXISTS \`${table}\`;`));
    }
    console.log('All tables dropped successfully.');
    process.exit(0);
  } catch (error: any) {
    console.error('Error dropping tables: ', error);
    process.exit(1);
  }
}

main();
