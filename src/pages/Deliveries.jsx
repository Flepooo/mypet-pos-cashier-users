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
  Mail as MailIcon, Smartphone, Home as HomeIcon, Navigation2
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import * as XLSX from 'xlsx';

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [showDeliveryDetails, setShowDeliveryDetails] = useState(false);
  const [deliveryDetails, setDeliveryDetails] = useState(null);
  const [deliveryDetailsLoading, setDeliveryDetailsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [deliveryStatuses, setDeliveryStatuses] = useState([]);
  
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    total_pages: 1,
    has_next: false,
    has_prev: false
  });

  const [filters, setFilters] = useState({
    status_id: "all",
    delivery_user_id: "all",
    branch_id: "all",
    startDate: "",
    endDate: ""
  });

  const navigate = useNavigate();

  // Status options based on your database
  const statusOptions = [
    { value: "all", label: "جميع الحالات", color: "gray", icon: Layers },
    { value: "1", label: "قيد الانتظار", color: "yellow", icon: Clock },
    { value: "2", label: "تم التعيين", color: "blue", icon: UserCheck },
    { value: "3", label: "تم الاستلام", color: "purple", icon: Package },
    { value: "4", label: "في الطريق", color: "indigo", icon: Truck },
    { value: "5", label: "تم التوصيل", color: "green", icon: CheckCircle },
    { value: "6", label: "فشل التوصيل", color: "red", icon: XCircle },
    { value: "7", label: "ملغي", color: "gray", icon: XCircle }
  ];

  const channelOptions = [
    { value: "all", label: "جميع القنوات", icon: Globe },
    { value: "branch", label: "الفرع", icon: Store },
    { value: "website", label: "الموقع", icon: Globe },
    { value: "instashop", label: "إنستاشوب", icon: ShoppingBag },
    { value: "talabat", label: "طلبات", icon: ShoppingCart }
  ];

  // Fetch deliveries
  const fetchDeliveries = async (page = 1) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      let url = `https://backend.mypet-eg.com/api/deliveries?page=${page}&limit=${pagination.limit}`;
      
      // Add filters
      if (searchTerm) {
        url += `&search=${searchTerm}`;
      }
      if (filters.status_id !== 'all') {
        url += `&status_id=${filters.status_id}`;
      }
      if (filters.delivery_user_id !== 'all') {
        url += `&delivery_user_id=${filters.delivery_user_id}`;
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
        throw new Error(`فشل في تحميل عمليات التوصيل (${response.status})`);
      }
      
      const data = await response.json();
      setDeliveries(data.deliveries || []);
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
      alert(error.message || "فشل في تحميل عمليات التوصيل");
    } finally {
      setLoading(false);
    }
  };

  // Fetch delivery persons
  const fetchDeliveryPersons = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/deliveries/persons", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في تحميل المندوبين");
      
      const data = await response.json();
      setDeliveryPersons(data.delivery_persons || []);
    } catch (error) {
      console.error("Error fetching delivery persons:", error);
    }
  };

  // Fetch delivery statuses
  const fetchDeliveryStatuses = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/deliveries/statuses", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في تحميل حالات التوصيل");
      
      const data = await response.json();
      setDeliveryStatuses(data.statuses || []);
    } catch (error) {
      console.error("Error fetching delivery statuses:", error);
    }
  };

  useEffect(() => {
    fetchDeliveries(pagination.page);
    fetchDeliveryPersons();
    fetchDeliveryStatuses();
  }, [pagination.page]);

  // Fetch delivery details
  const fetchDeliveryDetails = async (deliveryId) => {
    try {
      setDeliveryDetailsLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/deliveries/${deliveryId}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`فشل في تحميل تفاصيل التوصيل (${response.status})`);
      }
      
      const data = await response.json();
      setDeliveryDetails(data);
      setShowDeliveryDetails(true);
    } catch (error) {
      console.error("Error:", error);
      alert(error.message || "فشل في تحميل تفاصيل التوصيل");
    } finally {
      setDeliveryDetailsLoading(false);
    }
  };

  // Apply filters
  const applyFilters = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchDeliveries(1);
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      status_id: "all",
      delivery_user_id: "all",
      branch_id: "all",
      startDate: "",
      endDate: ""
    });
    setSearchTerm("");
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchDeliveries(1);
  };

  // Delete delivery
  const handleDeleteDelivery = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/deliveries/${selectedDelivery.delivery_id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف عملية التوصيل");
      }
      
      fetchDeliveries(pagination.page);
      setShowDeleteModal(false);
      setSelectedDelivery(null);
      alert("تم حذف عملية التوصيل بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف عملية التوصيل");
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
      'assigned': { 
        text: 'تم التعيين', 
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: UserCheck,
        bgColor: 'bg-blue-50'
      },
      'picked_up': { 
        text: 'تم الاستلام', 
        color: 'bg-purple-100 text-purple-800 border-purple-200',
        icon: Package,
        bgColor: 'bg-purple-50'
      },
      'on_the_way': { 
        text: 'في الطريق', 
        color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        icon: Truck,
        bgColor: 'bg-indigo-50'
      },
      'delivered': { 
        text: 'تم التوصيل', 
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: CheckCircle,
        bgColor: 'bg-green-50'
      },
      'failed': { 
        text: 'فشل التوصيل', 
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: XCircle,
        bgColor: 'bg-red-50'
      },
      'cancelled': { 
        text: 'ملغي', 
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        icon: XCircle,
        bgColor: 'bg-gray-50'
      }
    };
    
    return statusMap[status] || { 
      text: status, 
      color: 'bg-gray-100 text-gray-800 border-gray-200',
      icon: AlertCircle,
      bgColor: 'bg-gray-50'
    };
  };

  // Get channel info
  const getChannelInfo = (channel) => {
    const channelMap = {
      'branch': { label: 'الفرع', icon: Store, color: 'text-blue-600 bg-blue-50' },
      'website': { label: 'الموقع', icon: Globe, color: 'text-purple-600 bg-purple-50' },
      'instashop': { label: 'إنستاشوب', icon: ShoppingBag, color: 'text-pink-600 bg-pink-50' },
      'talabat': { label: 'طلبات', icon: ShoppingCart, color: 'text-orange-600 bg-orange-50' }
    };
    
    return channelMap[channel] || { label: channel, icon: ShoppingBag, color: 'text-gray-600 bg-gray-50' };
  };

  // Get delivery person info
  const getDeliveryPersonInfo = (deliveryPerson) => {
    if (!deliveryPerson) {
      return { name: 'غير معين', color: 'bg-gray-100 text-gray-600' };
    }
    
    const colors = [
      'bg-red-100 text-red-800',
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-yellow-100 text-yellow-800',
      'bg-pink-100 text-pink-800',
      'bg-indigo-100 text-indigo-800'
    ];
    
    const colorIndex = deliveryPerson.delivery_person_name ? 
      deliveryPerson.delivery_person_name.length % colors.length : 0;
    
    return {
      name: deliveryPerson.delivery_person_name || 'غير معين',
      phone: deliveryPerson.delivery_person_phone,
      color: colors[colorIndex]
    };
  };

  // Calculate status breakdown
  const calculateStatusBreakdown = () => {
    if (!summary.by_status) return [];
    
    return Object.entries(summary.by_status).map(([status, count]) => ({
      status,
      count,
      percentage: Math.round((count / summary.total_deliveries) * 100),
      ...getStatusBadge(status)
    }));
  };

  // Calculate channel breakdown
  const calculateChannelBreakdown = () => {
    if (!summary.by_channel) return [];
    
    return Object.entries(summary.by_channel).map(([channel, count]) => ({
      channel,
      count,
      percentage: Math.round((count / summary.total_deliveries) * 100),
      ...getChannelInfo(channel)
    }));
  };

  // Export to Excel
  const exportToExcel = () => {
    const excelData = deliveries.map(delivery => ({
      "رقم التوصيل": delivery.delivery_id,
      "رقم الطلب": delivery.order_id,
      "اسم العميل": delivery.customer_name,
      "هاتف العميل": delivery.customer_phone,
      "اسم الفرع": delivery.branch_name,
      "حالة التوصيل": delivery.status_name,
      "مندوب التوصيل": delivery.delivery_person_name,
      "قناة الطلب": getChannelInfo(delivery.order_channel).label,
      "قيمة الطلب": formatCurrency(delivery.order_total),
      "المبلغ المدفوع": formatCurrency(delivery.order_paid_amount),
      "المبلغ المتبقي": formatCurrency(delivery.order_due_amount),
      "تاريخ تحديث التوصيل": formatDateTime(delivery.updated_at),
      "تاريخ الطلب": formatDate(delivery.order_date)
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "عمليات التوصيل");
    XLSX.writeFile(wb, "عمليات_التوصيل.xlsx");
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

  // Open delivery details
  const openDeliveryDetails = async (delivery) => {
    setSelectedDelivery(delivery);
    await fetchDeliveryDetails(delivery.delivery_id);
  };

  // Close delivery details
  const closeDeliveryDetails = () => {
    setShowDeliveryDetails(false);
    setDeliveryDetails(null);
  };

  // Update delivery status
  const updateDeliveryStatus = async (deliveryId, statusId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/deliveries/${deliveryId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status_id: statusId })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في تحديث حالة التوصيل");
      }
      
      fetchDeliveries(pagination.page);
      if (deliveryDetails && deliveryDetails.delivery_id === deliveryId) {
        fetchDeliveryDetails(deliveryId);
      }
      alert("تم تحديث حالة التوصيل بنجاح");
    } catch (error) {
      alert(error.message || "فشل في تحديث حالة التوصيل");
    }
  };

  // Assign delivery person
  const assignDeliveryPerson = async (deliveryId, userId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/deliveries/${deliveryId}/assign`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ delivery_user_id: userId })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في تعيين مندوب التوصيل");
      }
      
      fetchDeliveries(pagination.page);
      if (deliveryDetails && deliveryDetails.delivery_id === deliveryId) {
        fetchDeliveryDetails(deliveryId);
      }
      alert("تم تعيين مندوب التوصيل بنجاح");
    } catch (error) {
      alert(error.message || "فشل في تعيين مندوب التوصيل");
    }
  };

  // Get status from status_id
  const getStatusFromId = (statusId) => {
    const status = deliveryStatuses.find(s => s.status_id == statusId);
    return status ? getStatusBadge(status.name) : getStatusBadge('pending');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">إدارة عمليات التوصيل</h1>
            <p className="text-gray-500 mt-1">عرض وإدارة جميع عمليات توصيل الطلبات</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={exportToExcel}
              className="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-all"
            >
              <Download className="w-5 h-5" />
              تصدير Excel
            </button>
            <Link
              to="/deliveries/create"
              className="bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all"
            >
              <Plus className="w-5 h-5" />
              إضافة توصيل جديد
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="ابحث برقم التوصيل أو اسم العميل أو الهاتف..."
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
                  <label className="block text-sm font-semibold text-gray-700 mb-2">حالة التوصيل</label>
                  <select
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all bg-white"
                    value={filters.status_id}
                    onChange={(e) => setFilters({...filters, status_id: e.target.value})}
                  >
                    <option value="all">جميع الحالات</option>
                    {deliveryStatuses.map(status => (
                      <option key={status.status_id} value={status.status_id}>
                        {status.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Delivery Person Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">مندوب التوصيل</label>
                  <select
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all bg-white"
                    value={filters.delivery_user_id}
                    onChange={(e) => setFilters({...filters, delivery_user_id: e.target.value})}
                  >
                    <option value="all">جميع المندوبين</option>
                    {deliveryPersons.map(person => (
                      <option key={person.user_id} value={person.user_id}>
                        {person.name}
                      </option>
                    ))}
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
          {/* Total Deliveries */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">إجمالي عمليات التوصيل</p>
                <h3 className="text-3xl font-bold text-gray-900">{summary.total_deliveries || 0}</h3>
                <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  نشط
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-xl">
                <Truck className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>

          {/* Active Delivery Persons */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 shadow-sm text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm mb-1">مندوبين نشطين</p>
                <h3 className="text-3xl font-bold">
                  {deliveryPersons.length || 0}
                </h3>
                <p className="text-red-100 text-sm mt-2">مستعدون للتوصيل</p>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                <Users color="red" className="w-8 h-8" />
              </div>
            </div>
          </div>

          {/* Delivered */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">تم التوصيل</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {summary.by_status && summary.by_status.delivered ? summary.by_status.delivered : 0}
                </h3>
                <p className="text-green-600 text-sm mt-2 flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  مكتمل
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-xl">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          {/* Pending */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">قيد التوصيل</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {summary.by_status && (summary.by_status.pending || summary.by_status.assigned || summary.by_status.picked_up || summary.by_status.on_the_way) ? 
                    (summary.by_status.pending || 0) + (summary.by_status.assigned || 0) + (summary.by_status.picked_up || 0) + (summary.by_status.on_the_way || 0) : 0}
                </h3>
                <p className="text-yellow-600 text-sm mt-2 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  قيد التنفيذ
                </p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-xl">
                <Clock className="w-8 h-8 text-yellow-600" />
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
                حالات التوصيل
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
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

        {/* Channel Breakdown */}
        {summary.by_channel && Object.keys(summary.by_channel).length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Globe className="w-5 h-5 text-red-600" />
                التوصيل حسب القناة
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {calculateChannelBreakdown().map((channel) => {
                const Icon = channel.icon;
                return (
                  <div key={channel.channel} className="text-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-lg flex items-center justify-center ${channel.color.split(' ')[0]}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{channel.count}</div>
                    <div className="text-sm font-medium text-gray-700">{channel.label}</div>
                    <div className="text-xs text-gray-500 mt-1">{channel.percentage}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Deliveries Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">قائمة عمليات التوصيل</h2>
            <span className="text-sm text-gray-500">عرض {deliveries.length} من أصل {pagination.total}</span>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل عمليات التوصيل...</p>
          </div>
        ) : deliveries.length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا يوجد عمليات توصيل</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإضافة أول عملية توصيل</p>
            <Link
              to="/deliveries/create"
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة أول توصيل
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">رقم التوصيل</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">العميل</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">مندوب التوصيل</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">قيمة الطلب</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">حالة التوصيل</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">آخر تحديث</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {deliveries.map((delivery) => {
                  const status = getStatusBadge(delivery.status_name);
                  const deliveryPerson = getDeliveryPersonInfo(delivery);
                  const channel = getChannelInfo(delivery.order_channel);
                  const StatusIcon = status.icon;
                  const ChannelIcon = channel.icon;
                  
                  return (
                    <tr key={delivery.delivery_id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                            <Hash className="w-5 h-5 text-red-700" />
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">#{delivery.delivery_id}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="text-xs text-gray-500">
                                طلب #{delivery.order_id}
                              </div>
                              <div className={`px-2 py-1 rounded-lg text-xs font-medium ${channel.color}`}>
                                <ChannelIcon className="w-3 h-3 inline ml-1" />
                                {channel.label}
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{delivery.customer_name || "زائر"}</div>
                            {delivery.customer_phone && (
                              <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                <Phone className="w-3 h-3" />
                                {delivery.customer_phone}
                              </div>
                            )}
                            {delivery.branch_name && (
                              <div className="text-xs text-gray-400 mt-1">
                                <Building className="w-3 h-3 inline ml-1" />
                                {delivery.branch_name}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 ${deliveryPerson.color.split(' ')[0]} rounded-full flex items-center justify-center`}>
                            <UserCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{deliveryPerson.name}</div>
                            {deliveryPerson.phone && (
                              <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                <Phone className="w-3 h-3" />
                                {deliveryPerson.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <div className="font-bold text-gray-900">{formatCurrency(delivery.order_total)}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            <span className="text-green-600">مدفوع: {formatCurrency(delivery.order_paid_amount)}</span>
                            {delivery.order_due_amount > 0 && (
                              <span className="text-red-600 mr-2"> | متبقي: {formatCurrency(delivery.order_due_amount)}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 ${status.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {status.text}
                        </div>
                        <div className="text-xs text-gray-500 mt-2">
                          {formatDate(delivery.order_date)}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4 text-gray-400" />
                          {formatDate(delivery.updated_at)}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openDeliveryDetails(delivery)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="عرض التفاصيل"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => updateDeliveryStatus(delivery.delivery_id, 5)} // 5 = delivered
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="تحديث للتوصيل"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedDelivery(delivery);
                              setShowDeleteModal(true);
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
        )}

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <div className="text-sm text-gray-600">
              عرض {((pagination.page - 1) * pagination.limit) + 1} إلى{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)} من{" "}
              {pagination.total} توصيل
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

      {/* Delivery Details Side Panel */}
      {showDeliveryDetails && (
        <div className="fixed inset-0 bg-black/50 z-50" onClick={closeDeliveryDetails}>
          <div 
            className="absolute left-0 top-0 bottom-0 w-full max-w-2xl bg-white shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {deliveryDetailsLoading ? (
              <div className="p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">جاري تحميل تفاصيل التوصيل...</p>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-100 p-6 z-10">
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={closeDeliveryDetails} 
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">تفاصيل التوصيل</h2>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-gray-500">رقم #{deliveryDetails.delivery_id}</span>
                          <button
                            onClick={() => copyToClipboard(deliveryDetails.delivery_id, `delivery-${deliveryDetails.delivery_id}`)}
                            className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50"
                            title="نسخ رقم التوصيل"
                          >
                            {copiedIndex === `delivery-${deliveryDetails.delivery_id}` ? (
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
                      <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="مشاركة">
                        <Share2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Delivery Status & Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {(() => {
                        const status = getStatusBadge(deliveryDetails.status_name);
                        const StatusIcon = status.icon;
                        return (
                          <div className={`px-4 py-2.5 rounded-xl font-medium flex items-center gap-2 ${status.color}`}>
                            <StatusIcon className="w-5 h-5" />
                            {status.text}
                          </div>
                        );
                      })()}
                      
                      <div className="text-sm text-gray-600">
                        طلب #{deliveryDetails.order_id}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/orders/${deliveryDetails.order_id}`}
                        className="px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-colors flex items-center gap-2"
                      >
                        <Eye className="w-5 h-5" />
                        عرض الطلب
                      </Link>
                    </div>
                  </div>
                </div>
                
                {/* Content */}
                <div className="p-6 space-y-8">
                  {/* Customer Info */}
                  <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-6">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                        <UserIcon className="w-8 h-8 text-red-700" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                          {deliveryDetails.customer_name || "زائر"}
                        </h3>
                        {deliveryDetails.customer_phone && (
                          <div className="flex items-center gap-2 text-gray-600 mb-1">
                            <Phone className="w-4 h-4" />
                            <span className="font-medium">{deliveryDetails.customer_phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Address & Branch Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex items-center gap-3">
                          <div className="bg-red-100 p-2.5 rounded-lg">
                            <Map className="w-5 h-5 text-red-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 mb-1">عنوان التوصيل</p>
                            <p className="font-medium text-gray-900">
                              {deliveryDetails.delivery_address || deliveryDetails.customer_address || "لا يوجد عنوان"}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex items-center gap-3">
                          <div className="bg-red-100 p-2.5 rounded-lg">
                            <BuildingIcon className="w-5 h-5 text-red-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 mb-1">الفرع</p>
                            <p className="font-medium text-gray-900">{deliveryDetails.branch_name || "غير محدد"}</p>
                            {deliveryDetails.branch_phone && (
                              <p className="text-xs text-gray-500 mt-1">{deliveryDetails.branch_phone}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Delivery Person Info */}
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-red-600" />
                      مندوب التوصيل
                    </h4>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                          <UserCheck className="w-8 h-8 text-blue-700" />
                        </div>
                        <div>
                          <h5 className="text-lg font-bold text-gray-900 mb-1">
                            {deliveryDetails.delivery_person_name || "غير معين"}
                          </h5>
                          {deliveryDetails.delivery_person_phone && (
                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                              <Phone className="w-4 h-4" />
                              <span className="font-medium">{deliveryDetails.delivery_person_phone}</span>
                            </div>
                          )}
                          {deliveryDetails.delivery_person_email && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <MailIcon className="w-4 h-4" />
                              <span className="text-sm">{deliveryDetails.delivery_person_email}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => {
                            const personId = prompt("أدخل معرف مندوب التوصيل الجديد:", "");
                            if (personId) assignDeliveryPerson(deliveryDetails.delivery_id, personId);
                          }}
                          className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium text-sm"
                        >
                          تغيير المندوب
                        </button>
                        <button
                          onClick={() => {
                            const newStatus = prompt("أدخل حالة التوصيل الجديدة (1-7):", "");
                            if (newStatus) updateDeliveryStatus(deliveryDetails.delivery_id, newStatus);
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 font-medium text-sm"
                        >
                          تغيير الحالة
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Order Summary */}
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="font-bold text-gray-800 mb-4">ملخص الطلب</h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                        <span className="text-gray-600">رقم الطلب</span>
                        <span className="font-medium">#{deliveryDetails.order_id}</span>
                      </div>
                      
                      <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                        <span className="text-gray-600">قناة الطلب</span>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getChannelInfo(deliveryDetails.order_channel).color}`}>
                          {getChannelInfo(deliveryDetails.order_channel).label}
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                        <span className="text-gray-600">تاريخ الطلب</span>
                        <span className="font-medium">{formatDateTime(deliveryDetails.order_date || deliveryDetails.created_at)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">قيمة الطلب</span>
                        <span className="text-xl font-bold text-gray-900">{formatCurrency(deliveryDetails.order_total)}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Order Items */}
                  {deliveryDetails.order_items && deliveryDetails.order_items.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                      <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <PackageIcon className="w-5 h-5 text-red-600" />
                        منتجات الطلب ({deliveryDetails.order_items.length})
                      </h4>
                      
                      <div className="bg-gray-50 rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-100">
                              <tr>
                                <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">المنتج</th>
                                <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">الكمية</th>
                                <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">السعر</th>
                                <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">المجموع</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {deliveryDetails.order_items.map((item, index) => (
                                <tr key={index} className="hover:bg-white transition-colors">
                                  <td className="py-3 px-6">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                        <Package className="w-5 h-5 text-blue-600" />
                                      </div>
                                      <div>
                                        <div className="font-medium text-gray-900">{item.product_name}</div>
                                        {item.brand_name && (
                                          <div className="text-xs text-gray-500">{item.brand_name}</div>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-6">
                                    <div className="text-gray-700 font-medium">{item.quantity}</div>
                                  </td>
                                  <td className="py-3 px-6">
                                    <div className="text-gray-700">{formatCurrency(item.price)}</div>
                                  </td>
                                  <td className="py-3 px-6">
                                    <div className="font-bold text-gray-900">
                                      {formatCurrency(item.quantity * item.price)}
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
                  
                  {/* Timeline */}
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="font-bold text-gray-800 mb-4">المسار الزمني للتوصيل</h4>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">تم إنشاء الطلب</p>
                          <p className="text-sm text-gray-500">{formatDateTime(deliveryDetails.order_date || deliveryDetails.created_at)}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Truck className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">تم إنشاء عملية التوصيل</p>
                          <p className="text-sm text-gray-500">{formatDateTime(deliveryDetails.updated_at)}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <UserCheck className="w-4 h-4 text-purple-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">تم تعيين مندوب التوصيل</p>
                          <p className="text-sm text-gray-500">
                            {deliveryDetails.delivery_person_name ? 
                              `تم التعيين لـ ${deliveryDetails.delivery_person_name}` : 
                              "لم يتم التعيين بعد"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedDelivery && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف عملية التوصيل رقم #{selectedDelivery.delivery_id}؟
                  <br />
                  <span className="text-sm text-red-600 font-medium">هذا الإجراء لا يمكن التراجع عنه</span>
                </p>
                <div className="mt-4 p-4 bg-gray-50 rounded-lg text-sm">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">العميل:</span>
                    <span className="font-medium">{selectedDelivery.customer_name || "زائر"}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">مندوب التوصيل:</span>
                    <span className="font-medium">{selectedDelivery.delivery_person_name || "غير معين"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">الحالة:</span>
                    <span className={`px-3 py-1 rounded-full text-xs ${getStatusBadge(selectedDelivery.status_name).color}`}>
                      {getStatusBadge(selectedDelivery.status_name).text}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleDeleteDelivery}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                >
                  حذف التوصيل
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}