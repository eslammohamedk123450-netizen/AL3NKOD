import "dotenv/config";
import { getDb, DEFAULT_PRODUCTS } from "./db";
import { categories, products, storeSettings } from "../drizzle/schema";

const db = await getDb();
if (!db) { console.log("[Seed] DATABASE_URL is not available; skipping seed."); process.exit(0); }

const existingProducts = await db.select().from(products).limit(1);
if (existingProducts.length === 0) {
  await db.insert(products).values(DEFAULT_PRODUCTS.map(({ id, createdAt, updatedAt, ...product }) => product));
  await db.insert(categories).values([
    { name: "عطور", slug: "perfumes" },
    { name: "إكسسوارات", slug: "accessories" },
  ]);
  console.log(`[Seed] Inserted ${DEFAULT_PRODUCTS.length} products.`);
}
const existingSettings = await db.select().from(storeSettings).limit(1);
if (existingSettings.length === 0) {
  await db.insert(storeSettings).values({ siteName: "آخر العنقود", tagline: "تفاصيل صغيرة، أثر كبير", whatsappNumber: "201012345678", announcement: "شحن مجاني للطلبات فوق 900 جنيه", primaryColor: "#741A43" });
  console.log("[Seed] Inserted store settings.");
}
process.exit(0);
