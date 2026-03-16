"use client";
import React, { useState, useEffect, useContext, useRef } from "react";
import {
  Search, X, Plus, Minus, ShoppingCart, User, Store, Globe,
  Package, Truck, CreditCard, CheckCircle, Tag,
  Save, Filter, ChevronDown, ChevronUp,
  Printer, FileText, ArrowRight,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

// ─── persistent state ──────────────────────────────────────────────────────
function usePersistentState(key, defaultValue) {
  const [state, setState] = useState(() => {
    try {
      const s = localStorage.getItem(key);
      return s !== null ? JSON.parse(s) : defaultValue;
    } catch { return defaultValue; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  }, [key, state]);
  return [state, setState];
}

// ─── constants ─────────────────────────────────────────────────────────────
const BASE = "https://backend.mypet-eg.com/api";
const token     = () => localStorage.getItem("token") || sessionStorage.getItem("token");
const authHdr   = () => ({ Authorization: `Bearer ${token()}` });
const jsonHdr   = () => ({ "Content-Type": "application/json", ...authHdr() });
const fmtCurrency = (n) => {
  if (!n && n !== 0) return "0.00 ج.م";
  return new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP", minimumFractionDigits: 2 }).format(parseFloat(n));
};

const PAYMENT_METHODS  = [{ value: "cash", label: "نقدي", icon: "💵" }, { value: "visa", label: "فيزا", icon: "💳" }, { value: "wallet", label: "محفظة", icon: "📱" }];
const PAYMENT_STATUSES = [{ value: "paid", label: "مدفوع" }, { value: "pending_delivery", label: "بانتظار التوصيل" }, { value: "pending_client", label: "بانتظار العميل" }, { value: "pending_bank", label: "بانتظار البنك" }];
const PAYMENT_LABELS   = { paid: "مدفوع", pending_delivery: "بانتظار التوصيل", pending_client: "بانتظار العميل", pending_bank: "بانتظار البنك" };
const CHANNELS         = [{ value: "branch", label: "الفرع", icon: Store }, { value: "website", label: "اون لاين", icon: Globe }];

// ══════════════════════════════════════════════════════════════════════════
export default function NewOrder() {
  const BRANCH_ID = "1";
  const navigate  = useNavigate();
  const { user }  = useContext(AuthContext);

  // ── remote data ───────────────────────────────────────────────────────────
  const [categories,   setCategories]   = usePersistentState("no_categories", []);
  const [brands,       setBrands]       = usePersistentState("no_brands", []);
  const [users,        setUsers]        = usePersistentState("no_users", []);
  const [activeOffers, setActiveOffers] = useState([]);
  const [products,     setProducts]     = useState([]);
  const [searchLoading,setSearchLoading]= useState(false);

  // ── order form ─────────────────────────────────────────────────────────────
  const [cart,             setCart]             = usePersistentState("no_cart", []);
  const [selectedUser,     setSelectedUser]     = useState("");
  const [channel,          setChannel]          = usePersistentState("no_channel", "branch");
  const [payments,         setPayments]         = usePersistentState("no_payments", []);
  const [orderDiscounts,   setOrderDiscounts]   = usePersistentState("no_orderDiscounts", []);
  const [appliedOffers,    setAppliedOffers]    = usePersistentState("no_appliedOffers", []);
  const [discountType,     setDiscountType]     = useState("fixed");
  const [discountValue,    setDiscountValue]    = useState("");

  // ── delivery ──────────────────────────────────────────────────────────────
  const [deliveryRequired, setDeliveryRequired] = usePersistentState("no_deliveryRequired", false);
  const [selectedAddress,  setSelectedAddress]  = usePersistentState("no_selectedAddress", "");
  const [newAddress,       setNewAddress]       = usePersistentState("no_newAddress", "");
  const [deliveryFees,     setDeliveryFees]     = usePersistentState("no_deliveryFees", 0);
  const [deliveryUser,     setDeliveryUser]     = usePersistentState("no_deliveryUser", "");

  // ── customer ──────────────────────────────────────────────────────────────
  const [customerPhone,    setCustomerPhone]    = usePersistentState("no_phone", "");
  const [customerData,     setCustomerData]     = usePersistentState("no_customerData", null);
  const [customerFound,    setCustomerFound]    = usePersistentState("no_customerFound", false);
  const [customerName,     setCustomerName]     = usePersistentState("no_customerName", "");
  const [showCustomerForm, setShowCustomerForm] = useState(false);

  // ── search filters ────────────────────────────────────────────────────────
  const [searchProduct,    setSearchProduct]    = usePersistentState("no_searchProduct", "");
  const [selectedCategory, setSelectedCategory] = usePersistentState("no_selectedCategory", "");
  const [selectedBrand,    setSelectedBrand]    = usePersistentState("no_selectedBrand", "");
  const [showCategories,   setShowCategories]   = useState(false);
  const [showBrands,       setShowBrands]       = useState(false);

  // ── ui ────────────────────────────────────────────────────────────────────
  // On mobile: which section is open ("search" | "cart" | "checkout")
  const [mobileTab,    setMobileTab]    = useState("search");
  const [loading,      setLoading]      = useState(false);
  const [showSuccess,  setShowSuccess]  = useState(false);
  const [createdId,    setCreatedId]    = useState(null);

  const searchTimer = useRef(null);

  // ── boot ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchCategories(); fetchBrands(); fetchUsers(); fetchActiveOffers();
  }, []);

  useEffect(() => {
    if (user && users.length > 0) {
      const match = users.find(u => u.user_id === user.user_id);
      if (match) setSelectedUser(user.user_id.toString());
    }
  }, [user, users]);

  // auto-set single cash payment when cart/totals change
  useEffect(() => {
    if (cart.length > 0) setPayments([{ method: "cash", amount: calcGrandTotal(), status: "paid" }]);
    else setPayments([]);
  }, [cart, orderDiscounts, deliveryRequired, deliveryFees]);

  // debounced product search
  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (searchProduct || selectedCategory || selectedBrand) {
      searchTimer.current = setTimeout(searchProducts, 500);
    } else {
      setProducts([]);
    }
    return () => { if (searchTimer.current) clearTimeout(searchTimer.current); };
  }, [searchProduct, selectedCategory, selectedBrand]);

  // ── API calls ──────────────────────────────────────────────────────────────
  async function fetchCategories() {
    try { const r = await fetch(`${BASE}/create/categories?branch_id=${BRANCH_ID}`, { headers: authHdr() }); const d = await r.json(); setCategories(d.categories || []); } catch {}
  }
  async function fetchBrands() {
    try { const r = await fetch(`${BASE}/create/brands?branch_id=${BRANCH_ID}`, { headers: authHdr() }); const d = await r.json(); setBrands(d.brands || []); } catch {}
  }
  async function fetchUsers() {
    try { const r = await fetch(`${BASE}/create/users?branch_id=${BRANCH_ID}`, { headers: authHdr() }); const d = await r.json(); setUsers(d.users || []); } catch {}
  }
  async function fetchActiveOffers() {
    try { const r = await fetch(`${BASE}/offers/active`, { headers: authHdr() }); const d = await r.json(); setActiveOffers(d.offers || d || []); } catch {}
  }
  async function searchProducts() {
    try {
      setSearchLoading(true);
      const p = new URLSearchParams({ branch_id: BRANCH_ID, limit: "50" });
      if (selectedCategory) p.set("category_id", selectedCategory);
      if (selectedBrand)    p.set("brand_id",    selectedBrand);
      if (searchProduct)    p.set("search",      searchProduct);
      const r = await fetch(`${BASE}/create/products?${p}`, { headers: authHdr() });
      const d = await r.json();
      setProducts((d.products || []).map(prod => applyOffersToProduct(prod)));
    } catch { setProducts([]); }
    finally { setSearchLoading(false); }
  }

  function applyOffersToProduct(p) {
    const pO = activeOffers.filter(o => o.product_id === p.product_id && (!o.variation_id || p.type === "simple"));
    if (p.type === "variable" && p.variations) {
      p.variations = p.variations.map(v => {
        const vO = activeOffers.filter(o => o.product_id === p.product_id && o.variation_id === v.variation_id);
        if (vO.length) { const b = vO.sort((a, c) => a.offer_price - c.offer_price)[0]; return { ...v, offer: b, offer_price: b.offer_price, original_price: v.price, has_offer: true }; }
        return v;
      });
    }
    if (pO.length) { const b = pO.sort((a, c) => a.offer_price - c.offer_price)[0]; return { ...p, offer: b, offer_price: b.offer_price, original_price: p.price, has_offer: true }; }
    return p;
  }

  // ── calc helpers ───────────────────────────────────────────────────────────
  const calcSubtotal     = () => cart.reduce((s, i) => s + i.total, 0);
  const calcItemDiscount = () => cart.reduce((s, i) => i.has_offer && i.discount_amount ? s + i.discount_amount * i.quantity : s, 0);
  const calcOrdDiscount  = () => { const sub = calcSubtotal(); return orderDiscounts.reduce((s, d) => d.type === "fixed" ? s + d.amount : s + sub * d.value / 100, 0); };
  const calcGrandTotal   = () => { let t = calcSubtotal() - calcOrdDiscount(); if (deliveryRequired && deliveryFees) t += parseFloat(deliveryFees); return t > 0 ? t : 0; };

  // ── cart mutations ─────────────────────────────────────────────────────────
  function addToCart(product, variation = null) {
    setCart(prev => {
      const c = [...prev];
      const price    = parseFloat(variation ? (variation.offer_price || variation.price) : (product.offer_price || product.price));
      const origPrice= parseFloat(variation ? (variation.original_price || variation.price) : (product.original_price || product.price));
      const offer    = variation?.offer || product.offer || null;
      const key      = variation ? `var-${variation.variation_id}` : `prod-${product.product_id}`;
      const ei       = c.findIndex(i => i._key === key);
      if (ei > -1) { const q = c[ei].quantity + 1; c[ei] = { ...c[ei], quantity: q, total: q * c[ei].price }; return c; }
      if (offer) setAppliedOffers(p => [...p, { offer_id: offer.offer_id, item_key: key, discount_amount: origPrice - price }]);
      return [...c, { _key: key, product_id: product.product_id, variation_id: variation?.variation_id || null, product_name: product.name, variation_name: variation ? `${variation.sku} - ${variation.attributes}` : null, quantity: 1, price, original_price: origPrice, stock: variation ? variation.stock : product.stock, total: price, offer, has_offer: !!offer, discount_amount: offer ? origPrice - price : 0, discount_percentage: offer?.discount_percentage || 0 }];
    });
  }
  function updateQty(idx, qty) {
    if (qty <= 0) { removeFromCart(idx); return; }
    setCart(prev => { const u = [...prev]; u[idx] = { ...u[idx], quantity: qty, total: qty * u[idx].price }; return u; });
  }
  function updatePrice(idx, np) {
    setCart(prev => {
      const u = [...prev]; const item = u[idx];
      if (item.has_offer) setAppliedOffers(p => p.filter(o => o.item_key !== item._key));
      u[idx] = { ...item, price: parseFloat(np), offer: null, has_offer: false, discount_amount: 0, discount_percentage: 0, total: item.quantity * parseFloat(np) };
      return u;
    });
  }
  function removeFromCart(idx) {
    const item = cart[idx];
    setAppliedOffers(p => p.filter(o => o.item_key !== item._key));
    setCart(prev => prev.filter((_, i) => i !== idx));
  }

  // ── discount ───────────────────────────────────────────────────────────────
  function applyDiscount(rawVal, rawType) {
    const type = rawType ?? discountType;
    const val  = rawVal  ?? discountValue;
    if (!val || parseFloat(val) <= 0) { setOrderDiscounts([]); return; }
    const value = parseFloat(val); const sub = calcSubtotal();
    if (type === "percentage" && value > 100) return;
    if (type === "fixed" && value > sub) return;
    setOrderDiscounts([{ id: Date.now(), type, value, amount: type === "fixed" ? value : sub * value / 100, reason: "خصم" }]);
  }

  // ── customer ───────────────────────────────────────────────────────────────
  async function searchCustomer() {
    if (!customerPhone) { alert("يرجى إدخال رقم الهاتف"); return; }
    try {
      const r = await fetch(`${BASE}/customers/search?phone=${encodeURIComponent(customerPhone)}`, { headers: authHdr() });
      const d = await r.json();
      if (d.found || d.customer) { const c = d.customer || d; setCustomerData(c); setCustomerFound(true); setCustomerName(c.name || ""); }
      else { setCustomerFound(false); setCustomerData(null); setShowCustomerForm(true); }
    } catch { alert("فشل البحث عن العميل"); }
  }
  async function createCustomer() {
    if (!customerPhone || !customerName) { alert("يرجى إدخال رقم الهاتف والاسم"); return; }
    try {
      const r = await fetch(`${BASE}/customers`, { method: "POST", headers: jsonHdr(), body: JSON.stringify({ phone: customerPhone, name: customerName, address: newAddress || null, branch_id: BRANCH_ID }) });
      if (!r.ok) { const e = await r.json(); throw new Error(e.message || "فشل"); }
      const d = await r.json();
      setCustomerData(d); setCustomerFound(true); setShowCustomerForm(false);
    } catch (e) { alert(e.message || "فشل إنشاء العميل"); }
  }
  function clearCustomer() { setCustomerPhone(""); setCustomerData(null); setCustomerFound(false); setCustomerName(""); setShowCustomerForm(false); setSelectedAddress(""); setNewAddress(""); }

  // ── submit ─────────────────────────────────────────────────────────────────
  async function createOrder() {
    if (!selectedUser)     { alert("يرجى اختيار الموظف");       return; }
    if (cart.length === 0) { alert("يرجى إضافة منتجات للطلب"); return; }
    setLoading(true);
    try {
      const discPmts = orderDiscounts.map(d => ({ method: "discount", amount: parseFloat(d.amount), status: "paid", reason: d.reason, discount_type: d.type, discount_value: d.value }));
      const allPmts  = [...payments.map(p => ({ method: p.method, amount: parseFloat(p.amount) || 0, status: p.status })), ...discPmts];
      const body = { customer_id: customerData?.customer_id || null, customer_phone: customerPhone || null, customer_name: customerName || null, branch_id: BRANCH_ID, channel, items: cart.map(i => ({ ...i, applied_offer_id: i.offer?.offer_id || null, original_price: i.original_price || i.price, discount_amount: i.discount_amount || 0 })), notes: "", created_by: selectedUser, delivery_required: deliveryRequired, delivery_address_id: selectedAddress || null, delivery_new_address: newAddress || null, delivery_fees: deliveryRequired ? parseFloat(deliveryFees) : 0, delivery_user_id: deliveryUser || null, payments: allPmts, order_discounts: orderDiscounts.map(d => ({ type: d.type, value: d.value, amount: d.amount, reason: d.reason })), total_item_discount: calcItemDiscount(), total_order_discount: calcOrdDiscount(), applied_offers: appliedOffers };
      const r = await fetch(`${BASE}/orders`, { method: "POST", headers: jsonHdr(), body: JSON.stringify(body) });
      if (!r.ok) { const e = await r.json(); throw new Error(e.message || e.error || "فشل إنشاء الطلب"); }
      const result = await r.json();
      setCreatedId(result.order_id);
      setShowSuccess(true);
    } catch (e) { alert(e.message || "فشل إنشاء الطلب"); }
    finally { setLoading(false); }
  }

  function resetOrder() {
    setCart([]); clearCustomer(); setPayments([]); setOrderDiscounts([]); setDeliveryRequired(false);
    setDeliveryFees(0); setNewAddress(""); setSelectedAddress(""); setDeliveryUser("");
    setChannel("branch"); setAppliedOffers([]); setDiscountValue("");
  }

  function printReceipt() {
    const sub = calcSubtotal(); const grand = calcGrandTotal(); const iD = calcItemDiscount();
    const w = window.open("", "_blank");
    w.document.write(`<html><head><title>فاتورة</title><meta charset="UTF-8"><style>*{color:#000}body{font-family:Arial,sans-serif;max-width:300px;margin:0 auto;padding:20px;direction:rtl}.sep{border-top:1px dashed #000;margin:10px 0}.row{display:flex;justify-content:space-between;padding:3px 0;font-size:12px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{padding:4px;text-align:right;border-bottom:1px dotted #ccc}@media print{body{margin:0}}</style></head><body>
    <div style="text-align:center;margin-bottom:12px"><h2 style="margin:0">نقطة البيع</h2>${createdId ? `<p style="margin:4px 0;font-size:12px">طلب #${createdId}</p>` : ""}<p style="font-size:11px;margin:0">${new Date().toLocaleDateString("ar-EG")}</p></div>
    <div class="sep"></div>
    <table><thead><tr><th>المنتج</th><th>الكمية</th><th>الإجمالي</th></tr></thead><tbody>
    ${cart.map(i => `<tr><td>${i.product_name}${i.variation_name ? `<br/><small>${i.variation_name}</small>` : ""}</td><td style="text-align:center">${i.quantity}</td><td>${fmtCurrency(i.total).replace("ج.م","").trim()}</td></tr>`).join("")}
    </tbody></table>
    <div class="sep"></div>
    <div class="row"><span>المجموع الفرعي</span><span>${fmtCurrency(sub).replace("ج.م","").trim()} ج.م</span></div>
    ${iD > 0 ? `<div class="row"><span>خصم العروض</span><span>-${fmtCurrency(iD).replace("ج.م","").trim()} ج.م</span></div>` : ""}
    ${orderDiscounts.map(d => `<div class="row"><span>خصم</span><span>-${fmtCurrency(d.amount).replace("ج.م","").trim()} ج.م</span></div>`).join("")}
    ${deliveryRequired && deliveryFees > 0 ? `<div class="row"><span>رسوم التوصيل</span><span>${fmtCurrency(deliveryFees).replace("ج.م","").trim()} ج.م</span></div>` : ""}
    <div class="row" style="font-weight:bold;font-size:14px"><span>الإجمالي</span><span>${fmtCurrency(grand).replace("ج.م","").trim()} ج.م</span></div>
    <div class="sep"></div>
    ${payments.map(p => `<div class="row"><span>${PAYMENT_METHODS.find(m=>m.value===p.method)?.label||p.method} — ${PAYMENT_LABELS[p.status]||p.status}</span><span>${fmtCurrency(p.amount).replace("ج.م","").trim()} ج.م</span></div>`).join("")}
    <div style="text-align:center;margin-top:14px;font-size:11px">شكراً لتسوقكم معنا</div>
    <script>window.onload=function(){window.print();window.close()}<\/script></body></html>`);
    w.document.close();
  }

  // ── derived ────────────────────────────────────────────────────────────────
  const totalPaid = payments.reduce((s, p) => s + parseFloat(p.amount || 0), 0);
  const remaining = calcGrandTotal() - totalPaid;
  const change    = totalPaid - calcGrandTotal();

  // ══════════════════════════════════════════════════════════════════════════
  // ── SECTION: Product Search ───────────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════
  const SearchSection = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="p-4 md:p-5 border-b border-gray-100">
        <h2 className="font-bold text-gray-900 flex items-center gap-2 text-base">
          <Search className="w-4 h-4 text-red-600" />البحث عن منتج
        </h2>
      </div>

      <div className="p-4 flex-shrink-0 space-y-2.5">
        {/* Search input */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="اسم المنتج أو SKU…" value={searchProduct} onChange={e => setSearchProduct(e.target.value)}
            className="w-full pr-10 pl-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-400 outline-none transition-all" />
          {(searchProduct || selectedCategory || selectedBrand) && (
            <button onClick={() => { setSearchProduct(""); setSelectedCategory(""); setSelectedBrand(""); setProducts([]); }}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category filter */}
        <button onClick={() => setShowCategories(s => !s)}
          className="w-full flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-200 text-sm hover:bg-gray-100 transition-colors">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="font-medium text-gray-700">التصنيفات</span>
            {selectedCategory && <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs">{categories.find(c => c.category_id.toString() === selectedCategory)?.name}</span>}
          </div>
          {showCategories ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        {showCategories && (
          <div className="p-2 bg-gray-50 rounded-xl border border-gray-100 max-h-40 overflow-y-auto">
            <button onClick={() => { setSelectedCategory(""); setShowCategories(false); }}
              className={`w-full text-right px-3 py-2 rounded-lg text-sm mb-0.5 transition-colors ${selectedCategory === "" ? "bg-red-600 text-white" : "hover:bg-white text-gray-700"}`}>الكل</button>
            {categories.map(c => (
              <button key={c.category_id} onClick={() => { setSelectedCategory(c.category_id.toString()); setShowCategories(false); }}
                className={`w-full text-right px-3 py-2 rounded-lg text-sm mb-0.5 transition-colors ${selectedCategory === c.category_id.toString() ? "bg-red-600 text-white" : "hover:bg-white text-gray-700"}`}>{c.name}</button>
            ))}
          </div>
        )}

        {/* Brand filter */}
        <button onClick={() => setShowBrands(s => !s)}
          className="w-full flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-200 text-sm hover:bg-gray-100 transition-colors">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-gray-400" />
            <span className="font-medium text-gray-700">العلامات التجارية</span>
            {selectedBrand && <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs">{brands.find(b => b.brand_id.toString() === selectedBrand)?.name}</span>}
          </div>
          {showBrands ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        {showBrands && (
          <div className="p-2 bg-gray-50 rounded-xl border border-gray-100 max-h-40 overflow-y-auto">
            <button onClick={() => { setSelectedBrand(""); setShowBrands(false); }}
              className={`w-full text-right px-3 py-2 rounded-lg text-sm mb-0.5 transition-colors ${selectedBrand === "" ? "bg-blue-600 text-white" : "hover:bg-white text-gray-700"}`}>الكل</button>
            {brands.map(b => (
              <button key={b.brand_id} onClick={() => { setSelectedBrand(b.brand_id.toString()); setShowBrands(false); }}
                className={`w-full text-right px-3 py-2 rounded-lg text-sm mb-0.5 transition-colors ${selectedBrand === b.brand_id.toString() ? "bg-blue-600 text-white" : "hover:bg-white text-gray-700"}`}>{b.name}</button>
            ))}
          </div>
        )}
      </div>

      {/* Product results */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 min-h-0">
        {searchLoading ? (
          <div className="py-10 text-center">
            <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-sm text-gray-400">جاري البحث…</p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-10 text-center">
            <Package className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400">{searchProduct || selectedCategory || selectedBrand ? "لا توجد نتائج" : "ابحث عن منتج للبدء"}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {products.map(product => (
              <div key={product.product_id} className={`rounded-xl border p-3 transition-all ${product.has_offer ? "border-green-300 bg-green-50" : "border-gray-200 hover:border-red-200 hover:shadow-sm"}`}>
                {product.type === "simple" ? (
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-gray-900 text-sm leading-tight">{product.name}</span>
                        {product.has_offer && <span className="px-1.5 py-0.5 bg-green-600 text-white rounded-full text-[10px] font-bold">{product.offer?.discount_percentage}%</span>}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        {product.has_offer
                          ? (<><span className="text-sm font-bold text-green-600">{fmtCurrency(product.offer_price)}</span><span className="text-xs text-gray-400 line-through">{fmtCurrency(product.original_price)}</span></>)
                          : <span className="text-sm font-bold text-red-600">{fmtCurrency(product.price)}</span>}
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${(product.stock?.quantity || 0) > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{product.stock?.quantity || 0}</span>
                      </div>
                    </div>
                    <button onClick={() => addToCart(product)} disabled={!product.stock || product.stock.quantity <= 0}
                      className="w-8 h-8 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-40 flex items-center justify-center flex-shrink-0 transition-colors shadow-sm">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                      <span className="font-semibold text-gray-900 text-sm">{product.name}</span>
                      {product.has_offer && <span className="px-1.5 py-0.5 bg-green-600 text-white rounded-full text-[10px] font-bold">{product.offer?.discount_percentage}%</span>}
                    </div>
                    {product.variations?.slice(0, 3).map(v => (
                      <div key={v.variation_id} className="flex items-center justify-between py-1.5 border-t border-gray-100">
                        <div className="flex-1 min-w-0">
                          <span className="text-xs text-gray-600 truncate block">{v.attributes}</span>
                          {v.has_offer
                            ? (<><span className="text-xs font-bold text-green-600">{fmtCurrency(v.offer_price)}</span><span className="text-[10px] text-gray-400 line-through mr-1">{fmtCurrency(v.original_price)}</span></>)
                            : <span className="text-xs font-bold text-red-600">{fmtCurrency(v.price)}</span>}
                        </div>
                        <button onClick={() => addToCart(product, v)} disabled={!v.stock || v.stock.quantity <= 0}
                          className="w-7 h-7 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-40 flex items-center justify-center flex-shrink-0 transition-colors">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {(product.variations?.length || 0) > 3 && <p className="text-xs text-gray-400 mt-1 text-center">+{product.variations.length - 3} متغير آخر</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // ── SECTION: Cart ─────────────────────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════
  const CartSection = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
      <div className="p-4 md:p-5 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
        <h2 className="font-bold text-gray-900 flex items-center gap-2 text-base">
          <ShoppingCart className="w-4 h-4 text-red-600" />السلة
        </h2>
        <span className="text-sm text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">{cart.length} منتج</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 min-h-0">
        {cart.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingCart className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">السلة فارغة</p>
            <p className="text-xs text-gray-300 mt-1">أضف منتجات من البحث</p>
          </div>
        ) : (
          <div className="space-y-2">
            {cart.map((item, idx) => (
              <div key={idx} className={`rounded-xl border p-3 ${item.has_offer ? "border-green-300 bg-green-50" : "border-gray-200"}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-sm text-gray-900">{item.product_name}</span>
                      {item.has_offer && <span className="px-1.5 py-0.5 bg-green-600 text-white rounded-full text-[10px]">{item.discount_percentage}%</span>}
                    </div>
                    {item.variation_name && <p className="text-xs text-gray-500 mt-0.5 truncate">{item.variation_name}</p>}
                    {item.has_offer && <p className="text-[10px] text-green-600 mt-0.5">وفرت {fmtCurrency(item.discount_amount * item.quantity)}</p>}
                  </div>
                  <button onClick={() => removeFromCart(idx)} className="p-1 text-red-400 hover:bg-red-50 rounded-lg flex-shrink-0 transition-colors"><X className="w-3.5 h-3.5" /></button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                    <button onClick={() => updateQty(idx, item.quantity - 1)} className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 transition-colors"><Minus className="w-3 h-3" /></button>
                    <input type="number" min="1" value={item.quantity} onChange={e => updateQty(idx, parseInt(e.target.value) || 1)} className="w-10 py-1 text-center text-sm border-x border-gray-300 outline-none" />
                    <button onClick={() => updateQty(idx, item.quantity + 1)} className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 transition-colors"><Plus className="w-3 h-3" /></button>
                  </div>
                  <div className="flex items-center gap-1.5 flex-1 justify-end">
                    <span className="text-xs text-gray-400">×</span>
                    <input type="number" min="0" step="0.01" value={item.price} onChange={e => updatePrice(idx, e.target.value)} className="w-20 py-1 px-2 text-xs border border-gray-300 rounded-lg outline-none focus:ring-1 focus:ring-red-400" />
                    <span className={`font-bold text-sm whitespace-nowrap ${item.has_offer ? "text-green-600" : "text-gray-900"}`}>{fmtCurrency(item.total)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cart totals summary */}
      {cart.length > 0 && (
        <div className="p-4 border-t border-gray-100 space-y-1.5 text-sm flex-shrink-0">
          <div className="flex justify-between text-gray-500"><span>المجموع الفرعي</span><span>{fmtCurrency(calcSubtotal())}</span></div>
          {calcItemDiscount() > 0 && <div className="flex justify-between text-green-600"><span>خصم العروض</span><span>-{fmtCurrency(calcItemDiscount())}</span></div>}
          {orderDiscounts.map(d => <div key={d.id} className="flex justify-between text-orange-500"><span>خصم</span><span>-{fmtCurrency(d.amount)}</span></div>)}
          {deliveryRequired && deliveryFees > 0 && <div className="flex justify-between text-gray-500"><span>رسوم التوصيل</span><span>{fmtCurrency(deliveryFees)}</span></div>}
          <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-200">
            <span className="text-gray-900">الإجمالي</span>
            <span className="text-red-600">{fmtCurrency(calcGrandTotal())}</span>
          </div>
        </div>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // ── SECTION: Checkout ─────────────────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════
  const CheckoutSection = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
      <div className="p-4 md:p-5 border-b border-gray-100 flex-shrink-0">
        <h2 className="font-bold text-gray-900 flex items-center gap-2 text-base">
          <CreditCard className="w-4 h-4 text-red-600" />تفاصيل الطلب
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 min-h-0">

        {/* Employee */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">الموظف المسؤول *</label>
          <select value={selectedUser} onChange={e => setSelectedUser(e.target.value)}
            className="w-full p-3 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none bg-white">
            <option value="">اختر الموظف</option>
            {users.map(u => <option key={u.user_id} value={u.user_id}>{u.name}</option>)}
          </select>
        </div>

        {/* Channel */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">قناة الطلب</label>
          <div className="grid grid-cols-2 gap-2">
            {CHANNELS.map(opt => { const Icon = opt.icon; return (
              <button key={opt.value} onClick={() => setChannel(opt.value)}
                className={`p-2.5 border rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-all ${channel === opt.value ? "border-red-500 bg-red-50 text-red-600 shadow-sm" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                <Icon className="w-4 h-4" />{opt.label}
              </button>
            ); })}
          </div>
        </div>

        {/* Customer */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5"><User className="w-3.5 h-3.5" />العميل</label>
            {customerFound && <button onClick={clearCustomer} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors"><X className="w-3 h-3" />إزالة</button>}
          </div>
          {customerFound && customerData ? (
            <div className="p-3 bg-green-50 border border-green-200 rounded-xl">
              <p className="font-semibold text-green-800 text-sm">{customerData.name}</p>
              <p className="text-xs text-green-600 mt-0.5">{customerData.phone}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input type="tel" placeholder="رقم الهاتف" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && searchCustomer()}
                  className="flex-1 p-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none" />
                <button onClick={searchCustomer} className="px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 text-sm font-medium transition-colors shadow-sm">بحث</button>
              </div>
              {showCustomerForm && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
                  <p className="text-xs text-blue-700 font-medium">لم يتم العثور على العميل — أنشئ حساباً جديداً</p>
                  <input type="text" placeholder="اسم العميل *" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full p-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-400" />
                  <textarea placeholder="العنوان (اختياري)" value={newAddress} onChange={e => setNewAddress(e.target.value)} rows={2} className="w-full p-2.5 text-sm border border-gray-300 rounded-lg resize-none outline-none focus:ring-2 focus:ring-blue-400" />
                  <button onClick={createCustomer} className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">إنشاء العميل</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Delivery */}
        <div>
          <label className="flex items-center gap-2 cursor-pointer select-none mb-2">
            <input type="checkbox" checked={deliveryRequired} onChange={e => setDeliveryRequired(e.target.checked)} className="w-4 h-4 accent-red-600 rounded" />
            <span className="text-sm font-medium text-gray-700 flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 text-gray-400" />يتطلب توصيل</span>
          </label>
          {deliveryRequired && (
            <div className="space-y-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
              {customerData?.addresses?.length > 0 && (
                <select value={selectedAddress} onChange={e => setSelectedAddress(e.target.value)} className="w-full p-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-red-400 bg-white">
                  <option value="">اختر عنوان</option>
                  {customerData.addresses.map(a => <option key={a.address_id} value={a.address_id}>{a.address}</option>)}
                </select>
              )}
              {(!selectedAddress || !customerData?.addresses?.length) && (
                <textarea placeholder="عنوان التوصيل" value={newAddress} onChange={e => setNewAddress(e.target.value)} rows={2} className="w-full p-2.5 text-sm border border-gray-300 rounded-lg resize-none outline-none focus:ring-2 focus:ring-red-400" />
              )}
              <input type="number" min="0" step="0.01" placeholder="رسوم التوصيل" value={deliveryFees} onChange={e => setDeliveryFees(e.target.value)} className="w-full p-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-red-400" />
              <select value={deliveryUser} onChange={e => setDeliveryUser(e.target.value)} className="w-full p-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-red-400 bg-white">
                <option value="">مندوب التوصيل (اختياري)</option>
                {users.filter(u => u.role === "delivery" || u.role === "admin").map(u => <option key={u.user_id} value={u.user_id}>{u.name}</option>)}
              </select>
            </div>
          )}
        </div>

        {/* Discount */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1.5"><Tag className="w-3.5 h-3.5 text-red-500" />خصم إضافي</label>
          <div className="flex gap-2">
            <div className="flex rounded-xl border border-gray-300 overflow-hidden flex-shrink-0">
              <button onClick={() => { setDiscountType("fixed"); applyDiscount(discountValue, "fixed"); }}
                className={`px-3 py-2 text-xs font-semibold transition-all ${discountType === "fixed" ? "bg-red-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}>ج.م</button>
              <button onClick={() => { setDiscountType("percentage"); applyDiscount(discountValue, "percentage"); }}
                className={`px-3 py-2 text-xs font-semibold transition-all ${discountType === "percentage" ? "bg-red-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}>%</button>
            </div>
            <input type="number" min="0" step={discountType === "fixed" ? "0.01" : "1"} max={discountType === "percentage" ? 100 : undefined}
              value={discountValue} onChange={e => { setDiscountValue(e.target.value); applyDiscount(e.target.value, discountType); }}
              placeholder={discountType === "fixed" ? "مبلغ الخصم" : "نسبة %"}
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none" />
          </div>
          {orderDiscounts.map(d => (
            <div key={d.id} className="mt-2 flex items-center justify-between bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              <span className="text-xs text-gray-700">{d.type === "fixed" ? `خصم ${fmtCurrency(d.value)}` : `خصم ${d.value}%`}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-red-600">-{fmtCurrency(d.amount)}</span>
                <button onClick={() => { setOrderDiscounts(p => p.filter(x => x.id !== d.id)); setDiscountValue(""); }}><X className="w-3.5 h-3.5 text-gray-400 hover:text-red-600 transition-colors" /></button>
              </div>
            </div>
          ))}
        </div>

        {/* Payments */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-red-500" />الدفع</label>
          {payments.length === 0 ? (
            <div className="text-center py-4 border-2 border-dashed border-gray-200 rounded-xl"><p className="text-xs text-gray-400">أضف منتجات لتفعيل الدفع</p></div>
          ) : (
            <div className="space-y-2">
              {payments.map((p, idx) => (
                <div key={idx} className="p-3 border border-gray-200 rounded-xl space-y-2">
                  <select value={p.method} onChange={e => { const m = e.target.value; setPayments(prev => { const u = [...prev]; u[idx] = { ...u[idx], method: m }; return u; }); }}
                    className="w-full p-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-red-400 bg-white">
                    {PAYMENT_METHODS.map(m => <option key={m.value} value={m.value}>{m.icon} {m.label}</option>)}
                  </select>
                  <div className="flex gap-2">
                    <input type="number" min="0" step="0.01" placeholder="المبلغ" value={p.amount}
                      onChange={e => { const a = parseFloat(e.target.value) || 0; setPayments(prev => { const u = [...prev]; u[idx] = { ...u[idx], amount: a }; return u; }); }}
                      className="flex-1 p-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-red-400" />
                    <select value={p.status} onChange={e => { const s = e.target.value; setPayments(prev => { const u = [...prev]; u[idx] = { ...u[idx], status: s }; return u; }); }}
                      className="flex-1 p-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-red-400 bg-white">
                      {PAYMENT_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    {payments.length > 1 && (
                      <button onClick={() => setPayments(prev => prev.filter((_, i) => i !== idx))} className="p-2 border border-red-200 text-red-400 rounded-lg hover:bg-red-50 transition-colors"><X className="w-4 h-4" /></button>
                    )}
                  </div>
                </div>
              ))}
              <button onClick={() => { const rem = calcGrandTotal() - payments.reduce((s, x) => s + parseFloat(x.amount || 0), 0); if (rem > 0) setPayments(prev => [...prev, { method: "cash", amount: rem, status: "paid" }]); }}
                className="w-full py-2 border-2 border-dashed border-gray-200 rounded-xl text-xs text-gray-400 hover:border-green-400 hover:text-green-600 flex items-center justify-center gap-1 transition-all">
                <Plus className="w-3.5 h-3.5" />إضافة طريقة دفع أخرى
              </button>
            </div>
          )}

          {/* Payment summary */}
          {cart.length > 0 && (
            <div className="mt-3 p-3 bg-gray-50 rounded-xl text-sm space-y-1.5 border border-gray-100">
              <div className="flex justify-between font-bold border-b border-gray-200 pb-1.5">
                <span className="text-gray-800">الإجمالي النهائي</span><span className="text-red-600">{fmtCurrency(calcGrandTotal())}</span>
              </div>
              <div className="flex justify-between text-green-600 text-xs"><span>المدفوع</span><span>{fmtCurrency(totalPaid)}</span></div>
              {remaining > 0.01 && <div className="flex justify-between text-red-500 text-xs"><span>المتبقي</span><span>{fmtCurrency(remaining)}</span></div>}
              {change    > 0.01 && <div className="flex justify-between text-blue-500 text-xs"><span>الباقي للعميل</span><span>{fmtCurrency(change)}</span></div>}
            </div>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="p-4 border-t border-gray-100 flex-shrink-0">
        <div className="flex gap-2">
          <button onClick={resetOrder} disabled={cart.length === 0 && !customerFound}
            className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center gap-2 text-sm font-medium transition-all">
            <X className="w-4 h-4" />إلغاء
          </button>
          <button onClick={createOrder} disabled={loading || cart.length === 0}
            className="flex-1 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-semibold transition-all shadow-sm">
            {loading
              ? (<><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />جاري…</>)
              : (<><Save className="w-4 h-4" />إنشاء الطلب</>)}
          </button>
        </div>
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // ── RENDER ────────────────────────────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div dir="rtl">

      {/* ── Mobile tab bar ─────────────────────────────────────────────── */}
      <div className="lg:hidden bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
        <div className="flex border-b border-gray-100">
          {[
            { key: "search",   label: "البحث",   icon: <Search      className="w-4 h-4" /> },
            { key: "cart",     label: `السلة${cart.length > 0 ? ` (${cart.length})` : ""}`, icon: <ShoppingCart className="w-4 h-4" /> },
            { key: "checkout", label: "الطلب",   icon: <CreditCard  className="w-4 h-4" /> },
          ].map(tab => (
            <button key={tab.key} onClick={() => setMobileTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3.5 text-xs font-semibold border-b-2 transition-all ${mobileTab === tab.key ? "border-red-600 text-red-600 bg-red-50/40" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
              {tab.icon}{tab.label}
            </button>
          ))}
        </div>
        {/* Render active mobile tab — fixed height so it scrolls internally */}
        <div style={{ height: "calc(100vh - 160px)", minHeight: "400px" }} className="overflow-hidden flex flex-col">
          {mobileTab === "search"   && <SearchSection />}
          {mobileTab === "cart"     && <CartSection />}
          {mobileTab === "checkout" && <CheckoutSection />}
        </div>
      </div>

      {/* ── Desktop 3-column grid ──────────────────────────────────────── */}
      {/* Height = viewport minus Layout's header (~57px mobile bar) and page padding (~48px top + 48px bottom on md) */}
      <div className="hidden lg:grid lg:grid-cols-3 gap-4 xl:gap-6" style={{ height: "calc(100vh - 50px)" }}>
        <SearchSection />
        <CartSection />
        <CheckoutSection />
      </div>

      {/* ── Success modal ─────────────────────────────────────────────── */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl p-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 text-center mb-2">تم إنشاء الطلب بنجاح</h2>
            <p className="text-gray-500 text-sm text-center mb-6">
              رقم الطلب <span className="font-bold text-red-600">#{createdId}</span>
            </p>
            <div className="space-y-2.5">
              <button onClick={printReceipt}
                className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 flex items-center justify-center gap-2 font-medium text-sm transition-colors">
                <Printer className="w-4 h-4" />طباعة الفاتورة
              </button>
              <button onClick={() => navigate(`/orders/${createdId}`)}
                className="w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 flex items-center justify-center gap-2 font-medium text-sm transition-colors">
                <FileText className="w-4 h-4" />عرض الطلب
              </button>
              <button onClick={() => { setShowSuccess(false); resetOrder(); setMobileTab("search"); }}
                className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 flex items-center justify-center gap-2 text-sm transition-colors">
                <Plus className="w-4 h-4" />طلب جديد
              </button>
              <button onClick={() => navigate("/")}
                className="w-full py-3 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 flex items-center justify-center gap-2 text-sm transition-colors">
                <ArrowRight className="w-4 h-4" />العودة للرئيسية
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}