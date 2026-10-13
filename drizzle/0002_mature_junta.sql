CREATE TABLE `contentSections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pageSlug` varchar(160) NOT NULL DEFAULT 'home',
	`sectionType` varchar(40) NOT NULL DEFAULT 'text',
	`title` varchar(255) NOT NULL,
	`subtitle` varchar(255),
	`body` text NOT NULL,
	`imageUrl` varchar(1000),
	`buttonLabel` varchar(120),
	`buttonHref` varchar(255),
	`enabled` int NOT NULL DEFAULT 1,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `contentSections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `siteMenuItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`label` varchar(120) NOT NULL,
	`href` varchar(255) NOT NULL,
	`location` varchar(30) NOT NULL DEFAULT 'header',
	`sortOrder` int NOT NULL DEFAULT 0,
	`enabled` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `siteMenuItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sitePages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(160) NOT NULL,
	`slug` varchar(160) NOT NULL,
	`path` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`metaTitle` varchar(255),
	`published` int NOT NULL DEFAULT 1,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sitePages_id` PRIMARY KEY(`id`),
	CONSTRAINT `sitePages_slug_unique` UNIQUE(`slug`),
	CONSTRAINT `sitePages_path_unique` UNIQUE(`path`)
);
--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `logoText` varchar(120) DEFAULT 'آخر العنقود' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `heroTitle` varchar(255) DEFAULT 'عطوركِ... أثرٌ لا يُنسى' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `heroSubtitle` varchar(500) DEFAULT 'اكتشفي قطعاً صغيرة تصنع فرقاً كبيراً. عطور، إكسسوارات، وتفاصيل تشبهك.' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `heroPrimaryLabel` varchar(120) DEFAULT 'تسوّقي المجموعة' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `heroPrimaryHref` varchar(255) DEFAULT '#new' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `heroSecondaryLabel` varchar(120) DEFAULT 'تعرفي على حكايتنا' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `heroSecondaryHref` varchar(255) DEFAULT '#story' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `footerNote` varchar(255) DEFAULT 'قطع منتقاة لتكمّل حضورك وتبقى في الذاكرة.' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `showHero` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `showCollections` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `showProducts` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `showStory` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `showNewsletter` int DEFAULT 1 NOT NULL;