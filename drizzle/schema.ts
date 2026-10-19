import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  category: varchar("category", { length: 120 }).notNull(),
  price: int("price").notNull(),
  compareAtPrice: int("compareAtPrice"),
  description: text("description").notNull(),
  imageUrl: varchar("imageUrl", { length: 1000 }).notNull(),
  galleryImages: varchar("galleryImages", { length: 8000 }).default("[]").notNull(),
  badge: varchar("badge", { length: 80 }),
  stock: int("stock").default(10).notNull(),
  featured: int("featured").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const storeSettings = mysqlTable("storeSettings", {
  id: int("id").autoincrement().primaryKey(),
  siteName: varchar("siteName", { length: 120 }).notNull(),
  logoText: varchar("logoText", { length: 120 }).default("آخر العنقود").notNull(),
  tagline: varchar("tagline", { length: 255 }).notNull(),
  whatsappNumber: varchar("whatsappNumber", { length: 40 }).notNull(),
  announcement: varchar("announcement", { length: 255 }).notNull(),
  primaryColor: varchar("primaryColor", { length: 20 }).notNull(),
  heroTitle: varchar("heroTitle", { length: 255 }).default("عطوركِ... أثرٌ لا يُنسى").notNull(),
  heroSubtitle: varchar("heroSubtitle", { length: 500 }).default("اكتشفي قطعاً صغيرة تصنع فرقاً كبيراً. عطور، إكسسوارات، وتفاصيل تشبهك.").notNull(),
  heroPrimaryLabel: varchar("heroPrimaryLabel", { length: 120 }).default("تسوّقي المجموعة").notNull(),
  heroPrimaryHref: varchar("heroPrimaryHref", { length: 255 }).default("#new").notNull(),
  heroSecondaryLabel: varchar("heroSecondaryLabel", { length: 120 }).default("تعرفي على حكايتنا").notNull(),
  heroSecondaryHref: varchar("heroSecondaryHref", { length: 255 }).default("#story").notNull(),
  footerNote: varchar("footerNote", { length: 255 }).default("قطع منتقاة لتكمّل حضورك وتبقى في الذاكرة.").notNull(),
  showHero: int("showHero").default(1).notNull(),
  showCollections: int("showCollections").default(1).notNull(),
  showProducts: int("showProducts").default(1).notNull(),
  showStory: int("showStory").default(1).notNull(),
  showNewsletter: int("showNewsletter").default(1).notNull(),
  instagramUrl: varchar("instagramUrl", { length: 500 }).default("#instagram").notNull(),
  facebookUrl: varchar("facebookUrl", { length: 500 }).default("#facebook").notNull(),
  tiktokUrl: varchar("tiktokUrl", { length: 500 }).default("#tiktok").notNull(),
  twitterUrl: varchar("twitterUrl", { length: 500 }).default("#twitter").notNull(),
  whatsappOrderMessage: varchar("whatsappOrderMessage", { length: 500 }).default("مرحباً آخر العنقود، أود تأكيد طلبي رقم {orderCode}.").notNull(),
  checkoutInstructions: varchar("checkoutInstructions", { length: 500 }).default("بعد التسجيل اضغطي على زر واتساب لإرسال تفاصيل طلبك والتواصل مع فريق آخر العنقود.").notNull(),
  floatingOfferEnabled: int("floatingOfferEnabled").default(1).notNull(),
  floatingOfferTitle: varchar("floatingOfferTitle", { length: 160 }).default("عرض خاص لكِ").notNull(),
  floatingOfferMessage: varchar("floatingOfferMessage", { length: 255 }).default("خصم مميز على اختيارات منتقاة لفترة محدودة").notNull(),
  floatingOfferButtonLabel: varchar("floatingOfferButtonLabel", { length: 120 }).default("شاهدي العرض").notNull(),
  floatingOfferDiscountText: varchar("floatingOfferDiscountText", { length: 80 }).default("خصم خاص").notNull(),
  floatingOfferProductId: int("floatingOfferProductId"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const sitePages = mysqlTable("sitePages", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  path: varchar("path", { length: 255 }).notNull().unique(),
  body: text("body").notNull(),
  metaTitle: varchar("metaTitle", { length: 255 }),
  published: int("published").default(1).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const siteMenuItems = mysqlTable("siteMenuItems", {
  id: int("id").autoincrement().primaryKey(),
  label: varchar("label", { length: 120 }).notNull(),
  href: varchar("href", { length: 255 }).notNull(),
  location: varchar("location", { length: 30 }).default("header").notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  enabled: int("enabled").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const contentSections = mysqlTable("contentSections", {
  id: int("id").autoincrement().primaryKey(),
  pageSlug: varchar("pageSlug", { length: 160 }).default("home").notNull(),
  sectionType: varchar("sectionType", { length: 40 }).default("text").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: varchar("subtitle", { length: 255 }),
  body: text("body").notNull(),
  imageUrl: varchar("imageUrl", { length: 1000 }),
  buttonLabel: varchar("buttonLabel", { length: 120 }),
  buttonHref: varchar("buttonHref", { length: 255 }),
  enabled: int("enabled").default(1).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const discountCodes = mysqlTable("discountCodes", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 64 }).notNull().unique(),
  discountType: mysqlEnum("discountType", ["percentage", "fixed"]).default("percentage").notNull(),
  value: int("value").notNull(),
  minOrderAmount: int("minOrderAmount").default(0).notNull(),
  maxUses: int("maxUses"),
  expiresAt: timestamp("expiresAt"),
  usedCount: int("usedCount").default(0).notNull(),
  active: int("active").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  orderCode: varchar("orderCode", { length: 32 }).notNull().unique(),
  customerName: varchar("customerName", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 30 }).notNull(),
  address: text("address").notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "preparing", "shipped", "completed", "cancelled"]).default("pending").notNull(),
  subtotal: int("subtotal").default(0).notNull(),
  discountCode: varchar("discountCode", { length: 64 }),
  discountAmount: int("discountAmount").default(0).notNull(),
  total: int("total").notNull(),
  itemCount: int("itemCount").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const orderItems = mysqlTable("orderItems", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  productName: varchar("productName", { length: 255 }).notNull(),
  price: int("price").notNull(),
  quantity: int("quantity").notNull(),
  imageUrl: varchar("imageUrl", { length: 1000 }).notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type DiscountCode = typeof discountCodes.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type StoreSetting = typeof storeSettings.$inferSelect;
export type SitePage = typeof sitePages.$inferSelect;
export type SiteMenuItem = typeof siteMenuItems.$inferSelect;
export type ContentSection = typeof contentSections.$inferSelect;
