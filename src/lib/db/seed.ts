
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { db } from './index';
import { getMoviesFromApi } from '../vista-api';
import { movieTable, showtimeTable, userTable } from './schema';
import bcryptjs from 'bcryptjs';
import { eq } from 'drizzle-orm';

function generateId(length: number): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

async function seedAdminUser() {
    console.log('Seeding admin user...');
    const adminEmail = 'admin@grandcinemas.com';

    try {
        const existingAdmin = await db.query.userTable.findFirst({
            where: eq(userTable.email, adminEmail),
        });

        if (existingAdmin) {
            console.log('Admin user already exists.');
            return;
        }

        const hashedPassword = await bcryptjs.hash('password', 10);
        const userId = generateId(15);

        await db.insert(userTable).values({
            id: userId,
            name: 'Admin',
            email: adminEmail,
            hashedPassword: hashedPassword,
            role: 'admin',
        });

        console.log('Successfully seeded admin user.');
        console.log('Email: admin@grandcinemas.com');
        console.log('Password: password');

    } catch (error) {
        console.error('Error seeding admin user:', error);
        process.exit(1);
    }
}

async function seedScannerUser() {
    console.log('Seeding scanner user...');
    const scannerEmail = 'scanner@grandcinemas.com';

    try {
        const existingScanner = await db.query.userTable.findFirst({
            where: eq(userTable.email, scannerEmail),
        });

        if (existingScanner) {
            console.log('Scanner user already exists.');
            return;
        }

        const hashedPassword = await bcryptjs.hash('password', 10);
        const userId = generateId(15);

        await db.insert(userTable).values({
            id: userId,
            name: 'Scanner',
            email: scannerEmail,
            hashedPassword: hashedPassword,
            role: 'scanner',
        });

        console.log('Successfully seeded scanner user.');
        console.log('Email: scanner@grandcinemas.com');
        console.log('Password: password');

    } catch (error) {
        console.error('Error seeding scanner user:', error);
        process.exit(1);
    }
}


async function seedMovies() {
    console.log('Seeding movies from Vista API...');
    try {
        const moviesWithShowtimes = await getMoviesFromApi('1000', true);
        
        if (moviesWithShowtimes.length === 0) {
            console.log('No movies found from Vista API. Seeding complete.');
            return;
        }

        console.log(`Found ${moviesWithShowtimes.length} movies. Clearing existing local data...`);
        await db.delete(showtimeTable);
        await db.delete(movieTable);
        console.log('Existing data cleared.');

        for (const movieData of moviesWithShowtimes) {
            const { showtimes, ...movie } = movieData;

            await db.insert(movieTable).values(movie);

            if (showtimes && showtimes.length > 0) {
                const showtimesToInsert = showtimes.map(st => ({
                    ...st,
                    date: new Date(st.date), // Ensure date is a Date object
                }));
                await db.insert(showtimeTable).values(showtimesToInsert);
            }
        }
        console.log('Successfully seeded movies and showtimes!');

    } catch (error) {
        console.error('Error seeding movies:', error);
        process.exit(1);
    }
}


async function main() {
    await seedAdminUser();
    await seedScannerUser();
    // await seedMovies(); // You can uncomment this if you want to seed movies at the same time
    process.exit(0);
}

main();
