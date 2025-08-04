-- Migration: Denormalize showtime data into booking table
-- This prevents data loss when showtimes are updated or removed

-- Step 1: Add new columns to booking table to store showtime data
ALTER TABLE booking ADD COLUMN showtime_date INTEGER;
ALTER TABLE booking ADD COLUMN showtime_time TEXT;
ALTER TABLE booking ADD COLUMN showtime_available_seats INTEGER;
ALTER TABLE booking ADD COLUMN showtime_total_seats INTEGER;

-- Step 2: Copy showtime data to booking table
UPDATE booking 
SET 
    showtime_date = (
        SELECT date 
        FROM showtime 
        WHERE showtime.id = booking.showtime_id
    ),
    showtime_time = (
        SELECT time 
        FROM showtime 
        WHERE showtime.id = booking.showtime_id
    ),
    showtime_available_seats = (
        SELECT available_seats 
        FROM showtime 
        WHERE showtime.id = booking.showtime_id
    ),
    showtime_total_seats = (
        SELECT total_seats 
        FROM showtime 
        WHERE showtime.id = booking.showtime_id
    )
WHERE showtime_id IS NOT NULL;

-- Step 3: Make the new columns NOT NULL (after data is copied)
-- Note: We'll do this in the schema update, not in the migration
-- to avoid issues with existing data

-- Step 4: Remove the foreign key constraint (will be done in schema update)
-- ALTER TABLE booking DROP CONSTRAINT booking_showtime_id_showtime_id_fk;

-- Step 5: Remove the showtime_id column (will be done in schema update)
-- ALTER TABLE booking DROP COLUMN showtime_id; 