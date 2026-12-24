CREATE TABLE `article` (
	`slug` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`category` text NOT NULL,
	`title` text NOT NULL,
	`summary` text NOT NULL,
	`author` text NOT NULL,
	`reviewer` text,
	`publishedAt` text NOT NULL,
	`updatedAt` text NOT NULL,
	`readMinutes` integer NOT NULL,
	`references` text NOT NULL,
	`sections` text NOT NULL
);
