import "dotenv/config";
import { DEFAULT_PRODUCTS, getDb } from "./db";
import { categories, contentSections, products, siteMenuItems, sitePages, storeSettings } from "../drizzle/schema";

const db = await getDb();
if (!db) { console.log("[Seed] DATABASE_URL is not available; skipping seed."); process.exit(0); }

const existingProducts = await db.select().from(products).limit(1);
if (existingProducts.length === 0) {
  await db.insert(products).values(DEFAULT_PRODUCTS.map(({ id, createdAt, updatedAt, ...product }) => product));
  console.log(`[Seed] Inserted ${DEFAULT_PRODUCTS.length} products.`);
}
const existingSettings = await db.select().from(storeSettings).limit(1);
if (existingSettings.length === 0) {
  await db.insert(storeSettings).values({ siteName: "آخر العنقود", logoText: "آخر العنقود", tagline: "تفاصيل صغيرة، أثر كبير", whatsappNumber: "201012345678", announcement: "شحن مجاني للطلبات فوق 900 جنيه", primaryColor: "#741A43", heroTitle: "عطوركِ... أثرٌ لا يُنسى", heroSubtitle: "اكتشفي قطعاً صغيرة تصنع فرقاً كبيراً. عطور، إكسسوارات، وتفاصيل تشبهك.", heroPrimaryLabel: "تسوّقي المجموعة", heroPrimaryHref: "#new", heroSecondaryLabel: "تعرفي على حكايتنا", heroSecondaryHref: "#story", footerNote: "قطع منتقاة لتكمّل حضورك وتبقى في الذاكرة.", showHero: 1, showCollections: 1, showProducts: 1, showStory: 1, showNewsletter: 1, instagramUrl: "#instagram", facebookUrl: "#facebook", tiktokUrl: "#tiktok", twitterUrl: "#twitter", whatsappOrderMessage: "مرحباً آخر العنقود، أود تأكيد طلبي رقم {orderCode}.", checkoutInstructions: "بعد التسجيل اضغطي على زر واتساب لإرسال تفاصيل طلبك والتواصل مع فريق آخر العنقود." });
  console.log("[Seed] Inserted store settings.");
}
const existingCategories = await db.select().from(categories).limit(1);
if (existingCategories.length === 0) {
  await db.insert(categories).values([{ name: "عطور", slug: "perfumes" }, { name: "إكسسوارات", slug: "accessories" }]);
  console.log("[Seed] Inserted categories.");
}
const existingMenus = await db.select().from(siteMenuItems).limit(1);
if (existingMenus.length === 0) {
  await db.insert(siteMenuItems).values([
    { label: "الرئيسية", href: "/", location: "header", sortOrder: 1, enabled: 1 },
    { label: "التصنيفات", href: "#collections", location: "header", sortOrder: 2, enabled: 1 },
    { label: "وصل حديثاً", href: "#new", location: "header", sortOrder: 3, enabled: 1 },
    { label: "حكاية العنقود", href: "#story", location: "header", sortOrder: 4, enabled: 1 },
    { label: "تتبّع الطلب", href: "/track", location: "header", sortOrder: 5, enabled: 1 },
    { label: "كل المنتجات", href: "/", location: "footer", sortOrder: 1, enabled: 1 },
    { label: "تتبّع طلبك", href: "/track", location: "footer", sortOrder: 2, enabled: 1 },
  ]);
  console.log("[Seed] Inserted menu items.");
}
const existingPages = await db.select().from(sitePages).limit(1);
if (existingPages.length === 0) {
  await db.insert(sitePages).values([
    { title: "عن آخر العنقود", slug: "about", path: "/pages/about", body: "نؤمن أن القطعة المناسبة لا تزيّن إطلالتك فقط، بل تقول شيئاً عنك.", metaTitle: "عن آخر العنقود", published: 1, sortOrder: 1 },
    { title: "الشحن والاستبدال", slug: "shipping", path: "/pages/shipping", body: "نشحن إلى كل محافظات مصر ونتابع معك كل خطوة حتى يصل طلبك.", metaTitle: "الشحن والاستبدال", published: 1, sortOrder: 2 },
  ]);
  console.log("[Seed] Inserted starter pages.");
}
const existingSections = await db.select().from(contentSections).limit(1);
if (existingSections.length > 0) console.log("[Seed] Existing custom sections preserved.");
process.exit(0);
