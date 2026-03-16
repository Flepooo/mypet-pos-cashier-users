"use client";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  Search,
  Download,
  TrendingUp,
  Filter,
  Calendar,
  AlertCircle,
  RefreshCw,
  Building,
  X,
  Eye,
  ArrowLeft,
  BarChart3,
  PieChart,
  Clock,
  Receipt,
  FileText,
  Tag,
  Users,
  Home,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Info
} from "lucide-react";
import * as XLSX from 'xlsx';

export default function BranchExpenses() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expensesLoading, setExpensesLoading] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [branches, setBranches] = useState([]);

  // Modal states
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [showEditExpenseModal, setShowEditExpenseModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Selected items
  const [selectedExpense, setSelectedExpense] = useState(null);

  // Form states
  const [expenseForm, setExpenseForm] = useState({
    type: "out",
    amount: "",
    description: "",
    category: ""
  });

  const [editForm, setEditForm] = useState({
    type: "",
    amount: "",
    description: "",
    category: ""
  });

  // Filter states
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    category: "",
    start_date: "",
    end_date: "",
    sort: "created_at",
    order: "desc",
    page: 1,
    limit: 20
  });

  // Stats states
  const [stats, setStats] = useState(null);
  const [statsFilters, setStatsFilters] = useState({
    period: "this_month",
    group_by: "day"
  });

  // Report states
  const [reportFilters, setReportFilters] = useState({
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
    type: "",
    category: "",
    format: "json"
  });

  // Fetch data
  useEffect(() => {
    fetchBranchDetails();
    fetchAllBranches();
  }, [id]);

  useEffect(() => {
    if (branch) {
      fetchExpenses();
    }
  }, [branch, filters]);

  const fetchBranchDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(`https://backend.mypet-eg.com/api/branches/${id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          navigate("/branches");
          return;
        }
        throw new Error("فشل في تحميل بيانات الفرع");
      }

      const data = await response.json();
      setBranch(data);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل في تحميل بيانات الفرع");
      navigate("/branches");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllBranches = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/branches", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setBranches(data);
      }
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  };

  const fetchExpenses = async () => {
    try {
      setExpensesLoading(true);
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const params = new URLSearchParams();
      
      if (filters.type) params.append("type", filters.type);
      if (filters.category) params.append("category", filters.category);
      if (filters.start_date) params.append("start_date", filters.start_date);
      if (filters.end_date) params.append("end_date", filters.end_date);
      if (filters.sort) params.append("sort", filters.sort);
      if (filters.order) params.append("order", filters.order);
      if (filters.page) params.append("page", filters.page);
      if (filters.limit) params.append("limit", filters.limit);
      params.append("branch_id", id);

      const response = await fetch(`https://backend.mypet-eg.com/api/expenses?${params.toString()}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("فشل في تحميل المصروفات");
      }

      const data = await response.json();
      
      // Filter by search term if exists
      let filteredExpenses = data.expenses || [];
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filteredExpenses = filteredExpenses.filter(
          (expense) =>
            expense.description?.toLowerCase().includes(searchLower) ||
            expense.category?.toLowerCase().includes(searchLower) ||
            expense.created_by_name?.toLowerCase().includes(searchLower)
        );
      }

      setExpenses(filteredExpenses);
      setSummary(data.summary || null);
      setPagination(data.pagination || null);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل في تحميل المصروفات");
    } finally {
      setExpensesLoading(false);
    }
  };

  const fetchExpenseStats = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const params = new URLSearchParams();
      params.append("period", statsFilters.period);
      params.append("group_by", statsFilters.group_by);
      params.append("branch_id", id);

      const response = await fetch(`https://backend.mypet-eg.com/api/expenses/stats?${params.toString()}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
      alert("فشل في تحميل الإحصائيات");
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return "0.00";
    return (
      new Intl.NumberFormat("ar-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount) + " ج.م"
    );
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get expense type badge
  const getExpenseTypeBadge = (type) => {
    if (type === 'add') {
      return <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full flex items-center gap-1 w-fit">
        <TrendingUp className="w-3 h-3" />
        إضافة
      </span>;
    } else if (type === 'out') {
      return <span className="px-3 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full flex items-center gap-1 w-fit">
        <DollarSign className="w-3 h-3" />
        مصروف
      </span>;
    }
    return null;
  };

  // Get expense type color
  const getExpenseTypeColor = (type) => {
    if (type === 'add') return "text-green-600";
    if (type === 'out') return "text-red-600";
    return "text-gray-600";
  };

  // Handle add expense
  const handleAddExpense = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          branch_id: parseInt(id),
          type: expenseForm.type,
          amount: parseFloat(expenseForm.amount),
          description: expenseForm.description,
          category: expenseForm.category || null
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إضافة المصروف");
      }

      fetchExpenses();
      setShowAddExpenseModal(false);
      setExpenseForm({
        type: "out",
        amount: "",
        description: "",
        category: ""
      });
      alert("تم إضافة المصروف بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة المصروف");
    }
  };

  // Handle edit expense
  const handleEditExpense = async (e) => {
    e.preventDefault();

    if (!selectedExpense) return;

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(`https://backend.mypet-eg.com/api/expenses/${selectedExpense.expense_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: editForm.type || undefined,
          amount: editForm.amount ? parseFloat(editForm.amount) : undefined,
          description: editForm.description || undefined,
          category: editForm.category || undefined
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في تعديل المصروف");
      }

      fetchExpenses();
      setShowEditExpenseModal(false);
      setSelectedExpense(null);
      setEditForm({
        type: "",
        amount: "",
        description: "",
        category: ""
      });
      alert("تم تعديل المصروف بنجاح");
    } catch (error) {
      alert(error.message || "فشل في تعديل المصروف");
    }
  };

  // Handle delete expense
  const handleDeleteExpense = async () => {
    if (!selectedExpense) return;

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(`https://backend.mypet-eg.com/api/expenses/${selectedExpense.expense_id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف المصروف");
      }

      fetchExpenses();
      setShowDeleteModal(false);
      setSelectedExpense(null);
      alert("تم حذف المصروف بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف المصروف");
    }
  };

  // Generate report
  const handleGenerateReport = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const params = new URLSearchParams();
      params.append("start_date", reportFilters.start_date);
      params.append("end_date", reportFilters.end_date);
      params.append("branch_id", id);
      if (reportFilters.type) params.append("type", reportFilters.type);
      if (reportFilters.category) params.append("category", reportFilters.category);
      params.append("format", reportFilters.format);

      const response = await fetch(`https://backend.mypet-eg.com/api/expenses/report?${params.toString()}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("فشل في توليد التقرير");
      }

      if (reportFilters.format === "csv") {
        // CSV will be downloaded automatically
        alert("تم تحميل التقرير كملف CSV");
        setShowReportModal(false);
      } else {
        const data = await response.json();
        console.log("Report data:", data);
        alert("تم توليد التقرير بنجاح، البيانات متاحة في وحدة التحكم");
        setShowReportModal(false);
      }
    } catch (error) {
      alert(error.message || "فشل في توليد التقرير");
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    const excelData = expenses.map(expense => ({
      "التاريخ": formatDate(expense.created_at),
      "النوع": expense.type === 'add' ? 'إضافة' : 'مصروف',
      "المبلغ": expense.amount,
      "الفئة": expense.category || "غير مصنف",
      "الوصف": expense.description || "",
      "تم الإنشاء بواسطة": expense.created_by_name || "غير معروف",
      "الفرع": branch?.name || ""
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "مصروفات الفرع");
    XLSX.writeFile(wb, `مصروفات_الفرع_${branch?.name || id}.xlsx`);
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      search: "",
      type: "",
      category: "",
      start_date: "",
      end_date: "",
      sort: "created_at",
      order: "desc",
      page: 1,
      limit: 20
    });
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  // Load stats when modal opens
  useEffect(() => {
    if (showStatsModal) {
      fetchExpenseStats();
    }
  }, [showStatsModal, statsFilters]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">جاري تحميل بيانات الفرع...</p>
        </div>
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6" dir="rtl">
        <div className="text-center max-w-md">
          <AlertCircle className="w-20 h-20 text-gray-300 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-600 mb-4">
            الفرع غير موجود
          </h2>
          <p className="text-gray-500 mb-8">
            الفرع الذي تبحث عنه غير موجود أو تم حذفه
          </p>
          <Link
            to="/branches"
            className="bg-red-600 text-white px-8 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2 shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            العودة للفروع
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{branch.name}</h1>
            <p className="text-gray-500 mt-1">إدارة وتتبع مصروفات الفرع</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={exportToExcel}
              className="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-all"
            >
              <Download className="w-5 h-5" />
              تصدير Excel
            </button>
            <button
              onClick={() => setShowAddExpenseModal(true)}
              className="bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all"
            >
              <Plus className="w-5 h-5" />
              إضافة مصروف
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {/* Total Expenses */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 shadow-sm text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm mb-1">إجمالي المصروفات</p>
                <h3 className="text-3xl font-bold">{summary?.total_expenses || 0}</h3>
                <p className="text-red-100 text-sm mt-2">
                  {summary?.total_add?.toFixed(2) || 0} إضافة
                </p>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                <DollarSign className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>

          {/* Total Amount */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">القيمة الإجمالية</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {formatCurrency(summary?.total_amount || 0)}
                </h3>
                <p className="text-green-600 text-sm mt-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  صافي القيمة
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-xl">
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          {/* Total Add */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">إجمالي الإضافات</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {formatCurrency(summary?.total_add || 0)}
                </h3>
                <p className="text-green-600 text-sm mt-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  {((summary?.total_add / summary?.total_amount) * 100 || 0).toFixed(1)}%
                </p>
              </div>
              <div className="bg-blue-50 p-4 rounded-xl">
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Total Out */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">إجمالي المصروفات</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {formatCurrency(summary?.total_out || 0)}
                </h3>
                <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  {((summary?.total_out / summary?.total_amount) * 100 || 0).toFixed(1)}%
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-xl">
                <DollarSign className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">البحث</label>
              <div className="relative">
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  className="w-full pr-12 pl-4 py-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters({ ...filters, search: e.target.value })
                  }
                  placeholder="ابحث بالوصف أو الفئة"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">النوع</label>
              <select
                className="w-full p-3.5 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                value={filters.type}
                onChange={(e) =>
                  setFilters({ ...filters, type: e.target.value })
                }
              >
                <option value="">جميع الأنواع</option>
                <option value="add">إضافة</option>
                <option value="out">مصروف</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">من تاريخ</label>
              <input
                type="date"
                className="w-full p-3.5 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                value={filters.start_date}
                onChange={(e) =>
                  setFilters({ ...filters, start_date: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">إلى تاريخ</label>
              <input
                type="date"
                className="w-full p-3.5 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                value={filters.end_date}
                onChange={(e) =>
                  setFilters({ ...filters, end_date: e.target.value })
                }
              />
            </div>


            <div className="flex items-end gap-3">
              <button
                onClick={fetchExpenses}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-xl hover:bg-red-700 flex items-center justify-center gap-2 shadow-sm"
              >
                <RefreshCw className="w-5 h-5" />
                تحديث
              </button>
              <button
                onClick={resetFilters}
                className="px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
              >
                إعادة ضبط
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setShowStatsModal(true)}
            className="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-all"
          >
            <BarChart3 className="w-5 h-5" />
            الإحصائيات
          </button>
          <button
            onClick={() => setShowReportModal(true)}
            className="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-all"
          >
            <FileText className="w-5 h-5" />
            تقرير مصروفات
          </button>
        </div>
      </div>

      {/* Expenses List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">قائمة المصروفات</h2>
            <span className="text-sm text-gray-500">عدد النتائج: {pagination?.total || expenses.length}</span>
          </div>
        </div>

        {expensesLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل المصروفات...</p>
          </div>
        ) : expenses.length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا يوجد مصروفات</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإضافة مصروف جديد</p>
            <button
              onClick={() => setShowAddExpenseModal(true)}
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة أول مصروف
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">التاريخ</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">النوع</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">المبلغ</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الفئة</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الوصف</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">تم الإنشاء بواسطة</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">
                      الإجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {expenses.map((expense) => (
                    <tr
                      key={expense.expense_id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900">
                            {formatDate(expense.created_at)}
                          </div>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(expense.created_at).toLocaleTimeString('ar-EG')}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {getExpenseTypeBadge(expense.type)}
                      </td>
                      <td className="py-4 px-6">
                        <div className={`font-bold text-lg ${getExpenseTypeColor(expense.type)}`}>
                          {formatCurrency(expense.amount)}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {expense.category ? (
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {expense.category}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-sm">غير مصنف</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="max-w-xs">
                          <p className="text-gray-700 line-clamp-2">
                            {expense.description || "-"}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900">
                            {expense.created_by_name || "غير معروف"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {expense.created_by_email}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedExpense(expense);
                              setEditForm({
                                type: expense.type,
                                amount: expense.amount,
                                description: expense.description || "",
                                category: expense.category || ""
                              });
                              setShowEditExpenseModal(true);
                            }}
                            className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="تعديل المصروف"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedExpense(expense);
                              setShowDeleteModal(true);
                            }}
                            className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="حذف المصروف"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination && pagination.total_pages > 1 && (
              <div className="p-6 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    عرض {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} من {pagination.total}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={!pagination.has_prev}
                      className="px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      السابق
                    </button>
                    {Array.from({ length: Math.min(5, pagination.total_pages) }, (_, i) => {
                      let pageNum;
                      if (pagination.total_pages <= 5) {
                        pageNum = i + 1;
                      } else if (pagination.page <= 3) {
                        pageNum = i + 1;
                      } else if (pagination.page >= pagination.total_pages - 2) {
                        pageNum = pagination.total_pages - 4 + i;
                      } else {
                        pageNum = pagination.page - 2 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-4 py-2 rounded-xl transition-colors ${
                            pagination.page === pageNum
                              ? "bg-red-600 text-white"
                              : "border border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={!pagination.has_next}
                      className="px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      التالي
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Expense Modal */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">إضافة مصروف جديد</h2>
                <button
                  onClick={() => setShowAddExpenseModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddExpense}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      النوع *
                    </label>
                    <div className="flex gap-4">
                      <label className="flex-1">
                        <input
                          type="radio"
                          className="sr-only peer"
                          value="out"
                          checked={expenseForm.type === "out"}
                          onChange={(e) => setExpenseForm({ ...expenseForm, type: e.target.value })}
                        />
                        <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-red-500 peer-checked:bg-red-50 text-center cursor-pointer transition-all">
                          <DollarSign className="w-8 h-8 text-red-600 mx-auto mb-2" />
                          <div className="font-medium text-gray-900">مصروف</div>
                          <div className="text-sm text-gray-500">خروج أموال</div>
                        </div>
                      </label>
                      <label className="flex-1">
                        <input
                          type="radio"
                          className="sr-only peer"
                          value="add"
                          checked={expenseForm.type === "add"}
                          onChange={(e) => setExpenseForm({ ...expenseForm, type: e.target.value })}
                        />
                        <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-green-500 peer-checked:bg-green-50 text-center cursor-pointer transition-all">
                          <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                          <div className="font-medium text-gray-900">إضافة</div>
                          <div className="text-sm text-gray-500">إضافة أموال</div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      المبلغ *
                    </label>
                    <input
                      type="number"
                      required
                      min="0.01"
                      step="0.01"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                      placeholder="أدخل المبلغ"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الفئة (اختياري)
                    </label>
                    <input
                      type="text"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={expenseForm.category}
                      onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                      placeholder="أدخل الفئة"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الوصف (اختياري)
                    </label>
                    <textarea
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      rows="3"
                      value={expenseForm.description}
                      onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                      placeholder="أدخل وصف المصروف"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAddExpenseModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    حفظ المصروف
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Expense Modal */}
      {showEditExpenseModal && selectedExpense && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">تعديل المصروف</h2>
                <button
                  onClick={() => setShowEditExpenseModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEditExpense}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      النوع
                    </label>
                    <select
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={editForm.type}
                      onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                    >
                      <option value="">-- اختر النوع --</option>
                      <option value="add">إضافة</option>
                      <option value="out">مصروف</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      المبلغ
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={editForm.amount}
                      onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                      placeholder="أدخل المبلغ الجديد"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الفئة
                    </label>
                    <input
                      type="text"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                      placeholder="أدخل الفئة"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الوصف
                    </label>
                    <textarea
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      rows="3"
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      placeholder="أدخل الوصف الجديد"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowEditExpenseModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    حفظ التعديلات
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {showStatsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">إحصائيات المصروفات</h2>
                <button
                  onClick={() => setShowStatsModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stats Filters */}
              <div className="bg-gray-50 p-4 rounded-xl mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الفترة
                    </label>
                    <select
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={statsFilters.period}
                      onChange={(e) => setStatsFilters({ ...statsFilters, period: e.target.value })}
                    >
                      <option value="today">اليوم</option>
                      <option value="yesterday">أمس</option>
                      <option value="this_week">هذا الأسبوع</option>
                      <option value="last_week">الأسبوع الماضي</option>
                      <option value="this_month">هذا الشهر</option>
                      <option value="last_month">الشهر الماضي</option>
                      <option value="this_year">هذه السنة</option>
                      <option value="last_year">السنة الماضية</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      التجميع حسب
                    </label>
                    <select
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={statsFilters.group_by}
                      onChange={(e) => setStatsFilters({ ...statsFilters, group_by: e.target.value })}
                    >
                      <option value="day">يوم</option>
                      <option value="week">أسبوع</option>
                      <option value="month">شهر</option>
                      <option value="year">سنة</option>
                      <option value="category">الفئة</option>
                      <option value="type">النوع</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={fetchExpenseStats}
                      className="w-full bg-red-600 text-white px-4 py-3 rounded-xl hover:bg-red-700 flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-5 h-5" />
                      تحديث الإحصائيات
                    </button>
                  </div>
                </div>
              </div>

              {/* Stats Display */}
              {stats ? (
                <div className="space-y-6">
                  {/* Overall Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl p-4 text-white">
                      <div className="text-sm mb-1">إجمالي المصروفات</div>
                      <div className="text-2xl font-bold">{stats.stats?.total_count || 0}</div>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="text-sm text-gray-500 mb-1">إجمالي الإضافات</div>
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(stats.stats?.total_add || 0)}
                      </div>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="text-sm text-gray-500 mb-1">إجمالي المصروفات</div>
                      <div className="text-2xl font-bold text-red-600">
                        {formatCurrency(stats.stats?.total_out || 0)}
                      </div>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="text-sm text-gray-500 mb-1">صافي القيمة</div>
                      <div className="text-2xl font-bold text-gray-900">
                        {formatCurrency(stats.stats?.net_amount || 0)}
                      </div>
                    </div>
                  </div>

                  {/* Breakdown */}
                  {stats.stats?.breakdown && stats.stats.breakdown.length > 0 && (
                    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                      <div className="p-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900">التفاصيل حسب {statsFilters.group_by}</h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">
                                {statsFilters.group_by === 'category' ? 'الفئة' : 
                                 statsFilters.group_by === 'type' ? 'النوع' :
                                 statsFilters.group_by === 'day' ? 'اليوم' :
                                 statsFilters.group_by === 'week' ? 'الأسبوع' :
                                 statsFilters.group_by === 'month' ? 'الشهر' : 'السنة'}
                              </th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">عدد المصروفات</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">إجمالي الإضافات</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">إجمالي المصروفات</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">المجموع</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {stats.stats.breakdown.map((item, index) => (
                              <tr key={index} className="hover:bg-gray-50">
                                <td className="py-3 px-4">{item.label}</td>
                                <td className="py-3 px-4">{item.count}</td>
                                <td className="py-3 px-4 text-green-600">{formatCurrency(item.total_add)}</td>
                                <td className="py-3 px-4 text-red-600">{formatCurrency(item.total_out)}</td>
                                <td className="py-3 px-4 font-bold">{formatCurrency(item.total_amount)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Top Expenses */}
                  {stats.stats?.top_expenses && stats.stats.top_expenses.length > 0 && (
                    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                      <div className="p-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900">أكبر المصروفات</h3>
                      </div>
                      <div className="divide-y divide-gray-100">
                        {stats.stats.top_expenses.map((expense, index) => (
                          <div key={index} className="p-4 hover:bg-gray-50 flex items-center justify-between">
                            <div>
                              <div className="font-medium text-gray-900">{expense.description || "بدون وصف"}</div>
                              <div className="text-sm text-gray-500">
                                {formatDate(expense.created_at)} • {expense.created_by_name}
                              </div>
                            </div>
                            <div className={`font-bold text-lg ${getExpenseTypeColor(expense.type)}`}>
                              {formatCurrency(expense.amount)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
                  <p className="mt-4 text-gray-600">جاري تحميل الإحصائيات...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">تقرير المصروفات</h2>
                <button
                  onClick={() => setShowReportModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleGenerateReport(); }}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      من تاريخ *
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={reportFilters.start_date}
                      onChange={(e) => setReportFilters({ ...reportFilters, start_date: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      إلى تاريخ *
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={reportFilters.end_date}
                      onChange={(e) => setReportFilters({ ...reportFilters, end_date: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      النوع
                    </label>
                    <select
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={reportFilters.type}
                      onChange={(e) => setReportFilters({ ...reportFilters, type: e.target.value })}
                    >
                      <option value="">جميع الأنواع</option>
                      <option value="add">إضافة</option>
                      <option value="out">مصروف</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الفئة
                    </label>
                    <input
                      type="text"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={reportFilters.category}
                      onChange={(e) => setReportFilters({ ...reportFilters, category: e.target.value })}
                      placeholder="أدخل الفئة"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      التنسيق
                    </label>
                    <div className="flex gap-4">
                      <label className="flex-1">
                        <input
                          type="radio"
                          className="sr-only peer"
                          value="json"
                          checked={reportFilters.format === "json"}
                          onChange={(e) => setReportFilters({ ...reportFilters, format: e.target.value })}
                        />
                        <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-red-500 peer-checked:bg-red-50 text-center cursor-pointer transition-all">
                          <FileText className="w-8 h-8 text-red-600 mx-auto mb-2" />
                          <div className="font-medium text-gray-900">JSON</div>
                          <div className="text-sm text-gray-500">عرض في المتصفح</div>
                        </div>
                      </label>
                      <label className="flex-1">
                        <input
                          type="radio"
                          className="sr-only peer"
                          value="csv"
                          checked={reportFilters.format === "csv"}
                          onChange={(e) => setReportFilters({ ...reportFilters, format: e.target.value })}
                        />
                        <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-red-500 peer-checked:bg-red-50 text-center cursor-pointer transition-all">
                          <Download className="w-8 h-8 text-red-600 mx-auto mb-2" />
                          <div className="font-medium text-gray-900">CSV</div>
                          <div className="text-sm text-gray-500">تحميل ملف</div>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    توليد التقرير
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedExpense && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف هذا المصروف؟
                  <br />
                  <span className="text-sm text-red-600 font-medium">المبلغ: {formatCurrency(selectedExpense.amount)}</span>
                </p>
                {selectedExpense.description && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">"{selectedExpense.description}"</p>
                  </div>
                )}
              </div>

              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleDeleteExpense}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                >
                  حذف المصروف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}