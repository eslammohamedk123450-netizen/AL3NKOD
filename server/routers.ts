import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { uploadImageData } from "./storage";
import { createDiscountCode, createOrder, createProduct, createMenuItem, createPage, createSection, deleteDiscountCode, deleteMenuItem, deletePage, deleteProduct, deleteSection, getContent, getOrderByCode, getSettings, listDiscountCodes, previewDiscount, listMenuItems, listOrders, listPages, listProducts, listSections, updateDiscountCode, updateMenuItem, updateOrderStatus, updatePage, updateProduct, updateSection, updateSettings } from "./db";

const statusSchema = z.enum(["pending", "confirmed", "preparing", "shipped", "completed", "cancelled"]);
const productInput = z.object({ name: z.string().min(2), slug: z.string().min(2), category: z.string().min(2), price: z.number().int().nonnegative(), compareAtPrice: z.number().int().nonnegative().nullable(), description: z.string().min(4), imageUrl: z.string().min(1), galleryImages: z.string().max(8000).default("[]"), badge: z.string().nullable(), stock: z.number().int().nonnegative(), featured: z.number().int().min(0).max(1) });
const settingsInput = z.object({ siteName: z.string().min(2), logoText: z.string().min(2), tagline: z.string().min(2), whatsappNumber: z.string().min(10), announcement: z.string().min(2), primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/), heroTitle: z.string().min(2), heroSubtitle: z.string().min(2), heroPrimaryLabel: z.string().min(1), heroPrimaryHref: z.string().min(1), heroSecondaryLabel: z.string().min(1), heroSecondaryHref: z.string().min(1), footerNote: z.string().min(2), showHero: z.number().int().min(0).max(1), showCollections: z.number().int().min(0).max(1), showProducts: z.number().int().min(0).max(1), showStory: z.number().int().min(0).max(1), showNewsletter: z.number().int().min(0).max(1), instagramUrl: z.string().min(1), facebookUrl: z.string().min(1), tiktokUrl: z.string().min(1), twitterUrl: z.string().min(1), whatsappOrderMessage: z.string().min(2), checkoutInstructions: z.string().min(2), floatingOfferEnabled: z.number().int().min(0).max(1), floatingOfferTitle: z.string().min(2), floatingOfferMessage: z.string().min(2), floatingOfferButtonLabel: z.string().min(1), floatingOfferDiscountText: z.string().min(1), floatingOfferProductId: z.number().int().positive().nullable() });
const menuInput = z.object({ label: z.string().min(1), href: z.string().min(1), location: z.enum(["header", "footer"]), sortOrder: z.number().int().min(0), enabled: z.number().int().min(0).max(1) });
const pageInput = z.object({ title: z.string().min(2), slug: z.string().min(2), path: z.string().min(2), body: z.string().min(2), metaTitle: z.string().nullable(), published: z.number().int().min(0).max(1), sortOrder: z.number().int().min(0) });
const sectionInput = z.object({ pageSlug: z.string().min(1), sectionType: z.string().min(1), title: z.string().min(2), subtitle: z.string().nullable(), body: z.string().min(2), imageUrl: z.string().nullable(), buttonLabel: z.string().nullable(), buttonHref: z.string().nullable(), enabled: z.number().int().min(0).max(1), sortOrder: z.number().int().min(0) });
const discountInput = z.object({ code: z.string().trim().min(3).max(64), discountType: z.enum(["percentage", "fixed"]), value: z.number().int().positive(), minOrderAmount: z.number().int().nonnegative(), maxUses: z.number().int().positive().nullable(), expiresAt: z.string().nullable(), active: z.number().int().min(0).max(1) });

const imageUploadInput = z.object({ dataUrl: z.string().max(12_000_000), contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]), filename: z.string().min(1).max(160) });

export const appRouter = router({
  media: router({ uploadImage: publicProcedure.input(imageUploadInput).mutation(({ input }) => uploadImageData(input)) }),
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => { const cookieOptions = getSessionCookieOptions(ctx.req); ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 }); return { success: true } as const; }),
  }),
  store: router({
    products: publicProcedure.input(z.object({ query: z.string().optional(), category: z.string().optional() }).optional()).query(async ({ input }) => { const rows = await listProducts(); const query = input?.query?.trim().toLowerCase(); const category = input?.category; return rows.filter(product => (!query || `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query)) && (!category || category === "الكل" || product.category === category)); }),
    settings: publicProcedure.query(() => getSettings()),
    content: publicProcedure.query(() => getContent()),
    menus: publicProcedure.input(z.object({ location: z.enum(["header", "footer"]).optional() }).optional()).query(({ input }) => listMenuItems(input?.location)),
    pages: publicProcedure.query(() => listPages()),
    sections: publicProcedure.input(z.object({ pageSlug: z.string().optional() }).optional()).query(({ input }) => listSections(input?.pageSlug || "home")),
    discountCodes: publicProcedure.query(() => listDiscountCodes()),
    validateDiscount: publicProcedure.input(z.object({ code: z.string().min(3), subtotal: z.number().int().positive() })).mutation(({ input }) => previewDiscount(input.code, input.subtotal)),
    createOrder: publicProcedure.input(z.object({ customerName: z.string().trim().min(2, "الاسم يجب أن يحتوي على حرفين على الأقل"), phone: z.string().regex(/^01[0125][0-9]{8}$/, "رقم الهاتف المصري غير صحيح"), address: z.string().trim().min(8, "العنوان يجب أن يحتوي على 8 أحرف على الأقل"), subtotal: z.number().int().positive().optional(), discountCode: z.string().trim().min(3).nullable().optional(), discountAmount: z.number().int().nonnegative().optional(), total: z.number().int().positive(), itemCount: z.number().int().positive(), items: z.array(z.object({ productId: z.number().int(), productName: z.string(), price: z.number().int(), quantity: z.number().int().positive(), imageUrl: z.string() })).min(1) })).mutation(({ input }) => createOrder({ ...input, subtotal: input.subtotal ?? input.total })),
    getOrder: publicProcedure.input(z.object({ orderCode: z.string().min(4) })).query(({ input }) => getOrderByCode(input.orderCode)),
    orders: publicProcedure.query(() => listOrders()),
    updateOrderStatus: publicProcedure.input(z.object({ orderCode: z.string(), status: statusSchema })).mutation(({ input }) => updateOrderStatus(input.orderCode, input.status)),
    createProduct: publicProcedure.input(productInput).mutation(({ input }) => createProduct(input)),
    updateProduct: publicProcedure.input(z.object({ id: z.number().int(), data: productInput.partial() })).mutation(({ input }) => updateProduct(input.id, input.data)),
    deleteProduct: publicProcedure.input(z.object({ id: z.number().int() })).mutation(({ input }) => deleteProduct(input.id)),
    createDiscountCode: publicProcedure.input(discountInput).mutation(({ input }) => createDiscountCode({ ...input, expiresAt: input.expiresAt ? new Date(`${input.expiresAt}T23:59:59+03:00`) : null })),
    updateDiscountCode: publicProcedure.input(z.object({ id: z.number().int(), data: discountInput.partial() })).mutation(({ input }) => { const { expiresAt, ...data } = input.data; return updateDiscountCode(input.id, { ...data, ...(expiresAt !== undefined ? { expiresAt: expiresAt ? new Date(`${expiresAt}T23:59:59+03:00`) : null } : {}) }); }),
    deleteDiscountCode: publicProcedure.input(z.object({ id: z.number().int() })).mutation(({ input }) => deleteDiscountCode(input.id)),
    updateSettings: publicProcedure.input(settingsInput).mutation(({ input }) => updateSettings(input)),
    createMenuItem: publicProcedure.input(menuInput).mutation(({ input }) => createMenuItem(input)),
    updateMenuItem: publicProcedure.input(z.object({ id: z.number().int(), data: menuInput.partial() })).mutation(({ input }) => updateMenuItem(input.id, input.data)),
    deleteMenuItem: publicProcedure.input(z.object({ id: z.number().int() })).mutation(({ input }) => deleteMenuItem(input.id)),
    createPage: publicProcedure.input(pageInput).mutation(({ input }) => createPage(input)),
    updatePage: publicProcedure.input(z.object({ id: z.number().int(), data: pageInput.partial() })).mutation(({ input }) => updatePage(input.id, input.data)),
    deletePage: publicProcedure.input(z.object({ id: z.number().int() })).mutation(({ input }) => deletePage(input.id)),
    createSection: publicProcedure.input(sectionInput).mutation(({ input }) => createSection(input)),
    updateSection: publicProcedure.input(z.object({ id: z.number().int(), data: sectionInput.partial() })).mutation(({ input }) => updateSection(input.id, input.data)),
    deleteSection: publicProcedure.input(z.object({ id: z.number().int() })).mutation(({ input }) => deleteSection(input.id)),
  }),
});

export type AppRouter = typeof appRouter;
