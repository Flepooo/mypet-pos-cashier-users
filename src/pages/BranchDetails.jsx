"use client";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowRight,
  Building,
  MapPin,
  Phone,
  Calendar,
  Package,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  X,
  AlertCircle,
  ChevronRight,
  Filter,
  RefreshCw,
  Layers,
  Hash,
  Box,
  Tag,
  CreditCard,
  Receipt,
  BarChart,
  TrendingUp,
  TrendingDown,
  Download,
  Printer,
  Search,
  Clock,
  User,
  FileText,
  Wallet,
  ShoppingCart,
  Users,
  ShoppingBag,
  Truck,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
} from "lucide-react";

export default function BranchDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Stock states
  const [stockLoading, setStockLoading] = useState(false);
  const [stock, setStock] = useState([]);
  const [stockSummary, setStockSummary] = useState(null);
  
  // Expenses states
  const [expensesLoading, setExpensesLoading] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [expensesSummary, setExpensesSummary] = useState(null);
  
  // Orders states
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersSummary, setOrdersSummary] = useState(null);
  
  // Common states
  const [products, setProducts] = useState([]);
  const [variations, setVariations] = useState([]);
  const [otherBranches, setOtherBranches] = useState([]);
  const [activeTab, setActiveTab] = useState("stock"); // "stock", "expenses", or "orders"
  
  // Modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAddStockModal, setShowAddStockModal] = useState(false);
  const [showAdjustStockModal, setShowAdjustStockModal] = useState(false);
  const [showTransferStockModal, setShowTransferStockModal] = useState(false);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [showExpenseDetailsModal, setShowExpenseDetailsModal] = useState(false);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
  
  // Selected items
  const [selectedStockItem, setSelectedStockItem] = useState(null);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Form states
  const [stockForm, setStockForm] = useState({
    product_id: "",
    variation_id: "",
    quantity: "",
    expiry_date: ""
  });

  const [expenseForm, setExpenseForm] = useState({
    type: "out",
    amount: "",
    description: "",
    category: ""
  });

  const [adjustForm, setAdjustForm] = useState({
    adjustment: "",
    reason: "",
    notes: ""
  });

  const [transferForm, setTransferForm] = useState({
    to_branch_id: "",
    quantity: "",
    notes: ""
  });

  const [orderForm, setOrderForm] = useState({
    customer_id: "",
    channel: "branch",
    items: [],
    notes: ""
  });

  const [orderItemForm, setOrderItemForm] = useState({
    product_id: "",
    variation_id: "",
    quantity: "",
    price: ""
  });

  // Filter states
  const [stockFilters, setStockFilters] = useState({
    search: "",
    product_id: "",
    low_stock: false,
    expired: false
  });

  const [expenseFilters, setExpenseFilters] = useState({
    search: "",
    type: "",
    category: "",
    start_date: "",
    end_date: ""
  });

  const [orderFilters, setOrderFilters] = useState({
    search: "",
    channel: "",
    start_date: "",
    end_date: "",
    status: "",
    customer_id: ""
  });

  // Predefined expense categories
  const expenseCategories = [
    "رواتب",
    "إيجار",
    "كهرباء",
    "ماء",
    "إنترنت",
    "صيانة",
    "نقل",
    "إعلانات",
    "مستلزمات مكتبية",
    "أخرى"
  ];

  // Order channels
  const orderChannels = [
    { value: "branch", label: "فرع" },
    { value: "website", label: "موقع" },
    { value: "instashop", label: "إنستاشوب" },
    { value: "talabat", label: "طلبات" }
  ];

  // Order statuses
  const orderStatuses = [
    { value: "pending", label: "قيد الانتظار", color: "bg-yellow-100 text-yellow-800" },
    { value: "processing", label: "قيد المعالجة", color: "bg-blue-100 text-blue-800" },
    { value: "completed", label: "مكتمل", color: "bg-green-100 text-green-800" },
    { value: "cancelled", label: "ملغي", color: "bg-red-100 text-red-800" },
    { value: "delivered", label: "تم التوصيل", color: "bg-purple-100 text-purple-800" }
  ];

  const [customers, setCustomers] = useState([]);

  // Fetch branch details and data
  useEffect(() => {
    fetchBranchDetails();
    fetchProducts();
    fetchOtherBranches();
    fetchCustomers();
  }, [id]);

  useEffect(() => {
    if (branch) {
      if (activeTab === "stock") {
        fetchBranchStock();
      } else if (activeTab === "expenses") {
        fetchBranchExpenses();
      } else if (activeTab === "orders") {
        fetchBranchOrders();
      }
    }
  }, [branch, activeTab, stockFilters, expenseFilters, orderFilters]);

  const fetchBranchDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/branches/${id}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          navigate('/branches');
          return;
        }
        throw new Error("فشل في تحميل بيانات الفرع");
      }
      
      const data = await response.json();
      setBranch(data);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل في تحميل بيانات الفرع");
      navigate('/branches');
    } finally {
      setLoading(false);
    }
  };

  const fetchBranchStock = async () => {
    try {
      setStockLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      let url = `https://backend.mypet-eg.com/api/stock/branch/${id}`;
      const params = new URLSearchParams();
      
      if (stockFilters.product_id) {
        params.append('product_id', stockFilters.product_id);
      }
      if (stockFilters.low_stock) {
        params.append('low_stock', 'true');
      }
      if (stockFilters.expired) {
        params.append('expired', 'true');
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("فشل في تحميل المخزون");
      }
      
      const data = await response.json();
      let filteredStock = data.stock || [];
      
      // Filter by search term
      if (stockFilters.search) {
        const searchLower = stockFilters.search.toLowerCase();
        filteredStock = filteredStock.filter(item => 
          item.product_name?.toLowerCase().includes(searchLower) ||
          item.sku?.toLowerCase().includes(searchLower) ||
          item.brand_name?.toLowerCase().includes(searchLower)
        );
      }
      
      setStock(filteredStock);
      setStockSummary(data.summary || null);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل في تحميل المخزون");
    } finally {
      setStockLoading(false);
    }
  };

  const fetchBranchExpenses = async () => {
    try {
      setExpensesLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      let url = `https://backend.mypet-eg.com/api/expenses`;
      const params = new URLSearchParams();
      
      params.append('branch_id', id);
      
      if (expenseFilters.type) {
        params.append('type', expenseFilters.type);
      }
      if (expenseFilters.category) {
        params.append('category', expenseFilters.category);
      }
      if (expenseFilters.start_date) {
        params.append('start_date', expenseFilters.start_date);
      }
      if (expenseFilters.end_date) {
        params.append('end_date', expenseFilters.end_date);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("فشل في تحميل المصروفات");
      }
      
      const data = await response.json();
      let filteredExpenses = data.expenses || [];
      
      // Filter by search term
      if (expenseFilters.search) {
        const searchLower = expenseFilters.search.toLowerCase();
        filteredExpenses = filteredExpenses.filter(item => 
          item.description?.toLowerCase().includes(searchLower) ||
          item.category?.toLowerCase().includes(searchLower) ||
          item.created_by_name?.toLowerCase().includes(searchLower)
        );
      }
      
      setExpenses(filteredExpenses);
      setExpensesSummary(data.summary || null);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل في تحميل المصروفات");
    } finally {
      setExpensesLoading(false);
    }
  };

  const fetchBranchOrders = async () => {
    try {
      setOrdersLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      let url = `https://backend.mypet-eg.com/api/orders`;
      const params = new URLSearchParams();
      
      params.append('branch_id', id);
      params.append('page', '1');
      params.append('limit', '50');
      
      if (orderFilters.channel) {
        params.append('channel', orderFilters.channel);
      }
      if (orderFilters.start_date) {
        params.append('start_date', orderFilters.start_date);
      }
      if (orderFilters.end_date) {
        params.append('end_date', orderFilters.end_date);
      }
      if (orderFilters.status) {
        params.append('status', orderFilters.status);
      }
      if (orderFilters.customer_id) {
        params.append('customer_id', orderFilters.customer_id);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("فشل في تحميل الطلبات");
      }
      
      const data = await response.json();
      let filteredOrders = data.orders || [];
      
      // Filter by search term
      if (orderFilters.search) {
        const searchLower = orderFilters.search.toLowerCase();
        filteredOrders = filteredOrders.filter(order => 
          order.order_id.toString().includes(searchLower) ||
          order.customer_name?.toLowerCase().includes(searchLower) ||
          order.customer_phone?.includes(searchLower) ||
          order.total.toString().includes(searchLower)
        );
      }
      
      setOrders(filteredOrders);
      setOrdersSummary(data.summary || null);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل في تحميل الطلبات");
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/products", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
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
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/variations?product_id=${productId}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setVariations(data);
      } else {
        setVariations([]);
      }
    } catch (error) {
      console.error("Error fetching variations:", error);
      setVariations([]);
    }
  };

  const fetchOtherBranches = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/branches", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Filter out current branch
        const other = data.filter(branch => branch.branch_id != id);
        setOtherBranches(other);
      }
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  };

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/customers", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCustomers(data.customers || []);
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/orders/${orderId}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("فشل في تحميل تفاصيل الطلب");
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error:", error);
      throw error;
    }
  };

  // Delete branch
  const handleDeleteBranch = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/branches/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف الفرع");
      }
      
      navigate('/branches');
      alert("تم حذف الفرع بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف الفرع");
    }
  };

  // Add stock
  const handleAddStock = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/stock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          branch_id: parseInt(id),
          product_id: parseInt(stockForm.product_id),
          variation_id: stockForm.variation_id ? parseInt(stockForm.variation_id) : null,
          quantity: parseInt(stockForm.quantity),
          expiry_date: stockForm.expiry_date || null
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إضافة المخزون");
      }
      
      fetchBranchStock();
      setShowAddStockModal(false);
      setStockForm({
        product_id: "",
        variation_id: "",
        quantity: "",
        expiry_date: ""
      });
      alert("تم إضافة المخزون بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة المخزون");
    }
  };

  // Add expense
  const handleAddExpense = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          branch_id: parseInt(id),
          type: expenseForm.type,
          amount: parseFloat(expenseForm.amount),
          description: expenseForm.description,
          category: expenseForm.category || null
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إضافة المصروف");
      }
      
      fetchBranchExpenses();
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

  // Create order
  const handleCreateOrder = async (e) => {
    e.preventDefault();
    
    if (orderForm.items.length === 0) {
      alert("الرجاء إضافة منتجات للطلب");
      return;
    }
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          branch_id: parseInt(id),
          customer_id: orderForm.customer_id ? parseInt(orderForm.customer_id) : null,
          channel: orderForm.channel,
          items: orderForm.items,
          notes: orderForm.notes
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إنشاء الطلب");
      }
      
      fetchBranchOrders();
      setShowCreateOrderModal(false);
      setOrderForm({
        customer_id: "",
        channel: "branch",
        items: [],
        notes: ""
      });
      setOrderItemForm({
        product_id: "",
        variation_id: "",
        quantity: "",
        price: ""
      });
      alert("تم إنشاء الطلب بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إنشاء الطلب");
    }
  };

  // Add item to order form
  const handleAddItemToOrder = () => {
    if (!orderItemForm.product_id || !orderItemForm.quantity || !orderItemForm.price) {
      alert("الرجاء ملء جميع الحقول المطلوبة");
      return;
    }
    
    const product = products.find(p => p.product_id == orderItemForm.product_id);
    const variation = variations.find(v => v.variation_id == orderItemForm.variation_id);
    
    const newItem = {
      product_id: parseInt(orderItemForm.product_id),
      variation_id: orderItemForm.variation_id ? parseInt(orderItemForm.variation_id) : null,
      quantity: parseInt(orderItemForm.quantity),
      price: parseFloat(orderItemForm.price),
      product_name: product?.name || "غير معروف",
      variation_sku: variation?.sku
    };
    
    setOrderForm({
      ...orderForm,
      items: [...orderForm.items, newItem]
    });
    
    setOrderItemForm({
      product_id: "",
      variation_id: "",
      quantity: "",
      price: ""
    });
  };

  // Remove item from order form
  const handleRemoveItemFromOrder = (index) => {
    const newItems = [...orderForm.items];
    newItems.splice(index, 1);
    setOrderForm({ ...orderForm, items: newItems });
  };

  // Cancel order
  const handleCancelOrder = async (orderId) => {
    if (!confirm("هل أنت متأكد من إلغاء هذا الطلب؟")) {
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/orders/${orderId}/cancel`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          reason: "تم الإلغاء من قبل مدير الفرع"
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إلغاء الطلب");
      }
      
      fetchBranchOrders();
      alert("تم إلغاء الطلب بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إلغاء الطلب");
    }
  };

  // Delete order
  const handleDeleteOrder = async (orderId) => {
    if (!confirm("هل أنت متأكد من حذف هذا الطلب؟")) {
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/orders/${orderId}?force=true`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف الطلب");
      }
      
      fetchBranchOrders();
      alert("تم حذف الطلب بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف الطلب");
    }
  };

  // Adjust stock
  const handleAdjustStock = async (e) => {
    e.preventDefault();
    
    if (!selectedStockItem) return;
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/stock/${selectedStockItem.stock_id}/adjust`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          adjustment: parseInt(adjustForm.adjustment),
          reason: adjustForm.reason,
          notes: adjustForm.notes
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في تعديل المخزون");
      }
      
      fetchBranchStock();
      setShowAdjustStockModal(false);
      setSelectedStockItem(null);
      setAdjustForm({
        adjustment: "",
        reason: "",
        notes: ""
      });
      alert("تم تعديل المخزون بنجاح");
    } catch (error) {
      alert(error.message || "فشل في تعديل المخزون");
    }
  };

  // Transfer stock
  const handleTransferStock = async (e) => {
    e.preventDefault();
    
    if (!selectedStockItem) return;
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/stock/transfer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          from_branch_id: parseInt(id),
          to_branch_id: parseInt(transferForm.to_branch_id),
          product_id: selectedStockItem.product_id,
          variation_id: selectedStockItem.variation_id,
          quantity: parseInt(transferForm.quantity),
          notes: transferForm.notes
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في نقل المخزون");
      }
      
      fetchBranchStock();
      setShowTransferStockModal(false);
      setSelectedStockItem(null);
      setTransferForm({
        to_branch_id: "",
        quantity: "",
        notes: ""
      });
      alert("تم نقل المخزون بنجاح");
    } catch (error) {
      alert(error.message || "فشل في نقل المخزون");
    }
  };

  // Delete stock
  const handleDeleteStock = async (stockId) => {
    if (!confirm("هل أنت متأكد من حذف هذا المخزون؟")) {
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/stock/${stockId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف المخزون");
      }
      
      fetchBranchStock();
      alert("تم حذف المخزون بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف المخزون");
    }
  };

  // Delete expense
  const handleDeleteExpense = async (expenseId) => {
    if (!confirm("هل أنت متأكد من حذف هذا المصروف؟")) {
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/expenses/${expenseId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف المصروف");
      }
      
      fetchBranchExpenses();
      alert("تم حذف المصروف بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف المصروف");
    }
  };

  // View order details
  const handleViewOrderDetails = async (orderId) => {
    try {
      const orderDetails = await fetchOrderDetails(orderId);
      setSelectedOrder(orderDetails);
      setShowOrderDetailsModal(true);
    } catch (error) {
      alert("فشل في تحميل تفاصيل الطلب");
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return "0.00";
    return new Intl.NumberFormat('ar-EG', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount) + " ج.م";
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "لا يوجد";
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format time
  const formatTime = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get product variations when product is selected
  const handleProductChange = (productId) => {
    setStockForm(prev => ({ ...prev, product_id: productId, variation_id: "" }));
    if (productId) {
      fetchVariations(productId);
    } else {
      setVariations([]);
    }
  };

  const handleOrderProductChange = (productId) => {
    setOrderItemForm(prev => ({ ...prev, product_id: productId, variation_id: "" }));
    if (productId) {
      fetchVariations(productId);
    } else {
      setVariations([]);
    }
  };

  // Get stock status color
  const getStockStatusColor = (quantity) => {
    if (quantity <= 0) return "text-red-600 bg-red-50";
    if (quantity <= 10) return "text-yellow-600 bg-yellow-50";
    return "text-green-600 bg-green-50";
  };

  // Get stock status text
  const getStockStatusText = (quantity) => {
    if (quantity <= 0) return "نفذ";
    if (quantity <= 10) return "منخفض";
    return "متوفر";
  };

  // Get expense type color
  const getExpenseTypeColor = (type) => {
    return type === "add" ? "text-green-600 bg-green-50" : "text-red-600 bg-red-50";
  };

  // Get expense type icon
  const getExpenseTypeIcon = (type) => {
    return type === "add" ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />;
  };

  // Get expense type text
  const getExpenseTypeText = (type) => {
    return type === "add" ? "إيراد" : "مصروف";
  };

  // Get order status
  const getOrderStatus = (order) => {
    if (order.delivery_status === "delivered") return "delivered";
    if (order.delivery_status === "cancelled") return "cancelled";
    if (order.delivery_status === "processing") return "processing";
    return "pending";
  };

  // Get order status color
  const getOrderStatusColor = (order) => {
    const status = getOrderStatus(order);
    const statusObj = orderStatuses.find(s => s.value === status);
    return statusObj ? statusObj.color : "bg-gray-100 text-gray-800";
  };

  // Get order status text
  const getOrderStatusText = (order) => {
    const status = getOrderStatus(order);
    const statusObj = orderStatuses.find(s => s.value === status);
    return statusObj ? statusObj.label : "غير معروف";
  };

  // Get order status icon
  const getOrderStatusIcon = (order) => {
    const status = getOrderStatus(order);
    switch (status) {
      case "completed":
      case "delivered":
        return <CheckCircle className="w-4 h-4" />;
      case "cancelled":
        return <XCircle className="w-4 h-4" />;
      case "processing":
        return <ClockIcon className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  // Get channel text
  const getChannelText = (channel) => {
    const channelObj = orderChannels.find(c => c.value === channel);
    return channelObj ? channelObj.label : channel;
  };

  // Get category color
  const getCategoryColor = (category) => {
    const colors = [
      "bg-blue-100 text-blue-800",
      "bg-green-100 text-green-800",
      "bg-purple-100 text-purple-800",
      "bg-yellow-100 text-yellow-800",
      "bg-red-100 text-red-800",
      "bg-indigo-100 text-indigo-800",
      "bg-pink-100 text-pink-800",
      "bg-gray-100 text-gray-800"
    ];
    const index = Math.abs(hashCode(category)) % colors.length;
    return colors[index];
  };

  // Simple hash function
  const hashCode = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  };

  // Reset filters
  const resetStockFilters = () => {
    setStockFilters({
      search: "",
      product_id: "",
      low_stock: false,
      expired: false
    });
  };

  const resetExpenseFilters = () => {
    setExpenseFilters({
      search: "",
      type: "",
      category: "",
      start_date: "",
      end_date: ""
    });
  };

  const resetOrderFilters = () => {
    setOrderFilters({
      search: "",
      channel: "",
      start_date: "",
      end_date: "",
      status: "",
      customer_id: ""
    });
  };

  // Generate expense report
  const generateExpenseReport = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      let url = `https://backend.mypet-eg.com/api/expenses/report?branch_id=${id}&format=csv`;
      
      if (expenseFilters.start_date) {
        url += `&start_date=${expenseFilters.start_date}`;
      }
      if (expenseFilters.end_date) {
        url += `&end_date=${expenseFilters.end_date}`;
      }
      if (expenseFilters.type) {
        url += `&type=${expenseFilters.type}`;
      }
      if (expenseFilters.category) {
        url += `&category=${expenseFilters.category}`;
      }
      
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("فشل في توليد التقرير");
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `expense_report_branch_${id}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      
      alert("تم تحميل التقرير بنجاح");
    } catch (error) {
      alert(error.message || "فشل في توليد التقرير");
    }
  };

  // Generate order report
  const generateOrderReport = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      let url = `https://backend.mypet-eg.com/api/orders?branch_id=${id}&page=1&limit=10000`;
      
      if (orderFilters.start_date) {
        url += `&start_date=${orderFilters.start_date}`;
      }
      if (orderFilters.end_date) {
        url += `&end_date=${orderFilters.end_date}`;
      }
      if (orderFilters.channel) {
        url += `&channel=${orderFilters.channel}`;
      }
      
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("فشل في تحميل البيانات");
      }

      const data = await response.json();
      
      // Convert to CSV
      const headers = [
        'رقم الطلب',
        'العميل',
        'الهاتف',
        'القناة',
        'الحالة',
        'الإجمالي',
        'المدفوع',
        'المتبقي',
        'عدد المنتجات',
        'تاريخ الطلب'
      ];
      
      const rows = data.orders.map(order => [
        order.order_id,
        order.customer_name || 'غير معروف',
        order.customer_phone || '-',
        getChannelText(order.channel),
        getOrderStatusText(order),
        order.total,
        order.paid_amount,
        order.due_amount,
        order.item_count,
        formatDate(order.created_at)
      ]);
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `orders_report_branch_${id}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      
      alert("تم تحميل التقرير بنجاح");
    } catch (error) {
      alert(error.message || "فشل في توليد التقرير");
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center" dir="rtl">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">جاري تحميل بيانات الفرع...</p>
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="p-6 text-center" dir="rtl">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-600 mb-2">الفرع غير موجود</h2>
        <p className="text-gray-500 mb-6">الفرع الذي تبحث عنه غير موجود أو تم حذفه</p>
        <Link
          to="/branches"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 inline-flex items-center"
        >
          العودة للفروع
          <ArrowRight className="w-5 h-5 mr-2" />
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div className="flex items-center mb-4 md:mb-0">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center ml-4">
            <Building className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{branch.name}</h1>
            <div className="flex items-center mt-2">
              <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                #{branch.branch_id}
              </span>
              {branch.branch_id === 1 && (
                <span className="mr-3 px-3 py-1 bg-green-100 text-green-600 rounded-full text-sm font-medium">
                  الفرع الرئيسي
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 space-x-reverse">
          {activeTab === "stock" ? (
            <button
              onClick={() => setShowAddStockModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <Plus className="w-5 h-5 ml-2" />
              إضافة مخزون
            </button>
          ) : activeTab === "expenses" ? (
            <button
              onClick={() => setShowAddExpenseModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <Plus className="w-5 h-5 ml-2" />
              إضافة مصروف
            </button>
          ) : (
            <button
              onClick={() => setShowCreateOrderModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <Plus className="w-5 h-5 ml-2" />
              إنشاء طلب جديد
            </button>
          )}
          {branch.branch_id !== 1 && (
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center"
            >
              <Trash2 className="w-5 h-5 ml-2" />
              حذف الفرع
            </button>
          )}
        </div>
      </div>

      {/* Branch Info Summary */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center ml-4 flex-shrink-0">
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-700 mb-1">العنوان</h3>
              <p className="text-gray-800">{branch.address || "لا يوجد"}</p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center ml-4 flex-shrink-0">
              <Phone className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-700 mb-1">رقم الهاتف</h3>
              <p className="text-gray-800 text-lg font-medium">{branch.phone || "لا يوجد"}</p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center ml-4 flex-shrink-0">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-700 mb-1">تاريخ الإضافة</h3>
              <p className="text-gray-800">
                {branch.created_at ? new Date(branch.created_at).toLocaleDateString('ar-EG') : "غير معروف"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("stock")}
            className={`flex-1 px-6 py-3 text-center font-medium transition-colors ${
              activeTab === "stock"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-center justify-center">
              <Package className="w-5 h-5 ml-2" />
              المخزون
            </div>
          </button>
          <button
            onClick={() => setActiveTab("expenses")}
            className={`flex-1 px-6 py-3 text-center font-medium transition-colors ${
              activeTab === "expenses"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-center justify-center">
              <DollarSign className="w-5 h-5 ml-2" />
              المصروفات
            </div>
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex-1 px-6 py-3 text-center font-medium transition-colors ${
              activeTab === "orders"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 ml-2" />
              الطلبات
            </div>
          </button>
        </div>
      </div>

      {/* Stock Tab Content */}
      {activeTab === "stock" && (
        <>
          {/* Stock Summary */}
          {stockSummary && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">إجمالي المخزون</p>
                    <p className="text-2xl font-bold text-gray-800">{stockSummary.total_items}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">{stockSummary.total_products} منتج</p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">القيمة الإجمالية</p>
                    <p className="text-2xl font-bold text-gray-800">{formatCurrency(stockSummary.total_value)}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">قيمة المخزون الحالي</p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">مخزون منخفض</p>
                    <p className="text-2xl font-bold text-gray-800">{stockSummary.low_stock_count}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">منتجات تحتاج تعبئة</p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">منتهي الصلاحية</p>
                    <p className="text-2xl font-bold text-gray-800">{stockSummary.expired_count}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-red-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">منتجات منتهية</p>
              </div>
            </div>
          )}

          {/* Stock Filters */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">البحث</label>
                <input
                  type="text"
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={stockFilters.search}
                  onChange={(e) => setStockFilters({...stockFilters, search: e.target.value})}
                  placeholder="ابحث بالاسم أو SKU"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">المنتج</label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-lg bg-white"
                  value={stockFilters.product_id}
                  onChange={(e) => setStockFilters({...stockFilters, product_id: e.target.value})}
                >
                  <option value="">جميع المنتجات</option>
                  {products.map(product => (
                    <option key={product.product_id} value={product.product_id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex flex-col justify-end">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="ml-2"
                    checked={stockFilters.low_stock}
                    onChange={(e) => setStockFilters({...stockFilters, low_stock: e.target.checked})}
                  />
                  <span className="text-sm text-gray-700">عرض المخزون المنخفض فقط</span>
                </label>
                <label className="flex items-center mt-2">
                  <input
                    type="checkbox"
                    className="ml-2"
                    checked={stockFilters.expired}
                    onChange={(e) => setStockFilters({...stockFilters, expired: e.target.checked})}
                  />
                  <span className="text-sm text-gray-700">عرض المنتهي الصلاحية فقط</span>
                </label>
              </div>
              
              <div className="flex items-end space-x-3 space-x-reverse">
                <button
                  onClick={fetchBranchStock}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center"
                >
                  <RefreshCw className="w-5 h-5 ml-2" />
                  تحديث
                </button>
                <button
                  onClick={resetStockFilters}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  إعادة ضبط
                </button>
              </div>
            </div>
          </div>

          {/* Stock List */}
          <div className="bg-white rounded-xl border border-gray-200">
            {stockLoading ? (
              <div className="p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">جاري تحميل المخزون...</p>
              </div>
            ) : stock.length === 0 ? (
              <div className="p-8 text-center">
                <Layers className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-500 mb-2">لا يوجد مخزون</h3>
                <p className="text-gray-400 mb-6">ابدأ بإضافة مخزون جديد</p>
                <button
                  onClick={() => setShowAddStockModal(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                >
                  إضافة أول مخزون
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3 px-4 text-right text-gray-600">المنتج</th>
                      <th className="py-3 px-4 text-right text-gray-600">SKU</th>
                      <th className="py-3 px-4 text-right text-gray-600">الكمية</th>
                      <th className="py-3 px-4 text-right text-gray-600">القيمة</th>
                      <th className="py-3 px-4 text-right text-gray-600">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stock.map((item) => (
                      <tr key={item.stock_id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center ml-3">
                              <Package className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">
                                {item.product_name}
                                {item.variation_id && (
                                  <span className="text-xs text-gray-500 mr-2"> (متغير)</span>
                                )}
                              </div>
                              {item.brand_name && (
                                <div className="text-xs text-gray-500">{item.brand_name}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <Hash className="w-4 h-4 text-gray-400 ml-2" />
                            <span className="text-sm text-gray-600">{item.sku || `PRD-${item.product_id}`}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <Box className="w-4 h-4 text-gray-400 ml-2" />
                            <div>
                              <div className="font-medium text-gray-800">{item.quantity}</div>
                              <div className={`text-xs px-2 py-1 rounded ${getStockStatusColor(item.quantity)}`}>
                                {getStockStatusText(item.quantity)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-green-600">
                            {formatCurrency(item.total_value || 0)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatCurrency(item.sell_price || 0)} للقطعة
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <button
                              onClick={() => {
                                setSelectedStockItem(item);
                                setAdjustForm({ adjustment: "", reason: "", notes: "" });
                                setShowAdjustStockModal(true);
                              }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                              title="تعديل المخزون"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            {otherBranches.length > 0 && (
                              <button
                                onClick={() => {
                                  setSelectedStockItem(item);
                                  setTransferForm({ to_branch_id: "", quantity: "", notes: "" });
                                  setShowTransferStockModal(true);
                                }}
                                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
                                title="نقل المخزون"
                              >
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteStock(item.stock_id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="حذف المخزون"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Expenses Tab Content */}
      {activeTab === "expenses" && (
        <>
          {/* Expenses Summary */}
          {expensesSummary && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">إجمالي المصروفات</p>
                    <p className="text-2xl font-bold text-gray-800">{expensesSummary.total_expenses}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Receipt className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">عدد المصروفات</p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">إجمالي المبلغ</p>
                    <p className="text-2xl font-bold text-gray-800">{formatCurrency(expensesSummary.total_amount)}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">مجموع المصروفات</p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">إجمالي الإيرادات</p>
                    <p className="text-2xl font-bold text-green-600">{formatCurrency(expensesSummary.total_add)}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">مجموع الإيرادات</p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">إجمالي المصروفات</p>
                    <p className="text-2xl font-bold text-red-600">{formatCurrency(expensesSummary.total_out)}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <TrendingDown className="w-6 h-6 text-red-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">مجموع المصروفات</p>
              </div>
            </div>
          )}

          {/* Expenses Filters */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">البحث</label>
                <input
                  type="text"
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={expenseFilters.search}
                  onChange={(e) => setExpenseFilters({...expenseFilters, search: e.target.value})}
                  placeholder="ابحث بالوصف أو الفئة"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">النوع</label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-lg bg-white"
                  value={expenseFilters.type}
                  onChange={(e) => setExpenseFilters({...expenseFilters, type: e.target.value})}
                >
                  <option value="">جميع الأنواع</option>
                  <option value="add">إيرادات</option>
                  <option value="out">مصروفات</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">الفئة</label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-lg bg-white"
                  value={expenseFilters.category}
                  onChange={(e) => setExpenseFilters({...expenseFilters, category: e.target.value})}
                >
                  <option value="">جميع الفئات</option>
                  {expenseCategories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-end space-x-3 space-x-reverse">
                <button
                  onClick={fetchBranchExpenses}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center"
                >
                  <RefreshCw className="w-5 h-5 ml-2" />
                  تحديث
                </button>
                <button
                  onClick={generateExpenseReport}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                >
                  <Download className="w-5 h-5 ml-2" />
                  تقرير
                </button>
              </div>
            </div>
            
            {/* Date Range Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-2">من تاريخ</label>
                <input
                  type="date"
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={expenseFilters.start_date}
                  onChange={(e) => setExpenseFilters({...expenseFilters, start_date: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">إلى تاريخ</label>
                <input
                  type="date"
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={expenseFilters.end_date}
                  onChange={(e) => setExpenseFilters({...expenseFilters, end_date: e.target.value})}
                />
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={resetExpenseFilters}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 w-full"
                >
                  إعادة ضبط الفلاتر
                </button>
              </div>
            </div>
          </div>

          {/* Expenses List */}
          <div className="bg-white rounded-xl border border-gray-200">
            {expensesLoading ? (
              <div className="p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">جاري تحميل المصروفات...</p>
              </div>
            ) : expenses.length === 0 ? (
              <div className="p-8 text-center">
                <Receipt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-500 mb-2">لا يوجد مصروفات</h3>
                <p className="text-gray-400 mb-6">ابدأ بإضافة مصروف جديد</p>
                <button
                  onClick={() => setShowAddExpenseModal(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                >
                  إضافة أول مصروف
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3 px-4 text-right text-gray-600">النوع</th>
                      <th className="py-3 px-4 text-right text-gray-600">المبلغ</th>
                      <th className="py-3 px-4 text-right text-gray-600">الفئة</th>
                      <th className="py-3 px-4 text-right text-gray-600">الوصف</th>
                      <th className="py-3 px-4 text-right text-gray-600">التاريخ</th>
                      <th className="py-3 px-4 text-right text-gray-600">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((expense) => (
                      <tr key={expense.expense_id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ml-3 ${getExpenseTypeColor(expense.type)}`}>
                              {getExpenseTypeIcon(expense.type)}
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">
                                {getExpenseTypeText(expense.type)}
                              </div>
                              <div className="text-xs text-gray-500">
                                بواسطة: {expense.created_by_name || "غير معروف"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className={`text-lg font-bold ${expense.type === 'add' ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(expense.amount)}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {expense.category ? (
                            <span className={`px-3 py-1 rounded-full text-sm ${getCategoryColor(expense.category)}`}>
                              {expense.category}
                            </span>
                          ) : (
                            <span className="text-gray-400 text-sm">بدون فئة</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="max-w-xs">
                            <p className="text-gray-800">{expense.description || "لا يوجد وصف"}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm text-gray-600">
                            <div>{formatDate(expense.created_at)}</div>
                            <div className="text-gray-500">{formatTime(expense.created_at)}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <button
                              onClick={() => {
                                setSelectedExpense(expense);
                                setShowExpenseDetailsModal(true);
                              }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                              title="عرض التفاصيل"
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteExpense(expense.expense_id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="حذف المصروف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Orders Tab Content */}
      {activeTab === "orders" && (
        <>
          {/* Orders Summary */}
          {ordersSummary && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">إجمالي الطلبات</p>
                    <p className="text-2xl font-bold text-gray-800">{ordersSummary.total_orders}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <ShoppingCart className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">عدد الطلبات</p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">إجمالي المبيعات</p>
                    <p className="text-2xl font-bold text-gray-800">{formatCurrency(ordersSummary.total_value)}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">قيمة المبيعات</p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">إجمالي المدفوع</p>
                    <p className="text-2xl font-bold text-green-600">{formatCurrency(ordersSummary.total_paid)}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">المبالغ المدفوعة</p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">المتبقي</p>
                    <p className="text-2xl font-bold text-yellow-600">{formatCurrency(ordersSummary.total_due)}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500">المبالغ المتبقية</p>
              </div>
            </div>
          )}

          {/* Orders Filters */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">البحث</label>
                <input
                  type="text"
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={orderFilters.search}
                  onChange={(e) => setOrderFilters({...orderFilters, search: e.target.value})}
                  placeholder="ابحث برقم الطلب أو اسم العميل"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">القناة</label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-lg bg-white"
                  value={orderFilters.channel}
                  onChange={(e) => setOrderFilters({...orderFilters, channel: e.target.value})}
                >
                  <option value="">جميع القنوات</option>
                  {orderChannels.map(channel => (
                    <option key={channel.value} value={channel.value}>
                      {channel.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">الحالة</label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-lg bg-white"
                  value={orderFilters.status}
                  onChange={(e) => setOrderFilters({...orderFilters, status: e.target.value})}
                >
                  <option value="">جميع الحالات</option>
                  {orderStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-end space-x-3 space-x-reverse">
                <button
                  onClick={fetchBranchOrders}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center"
                >
                  <RefreshCw className="w-5 h-5 ml-2" />
                  تحديث
                </button>
                <button
                  onClick={generateOrderReport}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                >
                  <Download className="w-5 h-5 ml-2" />
                  تقرير
                </button>
              </div>
            </div>
            
            {/* Date Range Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-2">من تاريخ</label>
                <input
                  type="date"
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={orderFilters.start_date}
                  onChange={(e) => setOrderFilters({...orderFilters, start_date: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">إلى تاريخ</label>
                <input
                  type="date"
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={orderFilters.end_date}
                  onChange={(e) => setOrderFilters({...orderFilters, end_date: e.target.value})}
                />
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={resetOrderFilters}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 w-full"
                >
                  إعادة ضبط الفلاتر
                </button>
              </div>
            </div>
          </div>

          {/* Orders List */}
          <div className="bg-white rounded-xl border border-gray-200">
            {ordersLoading ? (
              <div className="p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">جاري تحميل الطلبات...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="p-8 text-center">
                <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-500 mb-2">لا يوجد طلبات</h3>
                <p className="text-gray-400 mb-6">ابدأ بإنشاء طلب جديد</p>
                <button
                  onClick={() => setShowCreateOrderModal(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                >
                  إنشاء أول طلب
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3 px-4 text-right text-gray-600">رقم الطلب</th>
                      <th className="py-3 px-4 text-right text-gray-600">العميل</th>
                      <th className="py-3 px-4 text-right text-gray-600">القناة</th>
                      <th className="py-3 px-4 text-right text-gray-600">الحالة</th>
                      <th className="py-3 px-4 text-right text-gray-600">المبلغ</th>
                      <th className="py-3 px-4 text-right text-gray-600">التاريخ</th>
                      <th className="py-3 px-4 text-right text-gray-600">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.order_id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center ml-3">
                              <Hash className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">#{order.order_id}</div>
                              <div className="text-xs text-gray-500">{order.item_count} منتج</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium text-gray-800">
                              {order.customer_name || "مشتري جديد"}
                            </div>
                            {order.customer_phone && (
                              <div className="text-xs text-gray-500">
                                <Phone className="w-3 h-3 inline ml-1" />
                                {order.customer_phone}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                            {getChannelText(order.channel)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ml-3 ${getOrderStatusColor(order)}`}>
                              {getOrderStatusIcon(order)}
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">
                                {getOrderStatusText(order)}
                              </div>
                              <div className="text-xs text-gray-500">
                                {order.paid_amount > 0 ? `${formatCurrency(order.paid_amount)} مدفوع` : "غير مدفوع"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-green-600">
                            {formatCurrency(order.total)}
                          </div>
                          <div className="text-xs text-gray-500">
                            <div>مدفوع: {formatCurrency(order.paid_amount)}</div>
                            <div>متبقي: {formatCurrency(order.due_amount)}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm text-gray-600">
                            <div>{formatDate(order.created_at)}</div>
                            <div className="text-gray-500">{formatTime(order.created_at)}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <button
                              onClick={() => handleViewOrderDetails(order.order_id)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                              title="عرض التفاصيل"
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                            {getOrderStatus(order) !== "cancelled" && (
                              <button
                                onClick={() => handleCancelOrder(order.order_id)}
                                className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg"
                                title="إلغاء الطلب"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteOrder(order.order_id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="حذف الطلب"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Add Stock Modal */}
      {showAddStockModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">إضافة مخزون جديد</h2>
                <button 
                  onClick={() => setShowAddStockModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddStock}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">المنتج *</label>
                    <select
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                      value={stockForm.product_id}
                      onChange={(e) => handleProductChange(e.target.value)}
                    >
                      <option value="">اختر منتج</option>
                      {products.map(product => (
                        <option key={product.product_id} value={product.product_id}>
                          {product.name} (ID: {product.product_id})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {variations.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium mb-2">المتغير (اختياري)</label>
                      <select
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                        value={stockForm.variation_id}
                        onChange={(e) => setStockForm({...stockForm, variation_id: e.target.value})}
                      >
                        <option value="">اختر متغير</option>
                        {variations.map(variation => (
                          <option key={variation.variation_id} value={variation.variation_id}>
                            {variation.sku || `VAR-${variation.variation_id}`}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">الكمية *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      value={stockForm.quantity}
                      onChange={(e) => setStockForm({...stockForm, quantity: e.target.value})}
                      placeholder="أدخل الكمية"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">تاريخ الانتهاء (اختياري)</label>
                    <input
                      type="date"
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      value={stockForm.expiry_date}
                      onChange={(e) => setStockForm({...stockForm, expiry_date: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 space-x-reverse mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAddStockModal(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    حفظ
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">إضافة مصروف جديد</h2>
                <button 
                  onClick={() => setShowAddExpenseModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddExpense}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">النوع *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setExpenseForm({...expenseForm, type: 'add'})}
                        className={`p-4 border rounded-lg flex items-center justify-center ${
                          expenseForm.type === 'add'
                            ? 'border-green-500 bg-green-50 text-green-600'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <TrendingUp className="w-5 h-5 ml-2" />
                        إيراد
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpenseForm({...expenseForm, type: 'out'})}
                        className={`p-4 border rounded-lg flex items-center justify-center ${
                          expenseForm.type === 'out'
                            ? 'border-red-500 bg-red-50 text-red-600'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <TrendingDown className="w-5 h-5 ml-2" />
                        مصروف
                      </button>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">المبلغ *</label>
                    <input
                      type="number"
                      required
                      min="0.01"
                      step="0.01"
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm({...expenseForm, amount: e.target.value})}
                      placeholder="أدخل المبلغ"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">الفئة (اختياري)</label>
                    <select
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                      value={expenseForm.category}
                      onChange={(e) => setExpenseForm({...expenseForm, category: e.target.value})}
                    >
                      <option value="">اختر فئة</option>
                      {expenseCategories.map(category => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">الوصف *</label>
                    <textarea
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      rows="3"
                      required
                      value={expenseForm.description}
                      onChange={(e) => setExpenseForm({...expenseForm, description: e.target.value})}
                      placeholder="وصف المصروف"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 space-x-reverse mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAddExpenseModal(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    حفظ
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      {showCreateOrderModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">إنشاء طلب جديد</h2>
                <button 
                  onClick={() => setShowCreateOrderModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleCreateOrder}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">العميل (اختياري)</label>
                    <select
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                      value={orderForm.customer_id}
                      onChange={(e) => setOrderForm({...orderForm, customer_id: e.target.value})}
                    >
                      <option value="">اختر عميل أو اتركه فارغاً</option>
                      {customers.map(customer => (
                        <option key={customer.customer_id} value={customer.customer_id}>
                          {customer.name} - {customer.phone}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">القناة *</label>
                    <select
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                      value={orderForm.channel}
                      onChange={(e) => setOrderForm({...orderForm, channel: e.target.value})}
                    >
                      {orderChannels.map(channel => (
                        <option key={channel.value} value={channel.value}>
                          {channel.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-4">إضافة منتجات</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">المنتج *</label>
                      <select
                        required
                        className="w-full p-2 border border-gray-300 rounded-lg bg-white"
                        value={orderItemForm.product_id}
                        onChange={(e) => handleOrderProductChange(e.target.value)}
                      >
                        <option value="">اختر منتج</option>
                        {products.map(product => (
                          <option key={product.product_id} value={product.product_id}>
                            {product.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    {variations.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium mb-2">المتغير</label>
                        <select
                          className="w-full p-2 border border-gray-300 rounded-lg bg-white"
                          value={orderItemForm.variation_id}
                          onChange={(e) => setOrderItemForm({...orderItemForm, variation_id: e.target.value})}
                        >
                          <option value="">اختر متغير</option>
                          {variations.map(variation => (
                            <option key={variation.variation_id} value={variation.variation_id}>
                              {variation.sku || `VAR-${variation.variation_id}`}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">الكمية *</label>
                      <input
                        type="number"
                        required
                        min="1"
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        value={orderItemForm.quantity}
                        onChange={(e) => setOrderItemForm({...orderItemForm, quantity: e.target.value})}
                        placeholder="الكمية"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">السعر *</label>
                      <input
                        type="number"
                        required
                        min="0.01"
                        step="0.01"
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        value={orderItemForm.price}
                        onChange={(e) => setOrderItemForm({...orderItemForm, price: e.target.value})}
                        placeholder="السعر"
                      />
                    </div>
                  </div>
                  
                  <button
                    type="button"
                    onClick={handleAddItemToOrder}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
                  >
                    <Plus className="w-5 h-5 ml-2" />
                    إضافة منتج
                  </button>
                </div>
                
                {orderForm.items.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium mb-4">المنتجات المضافة</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-300">
                            <th className="py-2 text-right">المنتج</th>
                            <th className="py-2 text-right">الكمية</th>
                            <th className="py-2 text-right">السعر</th>
                            <th className="py-2 text-right">المجموع</th>
                            <th className="py-2 text-right">الإجراء</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orderForm.items.map((item, index) => (
                            <tr key={index} className="border-b border-gray-200">
                              <td className="py-2">
                                {item.product_name}
                                {item.variation_sku && (
                                  <div className="text-xs text-gray-500">SKU: {item.variation_sku}</div>
                                )}
                              </td>
                              <td className="py-2">{item.quantity}</td>
                              <td className="py-2">{formatCurrency(item.price)}</td>
                              <td className="py-2 font-medium">{formatCurrency(item.quantity * item.price)}</td>
                              <td className="py-2">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItemFromOrder(index)}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td colSpan="3" className="py-2 text-left font-medium">الإجمالي:</td>
                            <td className="py-2 font-bold text-green-600">
                              {formatCurrency(orderForm.items.reduce((sum, item) => sum + (item.quantity * item.price), 0))}
                            </td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}
                
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">ملاحظات (اختياري)</label>
                  <textarea
                    className="w-full p-3 border border-gray-300 rounded-lg"
                    rows="3"
                    value={orderForm.notes}
                    onChange={(e) => setOrderForm({...orderForm, notes: e.target.value})}
                    placeholder="أي ملاحظات إضافية"
                  />
                </div>
                
                <div className="flex justify-end space-x-3 space-x-reverse">
                  <button
                    type="button"
                    onClick={() => setShowCreateOrderModal(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    disabled={orderForm.items.length === 0}
                  >
                    إنشاء الطلب
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Expense Details Modal */}
      {showExpenseDetailsModal && selectedExpense && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">تفاصيل المصروف</h2>
                <button 
                  onClick={() => setShowExpenseDetailsModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-600">رقم المصروف</span>
                    <span className="font-bold">#{selectedExpense.expense_id}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">التاريخ</span>
                    <span className="font-medium">{formatDate(selectedExpense.created_at)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-gray-600">الوقت</span>
                    <span className="font-medium">{formatTime(selectedExpense.created_at)}</span>
                  </div>
                </div>
                
                <div className={`p-4 rounded-lg ${selectedExpense.type === 'add' ? 'bg-green-50' : 'bg-red-50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      {selectedExpense.type === 'add' ? (
                        <TrendingUp className="w-5 h-5 text-green-600 ml-2" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-600 ml-2" />
                      )}
                      <span className="text-gray-600">النوع</span>
                    </div>
                    <span className={`font-bold ${selectedExpense.type === 'add' ? 'text-green-600' : 'text-red-600'}`}>
                      {getExpenseTypeText(selectedExpense.type)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">المبلغ</span>
                    <span className={`text-xl font-bold ${selectedExpense.type === 'add' ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(selectedExpense.amount)}
                    </span>
                  </div>
                </div>
                
                {selectedExpense.category && (
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="text-gray-600 mb-1">الفئة</div>
                    <span className={`px-3 py-1 rounded-full ${getCategoryColor(selectedExpense.category)}`}>
                      {selectedExpense.category}
                    </span>
                  </div>
                )}
                
                {selectedExpense.description && (
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="text-gray-600 mb-2">الوصف</div>
                    <p className="text-gray-800">{selectedExpense.description}</p>
                  </div>
                )}
                
                {selectedExpense.created_by_name && (
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center mb-2">
                      <User className="w-4 h-4 text-gray-600 ml-2" />
                      <span className="text-gray-600">تم الإضافة بواسطة</span>
                    </div>
                    <div className="font-medium">{selectedExpense.created_by_name}</div>
                    {selectedExpense.created_by_email && (
                      <div className="text-sm text-gray-500">{selectedExpense.created_by_email}</div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-center">
                  <button
                    onClick={() => setShowExpenseDetailsModal(false)}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {showOrderDetailsModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">تفاصيل الطلب #{selectedOrder.order_id}</h2>
                <button 
                  onClick={() => setShowOrderDetailsModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium mb-3">معلومات الطلب</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">رقم الطلب:</span>
                      <span className="font-bold">#{selectedOrder.order_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">التاريخ:</span>
                      <span className="font-medium">{formatDate(selectedOrder.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">الوقت:</span>
                      <span className="font-medium">{formatTime(selectedOrder.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">القناة:</span>
                      <span className="font-medium">{getChannelText(selectedOrder.channel)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">الحالة:</span>
                      <span className={`px-3 py-1 rounded-full ${getOrderStatusColor(selectedOrder)}`}>
                        {getOrderStatusText(selectedOrder)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium mb-3">المعلومات المالية</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">إجمالي الطلب:</span>
                      <span className="font-bold text-green-600">{formatCurrency(selectedOrder.total)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">المبلغ المدفوع:</span>
                      <span className="font-medium text-green-600">{formatCurrency(selectedOrder.paid_amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">المبلغ المتبقي:</span>
                      <span className="font-medium text-yellow-600">{formatCurrency(selectedOrder.due_amount)}</span>
                    </div>
                    {selectedOrder.refunded_amount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">المبلغ المسترد:</span>
                        <span className="font-medium text-red-600">{formatCurrency(selectedOrder.refunded_amount)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {selectedOrder.customer_name && (
                <div className="mb-6">
                  <h3 className="font-medium mb-3">معلومات العميل</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">الاسم:</span>
                      <span className="font-medium">{selectedOrder.customer_name}</span>
                    </div>
                    {selectedOrder.customer_phone && (
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600">الهاتف:</span>
                        <span className="font-medium">{selectedOrder.customer_phone}</span>
                      </div>
                    )}
                    {selectedOrder.customer_email && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">البريد الإلكتروني:</span>
                        <span className="font-medium">{selectedOrder.customer_email}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              <div className="mb-6">
                <h3 className="font-medium mb-3">المنتجات</h3>
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="py-2 px-4 text-right">المنتج</th>
                        <th className="py-2 px-4 text-right">الكمية</th>
                        <th className="py-2 px-4 text-right">السعر</th>
                        <th className="py-2 px-4 text-right">المجموع</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items && selectedOrder.items.map((item, index) => (
                        <tr key={index} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="py-2 px-4">
                            <div className="font-medium">{item.product_name}</div>
                            {item.brand_name && (
                              <div className="text-xs text-gray-500">{item.brand_name}</div>
                            )}
                            {item.sku && (
                              <div className="text-xs text-gray-500">SKU: {item.sku}</div>
                            )}
                          </td>
                          <td className="py-2 px-4">{item.quantity}</td>
                          <td className="py-2 px-4">{formatCurrency(item.price)}</td>
                          <td className="py-2 px-4 font-medium">{formatCurrency(item.quantity * item.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan="3" className="py-2 px-4 text-left font-bold">الإجمالي:</td>
                        <td className="py-2 px-4 font-bold text-green-600">{formatCurrency(selectedOrder.total)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
              
              {selectedOrder.payments && selectedOrder.payments.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium mb-3">المدفوعات</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    {selectedOrder.payments.map((payment, index) => (
                      <div key={index} className="flex justify-between items-center mb-2 pb-2 border-b border-gray-200 last:border-0 last:mb-0">
                        <div>
                          <div className="font-medium">{formatCurrency(payment.amount)}</div>
                          <div className="text-sm text-gray-500">{formatDate(payment.created_at)}</div>
                        </div>
                        <div className="text-right">
                          <div className={`px-2 py-1 rounded-full text-xs ${payment.status_name === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {payment.status_name}
                          </div>
                          {payment.created_by_name && (
                            <div className="text-xs text-gray-500">بواسطة: {payment.created_by_name}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedOrder.delivery && (
                <div className="mb-6">
                  <h3 className="font-medium mb-3">معلومات التوصيل</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">الحالة:</span>
                      <span className={`px-3 py-1 rounded-full ${getOrderStatusColor(selectedOrder)}`}>
                        {selectedOrder.delivery.status_name}
                      </span>
                    </div>
                    {selectedOrder.delivery.address && (
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600">العنوان:</span>
                        <span className="font-medium">{selectedOrder.delivery.address}</span>
                      </div>
                    )}
                    {selectedOrder.delivery.notes && (
                      <div className="mb-2">
                        <div className="text-gray-600 mb-1">ملاحظات:</div>
                        <p className="font-medium">{selectedOrder.delivery.notes}</p>
                      </div>
                    )}
                    {selectedOrder.delivery.updated_at && (
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>آخر تحديث:</span>
                        <span>{formatDate(selectedOrder.delivery.updated_at)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {selectedOrder.notes && (
                <div className="mb-6">
                  <h3 className="font-medium mb-3">ملاحظات</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-800">{selectedOrder.notes}</p>
                  </div>
                </div>
              )}
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-center">
                  <button
                    onClick={() => setShowOrderDetailsModal(false)}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {showAdjustStockModal && selectedStockItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">تعديل المخزون</h2>
                <button 
                  onClick={() => setShowAdjustStockModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <div className="font-medium text-gray-800 mb-2">المخزون الحالي</div>
                <div className="text-sm text-gray-600">
                  <div>المنتج: {selectedStockItem.product_name}</div>
                  <div>الكمية الحالية: {selectedStockItem.quantity}</div>
                  {selectedStockItem.sku && <div>SKU: {selectedStockItem.sku}</div>}
                </div>
              </div>
              
              <form onSubmit={handleAdjustStock}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">التعديل *</label>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <select
                        className="w-24 p-2 border border-gray-300 rounded-lg bg-white"
                        value={Math.sign(parseInt(adjustForm.adjustment) || 0)}
                        onChange={(e) => {
                          const sign = parseInt(e.target.value);
                          const absValue = Math.abs(parseInt(adjustForm.adjustment) || 0);
                          setAdjustForm({...adjustForm, adjustment: (sign * absValue).toString()});
                        }}
                      >
                        <option value="1">+ زيادة</option>
                        <option value="-1">- نقص</option>
                      </select>
                      <input
                        type="number"
                        required
                        min="1"
                        className="flex-1 p-2 border border-gray-300 rounded-lg"
                        value={Math.abs(parseInt(adjustForm.adjustment) || 0)}
                        onChange={(e) => {
                          const absValue = parseInt(e.target.value) || 0;
                          const sign = Math.sign(parseInt(adjustForm.adjustment) || 1);
                          setAdjustForm({...adjustForm, adjustment: (sign * absValue).toString()});
                        }}
                        placeholder="الكمية"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      الكمية الجديدة: {selectedStockItem.quantity + (parseInt(adjustForm.adjustment) || 0)}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">السبب *</label>
                    <select
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                      value={adjustForm.reason}
                      onChange={(e) => setAdjustForm({...adjustForm, reason: e.target.value})}
                    >
                      <option value="">اختر السبب</option>
                      <option value="تسليم">تسليم</option>
                      <option value="مرتجع">مرتجع</option>
                      <option value="تالف">تالف</option>
                      <option value="عينة">عينة</option>
                      <option value="جرد">جرد</option>
                      <option value="آخر">آخر</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">ملاحظات (اختياري)</label>
                    <textarea
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      rows="3"
                      value={adjustForm.notes}
                      onChange={(e) => setAdjustForm({...adjustForm, notes: e.target.value})}
                      placeholder="أي ملاحظات إضافية"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 space-x-reverse mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAdjustStockModal(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    حفظ التعديل
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Stock Modal */}
      {showTransferStockModal && selectedStockItem && otherBranches.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">نقل المخزون</h2>
                <button 
                  onClick={() => setShowTransferStockModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <div className="font-medium text-gray-800 mb-2">المخزون المحدد</div>
                <div className="text-sm text-gray-600">
                  <div>المنتج: {selectedStockItem.product_name}</div>
                  <div>الكمية المتاحة: {selectedStockItem.quantity}</div>
                  {selectedStockItem.sku && <div>SKU: {selectedStockItem.sku}</div>}
                </div>
              </div>
              
              <form onSubmit={handleTransferStock}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">الفرع الوجهة *</label>
                    <select
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                      value={transferForm.to_branch_id}
                      onChange={(e) => setTransferForm({...transferForm, to_branch_id: e.target.value})}
                    >
                      <option value="">اختر الفرع الوجهة</option>
                      {otherBranches.map(branch => (
                        <option key={branch.branch_id} value={branch.branch_id}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">الكمية *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max={selectedStockItem.quantity}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      value={transferForm.quantity}
                      onChange={(e) => setTransferForm({...transferForm, quantity: e.target.value})}
                      placeholder={`الحد الأقصى: ${selectedStockItem.quantity}`}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      الكمية المتبقية: {selectedStockItem.quantity - (parseInt(transferForm.quantity) || 0)}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">ملاحظات (اختياري)</label>
                    <textarea
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      rows="3"
                      value={transferForm.notes}
                      onChange={(e) => setTransferForm({...transferForm, notes: e.target.value})}
                      placeholder="سبب النقل أو أي ملاحظات"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 space-x-reverse mt-8">
                  <button
                    type="button"
                    onClick={() => setShowTransferStockModal(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    تأكيد النقل
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <h2 className="text-lg font-bold mb-2">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف الفرع "{branch.name}"؟
                  <br />
                  <span className="text-sm text-red-600">هذا الإجراء لا يمكن التراجع عنه</span>
                </p>
                {stockSummary && stockSummary.total_items > 0 && (
                  <div className="mt-3 p-3 bg-red-50 rounded-lg">
                    <p className="text-sm text-red-700">
                      ⚠️ هذا الفرع يحتوي على {stockSummary.total_items} وحدة مخزون
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex justify-center space-x-3 space-x-reverse">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleDeleteBranch}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  حذف الفرع
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}