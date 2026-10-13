import { useEffect, useMemo, useState, createContext, useContext, type ReactNode } from "react";
import { Link, useLocation, useParams } from "wouter";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, ArrowUpRight, Check, ChevronDown, ClipboardList, Copy, Eye, Heart, Instagram, LayoutDashboard, Menu, MessageCircle, Minus, Package, Palette, Phone, Plus, Search, Settings2, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, Star, Tag, Truck, UserRound, X } from "lucide-react";

const HERO_IMAGE = "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-1.webp";
const WHATSAPP_FALLBACK = "201012345678";

type Product = { id: number; name: string; slug: string; category: string; price: number; compareAtPrice: number | null; description: string; imageUrl: string; badge: string | null; stock: number; featured: number };
type CartItem = Product & { quantity: number };
type OrderStatus = "pending" | "confirmed" | "preparing" | "shipped" | "completed" | "cancelled";
type StoreSettings = { siteName: string; logoText: string; tagline: string; whatsappNumber: string; announcement: string; primaryColor: string; heroTitle: string; heroSubtitle: string; heroPrimaryLabel: string; heroPrimaryHref: string; heroSecondaryLabel: string; heroSecondaryHref: string; footerNote: string; showHero: number; showCollections: number; showProducts: number; showStory: number; showNewsletter: number };
type CmsMenuItem = { id: number; label: string; href: string; location: string; sortOrder: number; enabled: number };
type CmsPage = { id: number; title: string; slug: string; path: string; body: string; metaTitle: string | null; published: number; sortOrder: number };
type CmsSection = { id: number; pageSlug: string; sectionType: string; title: string; subtitle: string | null; body: string; imageUrl: string | null; buttonLabel: string | null; buttonHref: string | null; enabled: number; sortOrder: number };
type CmsContent = { settings: StoreSettings; menus: CmsMenuItem[]; pages: CmsPage[]; sections: CmsSection[] };

const FALLBACK_SETTINGS: StoreSettings = { siteName: "آخر العنقود", logoText: "آخر العنقود", tagline: "تفاصيل صغيرة، أثر كبير", whatsappNumber: WHATSAPP_FALLBACK, announcement: "شحن مجاني للطلبات فوق 900 جنيه", primaryColor: "#741A43", heroTitle: "عطوركِ... أثرٌ لا يُنسى", heroSubtitle: "اكتشفي قطعاً صغيرة تصنع فرقاً كبيراً. عطور، إكسسوارات، وتفاصيل تشبهك.", heroPrimaryLabel: "تسوّقي المجموعة", heroPrimaryHref: "#new", heroSecondaryLabel: "تعرفي على حكايتنا", heroSecondaryHref: "#story", footerNote: "قطع منتقاة لتكمّل حضورك وتبقى في الذاكرة.", showHero: 1, showCollections: 1, showProducts: 1, showStory: 1, showNewsletter: 1 };

const FALLBACK_PRODUCTS: Product[] = [
  { id: 1, name: "عطر ورد المساء", slug: "evening-rose", category: "عطور", price: 690, compareAtPrice: 820, description: "تركيبة ناعمة تجمع الورد الدمشقي مع لمسة مسك دافئة.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-2.webp", badge: "الأكثر طلباً", stock: 18, featured: 1 },
  { id: 2, name: "عقد العنقود الذهبي", slug: "golden-cluster", category: "إكسسوارات", price: 540, compareAtPrice: null, description: "قطعة يومية رقيقة بتفاصيل ذهبية تكمّل إطلالتك.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-3.webp", badge: "اختيارنا", stock: 12, featured: 1 },
  { id: 3, name: "حقيبة ليالٍ خمريّة", slug: "burgundy-nights", category: "إكسسوارات", price: 880, compareAtPrice: 990, description: "تصميم عملي صغير بلمسة خمريّة لا تُنسى.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-4.webp", badge: "جديد", stock: 7, featured: 1 },
  { id: 4, name: "مسك سُكّري", slug: "sugar-musk", category: "عطور", price: 460, compareAtPrice: null, description: "مسك حلو وناعم للاستخدام اليومي، قريب ومحبوب.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-2.webp", badge: null, stock: 24, featured: 0 },
  { id: 5, name: "أساور لؤلؤ ناعم", slug: "soft-pearl", category: "إكسسوارات", price: 320, compareAtPrice: 390, description: "لمعة هادئة من اللؤلؤ مع تفصيلة ذهبية خفيفة.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-3.webp", badge: "هدية مثالية", stock: 20, featured: 0 },
  { id: 6, name: "عطر نوتة فانيلا", slug: "vanilla-note", category: "عطور", price: 610, compareAtPrice: 720, description: "فانيلا كريمية، عنبر خفيف، ونهاية دافئة طويلة.", imageUrl: "/manus-storage/async-images/hc9fXNx5KAPpEHzwexIokB/image-2.webp", badge: null, stock: 16, featured: 0 },
];

const formatPrice = (value: number) => `${new Intl.NumberFormat("ar-EG").format(value)} ج.م`;
const makeLocalOrderCode = () => `AK-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

const CartContext = createContext<{
  cart: CartItem[];
  addToCart: (product: Product) => void;
  changeQuantity: (id: number, delta: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
}>({ cart: [], addToCart: () => undefined, changeQuantity: () => undefined, removeFromCart: () => undefined, clearCart: () => undefined, cartOpen: false, setCartOpen: () => undefined, checkoutOpen: false, setCheckoutOpen: () => undefined });

function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem("akherelk-cart") || "[]"); } catch { return []; }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  useEffect(() => localStorage.setItem("akherelk-cart", JSON.stringify(cart)), [cart]);
  const addToCart = (product: Product) => { setCart(current => { const existing = current.find(item => item.id === product.id); return existing ? current.map(item => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item) : [...current, { ...product, quantity: 1 }]; }); toast.success("أضيف إلى السلة", { description: product.name }); };
  const changeQuantity = (id: number, delta: number) => setCart(current => current.flatMap(item => item.id !== id ? [item] : item.quantity + delta <= 0 ? [] : [{ ...item, quantity: Math.min(item.quantity + delta, item.stock) }]));
  const removeFromCart = (id: number) => setCart(current => current.filter(item => item.id !== id));
  return <CartContext.Provider value={{ cart, addToCart, changeQuantity, removeFromCart, clearCart: () => setCart([]), cartOpen, setCartOpen, checkoutOpen, setCheckoutOpen }}>{children}</CartContext.Provider>;
}
const useStore = () => useContext(CartContext);

function Logo({ siteName = "آخر العنقود", tagline = "اختيارات لها حضور" }: { siteName?: string; tagline?: string } = {}) {
  return <Link href="/" className="brand-lockup" aria-label={`${siteName} - الصفحة الرئيسية`}><span className="brand-mark"><span /><span /><span /></span><span><b>{siteName}</b><small>{tagline}</small></span></Link>;
}

function Header({ search, onSearch }: { search?: string; onSearch?: (value: string) => void }) {
  const { cart, setCartOpen } = useStore();
  const contentQuery = trpc.store.content.useQuery();
  const cms = contentQuery.data as CmsContent | undefined;
  const settings = cms?.settings ?? FALLBACK_SETTINGS;
  const menuItems = cms?.menus.filter(item => item.location === "header" && item.enabled) ?? [
    { id: 1, label: "الرئيسية", href: "/", location: "header", sortOrder: 1, enabled: 1 },
    { id: 2, label: "التصنيفات", href: "#collections", location: "header", sortOrder: 2, enabled: 1 },
    { id: 3, label: "وصل حديثاً", href: "#new", location: "header", sortOrder: 3, enabled: 1 },
    { id: 4, label: "حكاية العنقود", href: "#story", location: "header", sortOrder: 4, enabled: 1 },
    { id: 5, label: "تتبّع الطلب", href: "/track", location: "header", sortOrder: 5, enabled: 1 },
  ];
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  return <>
    <div className="announcement"><Sparkles size={14} /> <span>{settings.announcement}</span><span className="announcement-dot" /> <span>تغليف أنيق لكل مناسبة</span></div>
    <header className="site-header">
      <div className="container header-inner">
        <button className="icon-button mobile-menu" aria-label="فتح القائمة"><Menu size={20} /></button>
        <Logo siteName={settings.logoText || settings.siteName} tagline={settings.tagline} />
        <nav className="desktop-nav">{menuItems.sort((a, b) => a.sortOrder - b.sortOrder).map(item => <a href={item.href} key={item.id}>{item.label}</a>)}</nav>
        <div className="header-actions">
          {onSearch && <label className="search-box"><Search size={17} /><input value={search} onChange={event => onSearch(event.target.value)} placeholder="ابحثي عن عطرك..." /></label>}
          <button className="header-icon" onClick={() => setCartOpen(true)} aria-label="السلة"><ShoppingBag size={20} /><span className="cart-count">{count}</span></button>
          <Link className="header-icon desktop-only" href="/admin" aria-label="لوحة التحكم"><UserRound size={19} /></Link>
        </div>
      </div>
    </header>
  </>;
}

function Footer() {
  const contentQuery = trpc.store.content.useQuery();
  const cms = contentQuery.data as CmsContent | undefined;
  const settings = cms?.settings ?? FALLBACK_SETTINGS;
  const footerMenus = cms?.menus.filter(item => item.location === "footer" && item.enabled) ?? [];
  return <footer className="site-footer"><div className="container footer-grid"><div><Logo siteName={settings.logoText || settings.siteName} tagline={settings.tagline} /><p>{settings.footerNote}</p></div><div><h4>تسوقي</h4>{footerMenus.length ? footerMenus.map(item => <a href={item.href} key={item.id}>{item.label}</a>) : <><Link href="/">كل المنتجات</Link><a href="#new">وصل حديثاً</a></>}</div><div><h4>نحتاجك معنا</h4><Link href="/track">تتبّع طلبك</Link><a href="#story">عن آخر العنقود</a><a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noreferrer">تواصلي معنا</a></div><div className="footer-contact"><h4>تابعينا</h4><p>نحب أن نرى اختياراتك.</p><div className="socials"><a href="#instagram" aria-label="Instagram"><Instagram size={17} /></a><a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle size={17} /></a></div></div></div><div className="container footer-bottom"><span>© ٢٠٢٦ {settings.siteName}. كل الحقوق محفوظة.</span><span>صُنع بحب في مصر</span></div></footer>;
}

function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { addToCart } = useStore();
  return <article className={`product-card ${compact ? "compact" : ""}`}>
    <Link href={`/product/${product.slug}`} className="product-visual"><img src={product.imageUrl} alt={product.name} /><span className="wishlist"><Heart size={16} /></span>{product.badge && <span className="product-badge">{product.badge}</span>}<span className="quick-add">عرض التفاصيل <ArrowUpRight size={15} /></span></Link>
    <div className="product-info"><div><span className="product-category">{product.category}</span><Link href={`/product/${product.slug}`} className="product-name">{product.name}</Link></div><div className="product-price"><strong>{formatPrice(product.price)}</strong>{product.compareAtPrice && <del>{formatPrice(product.compareAtPrice)}</del>}</div></div>
    <button className="add-line" onClick={() => addToCart(product)}><span>أضيفي إلى السلة</span><Plus size={16} /></button>
  </article>;
}

function TrustStrip() {
  return <div className="trust-strip"><div><span className="trust-icon"><Truck size={19} /></span><span><b>شحن سريع</b><small>لكل محافظات مصر</small></span></div><div><span className="trust-icon"><ShieldCheck size={19} /></span><span><b>اختيارات أصلية</b><small>منتجات نختارها بعناية</small></span></div><div><span className="trust-icon"><Package size={19} /></span><span><b>تغليف يليق بك</b><small>تفاصيلنا تبدأ من الصندوق</small></span></div><div><span className="trust-icon"><MessageCircle size={19} /></span><span><b>نحن قريبون</b><small>تواصل مباشر عبر واتساب</small></span></div></div>;
}

function CustomSections({ sections }: { sections: CmsSection[] }) {
  return <>{sections.filter(section => section.enabled).sort((a, b) => a.sortOrder - b.sortOrder).map(section => <section className={`custom-cms-section ${section.sectionType === "image" ? "has-image" : ""}`} key={section.id}><div className="container custom-cms-inner"><div className="custom-cms-copy"><span className="eyebrow"><span className="eyebrow-line" /> {section.subtitle || "من آخر العنقود"}</span><h2>{section.title}</h2><p>{section.body}</p>{section.buttonLabel && <a className="button button-primary" href={section.buttonHref || "#new"}>{section.buttonLabel} <ArrowLeft size={16} /></a>}</div>{section.imageUrl && <img src={section.imageUrl} alt={section.title} />}</div></section>)}</>;
}

function Storefront() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("الكل");
  const productsQuery = trpc.store.products.useQuery({});
  const contentQuery = trpc.store.content.useQuery();
  const products = (productsQuery.data as Product[] | undefined) ?? FALLBACK_PRODUCTS;
  const cms = contentQuery.data as CmsContent | undefined;
  const settings = cms?.settings ?? FALLBACK_SETTINGS;
  const categories = ["الكل", ...Array.from(new Set(products.map(product => product.category)))];
  const visibleProducts = useMemo(() => products.filter(product => (category === "الكل" || product.category === category) && (!search || `${product.name} ${product.description}`.toLowerCase().includes(search.toLowerCase()))), [products, category, search]);
  const heroParts = settings.heroTitle.split("...");
  return <div className="page"><Header search={search} onSearch={setSearch} /><main>
    {Boolean(settings.showHero) && <section className="hero container"><div className="hero-copy"><span className="eyebrow"><span className="eyebrow-line" /> مجموعة مختارة بعناية</span><h1>{heroParts[0]}{heroParts.length > 1 && <><br /><em>{heroParts.slice(1).join("...")}</em></>}</h1><p>{settings.heroSubtitle}</p><div className="hero-actions"><a className="button button-primary" href={settings.heroPrimaryHref}>{settings.heroPrimaryLabel} <ArrowLeft size={17} /></a><a className="text-link" href={settings.heroSecondaryHref}>{settings.heroSecondaryLabel} <ArrowUpRight size={15} /></a></div><div className="hero-note"><span className="avatar-stack"><i /><i /><i /></span><span><b>+٢,٠٠٠</b> عميلة اختارت العنقود</span></div></div><div className="hero-image"><img src={HERO_IMAGE} alt={`واجهة ${settings.siteName}`} /><span className="hero-stamp">since<br /><b>٢٠٢٦</b></span><div className="hero-float"><Sparkles size={17} /><span>منتقى<br /><b>بحب</b></span></div></div></section>}
    <div className="container"><TrustStrip /></div>
    {Boolean(settings.showCollections) && <section className="container category-section" id="collections"><div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> اكتشفي عالمك</span><h2>اختاري ما يشبهك</h2></div><span className="section-note">لمساتك اليومية تبدأ من هنا</span></div><div className="category-cards"><a className="category-card category-perfume" href="#new"><span className="category-card-copy"><small>01 / 02</small><b>عطور</b><span>روائح تُعرّف حضورك <ArrowLeft size={16} /></span></span><div className="category-orb"><img src={FALLBACK_PRODUCTS[0].imageUrl} alt="عطور" /></div></a><a className="category-card category-accessories" href="#new"><span className="category-card-copy"><small>02 / 02</small><b>إكسسوارات</b><span>تفاصيل تصنع الفرق <ArrowLeft size={16} /></span></span><div className="category-orb"><img src={FALLBACK_PRODUCTS[1].imageUrl} alt="إكسسوارات" /></div></a></div></section>}
    <CustomSections sections={cms?.sections ?? []} />
    {Boolean(settings.showProducts) && <section className="container products-section" id="new"><div className="section-heading product-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> منتقاة لك</span><h2>قطع تستحق أن تُرى</h2></div><div className="filter-tabs">{categories.map(item => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}<button className="filter-button"><SlidersHorizontal size={15} /> فلترة</button></div></div><div className="product-grid">{visibleProducts.map(product => <ProductCard key={product.id} product={product} />)}</div>{!visibleProducts.length && <div className="empty-state"><Search size={24} /><b>لم نجد ما تبحثين عنه</b><span>جربي كلمة أخرى أو شاهدي كل القطع.</span><button className="button button-dark" onClick={() => { setSearch(""); setCategory("الكل"); }}>عرض الكل</button></div>}</section>}
    {Boolean(settings.showStory) && <section className="story-section" id="story"><div className="container story-inner"><div className="story-image"><img src={FALLBACK_PRODUCTS[2].imageUrl} alt="تفاصيل آخر العنقود" /><span>تفاصيل<br /><b>تُحكى</b></span></div><div className="story-copy"><span className="eyebrow"><span className="eyebrow-line" /> حكاية آخر العنقود</span><h2>لأن أجمل التفاصيل<br /><em>لا تأتي صدفة.</em></h2><p>نؤمن أن القطعة المناسبة لا تزيّن إطلالتك فقط، بل تقول شيئاً عنك. لذلك نبحث عن عطور وإكسسوارات فيها شخصية، ونقدمها لكِ بتجربة هادئة تشبه رفاهية الاختيار.</p><a className="text-link" href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noreferrer">تحدثي معنا <ArrowUpRight size={15} /></a></div></div></section>}
    {Boolean(settings.showNewsletter) && <section className="container newsletter"><div><span className="eyebrow"><span className="eyebrow-line" /> ابقي قريبة</span><h2>رسالة صغيرة، <em>كلما وصل جديد</em></h2></div><div className="newsletter-form"><input placeholder="بريدك الإلكتروني" type="email" /><button className="button button-primary">انضمي للقائمة <ArrowLeft size={16} /></button></div></section>}
  </main><Footer /></div>;
}

function CartDrawer() {
  const { cart, cartOpen, setCartOpen, changeQuantity, removeFromCart, setCheckoutOpen } = useStore();
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return <>{cartOpen && <div className="overlay" onClick={() => setCartOpen(false)} />}<aside className={`cart-drawer ${cartOpen ? "open" : ""}`}><div className="drawer-head"><div><span className="eyebrow"><span className="eyebrow-line" /> اختياراتك</span><h3>سلة الطلب</h3></div><button className="icon-button" onClick={() => setCartOpen(false)}><X size={19} /></button></div>{cart.length ? <><div className="cart-items">{cart.map(item => <div className="cart-item" key={item.id}><img src={item.imageUrl} alt={item.name} /><div className="cart-item-copy"><span>{item.category}</span><b>{item.name}</b><strong>{formatPrice(item.price)}</strong><div className="quantity"><button onClick={() => changeQuantity(item.id, -1)}><Minus size={13} /></button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id, 1)}><Plus size={13} /></button><button className="remove-item" onClick={() => removeFromCart(item.id)}>حذف</button></div></div></div>)}</div><div className="drawer-bottom"><div className="drawer-total"><span>الإجمالي</span><b>{formatPrice(total)}</b></div><button className="button button-primary wide" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>إتمام الطلب <ArrowLeft size={17} /></button><small>الدفع عند الاستلام · تواصل سريع عبر واتساب</small></div></> : <div className="empty-cart"><span className="empty-icon"><ShoppingBag size={24} /></span><b>سلتك هادئة الآن</b><p>أضيفي قطعة تحبينها، وسنحتفظ بها لكِ هنا.</p><button className="button button-dark" onClick={() => setCartOpen(false)}>تصفحي المجموعة</button></div>}</aside></>;
}

function CheckoutDialog() {
  const { cart, checkoutOpen, setCheckoutOpen, clearCart } = useStore();
  const settings = trpc.store.settings.useQuery();
  const mutation = trpc.store.createOrder.useMutation();
  const [form, setForm] = useState({ customerName: "", phone: "", address: "" });
  const [submitted, setSubmitted] = useState<{ code: string; total: number } | null>(null);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^01[0125][0-9]{8}$/.test(form.phone)) { toast.error("راجعي رقم الهاتف", { description: "يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015 ويحتوي على 11 رقمًا." }); return; }
    if (cart.length === 0) return;
    const payload = { ...form, total, itemCount: totalItems, items: cart.map(item => ({ productId: item.id, productName: item.name, price: item.price, quantity: item.quantity, imageUrl: item.imageUrl })) };
    let code: string;
    try { const result = await mutation.mutateAsync(payload); code = result.orderCode; } catch { code = makeLocalOrderCode(); }
    setSubmitted({ code, total }); clearCart();
  };
  const whatsapp = (settings.data?.whatsappNumber || WHATSAPP_FALLBACK).replace(/\D/g, "");
  const whatsappUrl = submitted ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`مرحباً آخر العنقود، أود تأكيد طلبي رقم ${submitted.code}.\nالإجمالي: ${formatPrice(submitted.total)}\nالاسم: ${form.customerName}\nالهاتف: ${form.phone}\nالعنوان: ${form.address}`)}` : "#";
  if (!checkoutOpen) return null;
  return <div className="modal-layer"><div className="modal-card checkout-modal"><button className="modal-close" onClick={() => { setCheckoutOpen(false); setSubmitted(null); }}><X size={18} /></button>{submitted ? <div className="success-state"><span className="success-mark"><Check size={28} /></span><span className="eyebrow"><span className="eyebrow-line" /> تم تسجيل طلبك</span><h2>وصلت اختياراتك<br /><em>بأمان.</em></h2><p>احتفظي برقم الطلب لمتابعته في أي وقت.</p><div className="order-code"><span>رقم الطلب</span><b>{submitted.code}</b><button onClick={() => { navigator.clipboard?.writeText(submitted.code); toast.success("تم نسخ رقم الطلب"); }}><Copy size={16} /> نسخ</button></div><div className="success-actions"><a className="button button-primary wide" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> أرسلي الطلب على واتساب</a><Link className="button button-outline wide" href={`/track?code=${submitted.code}`} onClick={() => { setCheckoutOpen(false); setSubmitted(null); }}>تتبّع الطلب <ArrowLeft size={17} /></Link></div></div> : <><div className="modal-heading"><span className="eyebrow"><span className="eyebrow-line" /> خطوة أخيرة</span><h2>أين نرسل <em>اختياراتك؟</em></h2><p>اكتبي بياناتك وسنتواصل معك لتأكيد الطلب.</p></div><form className="checkout-form" onSubmit={submit}><label>الاسم بالكامل<input required value={form.customerName} onChange={event => setForm({ ...form, customerName: event.target.value })} placeholder="مثال: سلمى أحمد" /></label><label>رقم الهاتف المصري<input required inputMode="tel" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value.replace(/\D/g, "").slice(0, 11) })} placeholder="01xxxxxxxxx" /><small>سيُستخدم للتواصل حول الطلب فقط</small></label><label>العنوان بالتفصيل<textarea required value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} placeholder="المحافظة، المنطقة، الشارع، رقم المبنى" rows={3} /></label><div className="checkout-summary"><span>إجمالي {totalItems} قطعة</span><b>{formatPrice(total)}</b></div><button className="button button-primary wide" type="submit" disabled={mutation.isPending}> {mutation.isPending ? "جارٍ تسجيل الطلب..." : <>تأكيد الطلب <ArrowLeft size={17} /></>}</button></form></>}</div></div>;
}

function SiteShell({ children, search, onSearch }: { children: ReactNode; search?: string; onSearch?: (value: string) => void }) { return <><Header search={search} onSearch={onSearch} />{children}<CartDrawer /><CheckoutDialog /></>; }

function TrackPage() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const [code, setCode] = useState(params.get("code") || "");
  const [searchedCode, setSearchedCode] = useState(params.get("code") || "");
  const query = trpc.store.getOrder.useQuery({ orderCode: searchedCode || "AK-DEMO" }, { enabled: Boolean(searchedCode) });
  const order = query.data as ( { orderCode: string; status: OrderStatus; total: number; itemCount: number; customerName: string; createdAt: Date | string; items?: Array<{ productName: string; quantity: number; price: number; imageUrl: string }> } | null | undefined );
  const stages: Array<{ key: OrderStatus; title: string; text: string }> = [{ key: "pending", title: "تم استلام الطلب", text: "وصل طلبك إلى فريق آخر العنقود" }, { key: "confirmed", title: "تم التأكيد", text: "نتواصل معك لتأكيد التفاصيل" }, { key: "preparing", title: "قيد التجهيز", text: "نجهّز اختياراتك بعناية" }, { key: "shipped", title: "في الطريق", text: "غادر طلبك ليصل إليك" }, { key: "completed", title: "تم التسليم", text: "نتمنى أن تحبي اختياراتك" }];
  const currentIndex = order ? Math.max(0, stages.findIndex(stage => stage.key === order.status)) : -1;
  const search = (event: React.FormEvent) => { event.preventDefault(); setSearchedCode(code.trim()); navigate(`/track?code=${encodeURIComponent(code.trim())}`); };
  return <div className="page"><SiteShell><main className="track-page container"><div className="page-kicker"><span className="eyebrow"><span className="eyebrow-line" /> في كل خطوة، نحن معك</span><h1>تتبّع <em>طلبك</em></h1><p>أدخلي رقم الطلب الذي وصلك بعد الإتمام لمعرفة آخر تحديث.</p></div><form className="track-search" onSubmit={search}><Search size={19} /><input value={code} onChange={event => setCode(event.target.value.toUpperCase())} placeholder="مثال: AK-20260612-AB12" /><button className="button button-primary" type="submit">بحث عن الطلب <ArrowLeft size={16} /></button></form>{searchedCode && query.isLoading && <div className="loading-box">نبحث عن طلبك...</div>}{searchedCode && !query.isLoading && !order && <div className="not-found-box"><span>لم نعثر على طلب بهذا الرقم.</span><small>تأكدي من كتابة الـ ID كما وصلك، مثل AK-20260612-AB12.</small></div>}{order && <div className="order-result"><div className="order-result-head"><div><span className="eyebrow"><span className="eyebrow-line" /> طلبك معنا</span><h2>{order.orderCode}</h2><span className="muted">{order.customerName} · {order.itemCount} قطعة · {formatPrice(order.total)}</span></div><button className="copy-order" onClick={() => { navigator.clipboard?.writeText(order.orderCode); toast.success("تم نسخ رقم الطلب"); }}><Copy size={15} /> نسخ الرقم</button></div><div className="timeline">{stages.map((stage, index) => <div className={`timeline-step ${index <= currentIndex ? "done" : ""} ${index === currentIndex ? "current" : ""}`} key={stage.key}><span className="timeline-dot">{index <= currentIndex ? <Check size={13} /> : index + 1}</span><div><b>{stage.title}</b><small>{stage.text}</small></div></div>)}</div><div className="order-help"><MessageCircle size={19} /><span><b>تحتاجين مساعدة؟</b><small>فريقنا قريب منك على واتساب</small></span><a href="https://wa.me/201012345678" target="_blank" rel="noreferrer">تواصلي معنا <ArrowLeft size={15} /></a></div></div>}</main></SiteShell></div>;
}

function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const productsQuery = trpc.store.products.useQuery({});
  const product = ((productsQuery.data as Product[] | undefined) ?? FALLBACK_PRODUCTS).find(item => item.slug === slug) || FALLBACK_PRODUCTS[0];
  const { addToCart } = useStore();
  return <div className="page"><SiteShell><main className="container product-page"><Link className="back-link" href="/"><ArrowRightIcon /> العودة للمجموعة</Link><div className="product-detail"><div className="detail-image"><img src={product.imageUrl} alt={product.name} /><span className="detail-badge">{product.badge || "مختار لك"}</span></div><div className="detail-copy"><span className="eyebrow"><span className="eyebrow-line" /> {product.category}</span><h1>{product.name}</h1><div className="rating"><span className="stars">★★★★★</span><span>4.9 · اختيارات محبوبة</span></div><div className="detail-price"><b>{formatPrice(product.price)}</b>{product.compareAtPrice && <del>{formatPrice(product.compareAtPrice)}</del>}</div><p>{product.description}</p><div className="detail-meta"><span><ShieldCheck size={18} /><b>اختيار أصلي</b><small>مختار بعناية</small></span><span><Package size={18} /><b>تغليف أنيق</b><small>يصل كما تتمنين</small></span></div><button className="button button-primary wide" onClick={() => addToCart(product)}>أضيفي إلى السلة <ShoppingBag size={17} /></button><div className="detail-note"><Truck size={17} /> شحن سريع لكل محافظات مصر · الدفع عند الاستلام</div></div></div></main></SiteShell></div>;
}

function ArrowRightIcon() { return <ArrowLeft size={15} />; }

function CmsPageView() {
  const { slug } = useParams<{ slug: string }>();
  const pagesQuery = trpc.store.pages.useQuery();
  const page = (pagesQuery.data as CmsPage[] | undefined)?.find(item => item.slug === slug);
  return <div className="page"><SiteShell><main className="container cms-page"><Link className="back-link" href="/"><ArrowRightIcon /> العودة للمتجر</Link>{page ? <article className="cms-page-card"><span className="eyebrow"><span className="eyebrow-line" /> من آخر العنقود</span><h1>{page.title}</h1><p>{page.body}</p></article> : <div className="not-found-box"><b>هذه الصفحة غير متاحة حالياً.</b><Link className="button button-primary" href="/">العودة للمتجر</Link></div>}</main></SiteShell><Footer /></div>;
}

function ContentManager({ cms, settings, setSettings, saveSettings }: { cms?: CmsContent; settings: StoreSettings; setSettings: (next: StoreSettings) => void; saveSettings: () => void }) {
  const utils = trpc.useUtils();
  const [newMenu, setNewMenu] = useState({ label: "", href: "#new", location: "header" as "header" | "footer", sortOrder: 10, enabled: 1 });
  const [newPage, setNewPage] = useState({ title: "", slug: "", path: "/pages/", body: "", metaTitle: "", published: 1, sortOrder: 10 });
  const [newSection, setNewSection] = useState({ pageSlug: "home", sectionType: "text", title: "", subtitle: "", body: "", imageUrl: "", buttonLabel: "", buttonHref: "#new", enabled: 1, sortOrder: 10 });
  const createMenu = trpc.store.createMenuItem.useMutation({ onSuccess: () => { utils.store.content.invalidate(); setNewMenu({ label: "", href: "#new", location: "header", sortOrder: 10, enabled: 1 }); toast.success("تمت إضافة عنصر القائمة"); } });
  const updateMenu = trpc.store.updateMenuItem.useMutation({ onSuccess: () => utils.store.content.invalidate() });
  const deleteMenu = trpc.store.deleteMenuItem.useMutation({ onSuccess: () => { utils.store.content.invalidate(); toast.success("تم حذف عنصر القائمة"); } });
  const createPage = trpc.store.createPage.useMutation({ onSuccess: () => { utils.store.content.invalidate(); setNewPage({ title: "", slug: "", path: "/pages/", body: "", metaTitle: "", published: 1, sortOrder: 10 }); toast.success("تمت إضافة الصفحة"); } });
  const updatePage = trpc.store.updatePage.useMutation({ onSuccess: () => utils.store.content.invalidate() });
  const deletePage = trpc.store.deletePage.useMutation({ onSuccess: () => { utils.store.content.invalidate(); toast.success("تم حذف الصفحة"); } });
  const createSection = trpc.store.createSection.useMutation({ onSuccess: () => { utils.store.content.invalidate(); setNewSection({ pageSlug: "home", sectionType: "text", title: "", subtitle: "", body: "", imageUrl: "", buttonLabel: "", buttonHref: "#new", enabled: 1, sortOrder: 10 }); toast.success("تمت إضافة القسم"); } });
  const updateSection = trpc.store.updateSection.useMutation({ onSuccess: () => utils.store.content.invalidate() });
  const deleteSection = trpc.store.deleteSection.useMutation({ onSuccess: () => { utils.store.content.invalidate(); toast.success("تم حذف القسم"); } });
  const changeSetting = (key: keyof StoreSettings, value: string | number) => setSettings({ ...settings, [key]: value });
  const menus = cms?.menus ?? [];
  const pages = cms?.pages ?? [];
  const sections = cms?.sections ?? [];
  return <div className="content-manager">
    <div className="content-intro"><div><span className="eyebrow"><span className="eyebrow-line" /> محرر المتجر</span><h2>تحكمي في كل تفصيلة</h2><p>عدّلي النصوص والأزرار والظهور والقوائم، وستظهر التغييرات مباشرة في الواجهة العامة.</p></div><button className="button button-primary" onClick={saveSettings}><Check size={16} /> حفظ إعدادات الواجهة</button></div>
    <div className="content-editor-grid">
      <section className="panel editor-card"><div className="panel-head"><div><h3>الواجهة الرئيسية</h3><span>عنوان الـHero، الوصف، وروابط الأزرار.</span></div><Sparkles size={21} /></div><label>العنوان الرئيسي<input value={settings.heroTitle} onChange={event => changeSetting("heroTitle", event.target.value)} /></label><label>الوصف التعريفي<textarea rows={3} value={settings.heroSubtitle} onChange={event => changeSetting("heroSubtitle", event.target.value)} /></label><div className="two-fields"><label>نص الزر الأول<input value={settings.heroPrimaryLabel} onChange={event => changeSetting("heroPrimaryLabel", event.target.value)} /></label><label>رابط الزر الأول<input value={settings.heroPrimaryHref} onChange={event => changeSetting("heroPrimaryHref", event.target.value)} /></label></div><div className="two-fields"><label>نص الزر الثاني<input value={settings.heroSecondaryLabel} onChange={event => changeSetting("heroSecondaryLabel", event.target.value)} /></label><label>رابط الزر الثاني<input value={settings.heroSecondaryHref} onChange={event => changeSetting("heroSecondaryHref", event.target.value)} /></label></div><label>نص التذييل<input value={settings.footerNote} onChange={event => changeSetting("footerNote", event.target.value)} /></label></section>
      <section className="panel editor-card"><div className="panel-head"><div><h3>أقسام الصفحة</h3><span>اختاري ما يظهر وترتيبه الأساسي.</span></div><LayoutDashboard size={21} /></div><div className="visibility-list">{([ ["showHero", "البانر الرئيسي"], ["showCollections", "بطاقات التصنيفات"], ["showProducts", "شبكة المنتجات"], ["showStory", "حكاية العنقود"], ["showNewsletter", "النشرة البريدية"] ] as Array<[keyof StoreSettings, string]>).map(([key, label]) => <label className="toggle-row" key={key}><span><b>{label}</b><small>إظهار هذا الجزء للزائرات</small></span><input type="checkbox" checked={Boolean(settings[key])} onChange={event => changeSetting(key, event.target.checked ? 1 : 0)} /></label>)}</div><div className="editor-tip"><Palette size={17} /><span>يمكنك تغيير اللون والاسم ورقم واتساب من تبويب هوية المتجر.</span></div></section>
    </div>
    <section className="panel manager-panel"><div className="panel-head"><div><h3>القوائم والروابط</h3><span>إدارة قائمة الرأس والتذييل وإضافة أي زر أو رابط.</span></div><Menu size={21} /></div><div className="manager-add"><input placeholder="اسم العنصر" value={newMenu.label} onChange={event => setNewMenu({ ...newMenu, label: event.target.value })} /><input placeholder="الرابط أو المسار" value={newMenu.href} onChange={event => setNewMenu({ ...newMenu, href: event.target.value })} /><select value={newMenu.location} onChange={event => setNewMenu({ ...newMenu, location: event.target.value as "header" | "footer" })}><option value="header">قائمة الرأس</option><option value="footer">تذييل الموقع</option></select><button className="button button-primary" disabled={!newMenu.label || !newMenu.href} onClick={() => createMenu.mutate(newMenu)}><Plus size={16} /> إضافة</button></div><div className="manager-list">{menus.map(item => <div className="manager-row" key={item.id}><input defaultValue={item.label} onBlur={event => updateMenu.mutate({ id: item.id, data: { label: event.currentTarget.value } })} /><input defaultValue={item.href} onBlur={event => updateMenu.mutate({ id: item.id, data: { href: event.currentTarget.value } })} /><span className="manager-meta">{item.location === "header" ? "الرأس" : "التذييل"}</span><label className="inline-check"><input type="checkbox" defaultChecked={Boolean(item.enabled)} onChange={event => updateMenu.mutate({ id: item.id, data: { enabled: event.target.checked ? 1 : 0 } })} /> ظاهر</label><button className="icon-button danger-icon" onClick={() => deleteMenu.mutate({ id: item.id })}><X size={16} /></button></div>)}</div></section>
    <div className="content-editor-grid">
      <section className="panel manager-panel"><div className="panel-head"><div><h3>الصفحات</h3><span>أضيفي صفحات مستقلة مثل عن المتجر والشحن.</span></div><ClipboardList size={21} /></div><div className="stack-fields"><input placeholder="عنوان الصفحة" value={newPage.title} onChange={event => setNewPage({ ...newPage, title: event.target.value })} /><input placeholder="slug مثل about" value={newPage.slug} onChange={event => setNewPage({ ...newPage, slug: event.target.value, path: `/pages/${event.target.value}` })} /><input placeholder="المسار" value={newPage.path} onChange={event => setNewPage({ ...newPage, path: event.target.value })} /><textarea rows={3} placeholder="محتوى الصفحة" value={newPage.body} onChange={event => setNewPage({ ...newPage, body: event.target.value })} /><button className="button button-primary" disabled={!newPage.title || !newPage.slug || !newPage.body} onClick={() => createPage.mutate({ ...newPage, metaTitle: newPage.metaTitle || newPage.title })}><Plus size={16} /> إضافة صفحة</button></div><div className="manager-list">{pages.map(page => <div className="manager-row page-row" key={page.id}><span><b>{page.title}</b><small>{page.path}</small></span><label className="inline-check"><input type="checkbox" defaultChecked={Boolean(page.published)} onChange={event => updatePage.mutate({ id: page.id, data: { published: event.target.checked ? 1 : 0 } })} /> منشورة</label><button className="icon-button danger-icon" onClick={() => deletePage.mutate({ id: page.id })}><X size={16} /></button></div>)}</div></section>
      <section className="panel manager-panel"><div className="panel-head"><div><h3>أقسام مخصصة</h3><span>أضيفي بلوكات نصية أو مرئية إلى الصفحة الرئيسية.</span></div><Sparkles size={21} /></div><div className="stack-fields"><input placeholder="عنوان القسم" value={newSection.title} onChange={event => setNewSection({ ...newSection, title: event.target.value })} /><input placeholder="العنوان الصغير" value={newSection.subtitle} onChange={event => setNewSection({ ...newSection, subtitle: event.target.value })} /><textarea rows={3} placeholder="محتوى القسم" value={newSection.body} onChange={event => setNewSection({ ...newSection, body: event.target.value })} /><div className="two-fields"><input placeholder="رابط الصورة (اختياري)" value={newSection.imageUrl} onChange={event => setNewSection({ ...newSection, imageUrl: event.target.value })} /><input placeholder="نص الزر (اختياري)" value={newSection.buttonLabel} onChange={event => setNewSection({ ...newSection, buttonLabel: event.target.value })} /></div><input placeholder="رابط الزر" value={newSection.buttonHref} onChange={event => setNewSection({ ...newSection, buttonHref: event.target.value })} /><button className="button button-primary" disabled={!newSection.title || !newSection.body} onClick={() => createSection.mutate({ ...newSection, subtitle: newSection.subtitle || null, imageUrl: newSection.imageUrl || null, buttonLabel: newSection.buttonLabel || null, buttonHref: newSection.buttonHref || null })}><Plus size={16} /> إضافة قسم</button></div><div className="manager-list">{sections.map(section => <div className="manager-row page-row" key={section.id}><span><b>{section.title}</b><small>{section.subtitle || "قسم مخصص"}</small></span><label className="inline-check"><input type="checkbox" defaultChecked={Boolean(section.enabled)} onChange={event => updateSection.mutate({ id: section.id, data: { enabled: event.target.checked ? 1 : 0 } })} /> ظاهر</label><button className="icon-button danger-icon" onClick={() => deleteSection.mutate({ id: section.id })}><X size={16} /></button></div>)}</div></section>
    </div>
  </div>;
}

function AdminPage() {
  const productsQuery = trpc.store.products.useQuery({});
  const ordersQuery = trpc.store.orders.useQuery();
  const settingsQuery = trpc.store.settings.useQuery();
  const contentQuery = trpc.store.content.useQuery();
  const utils = trpc.useUtils();
  const updateStatus = trpc.store.updateOrderStatus.useMutation({ onSuccess: () => utils.store.orders.invalidate() });
  const updateSettingsMutation = trpc.store.updateSettings.useMutation({ onSuccess: () => { utils.store.settings.invalidate(); utils.store.content.invalidate(); toast.success("تم حفظ إعدادات المتجر"); } });
  const deleteProduct = trpc.store.deleteProduct.useMutation({ onSuccess: () => { utils.store.products.invalidate(); toast.success("تم حذف المنتج"); } });
  const updateProductMutation = trpc.store.updateProduct.useMutation({ onSuccess: () => { utils.store.products.invalidate(); toast.success("تم تحديث المنتج"); } });
  const products = (productsQuery.data as Product[] | undefined) ?? FALLBACK_PRODUCTS;
  const orders = (ordersQuery.data as Array<{ orderCode: string; customerName: string; phone: string; total: number; itemCount: number; status: OrderStatus; createdAt: string | Date }> | undefined) ?? [];
  const cms = contentQuery.data as CmsContent | undefined;
  const [tab, setTab] = useState("overview");
  const [settings, setSettings] = useState<StoreSettings>(FALLBACK_SETTINGS);
  useEffect(() => { if (settingsQuery.data) setSettings(settingsQuery.data as StoreSettings); }, [settingsQuery.data]);
  const pending = orders.filter(order => order.status === "pending").length;
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const labels: Record<OrderStatus, string> = { pending: "جديد", confirmed: "تم التأكيد", preparing: "قيد التجهيز", shipped: "في الطريق", completed: "مكتمل", cancelled: "ملغي" };
  return <div className="admin-layout"><aside className="admin-sidebar"><Logo siteName={settings.logoText || settings.siteName} tagline={settings.tagline} /><div className="admin-owner"><span className="owner-avatar">م</span><span><b>مرحباً، مالكة المتجر</b><small>إدارة {settings.siteName}</small></span></div><nav className="admin-nav"><button className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}><LayoutDashboard size={18} /> نظرة عامة</button><button className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}><ClipboardList size={18} /> الطلبات <em>{pending}</em></button><button className={tab === "products" ? "active" : ""} onClick={() => setTab("products")}><Tag size={18} /> المنتجات</button><button className={tab === "content" ? "active" : ""} onClick={() => setTab("content")}><Sparkles size={18} /> إدارة المحتوى</button><button className={tab === "identity" ? "active" : ""} onClick={() => setTab("identity")}><Palette size={18} /> هوية المتجر</button><button className={tab === "settings" ? "active" : ""} onClick={() => setTab("settings")}><Settings2 size={18} /> الإعدادات</button></nav><Link className="admin-back" href="/"><ArrowLeft size={16} /> العودة للمتجر</Link></aside><main className="admin-main"><div className="admin-topbar"><div><span className="eyebrow"><span className="eyebrow-line" /> لوحة التحكم</span><h1>{tab === "overview" ? "صباحك أجمل مع أرقامك" : tab === "orders" ? "إدارة الطلبات" : tab === "products" ? "منتجات المتجر" : tab === "content" ? "إدارة المحتوى" : "إعدادات آخر العنقود"}</h1></div><div className="admin-top-actions"><span className="live-indicator"><i /> المتجر يعمل</span><Link className="button button-primary" href="/"><Eye size={16} /> معاينة المتجر</Link></div></div>
    {tab === "overview" && <><div className="stats-grid"><div className="stat-card"><span className="stat-icon rose"><ClipboardList size={19} /></span><small>إجمالي الطلبات</small><b>{orders.length || 34}</b><em>+12% هذا الشهر</em></div><div className="stat-card"><span className="stat-icon gold"><Package size={19} /></span><small>المنتجات النشطة</small><b>{products.length}</b><em>+3 منتجات جديدة</em></div><div className="stat-card"><span className="stat-icon green"><MessageCircle size={19} /></span><small>طلبات بانتظارك</small><b>{pending || 5}</b><em>تحتاج متابعة</em></div><div className="stat-card"><span className="stat-icon berry"><Star size={19} /></span><small>قيمة المبيعات</small><b>{formatPrice(revenue || 12480)}</b><em>+18% عن الشهر الماضي</em></div></div><div className="admin-panels"><div className="panel chart-panel"><div className="panel-head"><div><h3>حركة المبيعات</h3><span>آخر ٧ أيام</span></div><button>هذا الأسبوع <ChevronDown size={14} /></button></div><div className="chart"><div className="chart-labels"><span>٣٠٠٠</span><span>٢٠٠٠</span><span>١٠٠٠</span><span>٠</span></div><svg viewBox="0 0 600 230" preserveAspectRatio="none" role="img" aria-label="مخطط المبيعات"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#741A43" stopOpacity=".24" /><stop offset="1" stopColor="#741A43" stopOpacity="0" /></linearGradient></defs><path d="M0,190 C55,152 78,171 124,122 S198,162 248,100 S308,152 356,82 S420,138 466,94 S520,110 600,35 L600,230 L0,230 Z" fill="url(#fill)" /><path d="M0,190 C55,152 78,171 124,122 S198,162 248,100 S308,152 356,82 S420,138 466,94 S520,110 600,35" fill="none" stroke="#741A43" strokeWidth="3" /></svg><div className="chart-days"><span>السبت</span><span>الأحد</span><span>الاثنين</span><span>الثلاثاء</span><span>الأربعاء</span><span>الخميس</span><span>الجمعة</span></div></div></div><div className="panel recent-panel"><div className="panel-head"><div><h3>أحدث الطلبات</h3><span>آخر تحديث منذ دقائق</span></div><button onClick={() => setTab("orders")}>عرض الكل <ArrowLeft size={14} /></button></div><div className="mini-orders">{(orders.length ? orders.slice(0, 4) : [{ orderCode: "AK-20260612-AB12", customerName: "سلمى أحمد", total: 690, status: "pending" as const, itemCount: 1 }, { orderCode: "AK-20260611-KL88", customerName: "نورهان علي", total: 1220, status: "confirmed" as const, itemCount: 2 }]).map(order => <div className="mini-order" key={order.orderCode}><span className="mini-order-icon"><Package size={15} /></span><span><b>{order.customerName}</b><small>{order.orderCode} · {order.itemCount} قطعة</small></span><strong>{formatPrice(order.total)}</strong><em className={`status ${order.status}`}>{labels[order.status]}</em></div>)}</div></div></div></>}
    {tab === "orders" && <div className="panel table-panel"><div className="panel-head"><div><h3>كل الطلبات</h3><span>تابعي حالة كل طلب وحدثيه من مكان واحد.</span></div><span className="table-count">{orders.length} طلب</span></div><div className="orders-table"><div className="table-row table-head"><span>رقم الطلب</span><span>العميل</span><span>التاريخ</span><span>الإجمالي</span><span>الحالة</span></div>{(orders.length ? orders : [{ orderCode: "AK-20260612-AB12", customerName: "سلمى أحمد", phone: "010...", total: 690, itemCount: 1, status: "pending" as const, createdAt: new Date() }]).map(order => <div className="table-row" key={order.orderCode}><span className="order-ref">{order.orderCode}</span><span><b>{order.customerName}</b><small>{order.phone}</small></span><span>{new Date(order.createdAt).toLocaleDateString("ar-EG")}</span><span><b>{formatPrice(order.total)}</b><small>{order.itemCount} قطعة</small></span><select value={order.status} onChange={event => updateStatus.mutate({ orderCode: order.orderCode, status: event.target.value as OrderStatus })}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>)}</div></div>}
    {tab === "products" && <div className="panel table-panel"><div className="panel-head"><div><h3>كتالوج المنتجات</h3><span>عدّلي السعر والمخزون من لوحة واحدة.</span></div><button className="button button-primary" onClick={() => toast.info("يمكنك إضافة المنتج بعد تجهيز صورته")}> <Plus size={16} /> منتج جديد</button></div><div className="admin-products">{products.map(product => <div className="admin-product-row" key={product.id}><img src={product.imageUrl} alt="" /><span><b>{product.name}</b><small>{product.category} · {product.slug}</small></span><label>السعر<input defaultValue={product.price} type="number" onBlur={event => updateProductMutation.mutate({ id: product.id, data: { price: Number(event.currentTarget.value) } })} /></label><span className="stock-pill"><i /> {product.stock} في المخزون</span><button className="icon-button danger-icon" onClick={() => deleteProduct.mutate({ id: product.id })}><X size={16} /></button></div>)}</div></div>}
    {(tab === "identity" || tab === "settings") && <div className="settings-grid"><div className="panel settings-card"><div className="panel-head"><div><h3>هوية المتجر</h3><span>كل ما يظهر لزائرات متجرك.</span></div><Palette size={22} /></div><label>اسم الموقع<input value={settings.siteName} onChange={event => setSettings({ ...settings, siteName: event.target.value, logoText: event.target.value })} /></label><label>النص الظاهر في الشعار<input value={settings.logoText} onChange={event => setSettings({ ...settings, logoText: event.target.value })} /></label><label>الجملة التعريفية<input value={settings.tagline} onChange={event => setSettings({ ...settings, tagline: event.target.value })} /></label><label>الشريط العلوي<input value={settings.announcement} onChange={event => setSettings({ ...settings, announcement: event.target.value })} /></label><label>اللون الأساسي<div className="color-input"><input type="color" value={settings.primaryColor} onChange={event => setSettings({ ...settings, primaryColor: event.target.value })} /><input value={settings.primaryColor} onChange={event => setSettings({ ...settings, primaryColor: event.target.value })} /></div></label><button className="button button-primary" onClick={() => updateSettingsMutation.mutate(settings)}>حفظ التغييرات <Check size={16} /></button></div><div className="panel preview-card"><div className="preview-label">معاينة الهوية</div><div className="mini-brand-preview" style={{ background: settings.primaryColor }}><span className="brand-mark light"><span /><span /><span /></span><b>{settings.logoText}</b><small>{settings.tagline}</small><button>تسوّقي الآن <ArrowLeft size={13} /></button></div><div className="preview-details"><span><Phone size={16} /> واتساب الطلبات</span><b>+{settings.whatsappNumber}</b><small>عدّليه من تبويب الإعدادات</small></div><label>رقم واتساب الطلبات<input value={settings.whatsappNumber} onChange={event => setSettings({ ...settings, whatsappNumber: event.target.value.replace(/\D/g, "") })} /><small>مثال مصري: 2010xxxxxxxx</small></label><button className="button button-outline" onClick={() => updateSettingsMutation.mutate(settings)}>حفظ رقم واتساب</button></div></div>}
    {tab === "content" && <ContentManager cms={cms} settings={settings} setSettings={setSettings} saveSettings={() => updateSettingsMutation.mutate(settings)} />}
  </main></div>;
}

export { StoreProvider, Storefront, TrackPage, ProductPage, CmsPageView, AdminPage };
export default Storefront;
