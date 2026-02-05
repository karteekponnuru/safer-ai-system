CREATE TABLE `swatUsers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(64) NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`lastLoginAt` timestamp,
	CONSTRAINT `swatUsers_id` PRIMARY KEY(`id`),
	CONSTRAINT `swatUsers_username_unique` UNIQUE(`username`),
	CONSTRAINT `swatUsers_email_unique` UNIQUE(`email`)
);
