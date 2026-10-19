ALTER TABLE `storeSettings` ADD `floatingOfferEnabled` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `floatingOfferTitle` varchar(160) DEFAULT 'عرض خاص لكِ' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `floatingOfferMessage` varchar(255) DEFAULT 'خصم مميز على اختيارات منتقاة لفترة محدودة' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `floatingOfferButtonLabel` varchar(120) DEFAULT 'شاهدي العرض' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `floatingOfferDiscountText` varchar(80) DEFAULT 'خصم خاص' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `floatingOfferProductId` int;