import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createOrder, createProduct, deleteProduct, getOrderByCode, getSettings, listOrders, listProducts, updateOrderStatus, updateProduct, updateSettings } from "./db";

const statusSchema = z.enum(["pending", "confirmed", "preparing", "shipped", "completed", "cancelled"]);
const productInput = z.object({ name: z.string().min(2), slug: z.string().min(2), category: z.string().min(2), price: z.number().int().nonnegative(), compareAtPrice: z.number().int().nonnegative().nullable(), description: z.string().min(4), imageUrl: z.string().min(1), badge: z.string().nullable(), stock: z.number().int().nonnegative(), featured: z.number().int().min(0).max(1) });

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => { const cookieOptions = getSessionCookieOptions(ctx.req); ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 }); return { success: true } as const; }),
  }),
  store: router({
    products: publicProcedure.input(z.object({ query: z.string().optional(), category: z.string().optional() }).optional()).query(async ({ input }) => {
      const rows = await listProducts();
      const query = input?.query?.trim().toLowerCase();
      const category = input?.category;
      return rows.filter(product => (!query || `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query)) && (!category || category === "الكل" || product.category === category));
    }),
    settings: publicProcedure.query(() => getSettings()),
    createOrder: publicProcedure.input(z.object({ customerName: z.string().min(2), phone: z.string().regex(/^01[0125][0-9]{8}$/, "رقم الهاتف المصري غير صحيح"), address: z.string().min(8), total: z.number().int().positive(), itemCount: z.number().int().positive(), items: z.array(z.object({ productId: z.number().int(), productName: z.string(), price: z.number().int(), quantity: z.number().int().positive(), imageUrl: z.string() })).min(1) })).mutation(({ input }) => createOrder(input)),
    getOrder: publicProcedure.input(z.object({ orderCode: z.string().min(4) })).query(({ input }) => getOrderByCode(input.orderCode)),
    orders: publicProcedure.query(() => listOrders()),
    updateOrderStatus: publicProcedure.input(z.object({ orderCode: z.string(), status: statusSchema })).mutation(({ input }) => updateOrderStatus(input.orderCode, input.status)),
    createProduct: publicProcedure.input(productInput).mutation(({ input }) => createProduct(input)),
    updateProduct: publicProcedure.input(z.object({ id: z.number().int(), data: productInput.partial() })).mutation(({ input }) => updateProduct(input.id, input.data)),
    deleteProduct: publicProcedure.input(z.object({ id: z.number().int() })).mutation(({ input }) => deleteProduct(input.id)),
    updateSettings: publicProcedure.input(z.object({ siteName: z.string().min(2), tagline: z.string().min(2), whatsappNumber: z.string().min(10), announcement: z.string().min(2), primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/) })).mutation(({ input }) => updateSettings(input)),
  }),
});

export type AppRouter = typeof appRouter;
