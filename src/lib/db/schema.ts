
import { sqliteTable, text, integer, real, primaryKey } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
import type { AdapterAccount } from '@auth/core/adapters';

export const userTable = sqliteTable('user', {
  id: text('id').notNull().primaryKey(),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: integer('emailVerified', { mode: 'timestamp_ms' }),
  image: text('image'),
  hashedPassword: text('hashed_password'),
  phone: text('phone'),
  birthDate: integer('birth_date', { mode: 'timestamp' }),
  role: text('role', { enum: ['admin', 'user', 'scanner'] }).default('user').notNull(),
  lastLogin: integer('last_login', { mode: 'timestamp' }),
});

export const accountTable = sqliteTable(
  'account',
  {
    userId: text('userId')
      .notNull()
      .references(() => userTable.id, { onDelete: 'cascade' }),
    type: text('type').$type<AdapterAccount['type']>().notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('providerAccountId').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (account) => ({
    compoundKey: primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  })
);

export const sessionTable = sqliteTable('session', {
  sessionToken: text('sessionToken').notNull().primaryKey(),
  userId: text('userId')
    .notNull()
    .references(() => userTable.id, { onDelete: 'cascade' }),
  expires: integer('expires', { mode: 'timestamp_ms' }).notNull(),
});

export const verificationTokenTable = sqliteTable(
  'verificationToken',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull().unique(),
    expires: integer('expires', { mode: 'timestamp_ms' }).notNull(),
  },
  (vt) => ({
    compoundKey: primaryKey({ columns: [vt.identifier, vt.token] }),
  })
);

export const apiKeyTable = sqliteTable('api_key', {
    id: text('id').notNull().primaryKey(),
    key: text('key').notNull().unique(),
    name: text('name').notNull(), // e.g., "Android App", "iOS App"
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    lastUsedAt: integer('last_used_at', { mode: 'timestamp' }),
});


export const bookingTable = sqliteTable('booking', {
    id: text('id').notNull().primaryKey(),
    userId: text('user_id'),
    guestName: text('guest_name'),
    guestEmail: text('guest_email'),
    guestPhone: text('guest_phone'),
    guestAddress: text('guest_address'),
    guestBirthDate: integer('guest_birth_date', { mode: 'timestamp' }),
    // Removed showtimeId foreign key to prevent data loss
    // showtimeId: text('showtime_id').notNull(),
    movieId: text('movie_id').notNull(),
    cinemaId: text('cinema_id').notNull(),
    // Denormalized showtime data to preserve booking information
    showtimeDate: integer('showtime_date', { mode: 'timestamp' }).notNull(),
    showtimeTime: text('showtime_time').notNull(),
    showtimeAvailableSeats: integer('showtime_available_seats'),
    showtimeTotalSeats: integer('showtime_total_seats'),
    seats: text('seats', { mode: 'json' }).$type<string[]>().notNull(),
    concessions: text('concessions', { mode: 'json' }).$type<string[]>(),
    totalPrice: real('total_price').notNull(),
    bookingTime: integer('booking_time', { mode: 'timestamp' }).notNull(),
    qrCodeUrl: text('qr_code_url'),
    vistaOrderId: text('vista_order_id'),
    status: text('status', { enum: ['pending', 'confirmed', 'cancelled'] }).default('pending').notNull(),
});

export const paymentTransactionTable = sqliteTable('payment_transaction', {
    id: text('id').notNull().primaryKey(),
    bookingId: text('booking_id').notNull().references(() => bookingTable.id, { onDelete: 'cascade' }),
    gateway: text('gateway').notNull(), // 'stripe', 'paypal', 'pay_at_counter', etc.
    transactionId: text('transaction_id'), // From the payment gateway
    amount: real('amount').notNull(),
    currency: text('currency').notNull(),
    status: text('status', { enum: ['completed', 'pending', 'failed'] }).notNull(),
    cardLast4: text('card_last4'),
    cardBrand: text('card_brand'),
    paymentMethodDetails: text('payment_method_details', { mode: 'json' }),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});


export const movieTable = sqliteTable('movie', {
    id: text('id').notNull().primaryKey(), // ScheduledFilmId from Vista
    cinemaId: text('cinema_id').notNull(),
    title: text('title', { mode: 'json' }).$type<Record<string, string>>().notNull(),
    posterUrl: text('poster_url'),
    rating: text('rating'),
    duration: text('duration'),
    description: text('description', { mode: 'json' }).$type<Record<string, string>>(),
    genre: text('genre', { mode: 'json' }).$type<Record<string, string>>(),
    actors: text('actors', { mode: 'json' }).$type<Record<string, string[]>>(),
    trailerUrl: text('trailer_url'),
    dataAiHint: text('data_ai_hint'),
    openingDate: integer('opening_date', { mode: 'timestamp' }),
    status: text('status', { enum: ['active', 'archived', 'coming_soon'] }).default('active').notNull(),
});

export const showtimeTable = sqliteTable('showtime', {
    id: text('id').notNull().primaryKey(), // SessionId from Vista
    movieId: text('movie_id').notNull().references(() => movieTable.id, { onDelete: 'cascade' }),
    cinemaId: text('cinema_id').notNull(),
    date: integer('date', { mode: 'timestamp' }).notNull(),
    time: text('time').notNull(),
    availableSeats: integer('available_seats'),
    totalSeats: integer('total_seats'),
});

export const settingsTable = sqliteTable('settings', {
    key: text('key').notNull().primaryKey(),
    value: text('value'),
});

export const pageTable = sqliteTable('page', {
  id: text('id').notNull().primaryKey(),
  slug: text('slug').notNull(),
  language: text('language').notNull(), // e.g., 'en', 'ar'
  title: text('title').notNull(),
  content: text('content', { mode: 'json' }), // Puck data
  isPublished: integer('is_published', { mode: 'boolean' }).default(false).notNull(),
  isContactPage: integer('is_contact_page', { mode: 'boolean' }).default(false).notNull(),
  linkPlacement: text('link_placement', { enum: ['header', 'footer', 'none'] }).default('none').notNull(),
});


export const cinemaTable = sqliteTable('cinema', {
    id: text('id').notNull().primaryKey(), // ID from Vista
    name: text('name').notNull(),
    nameAlt: text('name_alt'),
    city: text('city'),
    isEnabled: integer('is_enabled', { mode: 'boolean' }).default(false).notNull(),
});

export const sliderTable = sqliteTable('slider', {
  id: text('id').notNull().primaryKey(),
  title: text('title', { mode: 'json' }).$type<Record<string, string>>(),
  description: text('description', { mode: 'json' }).$type<Record<string, string>>(),
  imageUrl: text('image_url').notNull(),
  movieId: text('movie_id'),
  order: integer('order').default(0).notNull(),
});

export const pgRatingTable = sqliteTable('pg_rating', {
    id: text('id').notNull().primaryKey(),
    ratingCode: text('rating_code').notNull().unique(), // e.g., "PG12", "R18"
    title: text('title', { mode: 'json' }).$type<Record<string, string>>().notNull(),
    description: text('description', { mode: 'json' }).$type<Record<string, string>>().notNull(),
    imageUrl: text('image_url'),
});


export type User = typeof userTable.$inferSelect;
export type Booking = typeof bookingTable.$inferSelect;
export type Movie = typeof movieTable.$inferSelect;
export type Showtime = typeof showtimeTable.$inferSelect;
export type Setting = typeof settingsTable.$inferSelect;
export type Page = typeof pageTable.$inferSelect;
export type Cinema = typeof cinemaTable.$inferSelect;
export type Slide = typeof sliderTable.$inferSelect;
export type PgRating = typeof pgRatingTable.$inferSelect;
export type PaymentTransaction = typeof paymentTransactionTable.$inferSelect;
export type ApiKey = typeof apiKeyTable.$inferSelect;


// --- RELATIONS ---

export const userRelations = relations(userTable, ({ many }) => ({
	bookings: many(bookingTable),
    accounts: many(accountTable),
    sessions: many(sessionTable),
}));

export const accountRelations = relations(accountTable, ({ one }) => ({
  user: one(userTable, {
    fields: [accountTable.userId],
    references: [userTable.id],
  }),
}));

export const sessionRelations = relations(sessionTable, ({ one }) => ({
  user: one(userTable, {
    fields: [sessionTable.userId],
    references: [userTable.id],
  }),
}));

export const bookingRelations = relations(bookingTable, ({ one, many }) => ({
	user: one(userTable, {
		fields: [bookingTable.userId],
		references: [userTable.id],
	}),
    movie: one(movieTable, {
        fields: [bookingTable.movieId],
        references: [movieTable.id],
    }),
    // Removed showtime foreign key to prevent data loss
    // showtime: one(showtimeTable, {
    //     fields: [bookingTable.showtimeId],
    //     references: [showtimeTable.id],
    // }),
    paymentTransactions: many(paymentTransactionTable),
}));

export const paymentTransactionRelations = relations(paymentTransactionTable, ({ one }) => ({
    booking: one(bookingTable, {
        fields: [paymentTransactionTable.bookingId],
        references: [bookingTable.id],
    }),
}));

export const movieRelations = relations(movieTable, ({ many }) => ({
    showtimes: many(showtimeTable),
    bookings: many(bookingTable),
}));

export const showtimeRelations = relations(showtimeTable, ({ one, many }) => ({
    movie: one(movieTable, {
        fields: [showtimeTable.movieId],
        references: [movieTable.id],
    }),
    bookings: many(bookingTable),
}));

export const sliderRelations = relations(sliderTable, ({ one }) => ({
  movie: one(movieTable, {
    fields: [sliderTable.movieId],
    references: [movieTable.id],
  }),
}));
