ALTER TABLE `storeSettings` ADD `instagramUrl` varchar(500) DEFAULT '#instagram' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `facebookUrl` varchar(500) DEFAULT '#facebook' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `tiktokUrl` varchar(500) DEFAULT '#tiktok' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `twitterUrl` varchar(500) DEFAULT '#twitter' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `whatsappOrderMessage` varchar(500) DEFAULT 'مرحباً آخر العنقود، أود تأكيد طلبي رقم {orderCode}.' NOT NULL;--> statement-breakpoint
ALTER TABLE `storeSettings` ADD `checkoutInstructions` varchar(500) DEFAULT 'بعد التسجيل اضغطي على زر واتساب لإرسال تفاصيل طلبك والتواصل مع فريق آخر العنقود.' NOT NULL;