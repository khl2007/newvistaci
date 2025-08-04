const { db } = require('../src/lib/db');
const { bookingTable, showtimeTable } = require('../src/lib/db/schema');
const { eq } = require('drizzle-orm');

async function migrateShowtimeData() {
  console.log('Starting showtime data migration...');
  
  try {
    // Get all bookings that have showtimeId
    const bookings = await db.query.bookingTable.findMany({
      where: eq(bookingTable.showtimeId, null), // This will be updated in the migration
    });
    
    console.log(`Found ${bookings.length} bookings to migrate`);
    
    for (const booking of bookings) {
      if (booking.showtimeId) {
        // Get the showtime data
        const showtime = await db.query.showtimeTable.findFirst({
          where: eq(showtimeTable.id, booking.showtimeId),
        });
        
        if (showtime) {
          // Update the booking with denormalized showtime data
          await db.update(bookingTable)
            .set({
              showtimeDate: showtime.date,
              showtimeTime: showtime.time,
              showtimeAvailableSeats: showtime.availableSeats,
              showtimeTotalSeats: showtime.totalSeats,
            })
            .where(eq(bookingTable.id, booking.id));
          
          console.log(`Migrated booking ${booking.id}`);
        } else {
          console.warn(`Showtime not found for booking ${booking.id}`);
        }
      }
    }
    
    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

// Run the migration
migrateShowtimeData(); 