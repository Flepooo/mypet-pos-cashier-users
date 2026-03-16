import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag, PlusCircle, Clock, FileText,
  PackageSearch, UserCircle, TrendingUp, ArrowUpRight,
  LogIn, LogOut, RefreshCw,
} from 'lucide-react';

// ─── helpers ──────────────────────────────────────────────────────────────────
const API   = "https://backend.mypet-eg.com/api";
const tok   = () => localStorage.getItem("token") || sessionStorage.getItem("token");
const authH = () => ({ Authorization: `Bearer ${tok()}` });

const fmtTime = (dt) => {
  if (!dt) return null;
  try {
    return new Date(dt).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  } catch { return null; }
};

// ──────────────────────────────────────────────────────────────────────────────
const Home = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || '{}');
    } catch { return {}; }
  })();

  // Decode user_id from JWT if not in stored user object
  const userId = user?.user_id || user?.id || (() => {
    try { return JSON.parse(atob(tok().split('.')[1])).user_id; } catch { return null; }
  })();

  // ── attendance state ────────────────────────────────────────────────────────
  const [mySession,       setMySession]       = useState(null);   // active clock-in record
  const [clockInTime,     setClockInTime]      = useState(null);   // formatted string
  const [attendLoading,   setAttendLoading]    = useState(true);

  // ── orders state ────────────────────────────────────────────────────────────
  const [todayOrderCount, setTodayOrderCount] = useState(null);
  const [myOrderCount,    setMyOrderCount]    = useState(null);
  const [recentOrders,    setRecentOrders]    = useState([]);
  const [ordersLoading,   setOrdersLoading]   = useState(true);

  // ── fetch on mount ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (location.pathname === '/') {
      fetchAttendance();
      fetchOrders();
    }
  }, [location.pathname]);

  // ── attendance fetch ────────────────────────────────────────────────────────
  async function fetchAttendance() {
    try {
      setAttendLoading(true);
      const r = await fetch(`${API}/attendance/today`, { headers: authH() });
      if (!r.ok) return;
      const d = await r.json();
      const records = d.attendance || [];
      // Find the currently active session for this user
      const active = records.find(a => a.user_id === userId && !a.clock_out);
      // If no active session, check the most recent completed session today
      const latest = records
        .filter(a => a.user_id === userId)
        .sort((a, b) => new Date(b.clock_in) - new Date(a.clock_in))[0];

      setMySession(active || null);
      setClockInTime(active ? fmtTime(active.clock_in) : latest ? fmtTime(latest.clock_in) : null);
    } catch {}
    finally { setAttendLoading(false); }
  }

  // ── orders fetch ─────────────────────────────────────────────────────────────
  async function fetchOrders() {
    try {
      setOrdersLoading(true);

      // Today's orders (all)
      const today = new Date().toISOString().split('T')[0];
      const [todayRes, myRes] = await Promise.all([
        fetch(`${API}/orders?start_date=${today}&end_date=${today}&limit=5`, { headers: authH() }),
        fetch(`${API}/orders?created_by=${userId}&limit=5`, { headers: authH() }),
      ]);

      if (todayRes.ok) {
        const d = await todayRes.json();
        setTodayOrderCount(d.pagination?.total ?? (d.orders?.length || 0));
        setRecentOrders(d.orders?.slice(0, 3) || []);
      }
      if (myRes.ok) {
        const d = await myRes.json();
        setMyOrderCount(d.pagination?.total ?? (d.orders?.length || 0));
      }
    } catch {}
    finally { setOrdersLoading(false); }
  }

  // ── quick actions ────────────────────────────────────────────────────────────
  const navigationButtons = [
    { title: 'إنشاء طلب جديد',  icon: PlusCircle,   color: 'bg-gradient-to-br from-blue-600 to-blue-700',   onClick: () => navigate('/create') },
    { title: 'طلباتي',           icon: FileText,      color: 'bg-gradient-to-br from-green-600 to-green-700', onClick: () => navigate('/orders') },
    { title: 'مخزون المتجر',     icon: PackageSearch, color: 'bg-gradient-to-br from-purple-600 to-purple-700',onClick: () => navigate('/stock') },
    { title: 'تسجيل الحضور',    icon: Clock,         color: 'bg-gradient-to-br from-orange-600 to-orange-700',onClick: () => navigate('/attendance') },
    { title: 'ملفي الشخصي',     icon: UserCircle,    color: 'bg-gradient-to-br from-indigo-600 to-indigo-700',onClick: () => navigate('/profile') },
  ];

  // ── attendance card content ──────────────────────────────────────────────────
  const isClockedIn = !!mySession;
  const attendValue = attendLoading
    ? <RefreshCw className="w-5 h-5 animate-spin text-white/70" />
    : clockInTime || (isClockedIn ? fmtTime(mySession?.clock_in) : 'غير مسجل');

  // ── stat card loading placeholder ────────────────────────────────────────────
  const Dash = ({ loading }) => loading
    ? <span className="inline-block w-8 h-6 bg-white/20 rounded animate-pulse" />
    : <span>—</span>;

  // ──────────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">

      {location.pathname === '/' && (
        <>
          {/* ── Page Header ─────────────────────────────────────────────── */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              مرحباً بعودتك، {user.name || 'عزيزي'} 👋
            </h1>
            <p className="text-gray-500 mt-1">إليك نظرة سريعة على نشاطك اليوم</p>
          </div>

          {/* ── Stats Cards ─────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

            {/* Today's orders */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-1">طلبات اليوم</p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    {ordersLoading ? <RefreshCw className="w-5 h-5 animate-spin text-gray-400 inline" /> : (todayOrderCount ?? '—')}
                  </h3>
                  <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />نشط
                  </p>
                </div>
                <div className="bg-red-50 p-4 rounded-xl">
                  <ShoppingBag className="w-8 h-8 text-red-600" />
                </div>
              </div>
            </div>

            {/* Attendance — gradient card */}
            <div
              className={`rounded-2xl p-6 shadow-sm text-white cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md ${isClockedIn ? 'bg-gradient-to-br from-green-600 to-green-700' : 'bg-gradient-to-br from-red-600 to-red-700'}`}
              onClick={() => navigate('/attendance')}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm mb-1 ${isClockedIn ? 'text-green-100' : 'text-red-100'}`}>
                    {isClockedIn ? 'تم تسجيل الحضور' : 'وقت الحضور'}
                  </p>
                  <h3 className="text-2xl font-bold leading-tight">
                    {attendLoading
                      ? <RefreshCw className="w-5 h-5 animate-spin text-white/70 inline" />
                      : (clockInTime || (isClockedIn ? fmtTime(mySession?.clock_in) : 'لم يُسجل بعد'))}
                  </h3>
                  <p className={`text-sm mt-2 flex items-center gap-1 ${isClockedIn ? 'text-green-100' : 'text-red-100'}`}>
                    {isClockedIn
                      ? <><LogIn className="w-3.5 h-3.5" />حاضر الآن</>
                      : <><LogOut className="w-3.5 h-3.5" />اضغط للتسجيل</>}
                  </p>
                </div>
                <div className="bg-white/20 p-4 rounded-xl">
                  <Clock className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>

            {/* Active products — static placeholder */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-1">المنتجات النشطة</p>
                  <h3 className="text-3xl font-bold text-gray-900">—</h3>
                  <p className="text-green-600 text-sm mt-2 flex items-center gap-1">
                    <ArrowUpRight className="w-4 h-4" />متاح
                  </p>
                </div>
                <div className="bg-green-50 p-4 rounded-xl">
                  <PackageSearch className="w-8 h-8 text-green-600" />
                </div>
              </div>
            </div>

            {/* My orders count */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-1">طلباتي</p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    {ordersLoading ? <RefreshCw className="w-5 h-5 animate-spin text-gray-400 inline" /> : (myOrderCount ?? '—')}
                  </h3>
                  <p className="text-blue-600 text-sm mt-2 flex items-center gap-1">
                    <FileText className="w-4 h-4" />طلب شخصي
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-xl">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
              </div>
            </div>
          </div>

          {/* ── Quick Actions ────────────────────────────────────────────── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">إجراءات سريعة</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {navigationButtons.map((button, index) => (
                  <button
                    key={index}
                    onClick={button.onClick}
                    className={`${button.color} text-white rounded-2xl p-5 shadow-sm hover:shadow-lg hover:opacity-95 transition-all hover:-translate-y-0.5 text-right`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold">{button.title}</h3>
                      <div className="bg-white/20 p-2.5 rounded-xl flex-shrink-0 mr-3">
                        <button.icon className="w-5 h-5 text-white" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Recent Orders ────────────────────────────────────────────── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">آخر الطلبات</h2>
                <button
                  onClick={() => navigate('/orders')}
                  className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors"
                >
                  عرض الكل
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">رقم الطلب</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">العميل</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">المبلغ</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">التوقيت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ordersLoading ? (
                    // Skeleton rows
                    [1, 2, 3].map(i => (
                      <tr key={i} className="animate-pulse">
                        <td className="py-4 px-6"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gray-100 rounded-full" /><div className="h-4 w-16 bg-gray-100 rounded" /></div></td>
                        <td className="py-4 px-6"><div className="h-4 w-24 bg-gray-100 rounded" /></td>
                        <td className="py-4 px-6"><div className="h-4 w-20 bg-gray-100 rounded" /></td>
                        <td className="py-4 px-6"><div className="h-4 w-16 bg-gray-100 rounded" /></td>
                      </tr>
                    ))
                  ) : recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-gray-400 text-sm">
                        لا توجد طلبات اليوم
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => {
                      const createdAt = new Date(order.created_at);
                      const now = new Date();
                      const diffMins = Math.floor((now - createdAt) / 60000);
                      let sinceLabel;
                      if (diffMins < 1)       sinceLabel = 'الآن';
                      else if (diffMins < 60) sinceLabel = `منذ ${diffMins} دقيقة`;
                      else                    sinceLabel = `منذ ${Math.floor(diffMins / 60)} ساعة`;

                      return (
                        <tr
                          key={order.order_id}
                          className="hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => navigate(`/orders/${order.order_id}`)}
                        >
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                                <ShoppingBag className="w-5 h-5 text-red-700" />
                              </div>
                              <span className="font-bold text-gray-900">#{order.order_id}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-medium text-gray-900">{order.customer_name || 'زائر'}</span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-bold text-gray-900">
                              {new Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP', minimumFractionDigits: 0 }).format(order.total || 0)}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-sm text-gray-500">{sinceLabel}</span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Nested route content */}
      {location.pathname !== '/' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 min-h-[calc(100vh-120px)]">
          <Outlet />
        </div>
      )}
    </div>
  );
};

export default Home;