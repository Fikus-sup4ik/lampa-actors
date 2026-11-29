CREATE TABLE `devices` (
	`id` text PRIMARY KEY NOT NULL,
	`token_hash` text,
	`chat_id` integer,
	`tmdb_lang` text DEFAULT 'uk' NOT NULL,
	`created_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `devices_chat_idx` ON `devices` (`chat_id`);--> statement-breakpoint
CREATE TABLE `link_codes` (
	`code` text PRIMARY KEY NOT NULL,
	`device_id` text NOT NULL,
	`poll_secret_hash` text NOT NULL,
	`expires_at` integer NOT NULL,
	`chat_id` integer,
	`used_at` integer,
	`token_issued_at` integer
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`chat_id` integer NOT NULL,
	`kind` text NOT NULL,
	`person_id` integer NOT NULL,
	`credit_key` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`next_attempt_at` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`sent_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `notif_unique` ON `notifications` (`chat_id`,`kind`,`person_id`,`credit_key`);--> statement-breakpoint
CREATE INDEX `notif_status_idx` ON `notifications` (`status`,`next_attempt_at`);--> statement-breakpoint
CREATE TABLE `person_credits` (
	`person_id` integer NOT NULL,
	`credit_key` text NOT NULL,
	`media_type` text NOT NULL,
	`tmdb_id` integer NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`original_title` text DEFAULT '' NOT NULL,
	`release_date` text,
	`character` text DEFAULT '' NOT NULL,
	`cast_order` integer,
	`vote_average` real DEFAULT 0 NOT NULL,
	`poster_path` text DEFAULT '' NOT NULL,
	`initial` integer DEFAULT false NOT NULL,
	`first_seen_at` integer NOT NULL,
	`announced_at` integer,
	`released_at` integer,
	PRIMARY KEY(`person_id`, `credit_key`)
);
--> statement-breakpoint
CREATE INDEX `credits_seen_idx` ON `person_credits` (`first_seen_at`);--> statement-breakpoint
CREATE TABLE `persons` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`profile_path` text DEFAULT '' NOT NULL,
	`birthday` text,
	`snapshot_ready` integer DEFAULT false NOT NULL,
	`last_checked_at` integer,
	`details_checked_at` integer
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`device_id` text NOT NULL,
	`person_id` integer NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`profile_path` text DEFAULT '' NOT NULL,
	`favorite` integer DEFAULT false NOT NULL,
	`rating` integer DEFAULT 0 NOT NULL,
	`added_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted` integer DEFAULT false NOT NULL,
	PRIMARY KEY(`device_id`, `person_id`)
);
--> statement-breakpoint
CREATE INDEX `subs_person_idx` ON `subscriptions` (`person_id`);--> statement-breakpoint
CREATE TABLE `tg_users` (
	`chat_id` integer PRIMARY KEY NOT NULL,
	`lang` text DEFAULT 'uk' NOT NULL,
	`digest` integer DEFAULT false NOT NULL,
	`quiet_from` integer,
	`quiet_to` integer,
	`tz` text NOT NULL,
	`birthdays` integer DEFAULT true NOT NULL,
	`last_digest_at` integer,
	`blocked` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tmdb_cache` (
	`key` text PRIMARY KEY NOT NULL,
	`body` text NOT NULL,
	`expires_at` integer NOT NULL
);
