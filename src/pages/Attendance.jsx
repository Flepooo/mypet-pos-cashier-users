import React, { useState, useEffect } from "react";
import {
  Clock, LogIn, LogOut, Building, Calendar,
  Download, ChevronLeft, ChevronRight,
  RefreshCw, TrendingUp, User, Activity,
  Sun, Moon, ArrowUpRight,
} from "lucide-react";
import * as XLSX from "xlsx";

// ─── helpers ───────────────────────────────────────────────────────────────
const API  = "https://backend.mypet-eg.com/api";
const tok  = () => localStorage.getItem("token") || sessionStorage.getItem("token");
const hdr  = () => ({ Authorization: `Bearer ${tok()}` });
const jHdr = () => ({ "Content-Type": "application/json", ...hdr() });

const fmtTime = (dt) => {
  if (!dt) return "—";
  try { return new Date(dt).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }); } catch { return "—"; }
};
const fmtDateShort = (dt) => {
  if (!dt) return "—";
  try { return new Date(dt).toLocaleDateString("ar-EG", { year: "numeric", month: "numeric", day: "numeric" }); } catch { return "—"; }
};
const fmtHours = (h) => `${Number(h || 0).toFixed(1)} ساعة`;

const TimeIcon = ({ dt }) => {
  if (!dt) return <Clock className="w-4 h-4 text-gray-400" />;
  const h = new Date(dt).getHours();
  if (h < 17) return <Sun className="w-4 h-4 text-yellow-500" />;
  return <Moon className="w-4 h-4 text-blue-500" />;
};

// ══════════════════════════════════════════════════════════════════════════
export default function Attendance() {
  const [me,         setMe]         = useState(null);
  const [branches,   setBranches]   = useState([]);
  const [todayList,  setTodayList]  = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [summary,    setSummary]    = useState({ total_days: 0, total_hours: 0, avg_hours_per_day: 0 });

  const [loading,     setLoading]     = useState(false);
  const [clockBranch, setClockBranch] = useState("");

  const [filters, setFilters] = useState({ start_date: "", end_date: "" });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, total_pages: 1 });

  // ── boot ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    try {
      const payload = JSON.parse(atob(tok().split(".")[1]));
      setMe({ user_id: payload.user_id, name: payload.name, role: payload.role, branch_id: payload.branch_id });
    } catch {}
    fetchBranches();
  }, []);

  useEffect(() => {
    if (!me) return;
    fetchToday();
    fetchHistory();
    if (me.branch_id) setClockBranch(me.branch_id.toString());
  }, [me]);

  // re-fetch when page changes
  useEffect(() => {
    if (me) fetchHistory();
  }, [pagination.page]);

  // ── fetches ───────────────────────────────────────────────────────────────
  async function fetchBranches() {
    try {
      const r = await fetch(`${API}/branches`, { headers: hdr() });
      if (r.ok) setBranches(await r.json());
    } catch {}
  }

  async function fetchToday() {
    try {
      let url = `${API}/attendance/today`;
      if (me?.branch_id) url += `?branch_id=${me.branch_id}`;
      const r = await fetch(url, { headers: hdr() });
      if (r.ok) { const d = await r.json(); setTodayList(d.attendance || []); }
    } catch {}
  }

  async function fetchHistory() {
    if (!me?.user_id) return;
    try {
      setLoading(true);
      const p = new URLSearchParams({ page: pagination.page, limit: pagination.limit });
      if (filters.start_date) p.append("start_date", filters.start_date);
      if (filters.end_date)   p.append("end_date",   filters.end_date);
      const r = await fetch(`${API}/attendance/user/${me.user_id}?${p}`, { headers: hdr() });
      if (r.ok) {
        const d = await r.json();
        setAttendance(d.attendance || []);
        setPagination(prev => ({ ...prev, ...(d.pagination || {}) }));
        setSummary({
          total_days:        d.summary?.total_days        || 0,
          total_hours:       d.summary?.total_hours       || 0,
          avg_hours_per_day: d.summary?.avg_hours_per_day || 0,
        });
      }
    } catch {}
    finally { setLoading(false); }
  }

  // ── clock in / out ────────────────────────────────────────────────────────
  async function clockIn(e) {
    e.preventDefault();
    if (!clockBranch) { alert("الرجاء اختيار الفرع"); return; }
    try {
      setLoading(true);
      const r = await fetch(`${API}/attendance/clock-in`, {
        method: "POST", headers: jHdr(),
        body: JSON.stringify({ user_id: me.user_id, branch_id: parseInt(clockBranch) }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "فشل في تسجيل الحضور");
      await fetchToday();
      await fetchHistory();
    } catch (e) { alert(e.message); }
    finally { setLoading(false); }
  }

  async function clockOut() {
    const session = mySession;
    try {
      setLoading(true);
      const url = session?.attendance_id
        ? `${API}/attendance/clock-out/${session.attendance_id}`
        : `${API}/attendance/clock-out`;
      const r = await fetch(url, {
        method: "POST", headers: jHdr(),
        body: JSON.stringify({ user_id: me.user_id }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "فشل في تسجيل الانصراف");
      await fetchToday();
      await fetchHistory();
    } catch (e) { alert(e.message); }
    finally { setLoading(false); }
  }

  // ── computed ──────────────────────────────────────────────────────────────
  const mySession   = todayList.find(a => a.user_id === me?.user_id && !a.clock_out);
  const isClockedIn = !!mySession;

  // ── export ────────────────────────────────────────────────────────────────
  function exportToExcel() {
    const rows = attendance.map(r => ({
      "التاريخ":       fmtDateShort(r.date),
      "الفرع":         r.branch_name || "",
      "الحضور":        fmtTime(r.clock_in),
      "الانصراف":      fmtTime(r.clock_out),
      "ساعات العمل":   r.hours_worked || 0,
      "الحالة":        r.clock_out ? "منتهي" : "نشط",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "حضوري");
    XLSX.writeFile(wb, `حضوري_${new Date().toISOString().split("T")[0]}.xlsx`);
  }

  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div dir="rtl">

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">الحضور والانصراف</h1>
            <p className="text-gray-500 mt-1 text-sm">
              {new Date().toLocaleDateString("ar-EG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
          {isClockedIn && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-2xl text-sm font-medium self-start">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              مسجل الحضور منذ {fmtTime(mySession?.clock_in)}
            </div>
          )}
        </div>
      </div>

      {/* ── Stats row ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
        {/* Gradient: total days */}
        <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-4 md:p-6 shadow-sm text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-xs md:text-sm mb-1">أيام العمل</p>
              <h3 className="text-2xl md:text-3xl font-bold">{summary.total_days}</h3>
              <p className="text-red-100 text-xs mt-2">إجمالي</p>
            </div>
            <div className="bg-white/20 p-3 md:p-4 rounded-xl">
              <Calendar className="w-6 h-6 md:w-8 md:h-8" />
            </div>
          </div>
        </div>

        {/* Total hours */}
        <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs md:text-sm mb-1">إجمالي ساعات العمل</p>
              <h3 className="text-xl md:text-3xl font-bold text-gray-900">{fmtHours(summary.total_hours)}</h3>
              <p className="text-blue-600 text-xs mt-2 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5" />مجموع
              </p>
            </div>
            <div className="bg-blue-50 p-3 md:p-4 rounded-xl">
              <Clock className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Avg hours */}
        <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs md:text-sm mb-1">متوسط ساعات اليوم</p>
              <h3 className="text-xl md:text-3xl font-bold text-gray-900">{fmtHours(summary.avg_hours_per_day)}</h3>
              <p className="text-purple-600 text-xs mt-2 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />يومياً
              </p>
            </div>
            <div className="bg-purple-50 p-3 md:p-4 rounded-xl">
              <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Status */}
        <div className={`rounded-2xl p-4 md:p-6 shadow-sm border ${isClockedIn ? "bg-green-50 border-green-200" : "bg-white border-gray-100"}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs md:text-sm mb-1 ${isClockedIn ? "text-green-700" : "text-gray-500"}`}>الحالة الآن</p>
              <h3 className={`text-base md:text-xl font-bold ${isClockedIn ? "text-green-700" : "text-gray-900"}`}>
                {isClockedIn ? "حاضر" : "غير مسجل"}
              </h3>
              {isClockedIn && (
                <p className="text-green-600 text-xs mt-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  {mySession?.branch_name || ""}
                </p>
              )}
            </div>
            <div className={`p-3 md:p-4 rounded-xl ${isClockedIn ? "bg-green-100" : "bg-gray-100"}`}>
              <Activity className={`w-6 h-6 md:w-8 md:h-8 ${isClockedIn ? "text-green-600" : "text-gray-400"}`} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Clock card ──────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6 md:mb-8">
        <div className="p-4 md:p-6 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-base md:text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-red-600" />
            {isClockedIn ? "تسجيل الانصراف" : "تسجيل الحضور"}
          </h2>
        </div>

        <div className="p-4 md:p-6">
          {isClockedIn ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {/* Session info */}
              <div className="flex-1 bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">الفرع</span>
                  <span className="font-medium text-gray-900">{mySession?.branch_name || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">وقت الحضور</span>
                  <span className="font-medium text-gray-900">{fmtTime(mySession?.clock_in)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">ساعات حتى الآن</span>
                  <span className="font-medium text-gray-900">{fmtHours(mySession?.hours_worked)}</span>
                </div>
              </div>
              {/* Clock out button */}
              <button
                onClick={clockOut}
                disabled={loading}
                className="sm:w-48 py-3.5 bg-red-600 text-white rounded-xl hover:bg-red-700 font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
              >
                {loading
                  ? <RefreshCw className="w-5 h-5 animate-spin" />
                  : <LogOut className="w-5 h-5" />}
                تسجيل انصراف
              </button>
            </div>
          ) : (
            <form onSubmit={clockIn} className="flex flex-col sm:flex-row gap-3 sm:items-end">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">الفرع *</label>
                <select
                  required
                  value={clockBranch}
                  onChange={e => setClockBranch(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm bg-white"
                >
                  <option value="">— اختر الفرع —</option>
                  {branches.map(b => (
                    <option key={b.branch_id} value={b.branch_id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={loading || !clockBranch}
                className="sm:w-48 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
              >
                {loading
                  ? <RefreshCw className="w-5 h-5 animate-spin" />
                  : <LogIn className="w-5 h-5" />}
                تسجيل حضور
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ── My Attendance History ────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header + filters */}
        <div className="p-4 md:p-6 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="font-bold text-gray-900 text-base md:text-lg">سجل حضوري</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs md:text-sm text-gray-500">
                عرض {attendance.length} من {pagination.total}
              </span>
              {attendance.length > 0 && (
                <button
                  onClick={exportToExcel}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 text-sm shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4" />تصدير
                </button>
              )}
            </div>
          </div>

          {/* Date filters */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={filters.start_date}
              onChange={e => setFilters(f => ({ ...f, start_date: e.target.value }))}
              className="flex-1 min-w-[140px] p-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-red-400 transition-all"
            />
            <input
              type="date"
              value={filters.end_date}
              onChange={e => setFilters(f => ({ ...f, end_date: e.target.value }))}
              className="flex-1 min-w-[140px] p-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-red-400 transition-all"
            />
            <button
              onClick={() => { setPagination(p => ({ ...p, page: 1 })); fetchHistory(); }}
              className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 text-sm font-medium transition-colors shadow-sm"
            >
              بحث
            </button>
            <button
              onClick={() => { setFilters({ start_date: "", end_date: "" }); setPagination(p => ({ ...p, page: 1 })); setTimeout(fetchHistory, 0); }}
              className="px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm transition-colors"
            >
              إعادة ضبط
            </button>
          </div>
        </div>

        {/* Table content */}
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500 text-sm">جاري تحميل السجلات…</p>
          </div>
        ) : attendance.length === 0 ? (
          <div className="py-16 text-center">
            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-500 font-medium">لا توجد سجلات حضور</p>
            <p className="text-gray-400 text-sm mt-1">ابدأ بتسجيل حضورك اليوم</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {["التاريخ", "الفرع", "الحضور", "الانصراف", "ساعات العمل", "الحالة"].map(h => (
                      <th key={h} className="py-4 px-6 text-right text-xs font-semibold text-gray-600">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {attendance.map(rec => (
                    <tr key={rec.attendance_id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <Calendar className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          {fmtDateShort(rec.date)}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                          <Building className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          {rec.branch_name || "—"}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5">
                          <TimeIcon dt={rec.clock_in} />
                          <span className="font-semibold text-gray-900 text-sm">{fmtTime(rec.clock_in)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {rec.clock_out
                          ? <div className="flex items-center gap-1.5"><TimeIcon dt={rec.clock_out} /><span className="text-gray-700 text-sm">{fmtTime(rec.clock_out)}</span></div>
                          : <span className="text-gray-400 text-sm">—</span>}
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-bold text-gray-900 text-sm">
                          {rec.hours_worked ? `${Number(rec.hours_worked).toFixed(1)} س` : "—"}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        {rec.clock_out
                          ? <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">منتهي</span>
                          : <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1 w-fit"><Activity className="w-3 h-3" />نشط</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <div className="md:hidden divide-y divide-gray-100">
              {attendance.map(rec => (
                <div key={rec.attendance_id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-1.5">
                        <Calendar className="w-3 h-3" />
                        <span className="font-medium text-gray-800">{fmtDateShort(rec.date)}</span>
                        <Building className="w-3 h-3 mr-1" />
                        <span>{rec.branch_name || "—"}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <LogIn className="w-3.5 h-3.5 text-green-500" />
                          <span className="font-semibold text-gray-900">{fmtTime(rec.clock_in)}</span>
                        </div>
                        {rec.clock_out && (
                          <div className="flex items-center gap-1">
                            <LogOut className="w-3.5 h-3.5 text-red-400" />
                            <span className="text-gray-600">{fmtTime(rec.clock_out)}</span>
                          </div>
                        )}
                      </div>
                      {rec.hours_worked > 0 && (
                        <p className="text-xs text-gray-400 mt-1">{fmtHours(rec.hours_worked)}</p>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      {rec.clock_out
                        ? <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">منتهي</span>
                        : <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1"><Activity className="w-3 h-3" />نشط</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="flex items-center justify-between px-4 md:px-6 py-4 border-t border-gray-100">
                <span className="text-xs text-gray-500">
                  عرض {((pagination.page - 1) * pagination.limit) + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} من {pagination.total}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                    disabled={pagination.page === 1}
                    className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="text-sm px-2 text-gray-700">{pagination.page} / {pagination.total_pages}</span>
                  <button
                    onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                    disabled={pagination.page === pagination.total_pages}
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
    </div>
  );
}