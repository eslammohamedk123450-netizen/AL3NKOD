import "dotenv/config";
import { readFileSync } from "node:fs";
import { getDb } from "./db";
import { categories, contentSections, discountCodes, products, siteMenuItems, sitePages, storeSettings } from "../drizzle/schema";

type ExportRecord = Record<string, any>;
type StoreExport = {
  settings: ExportRecord;
  products: ExportRecord[];
  categories: string[];
  menus: ExportRecord[];
  pages: ExportRecord[];
  sections: ExportRecord[];
  discountCodes: ExportRecord[];
};

const storeExport = JSON.parse(readFileSync(new URL("../data/store-export.json", import.meta.url), "utf8")) as StoreExport;
const db = await getDb();
if (!db) { console.log("[Seed] DATABASE_URL is not available; skipping seed."); process.exit(0); }

const stripMeta = ({ id, createdAt, updatedAt, ...record }: ExportRecord) => record;

const existingProducts = await db.select().from(products).limit(1);
if (existingProducts.length === 0) {
  await db.insert(products).values(storeExport.products as any);
  console.log(`[Seed] Inserted ${storeExport.products.length} exported products with local catalog images.`);
}

const existingSettings = await db.select().from(storeSettings).limit(1);
if (existingSettings.length === 0) {
  await db.insert(storeSettings).values(storeExport.settings as any);
  console.log("[Seed] Inserted exported store settings.");
}

const existingCategories = await db.select().from(categories).limit(1);
if (existingCategories.length === 0) {
  const categoryRows = storeExport.categories.map(name => ({ name, slug: name === "عطور" ? "perfumes" : name === "إكسسوارات" ? "accessories" : `category-${name}` }));
  await db.insert(categories).values(categoryRows as any);
  console.log(`[Seed] Inserted ${categoryRows.length} exported categories.`);
}

const existingMenus = await db.select().from(siteMenuItems).limit(1);
if (existingMenus.length === 0 && storeExport.menus.length) {
  await db.insert(siteMenuItems).values(storeExport.menus.map(stripMeta) as any);
  console.log(`[Seed] Inserted ${storeExport.menus.length} exported menu items.`);
}

const existingPages = await db.select().from(sitePages).limit(1);
if (existingPages.length === 0 && storeExport.pages.length) {
  await db.insert(sitePages).values(storeExport.pages.map(stripMeta) as any);
  console.log(`[Seed] Inserted ${storeExport.pages.length} exported pages.`);
}

const existingSections = await db.select().from(contentSections).limit(1);
if (existingSections.length === 0 && storeExport.sections.length) {
  await db.insert(contentSections).values(storeExport.sections.map(stripMeta) as any);
  console.log(`[Seed] Inserted ${storeExport.sections.length} exported content sections.`);
}

const existingDiscounts = await db.select().from(discountCodes).limit(1);
if (existingDiscounts.length === 0 && storeExport.discountCodes.length) {
  await db.insert(discountCodes).values(storeExport.discountCodes.map(discount => ({
    ...stripMeta(discount),
    expiresAt: discount.expiresAt ? new Date(discount.expiresAt) : null,
  })) as any);
  console.log(`[Seed] Inserted ${storeExport.discountCodes.length} exported discount codes.`);
}

process.exit(0);
