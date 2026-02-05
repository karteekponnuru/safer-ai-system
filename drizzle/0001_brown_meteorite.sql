CREATE TABLE `assessments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assessmentId` varchar(64) NOT NULL,
	`projectName` varchar(255) NOT NULL,
	`developer` varchar(320) NOT NULL,
	`developerId` int,
	`organization` varchar(255),
	`assessmentType` enum('CONCEPT','PRODUCT') NOT NULL,
	`riskScore` float NOT NULL,
	`riskLevel` enum('RED','YELLOW','GREEN') NOT NULL,
	`riskBreakdown` json NOT NULL,
	`highRiskAreas` json NOT NULL,
	`preFlightWarnings` json,
	`criticalIssues` json,
	`currentControls` json,
	`originalPdfUrl` text,
	`submittedAt` timestamp NOT NULL,
	`consultationUrl` text,
	`structuredDataUrl` text,
	`executiveSummary` text,
	`aiRecommendation` enum('APPROVE','APPROVE_WITH_CONDITIONS','REQUEST_CHANGES','REJECT'),
	`aiConfidence` float,
	`requiredFixesCount` int DEFAULT 0,
	`recommendedFixesCount` int DEFAULT 0,
	`requiredFixes` json,
	`recommendedFixes` json,
	`applicableAsrTasks` json,
	`analysisCompletedAt` timestamp,
	`status` enum('PENDING','UNDER_SWAT_REVIEW','APPROVED','CHANGES_REQUESTED','REJECTED','CLARIFICATION_NEEDED','READY_FOR_FINAL_REVIEW') NOT NULL DEFAULT 'PENDING',
	`assignedTo` varchar(320),
	`assignedToId` int,
	`slaDeadline` timestamp,
	`slaMet` boolean,
	`swatDecision` json,
	`conditions` json,
	`resubmissionCount` int DEFAULT 0,
	`resubmittedAt` timestamp,
	`developerNotes` text,
	`finalDecision` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`version` int DEFAULT 1,
	CONSTRAINT `assessments_id` PRIMARY KEY(`id`),
	CONSTRAINT `assessments_assessmentId_unique` UNIQUE(`assessmentId`)
);
--> statement-breakpoint
CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`logId` varchar(64) NOT NULL,
	`assessmentId` varchar(64),
	`assessmentDbId` int,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`eventType` enum('STATUS_CHANGE','EMAIL_SENT','DECISION_MADE','PROMPT_SUBMITTED','AI_VERIFICATION','ASSESSMENT_CREATED') NOT NULL,
	`actor` varchar(320) NOT NULL,
	`actorId` int,
	`details` json,
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`),
	CONSTRAINT `auditLogs_logId_unique` UNIQUE(`logId`)
);
--> statement-breakpoint
CREATE TABLE `promptChanges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`changeId` varchar(64) NOT NULL,
	`assessmentId` varchar(64) NOT NULL,
	`assessmentDbId` int,
	`fixId` varchar(64) NOT NULL,
	`changeRequired` text NOT NULL,
	`originalPrompt` text,
	`newPrompt` text NOT NULL,
	`developerExplanation` text NOT NULL,
	`aiVerification` json,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`iterationNumber` int DEFAULT 1,
	CONSTRAINT `promptChanges_id` PRIMARY KEY(`id`),
	CONSTRAINT `promptChanges_changeId_unique` UNIQUE(`changeId`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','swat','developer') NOT NULL DEFAULT 'developer';--> statement-breakpoint
ALTER TABLE `assessments` ADD CONSTRAINT `assessments_developerId_users_id_fk` FOREIGN KEY (`developerId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `assessments` ADD CONSTRAINT `assessments_assignedToId_users_id_fk` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `auditLogs` ADD CONSTRAINT `auditLogs_assessmentDbId_assessments_id_fk` FOREIGN KEY (`assessmentDbId`) REFERENCES `assessments`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `auditLogs` ADD CONSTRAINT `auditLogs_actorId_users_id_fk` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promptChanges` ADD CONSTRAINT `promptChanges_assessmentDbId_assessments_id_fk` FOREIGN KEY (`assessmentDbId`) REFERENCES `assessments`(`id`) ON DELETE no action ON UPDATE no action;