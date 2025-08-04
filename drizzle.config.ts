
import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set in your .env.local file.');
}
if (!process.env.DATABASE_AUTH_TOKEN) {
  // Add a check for the auth token as well, but don't throw if it's not needed for local dev
  console.warn('DATABASE_AUTH_TOKEN is not set in your .env.local file.');
}

export default defineConfig({
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.DATABASE_URL,
    authToken: process.env.DATABASE_AUTH_TOKEN,
  },
  verbose: true,
  strict: true,
});
