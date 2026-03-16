"use client";
import React, { useState, useEffect } from "react";
import { 
  Search, Filter, Eye, Edit2, Trash2, Download, Calendar, 
  User, Building, Package, DollarSign, Truck, CreditCard, 
  Clock, CheckCircle, XCircle, AlertCircle, ChevronLeft, 
  ChevronRight, Plus, BarChart, RefreshCw, X, Phone, MapPin,
  ShoppingBag, FileText, Home, Mail, Printer, Share2, Copy,
  Check, ArrowLeft, Truck as TruckIcon, CreditCard as CreditCardIcon,
  Package as PackageIcon, User as UserIcon, Building as BuildingIcon,
  Hash, Percent, Layers, TrendingUp, ArrowUpRight, ArrowDownRight,
  ExternalLink, MoreVertical, Heart, Star, Tag, ShoppingCart,
  PhoneCall, Globe, MessageSquare, Store, Truck as DeliveryTruck,
  Box, AlertTriangle, Smile, Frown, Meh, Map, Navigation, Target,
  Users, Award, Timer, Shield, Zap, Activity, ArrowRight, 
  ShieldCheck, CheckSquare, Square, UserCheck, UserX,
  Mail as MailIcon, Smartphone, Home as HomeIcon, Navigation2,
  RotateCcw, Undo, RefreshCw as RefreshCwIcon, ArrowUpCircle,
  ArrowDownCircle, TrendingDown, Percent as PercentIcon,
  Calculator, Receipt, Wallet, Banknote, Coins, CreditCard as CardIcon,
  Gift, Tag as TagIcon, ArrowLeftRight, BarChart3,
  PieChart, LineChart, Activity as ActivityIcon, DollarSign as DollarIcon,
  AlertOctagon, Info, HelpCircle, FileCheck, FileX, FileText as FileTextIcon
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import * as XLSX from 'xlsx';

export default function Refunds() {
  const [refunds, setRefunds] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [showRefundDetails, setShowRefundDetails] = useState(false);
  const [refundDetails, setRefundDetails] = useState(null);
  const [refundDetailsLoading, setRefundDetailsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [orderSearchResults, setOrderSearchResults] = useState([]);
  const [orderSearchLoading, setOrderSearchLoading] = useState(false);
  
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    total_pages: 1,
    has_next: false,
    has_prev: false
  });

  const [filters, setFilters] = useState({
    status: "all",
    refund_type: "all",
    branch_id: "all",
    startDate: "",
    endDate: ""
  });

  const [createForm, setCreateForm] = useState({
    order_id: "",
    refund_type: "full_order",
    amount: "",
    reason: "",
    reason_details: "",
    items: [{ order_item_id: "", quantity: "", refund_amount: "", reason: "" }]
  });

  const navigate = useNavigate();

  // Status options based on your database
  const statusOptions = [
    { value: "all", label: "جميع الحالات", color: "gray", icon: Layers },
    { value: "pending", label: "قيد الانتظار", color: "yellow", icon: Clock },
    { value: "approved", label: "تم الموافقة", color: "green", icon: CheckCircle },
    { value: "completed", label: "مكتمل", color: "blue", icon: FileCheck },
    { value: "rejected", label: "مرفوض", color: "red", icon: FileX }
  ];

  const refundTypeOptions = [
    { value: "all", label: "جميع الأنواع", icon: Layers },
    { value: "full_order", label: "رد كامل للطلب", icon: RefreshCw },
    { value: "partial_items", label: "رد جزئي للمنتجات", icon: Package },
    { value: "partial_amount", label: "رد مبلغ جزئي", icon: DollarSign }
  ];

  // Fetch refunds
  const fetchRefunds = async (page = 1) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      let url = `https://backend.mypet-eg.com/api/refunds?page=${page}&limit=${pagination.limit}`;
      
      // Add filters
      if (searchTerm) {
        url += `&search=${searchTerm}`;
      }
      if (filters.status !== 'all') {
        url += `&status=${filters.status}`;
      }
      if (filters.refund_type !== 'all') {
        url += `&refund_type=${filters.refund_type}`;
      }
      if (filters.branch_id !== 'all') {
        url += `&branch_id=${filters.branch_id}`;
      }
      if (filters.startDate) {
        url += `&start_date=${filters.startDate}`;
      }
      if (filters.endDate) {
        url += `&end_date=${filters.endDate}`;
      }
      
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`فشل في تحميل عمليات الرد (${response.status})`);
      }
      
      const data = await response.json();
      setRefunds(data.refunds || []);
      setSummary(data.summary || {});
      setPagination(data.pagination || {
        page: 1,
        limit: 20,
        total: 0,
        total_pages: 1,
        has_next: false,
        has_prev: false
      });
    } catch (error) {
      console.error("Error:", error);
      alert(error.message || "فشل في تحميل عمليات الرد");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefunds(pagination.page);
  }, [pagination.page]);

  // Fetch refund details
  const fetchRefundDetails = async (refundId) => {
    try {
      setRefundDetailsLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/refunds/${refundId}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`فشل في تحميل تفاصيل الرد (${response.status})`);
      }
      
      const data = await response.json();
      setRefundDetails(data);
      setShowRefundDetails(true);
    } catch (error) {
      console.error("Error:", error);
      alert(error.message || "فشل في تحميل تفاصيل الرد");
    } finally {
      setRefundDetailsLoading(false);
    }
  };

  // Search for order
  const searchOrder = async (orderId) => {
    try {
      setOrderSearchLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/refunds/order/${orderId}/summary`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        setOrderSearchResults([]);
        return;
      }
      
      const data = await response.json();
      setOrderSearchResults([data]);
    } catch (error) {
      console.error("Error searching order:", error);
      setOrderSearchResults([]);
    } finally {
      setOrderSearchLoading(false);
    }
  };

  // Apply filters
  const applyFilters = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchRefunds(1);
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      status: "all",
      refund_type: "all",
      branch_id: "all",
      startDate: "",
      endDate: ""
    });
    setSearchTerm("");
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchRefunds(1);
  };

  // Create refund
  const handleCreateRefund = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const formData = {
        order_id: createForm.order_id,
        refund_type: createForm.refund_type,
        reason: createForm.reason,
        reason_details: createForm.reason_details
      };

      if (createForm.refund_type === 'partial_amount') {
        formData.amount = parseFloat(createForm.amount);
      } else if (createForm.refund_type === 'partial_items') {
        formData.items = createForm.items
          .filter(item => item.order_item_id && item.quantity && item.refund_amount)
          .map(item => ({
            order_item_id: item.order_item_id,
            quantity: parseInt(item.quantity),
            refund_amount: parseFloat(item.refund_amount),
            reason: item.reason || createForm.reason
          }));
      } else if (createForm.refund_type === 'full_order') {
        formData.amount = parseFloat(createForm.amount) || null;
      }

      const response = await fetch(`https://backend.mypet-eg.com/api/refunds`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إنشاء عملية الرد");
      }

      const data = await response.json();
      fetchRefunds(pagination.page);
      setShowCreateModal(false);
      resetCreateForm();
      alert("تم إنشاء عملية الرد بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إنشاء عملية الرد");
    }
  };

  // Approve refund
  const handleApproveRefund = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/refunds/${selectedRefund.refund_id}/approve`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ restore_stock: true })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في الموافقة على الرد");
      }

      fetchRefunds(pagination.page);
      setShowApproveModal(false);
      setSelectedRefund(null);
      alert("تمت الموافقة على الرد بنجاح");
    } catch (error) {
      alert(error.message || "فشل في الموافقة على الرد");
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format date time
  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return "0.00 ج.م";
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 2
    }).format(parseFloat(amount));
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const statusMap = {
      'pending': { 
        text: 'قيد الانتظار', 
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        icon: Clock,
        bgColor: 'bg-yellow-50'
      },
      'approved': { 
        text: 'تم الموافقة', 
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: CheckCircle,
        bgColor: 'bg-green-50'
      },
      'completed': { 
        text: 'مكتمل', 
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: FileCheck,
        bgColor: 'bg-blue-50'
      },
      'rejected': { 
        text: 'مرفوض', 
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: FileX,
        bgColor: 'bg-red-50'
      }
    };
    
    return statusMap[status] || { 
      text: status, 
      color: 'bg-gray-100 text-gray-800 border-gray-200',
      icon: AlertCircle,
      bgColor: 'bg-gray-50'
    };
  };

  // Get refund type info
  const getRefundTypeInfo = (type) => {
    const typeMap = {
      'full_order': { 
        label: 'رد كامل', 
        icon: RefreshCw, 
        color: 'bg-red-100 text-red-800 border-red-200',
        description: 'رد المبلغ الكامل للطلب'
      },
      'partial_items': { 
        label: 'رد جزئي للمنتجات', 
        icon: Package, 
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        description: 'رد منتجات محددة من الطلب'
      },
      'partial_amount': { 
        label: 'رد مبلغ جزئي', 
        icon: DollarSign, 
        color: 'bg-green-100 text-green-800 border-green-200',
        description: 'رد مبلغ محدد من الطلب'
      }
    };
    
    return typeMap[type] || { 
      label: type, 
      icon: AlertCircle, 
      color: 'bg-gray-100 text-gray-800 border-gray-200',
      description: 'نوع الرد'
    };
  };

  // Calculate status breakdown
  const calculateStatusBreakdown = () => {
    if (!summary.by_status) return [];
    
    return Object.entries(summary.by_status).map(([status, count]) => ({
      status,
      count,
      percentage: Math.round((count / summary.total_refunds) * 100),
      ...getStatusBadge(status)
    }));
  };

  // Calculate type breakdown
  const calculateTypeBreakdown = () => {
    if (!summary.by_type) return [];
    
    return Object.entries(summary.by_type).map(([type, count]) => ({
      type,
      count,
      percentage: Math.round((count / summary.total_refunds) * 100),
      ...getRefundTypeInfo(type)
    }));
  };

  // Export to Excel
  const exportToExcel = () => {
    const excelData = refunds.map(refund => {
      const typeInfo = getRefundTypeInfo(refund.refund_type);
      const statusInfo = getStatusBadge(refund.status);
      
      return {
        "رقم الرد": refund.refund_id,
        "رقم الطلب": refund.order_id,
        "اسم العميل": refund.customer_name,
        "هاتف العميل": refund.customer_phone,
        "اسم الفرع": refund.branch_name,
        "نوع الرد": typeInfo.label,
        "حالة الرد": statusInfo.text,
        "مبلغ الرد": formatCurrency(refund.amount),
        "قيمة الطلب": formatCurrency(refund.order_total),
        "نسبة الرد": `${((refund.amount / refund.order_total) * 100).toFixed(2)}%`,
        "السبب": refund.reason,
        "تم الإنشاء بواسطة": refund.created_by_name,
        "تاريخ الإنشاء": formatDateTime(refund.created_at),
        "آخر تحديث": refund.updated_at ? formatDateTime(refund.updated_at) : "-"
      };
    });

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "عمليات الرد");
    XLSX.writeFile(wb, "عمليات_الرد.xlsx");
  };

  // Copy to clipboard
  const copyToClipboard = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  // Open refund details
  const openRefundDetails = async (refund) => {
    setSelectedRefund(refund);
    await fetchRefundDetails(refund.refund_id);
  };

  // Close refund details
  const closeRefundDetails = () => {
    setShowRefundDetails(false);
    setRefundDetails(null);
  };

  // Reset create form
  const resetCreateForm = () => {
    setCreateForm({
      order_id: "",
      refund_type: "full_order",
      amount: "",
      reason: "",
      reason_details: "",
      items: [{ order_item_id: "", quantity: "", refund_amount: "", reason: "" }]
    });
    setOrderSearchResults([]);
  };

  // Add item to create form
  const addItemField = () => {
    setCreateForm({
      ...createForm,
      items: [...createForm.items, { order_item_id: "", quantity: "", refund_amount: "", reason: "" }]
    });
  };

  // Remove item from create form
  const removeItemField = (index) => {
    const newItems = [...createForm.items];
    newItems.splice(index, 1);
    setCreateForm({
      ...createForm,
      items: newItems
    });
  };

  // Update item field
  const updateItemField = (index, field, value) => {
    const newItems = [...createForm.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setCreateForm({
      ...createForm,
      items: newItems
    });
  };

  // Handle order search
  useEffect(() => {
    if (createForm.order_id && createForm.order_id.length >= 2) {
      const timer = setTimeout(() => {
        searchOrder(createForm.order_id);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setOrderSearchResults([]);
    }
  }, [createForm.order_id]);

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">إدارة عمليات الرد</h1>
            <p className="text-gray-500 mt-1">عرض وإدارة جميع عمليات رد المبالغ والمنتجات</p>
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
              onClick={() => setShowCreateModal(true)}
              className="bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all"
            >
              <RotateCcw className="w-5 h-5" />
              إنشاء رد جديد
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="ابحث برقم الرد أو رقم الطلب أو اسم العميل..."
                className="w-full pr-12 pl-4 py-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 flex items-center gap-2 font-medium transition-all"
            >
              <Filter className="w-5 h-5" />
              فلتر
              {Object.values(filters).some(value => value !== "all" && value !== "") && (
                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 p-6 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">حالة الرد</label>
                  <select
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all bg-white"
                    value={filters.status}
                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                  >
                    {statusOptions.map(option => {
                      const Icon = option.icon;
                      return (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Refund Type Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">نوع الرد</label>
                  <select
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all bg-white"
                    value={filters.refund_type}
                    onChange={(e) => setFilters({...filters, refund_type: e.target.value})}
                  >
                    {refundTypeOptions.map(option => {
                      const Icon = option.icon;
                      return (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Date Range */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">من تاريخ</label>
                  <input
                    type="date"
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                    value={filters.startDate}
                    onChange={(e) => setFilters({...filters, startDate: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">إلى تاريخ</label>
                  <input
                    type="date"
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                    value={filters.endDate}
                    onChange={(e) => setFilters({...filters, endDate: e.target.value})}
                  />
                </div>
              </div>

              {/* Filter Actions */}
              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={resetFilters}
                  className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  إعادة ضبط
                </button>
                <button
                  onClick={applyFilters}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                >
                  تطبيق الفلتر
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Refunds */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">إجمالي عمليات الرد</p>
                <h3 className="text-3xl font-bold text-gray-900">{summary.total_refunds || 0}</h3>
                <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  نشط
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-xl">
                <RotateCcw className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>

          {/* Total Amount */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 shadow-sm text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm mb-1">إجمالي مبالغ الرد</p>
                <h3 className="text-3xl font-bold">
                  {formatCurrency(summary.total_amount)}
                </h3>
                <p className="text-red-100 text-sm mt-2">مبلغ الرد الإجمالي</p>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                <DollarSign className="w-8 h-8" />
              </div>
            </div>
          </div>

          {/* Pending Refunds */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">ردود قيد الانتظار</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {summary.by_status && summary.by_status.pending ? summary.by_status.pending : 0}
                </h3>
                <p className="text-yellow-600 text-sm mt-2 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  تحتاج للمراجعة
                </p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-xl">
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
            </div>
          </div>

          {/* Average Refund */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">متوسط مبلغ الرد</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {summary.total_refunds && summary.total_amount ? 
                    formatCurrency(summary.total_amount / summary.total_refunds) : 
                    formatCurrency(0)}
                </h3>
                <p className="text-blue-600 text-sm mt-2 flex items-center gap-1">
                  <Calculator className="w-4 h-4" />
                  متوسط القيمة
                </p>
              </div>
              <div className="bg-blue-50 p-4 rounded-xl">
                <Calculator className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Status Breakdown */}
        {summary.by_status && Object.keys(summary.by_status).length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <BarChart className="w-5 h-5 text-red-600" />
                حالات الرد
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {calculateStatusBreakdown().map((status) => {
                const Icon = status.icon;
                return (
                  <div key={status.status} className="text-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-lg flex items-center justify-center ${status.bgColor}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{status.count}</div>
                    <div className="text-sm font-medium text-gray-700">{status.text}</div>
                    <div className="text-xs text-gray-500 mt-1">{status.percentage}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Type Breakdown */}
        {summary.by_type && Object.keys(summary.by_type).length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-red-600" />
                أنواع الرد
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {calculateTypeBreakdown().map((type) => {
                const Icon = type.icon;
                return (
                  <div key={type.type} className="text-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-lg flex items-center justify-center ${type.color.split(' ')[0]}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{type.count}</div>
                    <div className="text-sm font-medium text-gray-700">{type.label}</div>
                    <div className="text-xs text-gray-500 mt-1">{type.percentage}%</div>
                    <div className="text-xs text-gray-400 mt-2">{type.description}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Refunds Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">قائمة عمليات الرد</h2>
            <span className="text-sm text-gray-500">عرض {refunds.length} من أصل {pagination.total}</span>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل عمليات الرد...</p>
          </div>
        ) : refunds.length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <RotateCcw className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا يوجد عمليات رد</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإضافة أول عملية رد</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              إضافة أول رد
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">رقم الرد</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">العميل</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">نوع الرد</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">المبلغ</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">حالة الرد</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">تاريخ الإنشاء</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {refunds.map((refund) => {
                  const status = getStatusBadge(refund.status);
                  const type = getRefundTypeInfo(refund.refund_type);
                  const StatusIcon = status.icon;
                  const TypeIcon = type.icon;
                  const percentage = ((refund.amount / refund.order_total) * 100).toFixed(2);
                  
                  return (
                    <tr key={refund.refund_id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                            <Hash className="w-5 h-5 text-red-700" />
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">#{refund.refund_id}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              طلب #{refund.order_id}
                            </div>
                            {refund.branch_name && (
                              <div className="text-xs text-gray-400 mt-1">
                                <Building className="w-3 h-3 inline ml-1" />
                                {refund.branch_name}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{refund.customer_name || "زائر"}</div>
                            {refund.customer_phone && (
                              <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                <Phone className="w-3 h-3" />
                                {refund.customer_phone}
                              </div>
                            )}
                            <div className="text-xs text-gray-500 mt-1">
                              طلب: {formatCurrency(refund.order_total)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 ${type.color}`}>
                          <TypeIcon className="w-3 h-3" />
                          {type.label}
                        </div>
                        <div className="text-xs text-gray-500 mt-2">
                          {type.description}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <div className="font-bold text-red-600">{formatCurrency(refund.amount)}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            نسبة {percentage}% من الطلب
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                            <div 
                              className="bg-red-600 h-2 rounded-full" 
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 ${status.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {status.text}
                        </div>
                        {refund.reason && (
                          <div className="text-xs text-gray-500 mt-2 truncate max-w-xs">
                            {refund.reason}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          {formatDate(refund.created_at)}
                        </div>
                        {refund.created_by_name && (
                          <div className="text-xs text-gray-500 mt-1">
                            بواسطة: {refund.created_by_name}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openRefundDetails(refund)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="عرض التفاصيل"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {refund.status === 'pending' && (
                            <button
                              onClick={() => {
                                setSelectedRefund(refund);
                                setShowApproveModal(true);
                              }}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="الموافقة على الرد"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}
                          <Link
                            to={`/orders/${refund.order_id}`}
                            className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="عرض الطلب"
                          >
                            <ShoppingBag className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <div className="text-sm text-gray-600">
              عرض {((pagination.page - 1) * pagination.limit) + 1} إلى{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)} من{" "}
              {pagination.total} رد
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={!pagination.has_prev}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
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
                    onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                    className={`w-10 h-10 rounded-lg transition-colors ${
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
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={!pagination.has_next}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Refund Details Side Panel */}
      {showRefundDetails && (
        <div className="fixed inset-0 bg-black/50 z-50" onClick={closeRefundDetails}>
          <div 
            className="absolute left-0 top-0 bottom-0 w-full max-w-2xl bg-white shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {refundDetailsLoading ? (
              <div className="p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">جاري تحميل تفاصيل الرد...</p>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-100 p-6 z-10">
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={closeRefundDetails} 
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">تفاصيل الرد</h2>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-gray-500">رقم #{refundDetails.refund_id}</span>
                          <button
                            onClick={() => copyToClipboard(refundDetails.refund_id, `refund-${refundDetails.refund_id}`)}
                            className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50"
                            title="نسخ رقم الرد"
                          >
                            {copiedIndex === `refund-${refundDetails.refund_id}` ? (
                              <Check className="w-4 h-4 text-red-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="طباعة">
                        <Printer className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Refund Status & Type */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {(() => {
                        const status = getStatusBadge(refundDetails.status);
                        const StatusIcon = status.icon;
                        return (
                          <div className={`px-4 py-2.5 rounded-xl font-medium flex items-center gap-2 ${status.color}`}>
                            <StatusIcon className="w-5 h-5" />
                            {status.text}
                          </div>
                        );
                      })()}
                      
                      {(() => {
                        const type = getRefundTypeInfo(refundDetails.refund_type);
                        const TypeIcon = type.icon;
                        return (
                          <div className={`px-4 py-2.5 rounded-xl font-medium flex items-center gap-2 ${type.color}`}>
                            <TypeIcon className="w-5 h-5" />
                            {type.label}
                          </div>
                        );
                      })()}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/orders/${refundDetails.order_id}`}
                        className="px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-colors flex items-center gap-2"
                      >
                        <ShoppingBag className="w-5 h-5" />
                        عرض الطلب
                      </Link>
                    </div>
                  </div>
                </div>
                
                {/* Content */}
                <div className="p-6 space-y-8">
                  {/* Customer & Order Info */}
                  <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-6">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                        <UserIcon className="w-8 h-8 text-red-700" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                          {refundDetails.customer_name || "زائر"}
                        </h3>
                        {refundDetails.customer_phone && (
                          <div className="flex items-center gap-2 text-gray-600 mb-1">
                            <Phone className="w-4 h-4" />
                            <span className="font-medium">{refundDetails.customer_phone}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-4 mt-3">
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">طلب #{refundDetails.order_id}</span>
                          </div>
                          {refundDetails.branch_name && (
                            <div className="flex items-center gap-1 text-sm text-gray-600">
                              <BuildingIcon className="w-4 h-4" />
                              <span>{refundDetails.branch_name}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Order & Refund Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="bg-blue-100 p-2 rounded-lg">
                            <ShoppingBag className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 mb-1">قيمة الطلب</p>
                            <p className="font-bold text-xl text-gray-900">
                              {formatCurrency(refundDetails.order_total)}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="bg-red-100 p-2 rounded-lg">
                            <RotateCcw className="w-5 h-5 text-red-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 mb-1">مبلغ الرد</p>
                            <p className="font-bold text-xl text-red-600">
                              {formatCurrency(refundDetails.amount)}
                            </p>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          نسبة {((refundDetails.amount / refundDetails.order_total) * 100).toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Refund Items (for partial_items) */}
                  {refundDetails.refund_type === 'partial_items' && refundDetails.items && refundDetails.items.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                      <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <PackageIcon className="w-5 h-5 text-red-600" />
                        المنتجات المردودة ({refundDetails.items.length})
                      </h4>
                      
                      <div className="bg-gray-50 rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-100">
                              <tr>
                                <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">المنتج</th>
                                <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">الكمية</th>
                                <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">سعر الوحدة</th>
                                <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">مبلغ الرد</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {refundDetails.items.map((item, index) => (
                                <tr key={index} className="hover:bg-white transition-colors">
                                  <td className="py-3 px-6">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                        <Package className="w-5 h-5 text-blue-600" />
                                      </div>
                                      <div>
                                        <div className="font-medium text-gray-900">
                                          {item.product_name || "منتج"}
                                        </div>
                                        {item.sku && (
                                          <div className="text-xs text-gray-500">SKU: {item.sku}</div>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-6">
                                    <div className="text-gray-700 font-medium">
                                      {item.quantity} من {item.original_quantity}
                                    </div>
                                  </td>
                                  <td className="py-3 px-6">
                                    <div className="text-gray-700">
                                      {formatCurrency(item.original_price)}
                                    </div>
                                  </td>
                                  <td className="py-3 px-6">
                                    <div className="font-bold text-red-600">
                                      {formatCurrency(item.refund_amount)}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      {item.reason}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Refund Details */}
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="font-bold text-gray-800 mb-4">تفاصيل الرد</h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                        <span className="text-gray-600">نوع الرد</span>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getRefundTypeInfo(refundDetails.refund_type).color}`}>
                          {getRefundTypeInfo(refundDetails.refund_type).label}
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                        <span className="text-gray-600">حالة المخزون</span>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                          refundDetails.items && refundDetails.items.some(item => item.stock_returned) ?
                          'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {refundDetails.items && refundDetails.items.some(item => item.stock_returned) ?
                            'تم استعادة المخزون' : 'لم يتم استعادة المخزون'
                          }
                        </div>
                      </div>
                      
                      {refundDetails.reason && (
                        <div className="pb-3 border-b border-gray-100">
                          <div className="text-gray-600 mb-2">السبب</div>
                          <div className="font-medium text-gray-900">{refundDetails.reason}</div>
                        </div>
                      )}
                      
                      {refundDetails.reason_details && (
                        <div className="pb-3 border-b border-gray-100">
                          <div className="text-gray-600 mb-2">تفاصيل السبب</div>
                          <div className="text-gray-900">{refundDetails.reason_details}</div>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">تم الإنشاء بواسطة</span>
                        <span className="font-medium text-gray-900">{refundDetails.created_by_name || "نظام"}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Timeline */}
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="font-bold text-gray-800 mb-4">المسار الزمني</h4>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <FileTextIcon className="w-4 h-4 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">تم إنشاء الرد</p>
                          <p className="text-sm text-gray-500">{formatDateTime(refundDetails.created_at)}</p>
                          <p className="text-xs text-gray-400">بواسطة: {refundDetails.created_by_name || "نظام"}</p>
                        </div>
                      </div>
                      
                      {refundDetails.status === 'approved' && (
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">تمت الموافقة على الرد</p>
                            <p className="text-sm text-gray-500">
                              {refundDetails.updated_at ? formatDateTime(refundDetails.updated_at) : formatDateTime(refundDetails.created_at)}
                            </p>
                          </div>
                        </div>
                      )}
                      
                      {refundDetails.items && refundDetails.items.some(item => item.stock_returned) && (
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <Package className="w-4 h-4 text-purple-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">تم استعادة المخزون</p>
                            <p className="text-sm text-gray-500">
                              {refundDetails.items.length} منتج تمت استعادته إلى المخزون
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Create Refund Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">إنشاء رد جديد</h2>
                <button 
                  onClick={() => {
                    setShowCreateModal(false);
                    resetCreateForm();
                  }} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleCreateRefund}>
                <div className="space-y-6">
                  {/* Order Search */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      رقم الطلب *
                      <span className="text-xs text-gray-500 font-normal mr-2">(ابدأ بالكتابة للبحث)</span>
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={createForm.order_id}
                      onChange={(e) => setCreateForm({...createForm, order_id: e.target.value})}
                      placeholder="أدخل رقم الطلب للبحث..."
                    />
                    
                    {/* Order Search Results */}
                    {orderSearchLoading && (
                      <div className="mt-2 text-sm text-gray-500">جاري البحث...</div>
                    )}
                    
                    {orderSearchResults.length > 0 && (
                      <div className="mt-4 p-4 bg-green-50 rounded-xl border border-green-200">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-green-800">
                            تم العثور على الطلب #{orderSearchResults[0].order_id}
                          </div>
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="text-sm text-gray-700 mb-1">
                          العميل: {orderSearchResults[0].customer_name}
                        </div>
                        <div className="text-sm text-gray-700 mb-1">
                          القيمة الإجمالية: {formatCurrency(orderSearchResults[0].order_total)}
                        </div>
                        <div className="text-sm text-gray-700 mb-1">
                          المبلغ المدفوع: {formatCurrency(orderSearchResults[0].total_paid)}
                        </div>
                        <div className="text-sm font-medium text-red-600">
                          المبلغ المتاح للرد: {formatCurrency(orderSearchResults[0].available_for_refund)}
                        </div>
                      </div>
                    )}
                    
                    {createForm.order_id && createForm.order_id.length >= 2 && !orderSearchLoading && orderSearchResults.length === 0 && (
                      <div className="mt-4 p-4 bg-red-50 rounded-xl border border-red-200">
                        <div className="text-red-700">لم يتم العثور على طلب بهذا الرقم</div>
                      </div>
                    )}
                  </div>
                  
                  {/* Refund Type */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">نوع الرد *</label>
                    <div className="grid grid-cols-3 gap-3">
                      {refundTypeOptions.slice(1).map((option) => {
                        const Icon = option.icon;
                        const typeInfo = getRefundTypeInfo(option.value);
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setCreateForm({...createForm, refund_type: option.value})}
                            className={`p-4 rounded-xl border-2 transition-all ${
                              createForm.refund_type === option.value
                                ? 'border-red-600 bg-red-50'
                                : 'border-gray-200 hover:border-red-300 hover:bg-red-50'
                            }`}
                          >
                            <Icon className={`w-6 h-6 mb-2 mx-auto ${
                              createForm.refund_type === option.value ? 'text-red-600' : 'text-gray-400'
                            }`} />
                            <div className="text-sm font-medium text-gray-900">{option.label}</div>
                            <div className="text-xs text-gray-500 mt-1">{typeInfo.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  
                  {/* Amount for full_order or partial_amount */}
                  {(createForm.refund_type === 'full_order' || createForm.refund_type === 'partial_amount') && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        مبلغ الرد {createForm.refund_type === 'partial_amount' ? '*' : ''}
                        <span className="text-xs text-gray-500 font-normal mr-2">
                          {createForm.refund_type === 'full_order' ? '(اتركه فارغاً لرد المبلغ الكامل)' : ''}
                        </span>
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={createForm.amount}
                        onChange={(e) => setCreateForm({...createForm, amount: e.target.value})}
                        placeholder="أدخل مبلغ الرد"
                        required={createForm.refund_type === 'partial_amount'}
                      />
                    </div>
                  )}
                  
                  {/* Items for partial_items */}
                  {createForm.refund_type === 'partial_items' && (
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <label className="block text-sm font-semibold text-gray-700">المنتجات المردودة *</label>
                        <button
                          type="button"
                          onClick={addItemField}
                          className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                        >
                          <Plus className="w-4 h-4" />
                          إضافة منتج
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        {createForm.items.map((item, index) => (
                          <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <div className="flex justify-between items-center mb-3">
                              <div className="font-medium text-gray-900">منتج #{index + 1}</div>
                              {createForm.items.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeItemField(index)}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">معرف المنتج في الطلب</label>
                                <input
                                  type="text"
                                  required
                                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                                  value={item.order_item_id}
                                  onChange={(e) => updateItemField(index, 'order_item_id', e.target.value)}
                                  placeholder="order_item_id"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">الكمية المردودة</label>
                                <input
                                  type="number"
                                  required
                                  min="1"
                                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                                  value={item.quantity}
                                  onChange={(e) => updateItemField(index, 'quantity', e.target.value)}
                                  placeholder="الكمية"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">مبلغ الرد</label>
                                <input
                                  type="number"
                                  step="0.01"
                                  required
                                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                                  value={item.refund_amount}
                                  onChange={(e) => updateItemField(index, 'refund_amount', e.target.value)}
                                  placeholder="مبلغ الرد"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">سبب الرد (اختياري)</label>
                                <input
                                  type="text"
                                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                                  value={item.reason}
                                  onChange={(e) => updateItemField(index, 'reason', e.target.value)}
                                  placeholder="سبب الرد"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Reason */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">سبب الرد *</label>
                    <select
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all bg-white"
                      value={createForm.reason}
                      onChange={(e) => setCreateForm({...createForm, reason: e.target.value})}
                      required
                    >
                      <option value="">اختر سبب الرد</option>
                      <option value="عميل غير راضي">عميل غير راضي</option>
                      <option value="منتج تالف">منتج تالف</option>
                      <option value="خطأ في التسعير">خطأ في التسعير</option>
                      <option value="تأخير في التوصيل">تأخير في التوصيل</option>
                      <option value="خطأ في الطلب">خطأ في الطلب</option>
                      <option value="إرجاع منتج">إرجاع منتج</option>
                      <option value="أخرى">أخرى</option>
                    </select>
                  </div>
                  
                  {/* Reason Details */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">تفاصيل السبب (اختياري)</label>
                    <textarea
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all min-h-[100px]"
                      value={createForm.reason_details}
                      onChange={(e) => setCreateForm({...createForm, reason_details: e.target.value})}
                      placeholder="أدخل تفاصيل إضافية عن سبب الرد..."
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      resetCreateForm();
                    }}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    إنشاء الرد
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Approve Refund Modal */}
      {showApproveModal && selectedRefund && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">الموافقة على الرد</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من الموافقة على الرد رقم #{selectedRefund.refund_id}؟
                  <br />
                  <span className="text-sm text-green-600 font-medium">سيتم تحويل المبلغ للعميل</span>
                </p>
                <div className="mt-4 p-4 bg-gray-50 rounded-lg text-sm">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">العميل:</span>
                    <span className="font-medium">{selectedRefund.customer_name || "زائر"}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">مبلغ الرد:</span>
                    <span className="font-bold text-red-600">{formatCurrency(selectedRefund.amount)}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">نوع الرد:</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${getRefundTypeInfo(selectedRefund.refund_type).color}`}>
                      {getRefundTypeInfo(selectedRefund.refund_type).label}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">السبب:</span>
                    <span className="font-medium text-left max-w-[200px] truncate">{selectedRefund.reason}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setShowApproveModal(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleApproveRefund}
                  className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 font-medium transition-colors"
                >
                  الموافقة على الرد
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}