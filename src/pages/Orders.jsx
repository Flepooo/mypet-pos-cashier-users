"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Search, Filter, Eye, Trash2, Download, Calendar,
  User, Package, DollarSign, Truck, CreditCard,
  Clock, CheckCircle, XCircle, AlertCircle, ChevronLeft,
  ChevronRight, Plus, RefreshCw, Phone,
  ShoppingBag, Globe, MessageSquare,
  Store, ShoppingCart, PhoneCall, Hash, Layers, TrendingUp,
  ArrowUpRight, Printer,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";

// ─── helpers ──────────────────────────────────────────────────────────────────
const getToken = () => localStorage.getItem("token") || sessionStorage.getItem("token");

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");
  } catch { return {}; }
};

const fmt = (amount) => {
  if (!amount && amount !== 0) return "0.00 ج.م";
  return new Intl.NumberFormat("ar-EG", {
    style: "currency",
    currency: "EGP",
    minimumFractionDigits: 2,
  }).format(parseFloat(amount));
};

const fmtDate = (ds) =>
  new Date(ds).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });

const fmtDateTime = (ds) =>
  new Date(ds).toLocaleDateString("ar-EG", {
    year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });

// ─── static maps ──────────────────────────────────────────────────────────────
const STATUS_MAP = {
  pending:    { text: "قيد الانتظار", color: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: Clock },
  processing: { text: "قيد المعالجة", color: "bg-blue-100 text-blue-800 border-blue-200",       icon: RefreshCw },
  ready:      { text: "جاهز",         color: "bg-purple-100 text-purple-800 border-purple-200", icon: Package },
  shipped:    { text: "تم الشحن",     color: "bg-indigo-100 text-indigo-800 border-indigo-200", icon: Truck },
  delivered:  { text: "تم التسليم",   color: "bg-green-100 text-green-800 border-green-200",    icon: CheckCircle },
  cancelled:  { text: "ملغي",         color: "bg-red-100 text-red-800 border-red-200",           icon: XCircle },
};

const CHANNEL_MAP = {
  branch:    { label: "الفرع",     icon: Store,         color: "text-blue-600 bg-blue-50"     },
  website:   { label: "الموقع",    icon: Globe,         color: "text-purple-600 bg-purple-50" },
  instashop: { label: "إنستاشوب", icon: ShoppingBag,   color: "text-pink-600 bg-pink-50"     },
  talabat:   { label: "طلبات",     icon: ShoppingCart,  color: "text-orange-600 bg-orange-50" },
  whatsapp:  { label: "واتساب",    icon: MessageSquare, color: "text-green-600 bg-green-50"   },
  phone:     { label: "هاتف",      icon: PhoneCall,     color: "text-red-600 bg-red-50"       },
};

const getStatusBadge = (status, paid, due, hasDelivery) => {
  // Fully paid + no delivery record → show as completed regardless of raw status
  const fullyPaid = parseFloat(paid) > 0 && parseFloat(due || 0) === 0;
  if (fullyPaid && !hasDelivery) {
    return { text: "مكتمل", color: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle };
  }
  return STATUS_MAP[status] || { text: status, color: "bg-gray-100 text-gray-800 border-gray-200", icon: AlertCircle };
};

const getPaymentStatus = (paid, due) => {
  const p = parseFloat(paid) || 0;
  const d = parseFloat(due) || 0;
  if (d === 0) return { text: "مدفوع بالكامل", color: "bg-green-100 text-green-800",  icon: CheckCircle, pct: 100 };
  if (p === 0) return { text: "غير مدفوع",      color: "bg-red-100 text-red-800",     icon: XCircle,     pct: 0   };
  const pct = Math.round((p / (p + d)) * 100);
  return         { text: "مدفوع جزئياً",  color: "bg-yellow-100 text-yellow-800", icon: AlertCircle, pct };
};

const getChannelInfo = (ch) =>
  CHANNEL_MAP[ch] || { label: ch || "—", icon: ShoppingBag, color: "text-gray-600 bg-gray-50" };

// ══════════════════════════════════════════════════════════════════════════════
export default function MyOrders() {
  const navigate    = useNavigate();
  const currentUser = getUser();
  const userId      = currentUser?.user_id || currentUser?.id;

  const [orders,      setOrders]      = useState([]);
  const [summary,     setSummary]     = useState({});
  const [loading,     setLoading]     = useState(true);
  const [searchTerm,  setSearchTerm]  = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);

  const [pagination, setPagination] = useState({
    page: 1, limit: 20, total: 0,
    total_pages: 1, has_next: false, has_prev: false,
  });

  const [filters, setFilters] = useState({
    status: "all", channel: "all", startDate: "", endDate: "",
  });

  // ── fetch ────────────────────────────────────────────────────────────────
  const fetchOrders = useCallback(async (page = 1) => {
    if (!userId) return;
    try {
      setLoading(true);
      // Pass created_by (user id) so the backend returns only this user's orders
      let url = `https://backend.mypet-eg.com/api/orders?page=${page}&limit=${pagination.limit}&created_by=${userId}`;
      if (searchTerm)              url += `&search=${encodeURIComponent(searchTerm)}`;
      if (filters.status !== "all") url += `&status=${filters.status}`;
      if (filters.channel !== "all") url += `&channel=${filters.channel}`;
      if (filters.startDate)       url += `&start_date=${filters.startDate}`;
      if (filters.endDate)         url += `&end_date=${filters.endDate}`;

      const res = await fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setOrders(data.orders || []);
      setSummary(data.summary || {});
      setPagination((p) => ({ ...p, ...data.pagination, page }));
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [userId, searchTerm, filters, pagination.limit]);

  // initial load
  useEffect(() => { fetchOrders(1); }, []);

  // re-fetch when page changes via pagination buttons only
  const goToPage = (p) => {
    setPagination((prev) => ({ ...prev, page: p }));
    fetchOrders(p);
  };

  // ── delete ───────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteModal) return;
    try {
      const res = await fetch(
        `https://backend.mypet-eg.com/api/orders/${deleteModal.order_id}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${getToken()}` } }
      );
      if (!res.ok) throw new Error();
      setDeleteModal(null);
      fetchOrders(pagination.page);
    } catch { alert("فشل في حذف الطلب"); }
  };

  // ── export ───────────────────────────────────────────────────────────────
  const exportToExcel = () => {
    const rows = orders.map((o) => ({
      "رقم الطلب":   o.order_id,
      "العميل":       o.customer_name || "زائر",
      "الهاتف":       o.customer_phone || "",
      "الفرع":        o.branch_name || "",
      "القناة":       getChannelInfo(o.channel).label,
      "الحالة":       getStatusBadge(o.delivery_status, o.paid_amount, o.due_amount, !!o.has_delivery).text,
      "الدفع":        getPaymentStatus(o.paid_amount, o.due_amount).text,
      "الإجمالي":     fmt(o.total),
      "المدفوع":      fmt(o.paid_amount),
      "المتبقي":      fmt(o.due_amount),
      "المنتجات":     o.item_count,
      "التاريخ":      fmtDateTime(o.created_at),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "طلباتي");
    XLSX.writeFile(wb, "طلباتي.xlsx");
  };

  // ── derived stats ─────────────────────────────────────────────────────────
  const stats = [
    {
      label: "إجمالي طلباتي",
      value: summary.total_orders || 0,
      icon: Package,
      bgIcon: "bg-red-50",
      iconColor: "text-red-600",
      sub: <span className="text-red-600 text-xs flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" />نشط</span>,
    },
    {
      label: "القيمة الإجمالية",
      value: fmt(summary.total_value),
      icon: DollarSign,
      gradient: true,
      sub: <span className="text-red-100 text-xs">جميع طلباتي</span>,
    },
    {
      label: "المبلغ المدفوع",
      value: fmt(summary.total_paid),
      icon: CreditCard,
      bgIcon: "bg-green-50",
      iconColor: "text-green-600",
      sub: <span className="text-green-600 text-xs flex items-center gap-1"><ArrowUpRight className="w-3.5 h-3.5" />مدفوع</span>,
    },
    {
      label: "المبلغ المتبقي",
      value: fmt(summary.total_due),
      icon: Clock,
      bgIcon: "bg-yellow-50",
      iconColor: "text-yellow-600",
      sub: <span className="text-yellow-600 text-xs flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />متبقي للدفع</span>,
    },
  ];

  // ════════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6" dir="rtl">

      {/* ── Page Header ───────────────────────────────────────────────── */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">طلباتي</h1>
            <p className="text-gray-500 mt-1 text-sm">
              الطلبات التي قمت بإنشائها
              {currentUser?.name && <span className="font-medium text-gray-700"> — {currentUser.name}</span>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <button
              onClick={exportToExcel}
              className="bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-all text-sm"
            >
              <Download className="w-4 h-4" />تصدير Excel
            </button>
            <Link
              to="/create"
              className="bg-red-600 text-white px-4 py-2.5 rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all text-sm"
            >
              <Plus className="w-4 h-4" />طلب جديد
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-6">
          {stats.map(({ label, value, icon: Icon, bgIcon, iconColor, gradient, sub }) => (
            gradient ? (
              <div key={label} className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-4 md:p-6 shadow-sm text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-100 text-xs md:text-sm mb-1">{label}</p>
                    <h3 className="text-lg md:text-2xl font-bold leading-tight">{value}</h3>
                    <div className="mt-2">{sub}</div>
                  </div>
                  <div className="bg-white/20 p-3 md:p-4 rounded-xl"><Icon className="w-6 h-6 md:w-8 md:h-8 text-white" /></div>
                </div>
              </div>
            ) : (
              <div key={label} className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-xs md:text-sm mb-1">{label}</p>
                    <h3 className="text-xl md:text-3xl font-bold text-gray-900">{value}</h3>
                    <div className="mt-2">{sub}</div>
                  </div>
                  <div className={`${bgIcon} p-3 md:p-4 rounded-xl`}><Icon className={`w-6 h-6 md:w-8 md:h-8 ${iconColor}`} /></div>
                </div>
              </div>
            )
          ))}
        </div>
      </div>

      {/* ── Search + Filter Card ────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="ابحث برقم الطلب أو اسم العميل أو الهاتف…"
              className="w-full pr-11 pl-4 py-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchOrders(1)}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters((s) => !s)}
              className={`flex items-center gap-2 px-4 py-3 border rounded-xl text-sm font-medium transition-all ${showFilters ? "border-red-400 bg-red-50 text-red-700" : "border-gray-200 hover:bg-gray-50"}`}
            >
              <Filter className="w-4 h-4" />فلتر
              {Object.values(filters).some((v) => v !== "all" && v !== "") && (
                <span className="w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>
            <button
              onClick={() => fetchOrders(pagination.page)}
              className="p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              title="تحديث"
            >
              <RefreshCw className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 p-4 md:p-6 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">حالة الطلب</label>
                <select
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm bg-white"
                  value={filters.status}
                  onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
                >
                  <option value="all">جميع الحالات</option>
                  {Object.entries(STATUS_MAP).map(([v, m]) => (
                    <option key={v} value={v}>{m.text}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">القناة</label>
                <select
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm bg-white"
                  value={filters.channel}
                  onChange={(e) => setFilters((f) => ({ ...f, channel: e.target.value }))}
                >
                  <option value="all">جميع القنوات</option>
                  {Object.entries(CHANNEL_MAP).map(([v, m]) => (
                    <option key={v} value={v}>{m.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">من تاريخ</label>
                <input
                  type="date"
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm"
                  value={filters.startDate}
                  onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">إلى تاريخ</label>
                <input
                  type="date"
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm"
                  value={filters.endDate}
                  onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-200">
              <button
                onClick={() => {
                  setFilters({ status: "all", channel: "all", startDate: "", endDate: "" });
                  setSearchTerm("");
                  fetchOrders(1);
                }}
                className="px-5 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 text-sm"
              >إعادة ضبط</button>
              <button
                onClick={() => fetchOrders(1)}
                className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 text-sm"
              >تطبيق الفلتر</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Orders Table Card ───────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 md:p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-base md:text-lg font-bold text-gray-900">قائمة طلباتي</h2>
            <span className="text-xs md:text-sm text-gray-500">
              عرض {orders.length} من أصل {pagination.total}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-red-600 border-t-transparent mb-4" />
            <p className="text-gray-500 text-sm">جاري تحميل طلباتك…</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center">
            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600 font-medium mb-1">لا توجد طلبات</p>
            <p className="text-gray-400 text-sm mb-6">لم تقم بإنشاء أي طلبات بعد</p>
            <Link
              to="/create"
              className="bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 inline-flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" />إنشاء أول طلب
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {["رقم الطلب", "العميل", "المبلغ", "حالة الدفع", "حالة الطلب", "التاريخ", ""].map((h) => (
                      <th key={h} className="py-4 px-6 text-right text-xs font-semibold text-gray-600 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => {
                    const status  = getStatusBadge(order.delivery_status, order.paid_amount, order.due_amount, !!order.has_delivery);
                    const payment = getPaymentStatus(order.paid_amount, order.due_amount);
                    const ch      = getChannelInfo(order.channel);
                    const StatusIcon = status.icon;
                    const PayIcon    = payment.icon;
                    const ChIcon     = ch.icon;

                    return (
                      <tr key={order.order_id} className="hover:bg-gray-50 transition-colors">
                        {/* Order ID + channel */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center flex-shrink-0">
                              <Hash className="w-4 h-4 text-red-700" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">#{order.order_id}</div>
                              <div className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full mt-0.5 ${ch.color}`}>
                                <ChIcon className="w-3 h-3" />{ch.label}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Customer */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <User className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900 text-sm">{order.customer_name || "زائر"}</div>
                              {order.customer_phone && (
                                <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                  <Phone className="w-3 h-3" />{order.customer_phone}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Amount */}
                        <td className="py-4 px-6">
                          <div className="font-bold text-gray-900">{fmt(order.total)}</div>
                          <div className="text-xs text-gray-400 mt-0.5">{order.item_count} منتج</div>
                        </td>

                        {/* Payment status */}
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${payment.color}`}>
                            <PayIcon className="w-3 h-3" />{payment.text}
                          </span>
                          {payment.pct > 0 && payment.pct < 100 && (
                            <div className="mt-1.5 w-20 bg-gray-200 rounded-full h-1.5">
                              <div className="bg-yellow-500 h-1.5 rounded-full" style={{ width: `${payment.pct}%` }} />
                            </div>
                          )}
                        </td>

                        {/* Order status */}
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${status.color}`}>
                            <StatusIcon className="w-3 h-3" />{status.text}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5 text-xs text-gray-600">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            {fmtDate(order.created_at)}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(order.created_at).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1">
                            <Link
                              to={`/orders/${order.order_id}`}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="عرض التفاصيل"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => setDeleteModal(order)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-gray-100">
              {orders.map((order) => {
                const status  = getStatusBadge(order.delivery_status, order.paid_amount, order.due_amount, !!order.has_delivery);
                const payment = getPaymentStatus(order.paid_amount, order.due_amount);
                const ch      = getChannelInfo(order.channel);
                const StatusIcon = status.icon;
                const PayIcon    = payment.icon;
                const ChIcon     = ch.icon;

                return (
                  <div key={order.order_id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      {/* Left */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-9 h-9 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Hash className="w-4 h-4 text-red-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-gray-900">#{order.order_id}</span>
                            <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full ${ch.color}`}>
                              <ChIcon className="w-3 h-3" />{ch.label}
                            </span>
                          </div>
                          <div className="text-sm text-gray-700 mt-0.5">{order.customer_name || "زائر"}</div>
                          {order.customer_phone && (
                            <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3" />{order.customer_phone}
                            </div>
                          )}
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${status.color}`}>
                              <StatusIcon className="w-3 h-3" />{status.text}
                            </span>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${payment.color}`}>
                              <PayIcon className="w-3 h-3" />{payment.text}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-400 mt-1.5">
                            <Calendar className="w-3 h-3" />
                            {fmtDate(order.created_at)}
                          </div>
                        </div>
                      </div>
                      {/* Right */}
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <div className="font-bold text-gray-900">{fmt(order.total)}</div>
                        <div className="text-xs text-gray-400">{order.item_count} منتج</div>
                        <div className="flex items-center gap-1 mt-1">
                          <Link
                            to={`/orders/${order.order_id}`}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => setDeleteModal(order)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="flex items-center justify-between px-4 md:px-6 py-4 border-t border-gray-100">
                <div className="text-xs md:text-sm text-gray-600">
                  عرض {((pagination.page - 1) * pagination.limit) + 1} إلى{" "}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} من{" "}
                  {pagination.total} طلب
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => goToPage(pagination.page - 1)}
                    disabled={!pagination.has_prev}
                    className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  {Array.from({ length: Math.min(5, pagination.total_pages) }, (_, i) => {
                    let p;
                    if (pagination.total_pages <= 5)           p = i + 1;
                    else if (pagination.page <= 3)             p = i + 1;
                    else if (pagination.page >= pagination.total_pages - 2) p = pagination.total_pages - 4 + i;
                    else                                        p = pagination.page - 2 + i;
                    return (
                      <button
                        key={p}
                        onClick={() => goToPage(p)}
                        className={`w-9 h-9 rounded-xl text-sm transition-colors ${
                          pagination.page === p
                            ? "bg-red-600 text-white shadow-sm"
                            : "border border-gray-200 hover:bg-gray-50"
                        }`}
                      >{p}</button>
                    );
                  })}

                  <button
                    onClick={() => goToPage(pagination.page + 1)}
                    disabled={!pagination.has_next}
                    className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Delete Confirmation Modal ─────────────────────────────────── */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-7 h-7 text-red-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الحذف</h2>
                <p className="text-gray-600 text-sm">
                  هل أنت متأكد من حذف الطلب رقم <span className="font-bold text-red-600">#{deleteModal.order_id}</span>؟
                </p>
                <p className="text-xs text-red-500 mt-1">هذا الإجراء لا يمكن التراجع عنه</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 text-sm mb-5 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">العميل:</span>
                  <span className="font-medium">{deleteModal.customer_name || "زائر"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">المبلغ:</span>
                  <span className="font-medium">{fmt(deleteModal.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">الحالة:</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadge(deleteModal.delivery_status, deleteModal.paid_amount, deleteModal.due_amount, !!deleteModal.has_delivery).color}`}>
                    {getStatusBadge(deleteModal.delivery_status, deleteModal.paid_amount, deleteModal.due_amount, !!deleteModal.has_delivery).text}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteModal(null)}
                  className="flex-1 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 text-sm font-medium"
                >إلغاء</button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 text-sm font-medium"
                >حذف الطلب</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}