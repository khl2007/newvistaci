
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import { migrate } from 'drizzle-orm/libsql/migrator';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set in your .env.local file.');
}

const client = createClient({
  url: process.env.DATABASE_URL,
  authToken: process.env.DATABASE_AUTH_TOKEN,
});

const db = drizzle(client);

async function main() {
    try {
        await migrate(db, { migrationsFolder: 'drizzle' });
        console.log('Migrations applied successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Error applying migrations:', error);
        process.exit(1);
    }
}

main();
