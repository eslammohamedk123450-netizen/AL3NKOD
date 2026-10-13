import { asc, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { ContentSection, InsertUser, Order, OrderItem, Product, SiteMenuItem, SitePage, StoreSetting, contentSections, orderItems, orders, products, siteMenuItems, sitePages, storeSettings, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export const DEFAULT_PRODUCTS: Product[] = [
  { id: 1, name: "عطر ورد المساء", slug: "evening-rose", category: "عطور", price: 690, compareAtPrice: 820, description: "تركيبة ناعمة تجمع الورد الدمشقي مع لمسة مسك دافئة.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-2.webp", badge: "الأكثر طلباً", stock: 18, featured: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 2, name: "عقد العنقود الذهبي", slug: "golden-cluster", category: "إكسسوارات", price: 540, compareAtPrice: null, description: "قطعة يومية رقيقة بتفاصيل ذهبية تكمّل إطلالتك.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-3.webp", badge: "اختيارنا", stock: 12, featured: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 3, name: "حقيبة ليالٍ خمريّة", slug: "burgundy-nights", category: "إكسسوارات", price: 880, compareAtPrice: 990, description: "تصميم عملي صغير بلمسة خمريّة لا تُنسى.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-4.webp", badge: "جديد", stock: 7, featured: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 4, name: "مسك سُكّري", slug: "sugar-musk", category: "عطور", price: 460, compareAtPrice: null, description: "مسك حلو وناعم للاستخدام اليومي، قريب ومحبوب.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-2.webp", badge: null, stock: 24, featured: 0, createdAt: new Date(), updatedAt: new Date() },
  { id: 5, name: "أساور لؤلؤ ناعم", slug: "soft-pearl", category: "إكسسوارات", price: 320, compareAtPrice: 390, description: "لمعة هادئة من اللؤلؤ مع تفصيلة ذهبية خفيفة.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-3.webp", badge: "هدية مثالية", stock: 20, featured: 0, createdAt: new Date(), updatedAt: new Date() },
  { id: 6, name: "عطر نوتة فانيلا", slug: "vanilla-note", category: "عطور", price: 610, compareAtPrice: 720, description: "فانيلا كريمية، عنبر خفيف، ونهاية دافئة طويلة.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-2.webp", badge: null, stock: 16, featured: 0, createdAt: new Date(), updatedAt: new Date() },
];

const DEFAULT_SETTINGS: StoreSetting = {
  id: 1, siteName: "آخر العنقود", logoText: "آخر العنقود", tagline: "تفاصيل صغيرة، أثر كبير", whatsappNumber: "201012345678", announcement: "شحن مجاني للطلبات فوق 900 جنيه", primaryColor: "#741A43",
  heroTitle: "عطوركِ... أثرٌ لا يُنسى", heroSubtitle: "اكتشفي قطعاً صغيرة تصنع فرقاً كبيراً. عطور، إكسسوارات، وتفاصيل تشبهك.", heroPrimaryLabel: "تسوّقي المجموعة", heroPrimaryHref: "#new", heroSecondaryLabel: "تعرفي على حكايتنا", heroSecondaryHref: "#story", footerNote: "قطع منتقاة لتكمّل حضورك وتبقى في الذاكرة.", showHero: 1, showCollections: 1, showProducts: 1, showStory: 1, showNewsletter: 1, instagramUrl: "#instagram", facebookUrl: "#facebook", tiktokUrl: "#tiktok", twitterUrl: "#twitter", whatsappOrderMessage: "مرحباً آخر العنقود، أود تأكيد طلبي رقم {orderCode}.", checkoutInstructions: "بعد التسجيل اضغطي على زر واتساب لإرسال تفاصيل طلبك والتواصل مع فريق آخر العنقود.", updatedAt: new Date(),
};
const DEFAULT_MENU_ITEMS: SiteMenuItem[] = [
  { id: 1, label: "الرئيسية", href: "/", location: "header", sortOrder: 1, enabled: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 2, label: "التصنيفات", href: "#collections", location: "header", sortOrder: 2, enabled: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 3, label: "وصل حديثاً", href: "#new", location: "header", sortOrder: 3, enabled: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 4, label: "حكاية العنقود", href: "#story", location: "header", sortOrder: 4, enabled: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 5, label: "تتبّع الطلب", href: "/track", location: "header", sortOrder: 5, enabled: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 6, label: "كل المنتجات", href: "/", location: "footer", sortOrder: 1, enabled: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 7, label: "تتبّع طلبك", href: "/track", location: "footer", sortOrder: 2, enabled: 1, createdAt: new Date(), updatedAt: new Date() },
];
const DEFAULT_PAGES: SitePage[] = [
  { id: 1, title: "عن آخر العنقود", slug: "about", path: "/pages/about", body: "نؤمن أن القطعة المناسبة لا تزيّن إطلالتك فقط، بل تقول شيئاً عنك.", metaTitle: "عن آخر العنقود", published: 1, sortOrder: 1, createdAt: new Date(), updatedAt: new Date() },
  { id: 2, title: "الشحن والاستبدال", slug: "shipping", path: "/pages/shipping", body: "نشحن إلى كل محافظات مصر ونتابع معك كل خطوة حتى يصل طلبك.", metaTitle: "الشحن والاستبدال", published: 1, sortOrder: 2, createdAt: new Date(), updatedAt: new Date() },
];

let memoryProducts = [...DEFAULT_PRODUCTS];
let memoryOrders: Array<Order & { items: Array<OrderItem & { product: Product }> }> = [];
let memorySettings = DEFAULT_SETTINGS;
let memoryMenuItems = [...DEFAULT_MENU_ITEMS];
let memoryPages = [...DEFAULT_PAGES];
let memorySections: ContentSection[] = [];
let productsCache: { at: number; value: Product[] } | null = null;
type ContentBundle = { settings: StoreSetting; menus: SiteMenuItem[]; pages: SitePage[]; sections: ContentSection[] };
let contentCache: { at: number; value: ContentBundle } | null = null;
const CACHE_MS = 30_000;
const invalidateProducts = () => { productsCache = null; };
const invalidateContent = () => { contentCache = null; };

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); } catch (error) { console.warn("[Database] Failed to connect:", error); _db = null; }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  for (const field of ["name", "email", "loginMethod"] as const) if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; } else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}
export async function getUserByOpenId(openId: string) { const db = await getDb(); if (!db) return undefined; return (await db.select().from(users).where(eq(users.openId, openId)).limit(1))[0]; }

export async function listProducts() { if (productsCache && Date.now() - productsCache.at < CACHE_MS) return productsCache.value; try { const db = await getDb(); if (db) { const rows = await db.select().from(products).orderBy(desc(products.featured), desc(products.createdAt)); if (rows.length) { productsCache = { at: Date.now(), value: rows }; return rows; } } } catch (error) { console.warn("[Database] listProducts fallback:", error); } productsCache = { at: Date.now(), value: memoryProducts }; return memoryProducts; }
export async function createProduct(input: Omit<Product, "id" | "createdAt" | "updatedAt">) { invalidateProducts(); try { const db = await getDb(); if (db) { const result = await db.insert(products).values(input); return (await db.select().from(products).where(eq(products.slug, input.slug)).limit(1))[0] ?? { ...input, id: Number(result[0].insertId), createdAt: new Date(), updatedAt: new Date() } as Product; } } catch (error) { console.warn("[Database] createProduct fallback:", error); } const item = { ...input, id: Math.max(...memoryProducts.map(product => product.id), 0) + 1, createdAt: new Date(), updatedAt: new Date() } as Product; memoryProducts = [item, ...memoryProducts]; return item; }
export async function updateProduct(id: number, input: Partial<Omit<Product, "id" | "createdAt" | "updatedAt">>) { invalidateProducts(); try { const db = await getDb(); if (db) { await db.update(products).set({ ...input, updatedAt: new Date() }).where(eq(products.id, id)); return (await db.select().from(products).where(eq(products.id, id)).limit(1))[0]; } } catch (error) { console.warn("[Database] updateProduct fallback:", error); } memoryProducts = memoryProducts.map(product => product.id === id ? { ...product, ...input, updatedAt: new Date() } : product); return memoryProducts.find(product => product.id === id); }
export async function deleteProduct(id: number) { invalidateProducts(); try { const db = await getDb(); if (db) { await db.delete(products).where(eq(products.id, id)); return true; } } catch (error) { console.warn("[Database] deleteProduct fallback:", error); } memoryProducts = memoryProducts.filter(product => product.id !== id); return true; }

export async function getSettings() { try { const db = await getDb(); if (db) return (await db.select().from(storeSettings).limit(1))[0] ?? DEFAULT_SETTINGS; } catch (error) { console.warn("[Database] getSettings fallback:", error); } return memorySettings; }
export async function updateSettings(input: Partial<Omit<StoreSetting, "id" | "updatedAt">>) {
  invalidateContent();
  try {
    const db = await getDb();
    if (db) {
      const current = (await db.select().from(storeSettings).limit(1))[0];
      if (current) await db.update(storeSettings).set({ ...input, updatedAt: new Date() }).where(eq(storeSettings.id, current.id));
      else await db.insert(storeSettings).values({ siteName: input.siteName ?? DEFAULT_SETTINGS.siteName, logoText: input.logoText ?? DEFAULT_SETTINGS.logoText, tagline: input.tagline ?? DEFAULT_SETTINGS.tagline, whatsappNumber: input.whatsappNumber ?? DEFAULT_SETTINGS.whatsappNumber, announcement: input.announcement ?? DEFAULT_SETTINGS.announcement, primaryColor: input.primaryColor ?? DEFAULT_SETTINGS.primaryColor, heroTitle: input.heroTitle ?? DEFAULT_SETTINGS.heroTitle, heroSubtitle: input.heroSubtitle ?? DEFAULT_SETTINGS.heroSubtitle, heroPrimaryLabel: input.heroPrimaryLabel ?? DEFAULT_SETTINGS.heroPrimaryLabel, heroPrimaryHref: input.heroPrimaryHref ?? DEFAULT_SETTINGS.heroPrimaryHref, heroSecondaryLabel: input.heroSecondaryLabel ?? DEFAULT_SETTINGS.heroSecondaryLabel, heroSecondaryHref: input.heroSecondaryHref ?? DEFAULT_SETTINGS.heroSecondaryHref, footerNote: input.footerNote ?? DEFAULT_SETTINGS.footerNote, showHero: input.showHero ?? 1, showCollections: input.showCollections ?? 1, showProducts: input.showProducts ?? 1, showStory: input.showStory ?? 1, showNewsletter: input.showNewsletter ?? 1, instagramUrl: input.instagramUrl ?? DEFAULT_SETTINGS.instagramUrl, facebookUrl: input.facebookUrl ?? DEFAULT_SETTINGS.facebookUrl, tiktokUrl: input.tiktokUrl ?? DEFAULT_SETTINGS.tiktokUrl, twitterUrl: input.twitterUrl ?? DEFAULT_SETTINGS.twitterUrl, whatsappOrderMessage: input.whatsappOrderMessage ?? DEFAULT_SETTINGS.whatsappOrderMessage, checkoutInstructions: input.checkoutInstructions ?? DEFAULT_SETTINGS.checkoutInstructions });
      return (await db.select().from(storeSettings).limit(1))[0] ?? { ...DEFAULT_SETTINGS, ...input, updatedAt: new Date() };
    }
  } catch (error) { console.warn("[Database] updateSettings fallback:", error); }
  memorySettings = { ...memorySettings, ...input, updatedAt: new Date() }; return memorySettings;
}

export async function listMenuItems(location?: string) { try { const db = await getDb(); if (db) { const rows = await db.select().from(siteMenuItems).orderBy(asc(siteMenuItems.sortOrder)); if (rows.length) return location ? rows.filter(item => item.location === location && item.enabled) : rows; } } catch (error) { console.warn("[Database] listMenuItems fallback:", error); } return memoryMenuItems.filter(item => (!location || item.location === location) && item.enabled); }
export async function createMenuItem(input: Omit<SiteMenuItem, "id" | "createdAt" | "updatedAt">) { invalidateContent(); try { const db = await getDb(); if (db) { const result = await db.insert(siteMenuItems).values(input); return (await db.select().from(siteMenuItems).where(eq(siteMenuItems.id, Number(result[0].insertId))).limit(1))[0]; } } catch (error) { console.warn("[Database] createMenuItem fallback:", error); } const item = { ...input, id: Math.max(...memoryMenuItems.map(row => row.id), 0) + 1, createdAt: new Date(), updatedAt: new Date() } as SiteMenuItem; memoryMenuItems.push(item); return item; }
export async function updateMenuItem(id: number, input: Partial<Omit<SiteMenuItem, "id" | "createdAt" | "updatedAt">>) { invalidateContent(); try { const db = await getDb(); if (db) { await db.update(siteMenuItems).set({ ...input, updatedAt: new Date() }).where(eq(siteMenuItems.id, id)); return (await db.select().from(siteMenuItems).where(eq(siteMenuItems.id, id)).limit(1))[0]; } } catch (error) { console.warn("[Database] updateMenuItem fallback:", error); } memoryMenuItems = memoryMenuItems.map(item => item.id === id ? { ...item, ...input, updatedAt: new Date() } : item); return memoryMenuItems.find(item => item.id === id); }
export async function deleteMenuItem(id: number) { invalidateContent(); try { const db = await getDb(); if (db) { await db.delete(siteMenuItems).where(eq(siteMenuItems.id, id)); return true; } } catch (error) { console.warn("[Database] deleteMenuItem fallback:", error); } memoryMenuItems = memoryMenuItems.filter(item => item.id !== id); return true; }

export async function listPages() { try { const db = await getDb(); if (db) { const rows = await db.select().from(sitePages).orderBy(asc(sitePages.sortOrder), desc(sitePages.createdAt)); if (rows.length) return rows; } } catch (error) { console.warn("[Database] listPages fallback:", error); } return memoryPages.filter(page => page.published); }
export async function createPage(input: Omit<SitePage, "id" | "createdAt" | "updatedAt">) { invalidateContent(); try { const db = await getDb(); if (db) { const result = await db.insert(sitePages).values(input); return (await db.select().from(sitePages).where(eq(sitePages.id, Number(result[0].insertId))).limit(1))[0]; } } catch (error) { console.warn("[Database] createPage fallback:", error); } const page = { ...input, id: Math.max(...memoryPages.map(row => row.id), 0) + 1, createdAt: new Date(), updatedAt: new Date() } as SitePage; memoryPages.push(page); return page; }
export async function updatePage(id: number, input: Partial<Omit<SitePage, "id" | "createdAt" | "updatedAt">>) { invalidateContent(); try { const db = await getDb(); if (db) { await db.update(sitePages).set({ ...input, updatedAt: new Date() }).where(eq(sitePages.id, id)); return (await db.select().from(sitePages).where(eq(sitePages.id, id)).limit(1))[0]; } } catch (error) { console.warn("[Database] updatePage fallback:", error); } memoryPages = memoryPages.map(page => page.id === id ? { ...page, ...input, updatedAt: new Date() } : page); return memoryPages.find(page => page.id === id); }
export async function deletePage(id: number) { invalidateContent(); try { const db = await getDb(); if (db) { await db.delete(sitePages).where(eq(sitePages.id, id)); return true; } } catch (error) { console.warn("[Database] deletePage fallback:", error); } memoryPages = memoryPages.filter(page => page.id !== id); return true; }

export async function listSections(pageSlug = "home") { try { const db = await getDb(); if (db) { const rows = await db.select().from(contentSections).where(eq(contentSections.pageSlug, pageSlug)).orderBy(asc(contentSections.sortOrder)); if (rows.length) return rows; } } catch (error) { console.warn("[Database] listSections fallback:", error); } return memorySections.filter(section => section.pageSlug === pageSlug && section.enabled); }
export async function createSection(input: Omit<ContentSection, "id" | "createdAt" | "updatedAt">) { invalidateContent(); try { const db = await getDb(); if (db) { const result = await db.insert(contentSections).values(input); return (await db.select().from(contentSections).where(eq(contentSections.id, Number(result[0].insertId))).limit(1))[0]; } } catch (error) { console.warn("[Database] createSection fallback:", error); } const section = { ...input, id: Math.max(...memorySections.map(row => row.id), 0) + 1, createdAt: new Date(), updatedAt: new Date() } as ContentSection; memorySections.push(section); return section; }
export async function updateSection(id: number, input: Partial<Omit<ContentSection, "id" | "createdAt" | "updatedAt">>) { invalidateContent(); try { const db = await getDb(); if (db) { await db.update(contentSections).set({ ...input, updatedAt: new Date() }).where(eq(contentSections.id, id)); return (await db.select().from(contentSections).where(eq(contentSections.id, id)).limit(1))[0]; } } catch (error) { console.warn("[Database] updateSection fallback:", error); } memorySections = memorySections.map(section => section.id === id ? { ...section, ...input, updatedAt: new Date() } : section); return memorySections.find(section => section.id === id); }
export async function deleteSection(id: number) { invalidateContent(); try { const db = await getDb(); if (db) { await db.delete(contentSections).where(eq(contentSections.id, id)); return true; } } catch (error) { console.warn("[Database] deleteSection fallback:", error); } memorySections = memorySections.filter(section => section.id !== id); return true; }

export async function getContent(): Promise<ContentBundle> { if (contentCache && Date.now() - contentCache.at < CACHE_MS) return contentCache.value; const [settings, menus, pages, sections] = await Promise.all([getSettings(), listMenuItems(), listPages(), listSections("home")]); const value = { settings, menus, pages, sections }; contentCache = { at: Date.now(), value }; return value; }

function makeOrderCode() { return `AK-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; }
export type CreateOrderInput = { customerName: string; phone: string; address: string; total: number; itemCount: number; items: Array<{ productId: number; productName: string; price: number; quantity: number; imageUrl: string }> };
export async function createOrder(input: CreateOrderInput) { const orderCode = makeOrderCode(); const base = { orderCode, customerName: input.customerName, phone: input.phone, address: input.address, status: "pending" as const, total: input.total, itemCount: input.itemCount }; try { const db = await getDb(); if (db) { const result = await db.insert(orders).values(base); const orderId = Number(result[0].insertId); await db.insert(orderItems).values(input.items.map(item => ({ ...item, orderId }))); const order = (await db.select().from(orders).where(eq(orders.orderCode, orderCode)).limit(1))[0]; return { ...order, items: input.items }; } } catch (error) { console.warn("[Database] createOrder fallback:", error); } const order = { ...base, id: memoryOrders.length + 1, createdAt: new Date(), updatedAt: new Date(), items: input.items.map((item, index) => ({ ...item, id: index + 1, orderId: memoryOrders.length + 1, product: memoryProducts.find(product => product.id === item.productId) ?? memoryProducts[0] })) } as Order & { items: Array<OrderItem & { product: Product }> }; memoryOrders = [order, ...memoryOrders]; return order; }
export async function getOrderByCode(orderCode: string) { try { const db = await getDb(); if (db) { const order = (await db.select().from(orders).where(eq(orders.orderCode, orderCode)).limit(1))[0]; if (order) return { ...order, items: await db.select().from(orderItems).where(eq(orderItems.orderId, order.id)) }; } } catch (error) { console.warn("[Database] getOrder fallback:", error); } return memoryOrders.find(order => order.orderCode.toLowerCase() === orderCode.toLowerCase()); }
export async function listOrders() { try { const db = await getDb(); if (db) return await db.select().from(orders).orderBy(desc(orders.createdAt)); } catch (error) { console.warn("[Database] listOrders fallback:", error); } return memoryOrders; }
export async function updateOrderStatus(orderCode: string, status: Order["status"]) { try { const db = await getDb(); if (db) { await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.orderCode, orderCode)); return getOrderByCode(orderCode); } } catch (error) { console.warn("[Database] updateOrderStatus fallback:", error); } memoryOrders = memoryOrders.map(order => order.orderCode === orderCode ? { ...order, status, updatedAt: new Date() } : order); return memoryOrders.find(order => order.orderCode === orderCode); }
