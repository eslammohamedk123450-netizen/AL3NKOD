import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, Order, OrderItem, Product, StoreSetting, orderItems, orders, products, storeSettings, users } from "../drizzle/schema";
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

const DEFAULT_SETTINGS: StoreSetting = { id: 1, siteName: "آخر العنقود", tagline: "تفاصيل صغيرة، أثر كبير", whatsappNumber: "201012345678", announcement: "شحن مجاني للطلبات فوق 900 جنيه", primaryColor: "#741A43", updatedAt: new Date() };
let memoryProducts = [...DEFAULT_PRODUCTS];
let memoryOrders: Array<Order & { items: Array<OrderItem & { product: Product }> }> = [];
let memorySettings = DEFAULT_SETTINGS;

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
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  }
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function listProducts() {
  try {
    const db = await getDb();
    if (db) {
      const rows = await db.select().from(products).orderBy(desc(products.featured), desc(products.createdAt));
      if (rows.length) return rows;
    }
  } catch (error) { console.warn("[Database] listProducts fallback:", error); }
  return memoryProducts;
}

export async function createProduct(input: Omit<Product, "id" | "createdAt" | "updatedAt">) {
  try {
    const db = await getDb();
    if (db) {
      const result = await db.insert(products).values(input);
      return (await db.select().from(products).where(eq(products.slug, input.slug)).limit(1))[0] ?? { ...input, id: Number(result[0].insertId), createdAt: new Date(), updatedAt: new Date() } as Product;
    }
  } catch (error) { console.warn("[Database] createProduct fallback:", error); }
  const item = { ...input, id: Math.max(...memoryProducts.map(product => product.id), 0) + 1, createdAt: new Date(), updatedAt: new Date() } as Product;
  memoryProducts = [item, ...memoryProducts];
  return item;
}

export async function updateProduct(id: number, input: Partial<Omit<Product, "id" | "createdAt" | "updatedAt">>) {
  try {
    const db = await getDb();
    if (db) { await db.update(products).set({ ...input, updatedAt: new Date() }).where(eq(products.id, id)); return (await db.select().from(products).where(eq(products.id, id)).limit(1))[0]; }
  } catch (error) { console.warn("[Database] updateProduct fallback:", error); }
  memoryProducts = memoryProducts.map(product => product.id === id ? { ...product, ...input, updatedAt: new Date() } : product);
  return memoryProducts.find(product => product.id === id);
}

export async function deleteProduct(id: number) {
  try { const db = await getDb(); if (db) { await db.delete(products).where(eq(products.id, id)); return true; } } catch (error) { console.warn("[Database] deleteProduct fallback:", error); }
  memoryProducts = memoryProducts.filter(product => product.id !== id); return true;
}

export async function getSettings() {
  try { const db = await getDb(); if (db) return (await db.select().from(storeSettings).limit(1))[0] ?? DEFAULT_SETTINGS; } catch (error) { console.warn("[Database] getSettings fallback:", error); }
  return memorySettings;
}

export async function updateSettings(input: Partial<Omit<StoreSetting, "id" | "updatedAt">>) {
  try {
    const db = await getDb();
    if (db) {
      const current = (await db.select().from(storeSettings).limit(1))[0];
      if (current) await db.update(storeSettings).set({ ...input, updatedAt: new Date() }).where(eq(storeSettings.id, current.id));
      else await db.insert(storeSettings).values({ ...DEFAULT_SETTINGS, ...input, id: undefined });
      return (await db.select().from(storeSettings).limit(1))[0] ?? { ...DEFAULT_SETTINGS, ...input };
    }
  } catch (error) { console.warn("[Database] updateSettings fallback:", error); }
  memorySettings = { ...memorySettings, ...input, updatedAt: new Date() }; return memorySettings;
}

function makeOrderCode() { return `AK-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; }

export type CreateOrderInput = { customerName: string; phone: string; address: string; total: number; itemCount: number; items: Array<{ productId: number; productName: string; price: number; quantity: number; imageUrl: string }> };
export async function createOrder(input: CreateOrderInput) {
  const orderCode = makeOrderCode();
  const base = { orderCode, customerName: input.customerName, phone: input.phone, address: input.address, status: "pending" as const, total: input.total, itemCount: input.itemCount };
  try {
    const db = await getDb();
    if (db) {
      const result = await db.insert(orders).values(base);
      const orderId = Number(result[0].insertId);
      await db.insert(orderItems).values(input.items.map(item => ({ ...item, orderId })));
      const order = (await db.select().from(orders).where(eq(orders.orderCode, orderCode)).limit(1))[0];
      return { ...order, items: input.items };
    }
  } catch (error) { console.warn("[Database] createOrder fallback:", error); }
  const order = { ...base, id: memoryOrders.length + 1, createdAt: new Date(), updatedAt: new Date(), items: input.items.map((item, index) => ({ ...item, id: index + 1, orderId: memoryOrders.length + 1, product: memoryProducts.find(product => product.id === item.productId) ?? memoryProducts[0] })) } as Order & { items: Array<OrderItem & { product: Product }> };
  memoryOrders = [order, ...memoryOrders]; return order;
}

export async function getOrderByCode(orderCode: string) {
  try {
    const db = await getDb();
    if (db) {
      const order = (await db.select().from(orders).where(eq(orders.orderCode, orderCode)).limit(1))[0];
      if (order) return { ...order, items: await db.select().from(orderItems).where(eq(orderItems.orderId, order.id)) };
    }
  } catch (error) { console.warn("[Database] getOrder fallback:", error); }
  return memoryOrders.find(order => order.orderCode.toLowerCase() === orderCode.toLowerCase());
}

export async function listOrders() {
  try { const db = await getDb(); if (db) return await db.select().from(orders).orderBy(desc(orders.createdAt)); } catch (error) { console.warn("[Database] listOrders fallback:", error); }
  return memoryOrders;
}

export async function updateOrderStatus(orderCode: string, status: Order["status"]) {
  try { const db = await getDb(); if (db) { await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.orderCode, orderCode)); return getOrderByCode(orderCode); } } catch (error) { console.warn("[Database] updateOrderStatus fallback:", error); }
  memoryOrders = memoryOrders.map(order => order.orderCode === orderCode ? { ...order, status, updatedAt: new Date() } : order);
  return memoryOrders.find(order => order.orderCode === orderCode);
}
