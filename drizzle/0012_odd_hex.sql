CREATE TABLE `account` (
	`userId` text NOT NULL,
	`type` text NOT NULL,
	`provider` text NOT NULL,
	`providerAccountId` text NOT NULL,
	`refresh_token` text,
	`access_token` text,
	`expires_at` integer,
	`token_type` text,
	`scope` text,
	`id_token` text,
	`session_state` text,
	PRIMARY KEY(`provider`, `providerAccountId`),
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `api_key` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL,
	`last_used_at` integer
);
--> statement-breakpoint
CREATE TABLE `booking` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`guest_name` text,
	`guest_email` text,
	`guest_phone` text,
	`guest_address` text,
	`guest_birth_date` integer,
	`movie_id` text NOT NULL,
	`cinema_id` text NOT NULL,
	`showtime_date` integer NOT NULL,
	`showtime_time` text NOT NULL,
	`showtime_available_seats` integer,
	`showtime_total_seats` integer,
	`seats` text NOT NULL,
	`concessions` text,
	`total_price` real NOT NULL,
	`booking_time` integer NOT NULL,
	`qr_code_url` text,
	`vista_order_id` text,
	`status` text DEFAULT 'pending' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `cinema` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`name_alt` text,
	`city` text,
	`is_enabled` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE `movie` (
	`id` text PRIMARY KEY NOT NULL,
	`cinema_id` text NOT NULL,
	`title` text NOT NULL,
	`poster_url` text,
	`rating` text,
	`duration` text,
	`description` text,
	`genre` text,
	`actors` text,
	`trailer_url` text,
	`data_ai_hint` text,
	`opening_date` integer,
	`status` text DEFAULT 'active' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `page` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`language` text NOT NULL,
	`title` text NOT NULL,
	`content` text,
	`is_published` integer DEFAULT false NOT NULL,
	`is_contact_page` integer DEFAULT false NOT NULL,
	`link_placement` text DEFAULT 'none' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `payment_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`booking_id` text NOT NULL,
	`gateway` text NOT NULL,
	`transaction_id` text,
	`amount` real NOT NULL,
	`currency` text NOT NULL,
	`status` text NOT NULL,
	`card_last4` text,
	`card_brand` text,
	`payment_method_details` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`booking_id`) REFERENCES `booking`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `pg_rating` (
	`id` text PRIMARY KEY NOT NULL,
	`rating_code` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`image_url` text
);
--> statement-breakpoint
CREATE TABLE `session` (
	`sessionToken` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`expires` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text
);
--> statement-breakpoint
CREATE TABLE `showtime` (
	`id` text PRIMARY KEY NOT NULL,
	`movie_id` text NOT NULL,
	`cinema_id` text NOT NULL,
	`date` integer NOT NULL,
	`time` text NOT NULL,
	`available_seats` integer,
	`total_seats` integer,
	FOREIGN KEY (`movie_id`) REFERENCES `movie`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `slider` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text,
	`description` text,
	`image_url` text NOT NULL,
	`movie_id` text,
	`order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`email` text NOT NULL,
	`emailVerified` integer,
	`image` text,
	`hashed_password` text,
	`phone` text,
	`birth_date` integer,
	`role` text DEFAULT 'user' NOT NULL,
	`last_login` integer
);
--> statement-breakpoint
CREATE TABLE `verificationToken` (
	`identifier` text NOT NULL,
	`token` text NOT NULL,
	`expires` integer NOT NULL,
	PRIMARY KEY(`identifier`, `token`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `api_key_key_unique` ON `api_key` (`key`);--> statement-breakpoint
CREATE UNIQUE INDEX `pg_rating_rating_code_unique` ON `pg_rating` (`rating_code`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `verificationToken_token_unique` ON `verificationToken` (`token`);