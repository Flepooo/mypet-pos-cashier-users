"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  Package, DollarSign, Plus, Edit2, Trash2, AlertCircle,
  RefreshCw, Box, X, Building, Search, Download, Send, Minus,
  CheckCircle, ArrowUpRight, ArrowDownLeft, Clock, Layers,
  History, ChevronDown, Tag, Barcode, Printer, TrendingUp,
} from "lucide-react";
import * as XLSX from "xlsx";
import JsBarcode from "jsbarcode";

// ─── helpers ──────────────────────────────────────────────────────────────────
const TOKEN     = () => localStorage.getItem("token") || sessionStorage.getItem("token");
const AUTH      = () => ({ Authorization: `Bearer ${TOKEN()}` });
const JSON_AUTH = () => ({ "Content-Type": "application/json", ...AUTH() });
const fmt = (n) =>
  n == null ? "0 ج.م" : new Intl.NumberFormat("ar-EG", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n) + " ج.م";

const stockColor = (q) => q <= 0 ? "bg-red-100 text-red-700" : q <= 10 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700";
const stockLabel = (q) => q <= 0 ? "نفذ" : q <= 10 ? "منخفض" : "متوفر";

const renderAttrs = (attrs, max = 30) => {
  if (!attrs) return null;
  const t = typeof attrs === "string" ? attrs
    : Array.isArray(attrs) ? attrs.map(a => typeof a === "object" ? `${a.name}: ${a.value}` : a).join(", ")
    : String(attrs);
  return t.length > max ? t.slice(0, max) + "…" : t;
};

const TypeBadge = ({ type }) =>
  type === "simple"
    ? <span className="px-2 py-0.5 text-[11px] font-medium bg-sky-100 text-sky-700 rounded-full">بسيط</span>
    : <span className="px-2 py-0.5 text-[11px] font-medium bg-violet-100 text-violet-700 rounded-full">متغير</span>;

const StatusBadge = ({ status }) => {
  const colors = { completed: "bg-emerald-100 text-emerald-700", pending: "bg-amber-100 text-amber-700", in_transit: "bg-blue-100 text-blue-700", cancelled: "bg-red-100 text-red-700" };
  const labels = { completed: "مكتمل", pending: "معلق", in_transit: "في الطريق", cancelled: "ملغي" };
  return <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${colors[status] || "bg-gray-100 text-gray-600"}`}>{labels[status] || status}</span>;
};

const TABS = [
  { key: "allbranches", label: "مخزون الفروع",   Icon: Layers  },
  { key: "transfers",   label: "حركات النقل",    Icon: History },
];

// ─────────────────────────────────────────────────────────────────────────────
export default function StockPage() {
  const [branches, setBranches]     = useState([]);
  const [loading,  setLoading]      = useState(true);
  const [activeTab, setActiveTab]   = useState("allbranches");

  // aggregate summary across all branches
  const [globalSummary, setGlobalSummary] = useState({ total_items: 0, total_products: 0, low_stock: 0, total_value: 0 });

  // all branches stock
  const [allBranchesData,    setAllBranchesData]    = useState({});
  const [allBranchesLoading, setAllBranchesLoading] = useState(false);
  const [expandedBranches,   setExpandedBranches]   = useState({});
  const [branchSearch,       setBranchSearch]       = useState("");

  // transfers (global — no branch filter)
  const [transfers,        setTransfers]        = useState([]);
  const [transfersLoading, setTransfersLoading] = useState(false);
  const [transferDir,      setTransferDir]      = useState("");
  const [expandedTransfer, setExpandedTransfer] = useState(null);
  const [transferDetail,   setTransferDetail]   = useState({});

  // add stock modal
  const [showAddModal,    setShowAddModal]    = useState(false);
  const [allProducts,     setAllProducts]     = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [variations,      setVariations]      = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [skuQuery,        setSkuQuery]        = useState("");
  const [skuResults,      setSkuResults]      = useState([]);
  const [showSkuDrop,     setShowSkuDrop]     = useState(false);
  const [isSkuLoading,    setIsSkuLoading]    = useState(false);
  const [stockForm,       setStockForm]       = useState({ branch_id: "", product_id: "", variation_id: "", quantity: "", expiry_date: "" });

  // adjust modal
  const [showAdjustModal,   setShowAdjustModal]   = useState(false);
  const [selectedStockItem, setSelectedStockItem] = useState(null);
  const [adjustBranchId,    setAdjustBranchId]    = useState(null);
  const [adjustForm,        setAdjustForm]        = useState({ adjustment: "", reason: "", notes: "" });

  // transfer modal
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferFromBranch, setTransferFromBranch] = useState(null);
  const [transferState, setTransferState] = useState({ to_branch_id: "", notes: "", items: [], isSubmitting: false, error: null });

  // barcode modal
  const [showBarcodeModal,    setShowBarcodeModal]    = useState(false);
  const [selectedBarcodeItem, setSelectedBarcodeItem] = useState(null);
  const [barcodeQty,          setBarcodeQty]          = useState(1);
  const barcodeCanvasRef = useRef(null);

  // ── boot ──────────────────────────────────────────────────────────────────
  useEffect(() => { fetchBranches(); }, []);
  useEffect(() => { if (branches.length) fetchAllBranchesStock(); }, [branches]);
  useEffect(() => { if (activeTab === "transfers") fetchAllTransfers(); }, [activeTab, transferDir]);
  useEffect(() => { if (showAddModal && allProducts.length === 0) fetchAllProducts(); }, [showAddModal]);

  // SKU debounce
  useEffect(() => {
    const t = setTimeout(() => {
      if (skuQuery.length >= 3) searchBySku(skuQuery);
      else { setSkuResults([]); setShowSkuDrop(false); }
    }, 500);
    return () => clearTimeout(t);
  }, [skuQuery]);

  // barcode canvas
  useEffect(() => {
    if (showBarcodeModal && selectedBarcodeItem && barcodeCanvasRef.current) {
      const sku = selectedBarcodeItem.sku || selectedBarcodeItem.variation_sku || `PRD-${selectedBarcodeItem.product_id}`;
      try { JsBarcode(barcodeCanvasRef.current, sku, { format: "CODE128", width: 2, height: 50, displayValue: true, fontSize: 14, margin: 10 }); } catch {}
    }
  }, [showBarcodeModal, selectedBarcodeItem]);

  // ── fetch ──────────────────────────────────────────────────────────────────
  async function fetchBranches() {
    try {
      setLoading(true);
      const r = await fetch("https://backend.mypet-eg.com/api/branches", { headers: AUTH() });
      if (r.ok) setBranches(await r.json());
    } catch {}
    finally { setLoading(false); }
  }

  async function fetchAllBranchesStock() {
    if (!branches.length) return;
    try {
      setAllBranchesLoading(true);
      const results = {};
      await Promise.all(branches.map(async b => {
        const r = await fetch(`https://backend.mypet-eg.com/api/stock/branch/${b.branch_id}`, { headers: AUTH() });
        if (r.ok) { const d = await r.json(); results[b.branch_id] = { summary: d.summary, stock: d.stock || [], name: b.name }; }
      }));
      setAllBranchesData(results);

      // compute global summary
      let totalItems = 0, totalProducts = 0, lowStock = 0, totalValue = 0;
      Object.values(results).forEach(bd => {
        totalItems    += bd.summary?.total_items    || 0;
        totalProducts += bd.summary?.total_products || 0;
        lowStock      += bd.summary?.low_stock_count || 0;
        bd.stock.forEach(i => { totalValue += (i.product_type === "variable" ? (i.variation_price || 0) : (i.product_price || 0)) * i.quantity; });
      });
      setGlobalSummary({ total_items: totalItems, total_products: totalProducts, low_stock: lowStock, total_value: totalValue });

      // expand all by default
      const exp = {}; branches.forEach(b => { exp[b.branch_id] = true; });
      setExpandedBranches(exp);
    } catch {}
    finally { setAllBranchesLoading(false); }
  }

  async function fetchAllTransfers() {
    try {
      setTransfersLoading(true);
      // Fetch transfers for every branch and merge
      const all = [];
      const seen = new Set();
      await Promise.all(branches.map(async b => {
        const p = new URLSearchParams(); if (transferDir) p.append("direction", transferDir);
        const r = await fetch(`https://backend.mypet-eg.com/api/transfers/branch/${b.branch_id}?${p}`, { headers: AUTH() });
        if (r.ok) {
          const d = await r.json();
          (d.transfers || []).forEach(t => { if (!seen.has(t.transfer_id)) { seen.add(t.transfer_id); all.push(t); } });
        }
      }));
      all.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setTransfers(all);
    } catch {}
    finally { setTransfersLoading(false); }
  }

  async function fetchTransferDetail(tid) {
    if (expandedTransfer === tid) { setExpandedTransfer(null); return; }
    if (transferDetail[tid]) { setExpandedTransfer(tid); return; }
    try {
      const r = await fetch(`https://backend.mypet-eg.com/api/transfers/${tid}`, { headers: AUTH() });
      if (r.ok) { const d = await r.json(); setTransferDetail(p => ({ ...p, [tid]: d.items || [] })); setExpandedTransfer(tid); }
    } catch {}
  }

  async function fetchAllProducts() {
    try {
      setProductsLoading(true);
      const r = await fetch("https://backend.mypet-eg.com/api/create/products", { headers: AUTH() });
      if (r.ok) { const d = await r.json(); setAllProducts(Array.isArray(d) ? d : d.products || []); }
    } catch {}
    finally { setProductsLoading(false); }
  }

  async function fetchVariations(pid) {
    try {
      const r = await fetch(`https://backend.mypet-eg.com/api/create/products/${pid}/variations`, { headers: AUTH() });
      if (r.ok) { const d = await r.json(); setVariations(Array.isArray(d) ? d : d.variations || []); } else setVariations([]);
    } catch { setVariations([]); }
  }

  async function searchBySku(sku) {
    try {
      setIsSkuLoading(true);
      const r = await fetch(`https://backend.mypet-eg.com/api/create/products/search/by-sku?sku=${encodeURIComponent(sku)}`, { headers: AUTH() });
      if (r.ok) { const d = await r.json(); if (d.found) { setSkuResults(d.products); setShowSkuDrop(true); } }
    } catch {}
    finally { setIsSkuLoading(false); }
  }

  // ── helpers ────────────────────────────────────────────────────────────────
  const getPrice = (i) => i.product_type === "variable" ? (i.variation_price || 0) : (i.product_price || 0);
  const getValue = (i) => getPrice(i) * i.quantity;

  // ── add stock ──────────────────────────────────────────────────────────────
  function selectSkuProduct(p) {
    setStockForm(f => ({ ...f, product_id: p.product_id, variation_id: "" }));
    setSelectedProduct(p); setSkuQuery(""); setShowSkuDrop(false);
    if (p.type === "variable") { if (p.variations?.length) setVariations(p.variations); else fetchVariations(p.product_id); } else setVariations([]);
  }
  function selectManualProduct(pid) {
    if (!pid) { setStockForm(f => ({ ...f, product_id: "", variation_id: "" })); setSelectedProduct(null); setVariations([]); return; }
    const p = allProducts.find(x => String(x.product_id || x.id) === String(pid));
    setStockForm(f => ({ ...f, product_id: pid, variation_id: "" }));
    if (p) { setSelectedProduct({ ...p, product_id: pid }); if (p.type === "variable" || p.product_type === "variable") fetchVariations(pid); else setVariations([]); }
  }
  function resetAddModal() {
    setShowAddModal(false); setSkuQuery(""); setSkuResults([]); setShowSkuDrop(false);
    setSelectedProduct(null); setVariations([]);
    setStockForm({ branch_id: "", product_id: "", variation_id: "", quantity: "", expiry_date: "" });
  }
  async function handleAddStock(e) {
    e.preventDefault();
    if (!stockForm.branch_id) { alert("يجب اختيار الفرع"); return; }
    if (!stockForm.product_id) { alert("يجب اختيار منتج"); return; }
    const isVar = selectedProduct?.type === "variable" || selectedProduct?.product_type === "variable";
    if (isVar && !stockForm.variation_id) { alert("يجب اختيار متغير"); return; }
    try {
      const r = await fetch("https://backend.mypet-eg.com/api/stock", {
        method: "POST", headers: JSON_AUTH(),
        body: JSON.stringify({ branch_id: +stockForm.branch_id, product_id: +stockForm.product_id, variation_id: isVar ? +stockForm.variation_id : null, quantity: +stockForm.quantity, expiry_date: stockForm.expiry_date || null }),
      });
      if (!r.ok) { const e2 = await r.json(); throw new Error(e2.message); }
      fetchAllBranchesStock(); resetAddModal(); alert("تم إضافة المخزون بنجاح");
    } catch (err) { alert(err.message || "فشل"); }
  }

  // ── adjust ─────────────────────────────────────────────────────────────────
  async function handleAdjustStock(e) {
    e.preventDefault();
    try {
      const r = await fetch(`https://backend.mypet-eg.com/api/stock/${selectedStockItem.stock_id}/adjust`, {
        method: "PUT", headers: JSON_AUTH(),
        body: JSON.stringify({ adjustment: +adjustForm.adjustment, reason: adjustForm.reason, notes: adjustForm.notes }),
      });
      if (!r.ok) { const e2 = await r.json(); throw new Error(e2.message); }
      fetchAllBranchesStock(); setShowAdjustModal(false); setSelectedStockItem(null); setAdjustBranchId(null);
      setAdjustForm({ adjustment: "", reason: "", notes: "" });
    } catch (err) { alert(err.message || "فشل"); }
  }

  // ── delete ─────────────────────────────────────────────────────────────────
  async function handleDeleteStock(sid) {
    if (!confirm("تأكيد حذف المخزون؟")) return;
    try {
      const r = await fetch(`https://backend.mypet-eg.com/api/stock/${sid}`, { method: "DELETE", headers: AUTH() });
      if (!r.ok) { const e2 = await r.json(); throw new Error(e2.message); }
      fetchAllBranchesStock();
    } catch (err) { alert(err.message || "فشل"); }
  }

  // ── transfer ───────────────────────────────────────────────────────────────
  function openTransfer(item, fromBranchId) {
    setTransferFromBranch(fromBranchId);
    setTransferState({
      to_branch_id: "", notes: "", isSubmitting: false, error: null,
      items: [{ stock_id: item.stock_id, product_id: item.product_id, variation_id: item.variation_id || null, product_name: item.product_name, variation_attributes: item.variation_attributes || null, available_qty: item.quantity, quantity: 1 }],
    });
    setShowTransferModal(true);
  }
  function updTransferQty(sid, q) { setTransferState(p => ({ ...p, items: p.items.map(i => i.stock_id === sid ? { ...i, quantity: Math.min(i.available_qty, Math.max(1, +q || 1)) } : i) })); }
  function removeTransferItem(sid) { setTransferState(p => ({ ...p, items: p.items.filter(i => i.stock_id !== sid) })); }

  async function handleSubmitTransfer(e) {
    e.preventDefault();
    const { to_branch_id, notes, items } = transferState;
    if (!to_branch_id) { setTransferState(p => ({ ...p, error: "اختر الفرع الوجهة" })); return; }
    if (!items.length) { setTransferState(p => ({ ...p, error: "أضف منتجاً واحداً على الأقل" })); return; }
    setTransferState(p => ({ ...p, isSubmitting: true, error: null }));
    try {
      const r = await fetch("https://backend.mypet-eg.com/api/transfers", {
        method: "POST", headers: JSON_AUTH(),
        body: JSON.stringify({ from_branch_id: +transferFromBranch, to_branch_id: +to_branch_id, notes: notes || null, items: items.map(i => ({ product_id: i.product_id, variation_id: i.variation_id || null, quantity: i.quantity })) }),
      });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "فشل");
      fetchAllBranchesStock();
      if (activeTab === "transfers") fetchAllTransfers();
      setShowTransferModal(false);
      setTransferState({ to_branch_id: "", notes: "", items: [], isSubmitting: false, error: null });
      alert(`✅ تم نقل ${d.total_units} وحدة بنجاح`);
    } catch (err) { setTransferState(p => ({ ...p, isSubmitting: false, error: err.message })); }
  }

  // ── barcode ────────────────────────────────────────────────────────────────
  function openBarcode(item) { setSelectedBarcodeItem(item); setBarcodeQty(1); setShowBarcodeModal(true); }
  function printBarcodes() {
    const sku = selectedBarcodeItem.sku || selectedBarcodeItem.variation_sku || `PRD-${selectedBarcodeItem.product_id}`;
    let html = "";
    for (let i = 0; i < barcodeQty; i++) {
      html += `<div class="bi"><div class="brand">My Pet</div><svg id="bc${i}"></svg><div class="sk">${sku}</div></div>`;
    }
    const w = window.open("", "_blank");
    if (!w) { alert("السماح بالنوافذ المنبثقة"); return; }
    w.document.write(`<html dir="rtl"><head><title>باركود</title><script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;background:#fff;display:flex;justify-content:center;align-items:center;min-height:100vh}.bc{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:0;padding:0;width:fit-content;margin:0 auto}.bi{width:38.1mm;height:25.4mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0;margin:0;border:none;text-align:center}.brand{font-size:9px;font-weight:bold;color:#000;letter-spacing:.5px;line-height:1;margin-bottom:1px}.bi svg{width:35mm!important;height:10mm!important;display:block;margin:0 auto}.sk{font-size:7px;color:#000;text-align:center;word-break:break-all;line-height:1;max-width:38mm;margin-top:1px}@media print{@page{size:auto;margin:0}body{margin:0;padding:0;background:#fff}.bi{page-break-inside:avoid;break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><div class="bc">${html}</div><script>window.onload=function(){for(let i=0;i<${barcodeQty};i++){JsBarcode("#bc"+i,"${sku}",{format:"CODE128",width:1.5,height:28,displayValue:false,margin:0,lineColor:"#000",fontSize:0})}setTimeout(()=>{window.print();window.close()},500)}<\/script></body></html>`);
    w.document.close();
  }

  // ── export ─────────────────────────────────────────────────────────────────
  function exportToExcel() {
    const rows = [];
    branches.forEach(b => {
      const bd = allBranchesData[b.branch_id];
      if (!bd) return;
      bd.stock.forEach(i => {
        rows.push({ الفرع: b.name, المنتج: i.product_name, المتغير: renderAttrs(i.variation_attributes) || i.variation_sku || "", SKU: i.sku || `PRD-${i.product_id}`, الكمية: i.quantity, الحالة: stockLabel(i.quantity), السعر: fmt(getPrice(i)), القيمة: fmt(getValue(i)) });
      });
    });
    const ws = XLSX.utils.json_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "مخزون الفروع"); XLSX.writeFile(wb, "مخزون_الفروع.xlsx");
  }

  // ── loading ────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500">جاري التحميل…</p>
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6" dir="rtl">

      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">إدارة المخزون</h1>
            <p className="text-gray-500 mt-1 text-sm">عرض وإدارة مخزون جميع الفروع</p>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <button onClick={exportToExcel} className="bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-all text-sm">
              <Download className="w-4 h-4" />تصدير Excel
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-2 gap-3 md:gap-6">


          <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs md:text-sm mb-1">عدد المنتجات</p>
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900">{globalSummary.total_products}</h3>
                <p className="text-blue-600 text-xs md:text-sm mt-2 flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5" />منتج فريد
                </p>
              </div>
              <div className="bg-blue-50 p-3 md:p-4 rounded-xl">
                <Box className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs md:text-sm mb-1">مخزون منخفض</p>
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900">{globalSummary.low_stock}</h3>
                <p className="text-amber-600 text-xs md:text-sm mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />يحتاج تجديد
                </p>
              </div>
              <div className="bg-amber-50 p-3 md:p-4 rounded-xl">
                <AlertCircle className="w-6 h-6 md:w-8 md:h-8 text-amber-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Card ───────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

        {/* Tab Bar */}
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {TABS.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${activeTab === key ? "border-red-600 text-red-600 bg-red-50/40" : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`}>
              <Icon className="w-4 h-4" />{label}
              {key === "transfers" && transfers.length > 0 && <span className="bg-violet-100 text-violet-700 text-xs px-1.5 py-0.5 rounded-full">{transfers.length}</span>}
            </button>
          ))}
        </div>

        {/* ══ ALL BRANCHES TAB ══════════════════════════════════════════════ */}
        {activeTab === "allbranches" && (
          <>
            {/* Search + Refresh */}
            <div className="flex flex-col sm:flex-row gap-3 p-4 md:p-6 border-b border-gray-100">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" className="w-full pr-10 pl-3 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:ring-2 focus:ring-red-400 focus:bg-white outline-none transition-all"
                  placeholder="بحث في المنتجات بجميع الفروع…" value={branchSearch} onChange={e => setBranchSearch(e.target.value)} />
              </div>
              <button onClick={fetchAllBranchesStock} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 text-sm transition-all">
                <RefreshCw className="w-4 h-4" /><span className="hidden sm:inline">تحديث</span>
              </button>
            </div>

            {allBranchesLoading ? (
              <div className="py-16 text-center">
                <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-500">جاري تحميل مخزون الفروع…</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {branches.map(b => {
                  const bd = allBranchesData[b.branch_id];
                  const isExp = expandedBranches[b.branch_id];
                  const items = bd?.stock || [];
                  const filtered = branchSearch ? items.filter(i => i.product_name?.toLowerCase().includes(branchSearch.toLowerCase()) || i.sku?.toLowerCase().includes(branchSearch.toLowerCase())) : items;

                  return (
                    <div key={b.branch_id}>
                      {/* Branch Header Row */}
                      <button onClick={() => setExpandedBranches(p => ({ ...p, [b.branch_id]: !p[b.branch_id] }))}
                        className="w-full flex items-center gap-3 md:gap-4 px-4 md:px-6 py-4 hover:bg-gray-50 transition-colors text-right">
                        <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                          <Building className="w-5 h-5 text-red-600" />
                        </div>
                        <div className="flex-1 min-w-0 text-right">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-gray-900 text-sm md:text-base">{b.name}</span>
                            {(bd?.summary?.low_stock_count || 0) > 0 && (
                              <span className="text-amber-600 text-xs flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full">
                                <AlertCircle className="w-3 h-3" />{bd.summary.low_stock_count} منخفض
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {bd ? `${bd.summary?.total_products || 0} منتج — ${bd.summary?.total_items || 0} وحدة — ${fmt(bd.stock.reduce((s, i) => s + getValue(i), 0))}` : "جاري التحميل…"}
                          </div>
                        </div>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ${isExp ? "rotate-180" : ""}`} />
                      </button>

                      {/* Branch Items */}
                      {isExp && bd && (
                        <div className="border-t border-gray-100">
                          {filtered.length === 0 ? (
                            <div className="py-8 text-center text-sm text-gray-400 bg-gray-50/50">
                              <Package className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                              لا يوجد مخزون{branchSearch ? " يطابق البحث" : ""}
                            </div>
                          ) : (
                            <>
                              {/* Desktop table */}
                              <div className="hidden md:block overflow-x-auto bg-gray-50/30">
                                <table className="w-full text-sm">
                                  <thead>
                                    <tr className="text-xs text-gray-400 font-semibold bg-gray-50">
                                      <th className="py-3 px-6 text-right">المنتج</th>
                                      <th className="py-3 px-6 text-right">المتغير</th>
                                      <th className="py-3 px-6 text-right">الكمية</th>
                                      <th className="py-3 px-6 text-right">السعر / القيمة</th>
                                      <th className="py-3 px-6 text-right">إجراءات</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100">
                                    {filtered.map(item => (
                                      <tr key={item.stock_id} className="hover:bg-white transition-colors">
                                        <td className="py-3 px-6">
                                          <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                              <Package className="w-4 h-4 text-red-600" />
                                            </div>
                                            <div>
                                              <div className="font-semibold text-gray-900 flex items-center gap-1.5">
                                                {item.product_name}<TypeBadge type={item.product_type} />
                                              </div>
                                              <div className="text-xs text-gray-400">SKU: {item.sku || `PRD-${item.product_id}`}</div>
                                            </div>
                                          </div>
                                        </td>
                                        <td className="py-3 px-6 text-sm text-gray-500">
                                          {item.product_type === "variable" ? (renderAttrs(item.variation_attributes) || `#${item.variation_id}`) : <span className="text-gray-300">—</span>}
                                        </td>
                                        <td className="py-3 px-6">
                                          <span className="font-bold text-gray-900 text-base">{item.quantity}</span>
                                          <span className={`mr-2 px-2 py-0.5 rounded-full text-xs font-medium ${stockColor(item.quantity)}`}>{stockLabel(item.quantity)}</span>
                                        </td>
                                        <td className="py-3 px-6">
                                          <div className="font-bold text-emerald-700">{fmt(getValue(item))}</div>
                                          <div className="text-xs text-gray-400">{fmt(getPrice(item))} / قطعة</div>
                                        </td>
                                        <td className="py-3 px-6">
                                          <div className="flex items-center gap-1">
                                            <button onClick={() => openBarcode(item)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="باركود"><Printer className="w-4 h-4" /></button>
                                            <button onClick={() => { setSelectedStockItem(item); setAdjustBranchId(b.branch_id); setAdjustForm({ adjustment: "", reason: "", notes: "" }); setShowAdjustModal(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="تعديل"><Edit2 className="w-4 h-4" /></button>
                                            {branches.filter(ob => ob.branch_id !== b.branch_id).length > 0 && item.quantity > 0 && (
                                              <button onClick={() => openTransfer(item, b.branch_id)} className="p-1.5 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors" title="نقل"><Send className="w-4 h-4" /></button>
                                            )}
                                            <button onClick={() => handleDeleteStock(item.stock_id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="حذف"><Trash2 className="w-4 h-4" /></button>
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              {/* Mobile card list */}
                              <div className="md:hidden divide-y divide-gray-100 bg-gray-50/30">
                                {filtered.map(item => (
                                  <div key={item.stock_id} className="flex items-start gap-3 p-4 hover:bg-white transition-colors">
                                    <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                                      <Package className="w-4 h-4 text-red-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-semibold text-gray-900 text-sm">{item.product_name}</span>
                                        <TypeBadge type={item.product_type} />
                                      </div>
                                      {item.product_type === "variable" && (
                                        <div className="text-xs text-gray-500 mt-0.5">{renderAttrs(item.variation_attributes) || `#${item.variation_id}`}</div>
                                      )}
                                      <div className="text-xs text-gray-400">SKU: {item.sku || `PRD-${item.product_id}`}</div>
                                      <div className="flex items-center gap-2 mt-1.5">
                                        <span className="font-bold text-gray-900">{item.quantity}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${stockColor(item.quantity)}`}>{stockLabel(item.quantity)}</span>
                                        <span className="text-emerald-700 font-semibold text-xs">{fmt(getValue(item))}</span>
                                      </div>
                                    </div>
                                    <div className="flex flex-col gap-1 flex-shrink-0">
                                      <button onClick={() => openBarcode(item)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"><Printer className="w-4 h-4" /></button>
                                      <button onClick={() => { setSelectedStockItem(item); setAdjustBranchId(b.branch_id); setAdjustForm({ adjustment: "", reason: "", notes: "" }); setShowAdjustModal(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                                      {branches.filter(ob => ob.branch_id !== b.branch_id).length > 0 && item.quantity > 0 && (
                                        <button onClick={() => openTransfer(item, b.branch_id)} className="p-1.5 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"><Send className="w-4 h-4" /></button>
                                      )}
                                      <button onClick={() => handleDeleteStock(item.stock_id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ══ TRANSFERS TAB ═════════════════════════════════════════════════ */}
        {activeTab === "transfers" && (
          <>
            <div className="flex items-center gap-2 p-4 md:p-6 border-b border-gray-100 flex-wrap">
              {[["", "الكل"], ["out", "صادر"], ["in", "وارد"]].map(([v, l]) => (
                <button key={v} onClick={() => setTransferDir(v)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${transferDir === v ? "bg-red-600 text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>{l}</button>
              ))}
              <button onClick={fetchAllTransfers} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl mr-auto transition-colors"><RefreshCw className="w-4 h-4 text-gray-600" /></button>
            </div>

            {transfersLoading ? (
              <div className="py-16 text-center">
                <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : transfers.length === 0 ? (
              <div className="py-16 text-center">
                <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">لا توجد حركات نقل</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {transfers.map(tr => {
                  const isOut = tr.direction === "outgoing";
                  const isOpen = expandedTransfer === tr.transfer_id;
                  const detail = transferDetail[tr.transfer_id];
                  return (
                    <div key={tr.transfer_id} className="hover:bg-gray-50/60 transition-colors">
                      <button onClick={() => fetchTransferDetail(tr.transfer_id)} className="w-full flex items-center gap-3 md:gap-4 px-4 md:px-6 py-4 text-right">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isOut ? "bg-orange-100" : "bg-teal-100"}`}>
                          {isOut ? <ArrowUpRight className="w-5 h-5 text-orange-600" /> : <ArrowDownLeft className="w-5 h-5 text-teal-600" />}
                        </div>
                        <div className="flex-1 min-w-0 text-right">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-gray-900 text-sm">{isOut ? `${tr.from_branch_name} ← ${tr.to_branch_name}` : `${tr.from_branch_name} ← ${tr.to_branch_name}`}</span>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full ${isOut ? "bg-orange-100 text-orange-700" : "bg-teal-100 text-teal-700"}`}>
                              {isOut ? <><ArrowUpRight className="w-3 h-3" />صادر</> : <><ArrowDownLeft className="w-3 h-3" />وارد</>}
                            </span>
                            <StatusBadge status={tr.status} />
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5 flex flex-wrap items-center gap-2">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(tr.created_at).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                            {tr.created_by_name && <span>بواسطة: {tr.created_by_name}</span>}
                          </div>
                        </div>
                        <div className="text-left flex-shrink-0">
                          <div className="font-bold text-gray-900 text-sm">{tr.total_units} وحدة</div>
                          <div className="text-xs text-gray-400">{tr.item_count} منتج</div>
                        </div>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                      {isOpen && (
                        <div className="border-t border-gray-100 bg-gray-50/50 px-4 md:px-6 pb-4 pt-3">
                          {!detail ? (
                            <div className="py-4 text-center"><div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto" /></div>
                          ) : detail.length === 0 ? (
                            <p className="text-sm text-gray-400 py-2 text-center">لا توجد تفاصيل</p>
                          ) : (
                            <div className="space-y-2">
                              {detail.map(di => (
                                <div key={di.transfer_item_id} className="flex items-center gap-3 bg-white rounded-xl px-4 py-2.5 border border-gray-100">
                                  <div className="w-7 h-7 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0"><Package className="w-3.5 h-3.5 text-gray-500" /></div>
                                  <div className="flex-1 min-w-0"><div className="font-medium text-gray-800 text-sm">{di.product_name}</div>{di.variation_attributes && <div className="text-xs text-gray-500">{renderAttrs(di.variation_attributes)}</div>}</div>
                                  <div className="text-sm font-bold text-gray-700 flex-shrink-0">{di.quantity} وحدة</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* ════ ADD STOCK MODAL ════ */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-5">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-lg font-bold text-gray-900">إضافة مخزون</h2>
                <button onClick={resetAddModal} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleAddStock} className="space-y-4">
                {/* Branch picker */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">الفرع *</label>
                  <select required className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm" value={stockForm.branch_id} onChange={e => setStockForm(f => ({ ...f, branch_id: e.target.value }))}>
                    <option value="">اختر الفرع</option>
                    {branches.map(b => <option key={b.branch_id} value={b.branch_id}>{b.name}</option>)}
                  </select>
                </div>

                {/* SKU search */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">بحث بالباركود</label>
                  <div className="relative">
                    <Barcode className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="text" className="w-full pr-9 pl-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm" value={skuQuery} onChange={e => setSkuQuery(e.target.value)} placeholder="أدخل الباركود…" />
                    {isSkuLoading && <div className="absolute left-3 top-1/2 -translate-y-1/2"><div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" /></div>}
                  </div>
                  {showSkuDrop && skuResults.length > 0 && (
                    <div className="mt-1 border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                      {skuResults.map(p => (<div key={p.product_id} className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0" onClick={() => selectSkuProduct(p)}><div className="font-medium text-gray-900 text-sm">{p.name}</div><div className="text-xs text-gray-400">SKU: {p.sku}</div></div>))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3"><div className="flex-1 border-t border-gray-200" /><span className="text-xs text-gray-400">أو اختر يدوياً</span><div className="flex-1 border-t border-gray-200" /></div>

                {/* Product picker */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">المنتج *</label>
                  {productsLoading ? (
                    <div className="p-3 bg-gray-50 rounded-xl text-sm text-gray-400 flex items-center gap-2"><div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />تحميل…</div>
                  ) : (
                    <select className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm ${stockForm.product_id ? "border-emerald-400 bg-emerald-50" : "border-gray-300"}`} value={stockForm.product_id} onChange={e => selectManualProduct(e.target.value)}>
                      <option value="">اختر منتج</option>
                      {allProducts.map(p => { const pid = p.product_id || p.id; return <option key={pid} value={pid}>{p.product_name || p.name}{p.sku ? ` — ${p.sku}` : ""}</option>; })}
                    </select>
                  )}
                </div>

                {/* Variation picker */}
                {selectedProduct && (selectedProduct.type === "variable" || selectedProduct.product_type === "variable") && variations.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">المتغير *</label>
                    <select required className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm" value={stockForm.variation_id} onChange={e => setStockForm(f => ({ ...f, variation_id: e.target.value }))}>
                      <option value="">اختر متغير</option>
                      {variations.map(v => { const vid = v.variation_id || v.id; return <option key={vid} value={vid}>{renderAttrs(v.attributes, 40) || v.sku || `VAR-${vid}`} — {fmt(v.price)}</option>; })}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">الكمية *</label>
                  <input type="number" required min="1" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm" value={stockForm.quantity} onChange={e => setStockForm(f => ({ ...f, quantity: e.target.value }))} placeholder="الكمية" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">تاريخ الانتهاء (اختياري)</label>
                  <input type="date" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm" value={stockForm.expiry_date} onChange={e => setStockForm(f => ({ ...f, expiry_date: e.target.value }))} />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={resetAddModal} className="px-5 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 text-sm">إلغاء</button>
                  <button type="submit" disabled={!stockForm.branch_id || !stockForm.product_id} className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed">حفظ</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ════ ADJUST MODAL ════ */}
      {showAdjustModal && selectedStockItem && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-5">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-lg font-bold text-gray-900">تعديل المخزون</h2>
                <button onClick={() => setShowAdjustModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl mb-5 space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-gray-700"><Package className="w-4 h-4 text-red-500 flex-shrink-0" />{selectedStockItem.product_name}</div>
                {selectedStockItem.product_type === "variable" && <div className="flex items-center gap-2 text-sm text-gray-600"><Tag className="w-4 h-4 text-red-500 flex-shrink-0" />{renderAttrs(selectedStockItem.variation_attributes) || `#${selectedStockItem.variation_id}`}</div>}
                <div className="flex items-center gap-2 text-sm font-bold text-gray-800"><Box className="w-4 h-4 text-red-500 flex-shrink-0" />الكمية الحالية: {selectedStockItem.quantity}</div>
              </div>
              <form onSubmit={handleAdjustStock} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">التعديل *</label>
                  <div className="flex gap-3">
                    <select className="w-32 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm" value={Math.sign(+adjustForm.adjustment || 0)} onChange={e => { const s = +e.target.value; const a = Math.abs(+adjustForm.adjustment || 0); setAdjustForm(p => ({ ...p, adjustment: (s * a).toString() })); }}>
                      <option value="1">+ زيادة</option><option value="-1">- نقص</option>
                    </select>
                    <input type="number" required min="1" className="flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm" value={Math.abs(+adjustForm.adjustment || 0)} onChange={e => { const a = +e.target.value || 0; const s = Math.sign(+adjustForm.adjustment || 1); setAdjustForm(p => ({ ...p, adjustment: (s * a).toString() })); }} />
                  </div>
                  <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2.5 rounded-lg">الكمية الجديدة: <b className="text-red-600">{selectedStockItem.quantity + (+adjustForm.adjustment || 0)}</b></p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">السبب *</label>
                  <select required className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm" value={adjustForm.reason} onChange={e => setAdjustForm(p => ({ ...p, reason: e.target.value }))}>
                    <option value="">اختر السبب</option>
                    {["تسليم", "مرتجع", "تالف", "عينة", "جرد", "آخر"].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">ملاحظات</label>
                  <textarea className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm resize-none" rows="2" value={adjustForm.notes} onChange={e => setAdjustForm(p => ({ ...p, notes: e.target.value }))} />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowAdjustModal(false)} className="px-5 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 text-sm">إلغاء</button>
                  <button type="submit" className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 text-sm">حفظ</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ════ TRANSFER MODAL ════ */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] flex flex-col shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b border-gray-100 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-violet-100 rounded-xl flex items-center justify-center"><Send className="w-5 h-5 text-violet-600" /></div>
                <div><div className="font-bold text-gray-900">نقل المخزون</div><div className="text-xs text-gray-400">من {branches.find(b => b.branch_id === transferFromBranch)?.name}</div></div>
              </div>
              <button onClick={() => setShowTransferModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">الفرع الوجهة *</label>
                <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-400 outline-none text-sm" value={transferState.to_branch_id} onChange={e => setTransferState(p => ({ ...p, to_branch_id: e.target.value }))}>
                  <option value="">اختر الفرع…</option>
                  {branches.filter(b => b.branch_id !== transferFromBranch).map(b => <option key={b.branch_id} value={b.branch_id}>{b.name}</option>)}
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-gray-700">المنتجات</label>
                  <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">{transferState.items.length} منتج — {transferState.items.reduce((s, i) => s + i.quantity, 0)} وحدة</span>
                </div>
                {transferState.items.length === 0 ? (
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400 text-sm">لا توجد منتجات</div>
                ) : (
                  <div className="space-y-2">
                    {transferState.items.map(item => (
                      <div key={item.stock_id} className="flex items-center gap-3 p-3 bg-violet-50 border border-violet-100 rounded-xl">
                        <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center flex-shrink-0"><Package className="w-4 h-4 text-violet-600" /></div>
                        <div className="flex-1 min-w-0"><div className="font-medium text-gray-900 text-sm truncate">{item.product_name}</div>{item.variation_attributes && <div className="text-xs text-gray-500">{renderAttrs(item.variation_attributes)}</div>}<div className="text-xs text-gray-400">متاح: {item.available_qty}</div></div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button type="button" onClick={() => updTransferQty(item.stock_id, item.quantity - 1)} disabled={item.quantity <= 1} className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"><Minus className="w-3 h-3" /></button>
                          <input type="number" min="1" max={item.available_qty} value={item.quantity} onChange={e => updTransferQty(item.stock_id, e.target.value)} className="w-12 text-center text-sm font-bold border border-gray-200 rounded-lg py-1 focus:ring-2 focus:ring-violet-400 outline-none" />
                          <button type="button" onClick={() => updTransferQty(item.stock_id, item.quantity + 1)} disabled={item.quantity >= item.available_qty} className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"><Plus className="w-3 h-3" /></button>
                        </div>
                        <button type="button" onClick={() => removeTransferItem(item.stock_id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg flex-shrink-0"><X className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">ملاحظات</label>
                <textarea rows="2" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-400 outline-none text-sm resize-none" value={transferState.notes} onChange={e => setTransferState(p => ({ ...p, notes: e.target.value }))} placeholder="سبب النقل…" />
              </div>
              {transferState.error && <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm"><AlertCircle className="w-4 h-4 flex-shrink-0" />{transferState.error}</div>}
              {transferState.items.length > 0 && transferState.to_branch_id && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm">
                  <div className="flex items-center gap-2 text-emerald-700 font-semibold mb-1"><CheckCircle className="w-4 h-4" />ملخص النقل</div>
                  <div className="text-emerald-600 text-xs space-y-0.5">
                    <div>من: <b>{branches.find(b => b.branch_id === transferFromBranch)?.name}</b></div>
                    <div>إلى: <b>{branches.find(b => b.branch_id == transferState.to_branch_id)?.name}</b></div>
                    <div>{transferState.items.length} منتج — {transferState.items.reduce((s, i) => s + i.quantity, 0)} وحدة</div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 p-5 border-t border-gray-100 flex-shrink-0">
              <button type="button" onClick={() => setShowTransferModal(false)} className="px-5 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 text-sm">إلغاء</button>
              <button onClick={handleSubmitTransfer} disabled={transferState.isSubmitting || !transferState.items.length || !transferState.to_branch_id}
                className="px-5 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                {transferState.isSubmitting ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />جاري…</> : <><Send className="w-4 h-4" />تأكيد النقل</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════ BARCODE MODAL ════ */}
      {showBarcodeModal && selectedBarcodeItem && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-sm shadow-2xl p-5 md:p-6">
            <div className="flex justify-between items-center mb-5"><h2 className="text-lg font-bold text-gray-900">طباعة الباركود</h2><button onClick={() => setShowBarcodeModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button></div>
            <div className="mb-4 p-4 bg-gray-50 rounded-xl"><div className="font-semibold text-gray-900 mb-1 text-sm">{selectedBarcodeItem.product_name}</div>{selectedBarcodeItem.product_type === "variable" && <div className="text-xs text-gray-500 mb-1">{renderAttrs(selectedBarcodeItem.variation_attributes) || `#${selectedBarcodeItem.variation_id}`}</div>}<div className="text-xs font-bold text-gray-700">SKU: {selectedBarcodeItem.sku || selectedBarcodeItem.variation_sku || `PRD-${selectedBarcodeItem.product_id}`}</div></div>
            <div className="mb-4 p-4 border border-gray-200 rounded-xl text-center overflow-x-auto"><canvas ref={barcodeCanvasRef} className="max-w-full mx-auto" /></div>
            <div className="mb-5"><label className="block text-sm font-semibold text-gray-700 mb-2">عدد النسخ</label><input type="number" min="1" max="50" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm" value={barcodeQty} onChange={e => setBarcodeQty(Math.min(50, Math.max(1, +e.target.value || 1)))} /></div>
            <div className="flex justify-end gap-3"><button onClick={() => setShowBarcodeModal(false)} className="px-5 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 text-sm">إلغاء</button><button onClick={printBarcodes} className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 text-sm flex items-center gap-2"><Printer className="w-4 h-4" />طباعة</button></div>
          </div>
        </div>
      )}
    </div>
  );
}