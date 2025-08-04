
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';

const url = process.env.DATABASE_URL;
const authToken = process.env.DATABASE_AUTH_TOKEN;

if (!url) {
  throw new Error('DATABASE_URL is not set in your .env.local file.');
}

// Create a single, persistent client instance
const client = createClient({
  url: url,
  authToken: authToken,
});

// Export the drizzle instance directly
export const db = drizzle(client, { schema });
