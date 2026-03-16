"use client";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ShoppingCart,
  Plus,
  Edit2,
  Trash2,
  Search,
  Download,
  Filter,
  Calendar,
  AlertCircle,
  RefreshCw,
  X,
  Eye,
  Package,
  Truck,
  DollarSign,
  User,
  Building,
  CreditCard,
  FileText,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  ExternalLink,
  Printer,
  Phone,
  MapPin,
  Tag,
  Layers,
  ArrowLeft,
  Info,
  TrendingUp,
  Users,
  Home,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  MessageSquare,
  Hash,
  BarChart,
  PieChart
} from "lucide-react";
import * as XLSX from 'xlsx';

export default function BranchOrders() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  // Modal states
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
  const [showViewOrderModal, setShowViewOrderModal] = useState(false);
  const [showEditOrderModal, setShowEditOrderModal] = useState(false);
  const [showDeleteOrderModal, setShowDeleteOrderModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showCancelOrderModal, setShowCancelOrderModal] = useState(false);

  // Selected items
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedOrderItems, setSelectedOrderItems] = useState([]);
  const [selectedOrderPayments, setSelectedOrderPayments] = useState([]);
  const [selectedOrderDelivery, setSelectedOrderDelivery] = useState(null);

  // Form states
  const [orderForm, setOrderForm] = useState({
    customer_id: "",
    channel: "branch",
    items: [],
    notes: ""
  });

  const [editForm, setEditForm] = useState({
    customer_id: "",
    channel: "",
    notes: ""
  });

  const [paymentForm, setPaymentForm] = useState({
    method: "cash",
    status_id: "1",
    amount: "",
    notes: ""
  });

  const [deliveryForm, setDeliveryForm] = useState({
    delivery_user_id: "",
    status_id: "",
    delivery_address: "",
    notes: ""
  });

  const [itemForm, setItemForm] = useState({
    product_id: "",
    variation_id: "",
    quantity: "",
    price: ""
  });

  // Products data
  const [variations, setVariations] = useState([]);
  const [productVariations, setProductVariations] = useState({});
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [deliveryStatuses, setDeliveryStatuses] = useState([]);
  const [paymentStatuses, setPaymentStatuses] = useState([]);

  // Filter states
  const [filters, setFilters] = useState({
    search: "",
    customer_id: "",
    channel: "",
    start_date: "",
    end_date: "",
    payment_status: "",
    delivery_status: "",
    sort: "created_at",
    order: "desc",
    page: 1,
    limit: 20
  });

  // Stats states
  const [stats, setStats] = useState(null);
  const [statsFilters, setStatsFilters] = useState({
    period: "today"
  });

  // Fetch data
  useEffect(() => {
    fetchBranchDetails();
  }, [id]);

  useEffect(() => {
    if (branch) {
      fetchCustomers();
      fetchProducts();
      fetchDeliveryPersons();
      fetchDeliveryStatuses();
      fetchPaymentStatuses();
      fetchOrders();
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

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/customers", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCustomers(data.customers || data);
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/products", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchVariations = async (productId) => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(
        `https://backend.mypet-eg.com/api/variations?product_id=${productId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setVariations(data);
        setProductVariations(prev => ({
          ...prev,
          [productId]: data
        }));
      } else {
        setVariations([]);
        setProductVariations(prev => ({
          ...prev,
          [productId]: []
        }));
      }
    } catch (error) {
      console.error("Error fetching variations:", error);
      setVariations([]);
      setProductVariations(prev => ({
        ...prev,
        [productId]: []
      }));
    }
  };

  const fetchDeliveryPersons = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/users?role=delivery", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDeliveryPersons(data.users || data);
      }
    } catch (error) {
      console.error("Error fetching delivery persons:", error);
    }
  };

  const fetchDeliveryStatuses = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/deliveries/statuses", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDeliveryStatuses(data.statuses || data);
      }
    } catch (error) {
      console.error("Error fetching delivery statuses:", error);
    }
  };

  const fetchPaymentStatuses = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/payments/statuses", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPaymentStatuses(data.statuses || data);
      }
    } catch (error) {
      console.error("Error fetching payment statuses:", error);
    }
  };

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const params = new URLSearchParams();
      
      if (filters.customer_id) params.append("customer_id", filters.customer_id);
      if (filters.channel) params.append("channel", filters.channel);
      if (filters.start_date) params.append("start_date", filters.start_date);
      if (filters.end_date) params.append("end_date", filters.end_date);
      if (filters.sort) params.append("sort", filters.sort);
      if (filters.order) params.append("order", filters.order);
      if (filters.page) params.append("page", filters.page);
      if (filters.limit) params.append("limit", filters.limit);
      params.append("branch_id", id);

      const response = await fetch(`https://backend.mypet-eg.com/api/orders?${params.toString()}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("فشل في تحميل الطلبات");
      }

      const data = await response.json();
      
      // Filter by search term if exists
      let filteredOrders = data.orders || [];
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filteredOrders = filteredOrders.filter(
          (order) =>
            order.order_id.toString().includes(searchLower) ||
            order.customer_name?.toLowerCase().includes(searchLower) ||
            order.customer_phone?.includes(searchLower)
        );
      }

      setOrders(filteredOrders);
      setSummary(data.summary || null);
      setPagination(data.pagination || null);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل في تحميل الطلبات");
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(`https://backend.mypet-eg.com/api/orders/${orderId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        return data;
      }
      return null;
    } catch (error) {
      console.error("Error fetching order details:", error);
      return null;
    }
  };

  const fetchOrderStats = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const params = new URLSearchParams();
      params.append("period", statsFilters.period);
      params.append("branch_id", id);

      const response = await fetch(`https://backend.mypet-eg.com/api/orders/stats?${params.toString()}`, {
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

  // Get channel badge
  const getChannelBadge = (channel) => {
    const channelNames = {
      branch: { label: "الفرع", color: "bg-blue-100 text-blue-800" },
      website: { label: "الموقع", color: "bg-purple-100 text-purple-800" },
      instashop: { label: "انستاشوب", color: "bg-pink-100 text-pink-800" },
      talabat: { label: "طلبات", color: "bg-green-100 text-green-800" }
    };

    const info = channelNames[channel] || { label: channel, color: "bg-gray-100 text-gray-800" };
    
    return (
      <span className={`px-3 py-1 text-xs font-medium rounded-full ${info.color}`}>
        {info.label}
      </span>
    );
  };

  // Get payment status badge
  const getPaymentStatusBadge = (paidAmount, totalAmount) => {
    const percentage = (paidAmount / totalAmount) * 100;
    
    if (paidAmount === 0) {
      return <span className="px-3 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">غير مدفوع</span>;
    } else if (paidAmount < totalAmount) {
      return <span className="px-3 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">مدفوع جزئياً</span>;
    } else {
      return <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">مدفوع بالكامل</span>;
    }
  };

  // Get delivery status badge
  const getDeliveryStatusBadge = (status) => {
    const statusColors = {
      pending: "bg-yellow-100 text-yellow-800",
      assigned: "bg-blue-100 text-blue-800",
      picked_up: "bg-purple-100 text-purple-800",
      on_the_way: "bg-orange-100 text-orange-800",
      delivered: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
      cancelled: "bg-gray-100 text-gray-800"
    };

    const statusLabels = {
      pending: "قيد الانتظار",
      assigned: "مخصص",
      picked_up: "تم الاستلام",
      on_the_way: "في الطريق",
      delivered: "تم التوصيل",
      failed: "فشل التوصيل",
      cancelled: "ملغي"
    };

    const color = statusColors[status] || "bg-gray-100 text-gray-800";
    const label = statusLabels[status] || status;

    return (
      <span className={`px-3 py-1 text-xs font-medium rounded-full ${color}`}>
        {label}
      </span>
    );
  };

  // Handle create order
  const handleCreateOrder = async (e) => {
    e.preventDefault();

    if (orderForm.items.length === 0) {
      alert("يجب إضافة منتجات على الأقل للطلب");
      return;
    }

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customer_id: orderForm.customer_id || null,
          branch_id: parseInt(id),
          channel: orderForm.channel,
          items: orderForm.items,
          notes: orderForm.notes || null
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إنشاء الطلب");
      }

      fetchOrders();
      setShowCreateOrderModal(false);
      setOrderForm({
        customer_id: "",
        channel: "branch",
        items: [],
        notes: ""
      });
      alert("تم إنشاء الطلب بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إنشاء الطلب");
    }
  };

  // Handle edit order
  const handleEditOrder = async (e) => {
    e.preventDefault();

    if (!selectedOrder) return;

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(`https://backend.mypet-eg.com/api/orders/${selectedOrder.order_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customer_id: editForm.customer_id || null,
          channel: editForm.channel || undefined,
          notes: editForm.notes || undefined
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في تعديل الطلب");
      }

      fetchOrders();
      setShowEditOrderModal(false);
      setSelectedOrder(null);
      setEditForm({
        customer_id: "",
        channel: "",
        notes: ""
      });
      alert("تم تعديل الطلب بنجاح");
    } catch (error) {
      alert(error.message || "فشل في تعديل الطلب");
    }
  };

  // Handle delete order
  const handleDeleteOrder = async () => {
    if (!selectedOrder) return;

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(`https://backend.mypet-eg.com/api/orders/${selectedOrder.order_id}?force=true`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف الطلب");
      }

      fetchOrders();
      setShowDeleteOrderModal(false);
      setSelectedOrder(null);
      alert("تم حذف الطلب بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف الطلب");
    }
  };

  // Handle cancel order
  const handleCancelOrder = async () => {
    if (!selectedOrder) return;

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(`https://backend.mypet-eg.com/api/orders/${selectedOrder.order_id}/cancel`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reason: "تم الإلغاء من قبل المستخدم"
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إلغاء الطلب");
      }

      fetchOrders();
      setShowCancelOrderModal(false);
      setSelectedOrder(null);
      alert("تم إلغاء الطلب بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إلغاء الطلب");
    }
  };

  // Handle create payment
  const handleCreatePayment = async (e) => {
    e.preventDefault();

    if (!selectedOrder) return;

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_id: selectedOrder.order_id,
          method: paymentForm.method,
          status_id: paymentForm.status_id,
          amount: parseFloat(paymentForm.amount),
          notes: paymentForm.notes || null
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إنشاء الدفع");
      }

      // Refresh order details
      const orderDetails = await fetchOrderDetails(selectedOrder.order_id);
      if (orderDetails) {
        setSelectedOrder(orderDetails);
        setSelectedOrderPayments(orderDetails.payments || []);
      }

      setShowPaymentModal(false);
      setPaymentForm({
        method: "cash",
        status_id: "1",
        amount: "",
        notes: ""
      });
      alert("تم إنشاء الدفع بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إنشاء الدفع");
    }
  };

  // Handle create delivery
  const handleCreateDelivery = async (e) => {
    e.preventDefault();

    if (!selectedOrder) return;

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/deliveries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_id: selectedOrder.order_id,
          delivery_user_id: deliveryForm.delivery_user_id || null,
          status_id: deliveryForm.status_id || null,
          delivery_address: deliveryForm.delivery_address || null,
          notes: deliveryForm.notes || null
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إنشاء التوصيل");
      }

      // Refresh order details
      const orderDetails = await fetchOrderDetails(selectedOrder.order_id);
      if (orderDetails) {
        setSelectedOrder(orderDetails);
        setSelectedOrderDelivery(orderDetails.delivery);
      }

      setShowDeliveryModal(false);
      setDeliveryForm({
        delivery_user_id: "",
        status_id: "",
        delivery_address: "",
        notes: ""
      });
      alert("تم إنشاء التوصيل بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إنشاء التوصيل");
    }
  };

  // Handle add item to order
  const handleAddItemToOrder = async (e) => {
    e.preventDefault();

    if (!selectedOrder) return;

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(`https://backend.mypet-eg.com/api/orders/${selectedOrder.order_id}/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: parseInt(itemForm.product_id),
          variation_id: itemForm.variation_id ? parseInt(itemForm.variation_id) : null,
          quantity: parseInt(itemForm.quantity),
          price: parseFloat(itemForm.price)
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إضافة المنتج");
      }

      // Refresh order details
      const orderDetails = await fetchOrderDetails(selectedOrder.order_id);
      if (orderDetails) {
        setSelectedOrder(orderDetails);
        setSelectedOrderItems(orderDetails.items || []);
      }

      setShowAddItemModal(false);
      setItemForm({
        product_id: "",
        variation_id: "",
        quantity: "",
        price: ""
      });
      alert("تم إضافة المنتج بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة المنتج");
    }
  };

  // Handle product change in form
  const handleProductChange = (productId) => {
    const product = products.find(p => p.product_id == productId);
    
    setItemForm((prev) => ({
      ...prev,
      product_id: productId,
      variation_id: "",
      price: product?.price || ""
    }));
    
    if (productId) {
      if (productVariations[productId]) {
        setVariations(productVariations[productId]);
      } else {
        fetchVariations(productId);
      }
    } else {
      setVariations([]);
    }
  };

  // Add item to order form
  const addItemToOrderForm = () => {
    if (!itemForm.product_id || !itemForm.quantity || !itemForm.price) {
      alert("يجب ملء جميع حقول المنتج");
      return;
    }

    const product = products.find(p => p.product_id == itemForm.product_id);
    const variation = variations.find(v => v.variation_id == itemForm.variation_id);

    const newItem = {
      product_id: parseInt(itemForm.product_id),
      variation_id: itemForm.variation_id ? parseInt(itemForm.variation_id) : null,
      quantity: parseInt(itemForm.quantity),
      price: parseFloat(itemForm.price),
      product_name: product?.name,
      variation_name: variation ? 
        (variation.sku || `VAR-${variation.variation_id}`) : 
        null
    };

    setOrderForm(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));

    setItemForm({
      product_id: "",
      variation_id: "",
      quantity: "",
      price: ""
    });
  };

  // Remove item from order form
  const removeItemFromOrderForm = (index) => {
    setOrderForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  // Calculate order form total
  const calculateOrderFormTotal = () => {
    return orderForm.items.reduce((total, item) => total + (item.quantity * item.price), 0);
  };

  // Export to Excel
  const exportToExcel = () => {
    const excelData = orders.map(order => ({
      "رقم الطلب": order.order_id,
      "التاريخ": formatDate(order.created_at),
      "العميل": order.customer_name || "زائر",
      "هاتف العميل": order.customer_phone || "-",
      "القناة": order.channel === 'branch' ? 'الفرع' : 
                order.channel === 'website' ? 'الموقع' :
                order.channel === 'instashop' ? 'انستاشوب' : 'طلبات',
      "إجمالي الطلب": order.total,
      "المدفوع": order.paid_amount || 0,
      "المتبقي": order.due_amount || 0,
      "عدد المنتجات": order.item_count || 0,
      "حالة الدفع": getPaymentStatusText(order.paid_amount, order.total),
      "حالة التوصيل": order.delivery_status || "غير محدد"
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `طلبات_${branch?.name}`);
    XLSX.writeFile(wb, `طلبات_الفرع_${branch?.name}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Get payment status text
  const getPaymentStatusText = (paidAmount, totalAmount) => {
    if (paidAmount === 0) return "غير مدفوع";
    if (paidAmount < totalAmount) return "مدفوع جزئياً";
    return "مدفوع بالكامل";
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      search: "",
      customer_id: "",
      channel: "",
      start_date: "",
      end_date: "",
      payment_status: "",
      delivery_status: "",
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
      fetchOrderStats();
    }
  }, [showStatsModal, statsFilters]);

  // View order details
  const handleViewOrder = async (order) => {
    setSelectedOrder(order);
    const orderDetails = await fetchOrderDetails(order.order_id);
    if (orderDetails) {
      setSelectedOrderItems(orderDetails.items || []);
      setSelectedOrderPayments(orderDetails.payments || []);
      setSelectedOrderDelivery(orderDetails.delivery || null);
    }
    setShowViewOrderModal(true);
  };

  // View order for editing
  const handleEditOrderView = async (order) => {
    setSelectedOrder(order);
    setEditForm({
      customer_id: order.customer_id || "",
      channel: order.channel || "",
      notes: order.notes || ""
    });
    setShowEditOrderModal(true);
  };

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
            <div className="flex items-center gap-3 mb-2">
              <Link
                to="/branches"
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">{branch.name}</h1>
            </div>
            <p className="text-gray-500">إدارة وتتبع طلبات الفرع</p>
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
              onClick={() => setShowStatsModal(true)}
              className="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-all"
            >
              <BarChart3 className="w-5 h-5" />
              إحصائيات الفرع
            </button>
            <button
              onClick={() => setShowCreateOrderModal(true)}
              className="bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all"
            >
              <Plus className="w-5 h-5" />
              طلب جديد
            </button>
          </div>
        </div>

        {/* Branch Info Card */}
        <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 shadow-sm text-white mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold mb-2">معلومات الفرع</h2>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{branch.address || "لا يوجد عنوان"}</span>
                </div>
                {branch.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    <span>{branch.phone}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="bg-white bg-opacity-20 p-4 rounded-xl">
              <Building className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {/* Total Orders */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 shadow-sm text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm mb-1">إجمالي طلبات الفرع</p>
                <h3 className="text-3xl font-bold">{summary?.total_orders || 0}</h3>
                <p className="text-red-100 text-sm mt-2">
                  {formatCurrency(summary?.total_value || 0)}
                </p>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                <ShoppingCart className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>

          {/* Total Revenue */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">إيرادات الفرع</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {formatCurrency(summary?.total_value || 0)}
                </h3>
                <p className="text-green-600 text-sm mt-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  قيمة جميع الطلبات
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-xl">
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          {/* Total Paid */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">إجمالي المدفوع</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {formatCurrency(summary?.total_paid || 0)}
                </h3>
                <p className="text-blue-600 text-sm mt-2 flex items-center gap-1">
                  <CreditCard className="w-4 h-4" />
                  مدفوعات مؤكدة
                </p>
              </div>
              <div className="bg-blue-50 p-4 rounded-xl">
                <CreditCard className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Total Due */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">مدفوعات الفرع المعلقة</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {formatCurrency(summary?.total_due || 0)}
                </h3>
                <p className="text-yellow-600 text-sm mt-2 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  مدفوعات قيد الانتظار
                </p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-xl">
                <AlertCircle className="w-8 h-8 text-yellow-600" />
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
                  placeholder="ابحث برقم الطلب أو اسم العميل"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">العميل</label>
              <select
                className="w-full p-3.5 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                value={filters.customer_id}
                onChange={(e) =>
                  setFilters({ ...filters, customer_id: e.target.value })
                }
              >
                <option value="">جميع العملاء</option>
                {customers.map((customer) => (
                  <option key={customer.customer_id} value={customer.customer_id}>
                    {customer.name} ({customer.phone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">القناة</label>
              <select
                className="w-full p-3.5 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                value={filters.channel}
                onChange={(e) =>
                  setFilters({ ...filters, channel: e.target.value })
                }
              >
                <option value="">جميع القنوات</option>
                <option value="branch">الفرع</option>
                <option value="website">الموقع</option>
                <option value="instashop">انستاشوب</option>
                <option value="talabat">طلبات</option>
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

            <div className="flex items-end gap-3">
              <button
                onClick={fetchOrders}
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
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">طلبات الفرع</h2>
            <span className="text-sm text-gray-500">عدد النتائج: {pagination?.total || orders.length}</span>
          </div>
        </div>

        {ordersLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل الطلبات...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا يوجد طلبات لهذا الفرع</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإنشاء طلب جديد للفرع</p>
            <button
              onClick={() => setShowCreateOrderModal(true)}
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إنشاء أول طلب
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">رقم الطلب</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">العميل</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">القناة</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الإجمالي</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">حالة الدفع</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">حالة التوصيل</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">التاريخ</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">
                      الإجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr
                      key={order.order_id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="font-bold text-gray-900">
                          #{order.order_id}
                        </div>
                        <div className="text-xs text-gray-500">
                          {order.item_count || 0} منتج
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <div className="font-medium text-gray-900 flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            {order.customer_name || "زائر"}
                          </div>
                          {order.customer_phone && (
                            <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                              <Phone className="w-3 h-3" />
                              {order.customer_phone}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {getChannelBadge(order.channel)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-bold text-green-700">
                          {formatCurrency(order.total)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatCurrency(order.paid_amount || 0)} مدفوع
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {getPaymentStatusBadge(order.paid_amount || 0, order.total)}
                      </td>
                      <td className="py-4 px-6">
                        {getDeliveryStatusBadge(order.delivery_status || "pending")}
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-sm text-gray-700">
                          {formatDate(order.created_at)}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewOrder(order)}
                            className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="عرض التفاصيل"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleEditOrderView(order)}
                            className="p-2.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="تعديل الطلب"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowCancelOrderModal(true);
                            }}
                            className="p-2.5 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                            title="إلغاء الطلب"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowDeleteOrderModal(true);
                            }}
                            className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="حذف الطلب"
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

      {/* Create Order Modal */}
      {showCreateOrderModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">إنشاء طلب جديد للفرع</h2>
                  <p className="text-gray-500 text-sm mt-1">{branch.name}</p>
                </div>
                <button
                  onClick={() => setShowCreateOrderModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateOrder}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Customer and Channel Info */}
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        العميل (اختياري)
                      </label>
                      <select
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={orderForm.customer_id}
                        onChange={(e) => setOrderForm({ ...orderForm, customer_id: e.target.value })}
                      >
                        <option value="">اختر عميل</option>
                        {customers.map((customer) => (
                          <option key={customer.customer_id} value={customer.customer_id}>
                            {customer.name} ({customer.phone})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        القناة *
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex-1">
                          <input
                            type="radio"
                            className="sr-only peer"
                            value="branch"
                            checked={orderForm.channel === "branch"}
                            onChange={(e) => setOrderForm({ ...orderForm, channel: e.target.value })}
                          />
                          <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-red-500 peer-checked:bg-red-50 text-center cursor-pointer transition-all">
                            <Building className="w-6 h-6 text-red-600 mx-auto mb-2" />
                            <div className="font-medium text-gray-900">الفرع</div>
                          </div>
                        </label>
                        <label className="flex-1">
                          <input
                            type="radio"
                            className="sr-only peer"
                            value="website"
                            checked={orderForm.channel === "website"}
                            onChange={(e) => setOrderForm({ ...orderForm, channel: e.target.value })}
                          />
                          <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-red-500 peer-checked:bg-red-50 text-center cursor-pointer transition-all">
                            <ShoppingBag className="w-6 h-6 text-red-600 mx-auto mb-2" />
                            <div className="font-medium text-gray-900">الموقع</div>
                          </div>
                        </label>
                      </div>
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <label className="flex-1">
                          <input
                            type="radio"
                            className="sr-only peer"
                            value="instashop"
                            checked={orderForm.channel === "instashop"}
                            onChange={(e) => setOrderForm({ ...orderForm, channel: e.target.value })}
                          />
                          <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-red-500 peer-checked:bg-red-50 text-center cursor-pointer transition-all">
                            <Package className="w-6 h-6 text-red-600 mx-auto mb-2" />
                            <div className="font-medium text-gray-900">انستاشوب</div>
                          </div>
                        </label>
                        <label className="flex-1">
                          <input
                            type="radio"
                            className="sr-only peer"
                            value="talabat"
                            checked={orderForm.channel === "talabat"}
                            onChange={(e) => setOrderForm({ ...orderForm, channel: e.target.value })}
                          />
                          <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-red-500 peer-checked:bg-red-50 text-center cursor-pointer transition-all">
                            <Truck className="w-6 h-6 text-red-600 mx-auto mb-2" />
                            <div className="font-medium text-gray-900">طلبات</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        ملاحظات (اختياري)
                      </label>
                      <textarea
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        rows="3"
                        value={orderForm.notes}
                        onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                        placeholder="ملاحظات حول الطلب"
                      />
                    </div>
                  </div>

                  {/* Items Section */}
                  <div className="space-y-5">
                    <div className="bg-gray-50 rounded-xl p-4">
                      <h3 className="font-bold text-gray-900 mb-4">إضافة منتجات</h3>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              المنتج *
                            </label>
                            <select
                              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                              value={itemForm.product_id}
                              onChange={(e) => handleProductChange(e.target.value)}
                            >
                              <option value="">اختر منتج</option>
                              {products.map((product) => (
                                <option key={product.product_id} value={product.product_id}>
                                  {product.name} ({product.type === 'simple' ? 'بسيط' : 'متغير'})
                                </option>
                              ))}
                            </select>
                          </div>

                          {variations.length > 0 && (
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                المتغير
                              </label>
                              <select
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                                value={itemForm.variation_id}
                                onChange={(e) => setItemForm({ ...itemForm, variation_id: e.target.value })}
                              >
                                <option value="">اختر متغير</option>
                                {variations.map((variation) => (
                                  <option key={variation.variation_id} value={variation.variation_id}>
                                    {variation.sku || `VAR-${variation.variation_id}`} - {formatCurrency(variation.price)}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              الكمية *
                            </label>
                            <input
                              type="number"
                              min="1"
                              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                              value={itemForm.quantity}
                              onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })}
                              placeholder="الكمية"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              السعر *
                            </label>
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                              value={itemForm.price}
                              onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                              placeholder="السعر"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={addItemToOrderForm}
                          className="w-full bg-red-600 text-white px-4 py-3 rounded-xl hover:bg-red-700 flex items-center justify-center gap-2"
                        >
                          <Plus className="w-5 h-5" />
                          إضافة المنتج
                        </button>
                      </div>
                    </div>

                    {/* Added Items List */}
                    {orderForm.items.length > 0 && (
                      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b border-gray-200">
                          <h4 className="font-bold text-gray-900">المنتجات المضافة</h4>
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                          {orderForm.items.map((item, index) => (
                            <div key={index} className="p-4 border-b border-gray-100 hover:bg-gray-50">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="font-medium text-gray-900">
                                    {item.product_name}
                                  </div>
                                  {item.variation_name && (
                                    <div className="text-sm text-gray-500 mt-1">
                                      <Tag className="w-3 h-3 inline mr-1" />
                                      {item.variation_name}
                                    </div>
                                  )}
                                  <div className="text-sm text-gray-600 mt-2">
                                    {item.quantity} × {formatCurrency(item.price)} = {formatCurrency(item.quantity * item.price)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeItemFromOrderForm(index)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="p-4 bg-gray-50 border-t border-gray-200">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-gray-900">الإجمالي:</span>
                            <span className="font-bold text-red-600 text-lg">
                              {formatCurrency(calculateOrderFormTotal())}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowCreateOrderModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={orderForm.items.length === 0}
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    إنشاء الطلب للفرع
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Order Modal */}
      {showViewOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">تفاصيل الطلب #{selectedOrder.order_id}</h2>
                  <p className="text-gray-500 text-sm mt-1">
                    {formatDate(selectedOrder.created_at)} • {getChannelBadge(selectedOrder.channel)} • {branch.name}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowPaymentModal(true);
                    }}
                    className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 flex items-center gap-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    دفع جديد
                  </button>
                  {!selectedOrderDelivery && (
                    <button
                      onClick={() => {
                        setShowDeliveryModal(true);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 flex items-center gap-2"
                    >
                      <Truck className="w-4 h-4" />
                      توصيل جديد
                    </button>
                  )}
                  <button
                    onClick={() => setShowViewOrderModal(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Order Info */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="font-bold text-gray-900 mb-4">معلومات الطلب</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">رقم الطلب:</span>
                      <span className="font-bold">#{selectedOrder.order_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">التاريخ:</span>
                      <span>{formatDate(selectedOrder.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">القناة:</span>
                      <span>{getChannelBadge(selectedOrder.channel)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">الفرع:</span>
                      <span>{branch.name}</span>
                    </div>
                    {selectedOrder.created_by_name && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">تم الإنشاء بواسطة:</span>
                        <span>{selectedOrder.created_by_name}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Customer Info */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="font-bold text-gray-900 mb-4">معلومات العميل</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">اسم العميل:</span>
                      <span className="font-bold">{selectedOrder.customer_name || "زائر"}</span>
                    </div>
                    {selectedOrder.customer_phone && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">رقم الهاتف:</span>
                        <span>{selectedOrder.customer_phone}</span>
                      </div>
                    )}
                    {selectedOrder.customer_id && (
                      <Link
                        to={`/customers/${selectedOrder.customer_id}`}
                        className="inline-flex items-center gap-2 text-red-600 hover:text-red-700 mt-4"
                      >
                        <ExternalLink className="w-4 h-4" />
                        عرض ملف العميل
                      </Link>
                    )}
                  </div>
                </div>

                {/* Payment Summary */}
                <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl p-6 text-white">
                  <h3 className="font-bold mb-4">ملخص المدفوعات</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>إجمالي الطلب:</span>
                      <span className="font-bold">{formatCurrency(selectedOrder.total)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>المدفوع:</span>
                      <span className="font-bold">{formatCurrency(selectedOrder.paid_amount || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>المتبقي:</span>
                      <span className="font-bold">{formatCurrency(selectedOrder.due_amount || 0)}</span>
                    </div>
                    <div className="pt-3 border-t border-white/20">
                      <span>حالة الدفع:</span>
                      <div className="mt-2">
                        {getPaymentStatusBadge(selectedOrder.paid_amount || 0, selectedOrder.total)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
                <div className="p-4 bg-gray-50 border-b border-gray-200">
                  <h3 className="font-bold text-gray-900">المنتجات</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">المنتج</th>
                        <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">المتغير</th>
                        <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">الكمية</th>
                        <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">السعر</th>
                        <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">المجموع</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedOrderItems.map((item, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="font-medium text-gray-900">{item.product_name}</div>
                            {item.brand_name && (
                              <div className="text-sm text-gray-500">{item.brand_name}</div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {item.variation_id ? (
                              <div className="text-sm text-gray-600">
                                {item.sku || `VAR-${item.variation_id}`}
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4">{item.quantity}</td>
                          <td className="py-3 px-4">{formatCurrency(item.price)}</td>
                          <td className="py-3 px-4 font-bold">{formatCurrency(item.quantity * item.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan="4" className="py-3 px-4 text-right font-bold">
                          الإجمالي:
                        </td>
                        <td className="py-3 px-4 font-bold text-red-600">
                          {formatCurrency(selectedOrder.total)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Payments History */}
              {selectedOrderPayments.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
                  <div className="p-4 bg-gray-50 border-b border-gray-200">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-gray-900">سجل المدفوعات</h3>
                      <button
                        onClick={() => setShowPaymentModal(true)}
                        className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 flex items-center gap-2 text-sm"
                      >
                        <Plus className="w-4 h-4" />
                        إضافة دفع
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">التاريخ</th>
                          <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">الطريقة</th>
                          <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">الحالة</th>
                          <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">المبلغ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedOrderPayments.map((payment, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div className="text-sm">{formatDate(payment.created_at)}</div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                                payment.method === 'cash' ? 'bg-green-100 text-green-800' :
                                payment.method === 'visa' ? 'bg-blue-100 text-blue-800' :
                                'bg-purple-100 text-purple-800'
                              }`}>
                                {payment.method === 'cash' ? 'كاش' :
                                 payment.method === 'visa' ? 'فيزا' : 'محفظة'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                                payment.status_name === 'paid' ? 'bg-green-100 text-green-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {payment.status_name === 'paid' ? 'مدفوع' : 'معلق'}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-bold">
                              {formatCurrency(payment.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Delivery Info */}
              {selectedOrderDelivery && (
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <div className="p-4 bg-gray-50 border-b border-gray-200">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-gray-900">معلومات التوصيل</h3>
                      <button
                        onClick={() => {
                          setDeliveryForm({
                            delivery_user_id: selectedOrderDelivery.delivery_user_id || "",
                            status_id: selectedOrderDelivery.status_id || "",
                            delivery_address: selectedOrderDelivery.delivery_address || "",
                            notes: selectedOrderDelivery.notes || ""
                          });
                          setShowDeliveryModal(true);
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 flex items-center gap-2 text-sm"
                      >
                        <Edit2 className="w-4 h-4" />
                        تعديل التوصيل
                      </button>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-gray-600">حالة التوصيل:</span>
                            <span>{getDeliveryStatusBadge(selectedOrderDelivery.status_name)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">آخر تحديث:</span>
                            <span>{formatDate(selectedOrderDelivery.updated_at)}</span>
                          </div>
                          {selectedOrderDelivery.delivery_person_name && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">مندوب التوصيل:</span>
                              <span className="font-medium">{selectedOrderDelivery.delivery_person_name}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        {selectedOrderDelivery.delivery_address && (
                          <div>
                            <div className="text-gray-600 mb-2">عنوان التوصيل:</div>
                            <div className="bg-gray-50 p-4 rounded-xl text-gray-700">
                              <MapPin className="w-4 h-4 inline mr-1 mb-1" />
                              {selectedOrderDelivery.delivery_address}
                            </div>
                          </div>
                        )}
                        {selectedOrderDelivery.notes && (
                          <div className="mt-4">
                            <div className="text-gray-600 mb-2">ملاحظات:</div>
                            <div className="bg-gray-50 p-4 rounded-xl text-gray-700">
                              {selectedOrderDelivery.notes}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-8">
                <button
                  onClick={() => setShowViewOrderModal(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  إغلاق
                </button>
                <button
                  onClick={() => {
                    setShowAddItemModal(true);
                  }}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                >
                  <Plus className="w-5 h-5 inline ml-2" />
                  إضافة منتج
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Order Modal */}
      {showEditOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">تعديل الطلب #{selectedOrder.order_id}</h2>
                <button
                  onClick={() => setShowEditOrderModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEditOrder}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      العميل
                    </label>
                    <select
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={editForm.customer_id}
                      onChange={(e) => setEditForm({ ...editForm, customer_id: e.target.value })}
                    >
                      <option value="">بدون عميل</option>
                      {customers.map((customer) => (
                        <option key={customer.customer_id} value={customer.customer_id}>
                          {customer.name} ({customer.phone})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      القناة
                    </label>
                    <select
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={editForm.channel}
                      onChange={(e) => setEditForm({ ...editForm, channel: e.target.value })}
                    >
                      <option value="">-- اختر القناة --</option>
                      <option value="branch">الفرع</option>
                      <option value="website">الموقع</option>
                      <option value="instashop">انستاشوب</option>
                      <option value="talabat">طلبات</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      ملاحظات
                    </label>
                    <textarea
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      rows="3"
                      value={editForm.notes}
                      onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                      placeholder="ملاحظات حول الطلب"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowEditOrderModal(false)}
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

      {/* Payment Modal */}
      {showPaymentModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">دفع جديد للطلب #{selectedOrder.order_id}</h2>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6 p-6 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl">
                <div className="font-bold text-gray-800 mb-3">ملخص الطلب</div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-700">إجمالي الطلب:</span>
                    <span className="font-bold">{formatCurrency(selectedOrder.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">المدفوع بالفعل:</span>
                    <span className="font-bold">{formatCurrency(selectedOrder.paid_amount || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">المتبقي للدفع:</span>
                    <span className="font-bold text-red-600">{formatCurrency(selectedOrder.due_amount || selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleCreatePayment}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      طريقة الدفع *
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <label className="flex-1">
                        <input
                          type="radio"
                          className="sr-only peer"
                          value="cash"
                          checked={paymentForm.method === "cash"}
                          onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })}
                        />
                        <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-green-500 peer-checked:bg-green-50 text-center cursor-pointer transition-all">
                          <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
                          <div className="font-medium text-gray-900">كاش</div>
                        </div>
                      </label>
                      <label className="flex-1">
                        <input
                          type="radio"
                          className="sr-only peer"
                          value="visa"
                          checked={paymentForm.method === "visa"}
                          onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })}
                        />
                        <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-blue-500 peer-checked:bg-blue-50 text-center cursor-pointer transition-all">
                          <CreditCard className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                          <div className="font-medium text-gray-900">فيزا</div>
                        </div>
                      </label>
                      <label className="flex-1">
                        <input
                          type="radio"
                          className="sr-only peer"
                          value="wallet"
                          checked={paymentForm.method === "wallet"}
                          onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })}
                        />
                        <div className="p-4 border-2 border-gray-300 rounded-xl peer-checked:border-purple-500 peer-checked:bg-purple-50 text-center cursor-pointer transition-all">
                          <Package className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                          <div className="font-medium text-gray-900">محفظة</div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      حالة الدفع *
                    </label>
                    <select
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={paymentForm.status_id}
                      onChange={(e) => setPaymentForm({ ...paymentForm, status_id: e.target.value })}
                    >
                      <option value="">اختر الحالة</option>
                      {paymentStatuses.map((status) => (
                        <option key={status.status_id} value={status.status_id}>
                          {status.name === 'paid' ? 'مدفوع' :
                           status.name === 'pending delivery' ? 'في انتظار التوصيل' :
                           status.name === 'pending client' ? 'في انتظار العميل' :
                           status.name === 'pending bank' ? 'في انتظار البنك' : status.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      المبلغ *
                    </label>
                    <input
                      type="number"
                      required
                      min="0.01"
                      max={selectedOrder.due_amount || selectedOrder.total}
                      step="0.01"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                      placeholder="أدخل المبلغ"
                    />
                    <p className="text-sm text-gray-600 mt-3">
                      الحد الأقصى: {formatCurrency(selectedOrder.due_amount || selectedOrder.total)}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      ملاحظات (اختياري)
                    </label>
                    <textarea
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      rows="3"
                      value={paymentForm.notes}
                      onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                      placeholder="ملاحظات حول الدفع"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    إنشاء الدفع
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delivery Modal */}
      {showDeliveryModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">توصيل الطلب #{selectedOrder.order_id}</h2>
                <button
                  onClick={() => setShowDeliveryModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateDelivery}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      مندوب التوصيل (اختياري)
                    </label>
                    <select
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={deliveryForm.delivery_user_id}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, delivery_user_id: e.target.value })}
                    >
                      <option value="">بدون مندوب</option>
                      {deliveryPersons.map((person) => (
                        <option key={person.user_id} value={person.user_id}>
                          {person.name} ({person.phone})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      حالة التوصيل (اختياري)
                    </label>
                    <select
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={deliveryForm.status_id}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, status_id: e.target.value })}
                    >
                      <option value="">الحالة الافتراضية</option>
                      {deliveryStatuses.map((status) => (
                        <option key={status.status_id} value={status.status_id}>
                          {status.name === 'pending' ? 'قيد الانتظار' :
                           status.name === 'assigned' ? 'مخصص' :
                           status.name === 'picked_up' ? 'تم الاستلام' :
                           status.name === 'on_the_way' ? 'في الطريق' :
                           status.name === 'delivered' ? 'تم التوصيل' :
                           status.name === 'failed' ? 'فشل التوصيل' :
                           status.name === 'cancelled' ? 'ملغي' : status.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      عنوان التوصيل (اختياري)
                    </label>
                    <textarea
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      rows="3"
                      value={deliveryForm.delivery_address}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, delivery_address: e.target.value })}
                      placeholder="أدخل عنوان التوصيل"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      ملاحظات (اختياري)
                    </label>
                    <textarea
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      rows="3"
                      value={deliveryForm.notes}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, notes: e.target.value })}
                      placeholder="ملاحظات حول التوصيل"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowDeliveryModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    إنشاء التوصيل
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {showAddItemModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">إضافة منتج للطلب #{selectedOrder.order_id}</h2>
                <button
                  onClick={() => setShowAddItemModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddItemToOrder}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      المنتج *
                    </label>
                    <select
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={itemForm.product_id}
                      onChange={(e) => handleProductChange(e.target.value)}
                    >
                      <option value="">اختر منتج</option>
                      {products.map((product) => (
                        <option key={product.product_id} value={product.product_id}>
                          {product.name} ({product.type === 'simple' ? 'بسيط' : 'متغير'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {variations.length > 0 && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        المتغير
                      </label>
                      <select
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={itemForm.variation_id}
                        onChange={(e) => setItemForm({ ...itemForm, variation_id: e.target.value })}
                      >
                        <option value="">اختر متغير</option>
                        {variations.map((variation) => (
                          <option key={variation.variation_id} value={variation.variation_id}>
                            {variation.sku || `VAR-${variation.variation_id}`} - {formatCurrency(variation.price)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        الكمية *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={itemForm.quantity}
                        onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })}
                        placeholder="الكمية"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        السعر *
                      </label>
                      <input
                        type="number"
                        required
                        min="0.01"
                        step="0.01"
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={itemForm.price}
                        onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                        placeholder="السعر"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAddItemModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    إضافة المنتج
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
                <div>
                  <h2 className="text-xl font-bold text-gray-900">إحصائيات طلبات الفرع</h2>
                  <p className="text-gray-500 text-sm mt-1">{branch.name}</p>
                </div>
                <button
                  onClick={() => setShowStatsModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stats Filters */}
              <div className="bg-gray-50 p-4 rounded-xl mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={fetchOrderStats}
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
                      <div className="text-sm mb-1">إجمالي الطلبات</div>
                      <div className="text-2xl font-bold">{stats.stats?.total_orders || 0}</div>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="text-sm text-gray-500 mb-1">إيرادات الفرع</div>
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(stats.stats?.total_revenue || 0)}
                      </div>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="text-sm text-gray-500 mb-1">متوسط قيمة الطلب</div>
                      <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(stats.stats?.average_order_value || 0)}
                      </div>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="text-sm text-gray-500 mb-1">عملاء فريدون</div>
                      <div className="text-2xl font-bold text-purple-600">
                        {stats.stats?.unique_customers || 0}
                      </div>
                    </div>
                  </div>

                  {/* Channel Distribution */}
                  {stats.stats?.channels && stats.stats.channels.length > 0 && (
                    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                      <div className="p-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900">توزيع القنوات</h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">القناة</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">عدد الطلبات</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">الإيرادات</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">النسبة</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {stats.stats.channels.map((channel, index) => (
                              <tr key={index} className="hover:bg-gray-50">
                                <td className="py-3 px-4">
                                  {getChannelBadge(channel.channel)}
                                </td>
                                <td className="py-3 px-4">{channel.order_count}</td>
                                <td className="py-3 px-4">{formatCurrency(channel.total_revenue)}</td>
                                <td className="py-3 px-4">{channel.percentage}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Top Products */}
                  {stats.stats?.top_products && stats.stats.top_products.length > 0 && (
                    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                      <div className="p-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900">أفضل المنتجات مبيعاً في الفرع</h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">المنتج</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">العلامة التجارية</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">عدد الطلبات</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">الكمية المباعة</th>
                              <th className="py-3 px-4 text-right text-sm font-semibold text-gray-700">الإيرادات</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {stats.stats.top_products.map((product, index) => (
                              <tr key={index} className="hover:bg-gray-50">
                                <td className="py-3 px-4">{product.product_name}</td>
                                <td className="py-3 px-4">{product.brand_name || "-"}</td>
                                <td className="py-3 px-4">{product.order_count}</td>
                                <td className="py-3 px-4">{product.total_quantity}</td>
                                <td className="py-3 px-4 font-bold">{formatCurrency(product.total_revenue)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
                  <p className="mt-4 text-gray-600">جاري تحميل إحصائيات الفرع...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف الطلب #{selectedOrder.order_id}؟
                  <br />
                  <span className="text-sm text-red-600 font-medium">هذا الإجراء لا يمكن التراجع عنه</span>
                </p>
                <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-100">
                  <p className="text-sm text-red-700 font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    ⚠️ سيتم حذف جميع المنتجات والمدفوعات المرتبطة بهذا الطلب
                  </p>
                </div>
              </div>

              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setShowDeleteOrderModal(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleDeleteOrder}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                >
                  حذف الطلب
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {showCancelOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <XCircle className="w-8 h-8 text-yellow-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الإلغاء</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من إلغاء الطلب #{selectedOrder.order_id}؟
                  <br />
                  <span className="text-sm text-yellow-600 font-medium">سيتم استعادة المخزون في الفرع</span>
                </p>
                <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                  <div className="text-sm text-yellow-700 font-medium flex items-center gap-2 mb-2">
                    <Info className="w-4 h-4" />
                    تفاصيل الطلب:
                  </div>
                  <div className="text-sm text-gray-700 space-y-1">
                    <div>العميل: {selectedOrder.customer_name || "زائر"}</div>
                    <div>الإجمالي: {formatCurrency(selectedOrder.total)}</div>
                    <div>المنتجات: {selectedOrder.item_count || 0} منتج</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setShowCancelOrderModal(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleCancelOrder}
                  className="px-6 py-3 bg-yellow-600 text-white rounded-xl hover:bg-yellow-700 font-medium transition-colors"
                >
                  تأكيد الإلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}