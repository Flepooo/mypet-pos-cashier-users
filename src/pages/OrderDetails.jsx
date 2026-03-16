import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Download,
  Printer,
  RefreshCw,
  User,
  Phone,
  Calendar,
  Clock,
  Building,
  ShoppingBag,
  CreditCard,
  Truck,
  Package,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plus,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mail,
  MapPin,
  FileText,
  Receipt,
  Tag,
  DollarSign,
  Hash,
  Copy,
  Check,
  CreditCard as CardIcon,
  Shield,
  RotateCcw,
  Save,
  X,
  Search,
  Users,
  Home,
  ShoppingCart,
  Percent,
  Calculator,
  Box
} from "lucide-react";

export default function OrderDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [payments, setPayments] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [delivery, setDelivery] = useState(null);
  
  // Customer Management
  const [customers, setCustomers] = useState([]);
  const [searchCustomer, setSearchCustomer] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerAddresses, setCustomerAddresses] = useState([]);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "", address: "" });
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false);
  
  // Delivery Management
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [deliveryData, setDeliveryData] = useState({
    delivery_user_id: null,
    status_id: 1
  });
  const [deliveryStatuses, setDeliveryStatuses] = useState([]);
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  
  // Payment Management
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [newPayment, setNewPayment] = useState({
    method: "cash",
    amount: "",
    status_id: 1
  });
  const [paymentStatuses, setPaymentStatuses] = useState([]);
  
  // Refund Management
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [newRefund, setNewRefund] = useState({
    refund_type: "partial_amount",
    amount: "",
    reason: "",
    reason_details: "",
    restore_stock: true,
    items: []
  });
  
  const [activeTab, setActiveTab] = useState("details");
  const [copied, setCopied] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Fetch all order data
  const fetchOrderData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      // Fetch order
      const orderRes = await fetch(`https://backend.mypet-eg.com/api/orders/${id}`, {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (!orderRes.ok) {
        if (orderRes.status === 404) {
          navigate("/orders");
          return;
        }
        throw new Error("فشل في تحميل بيانات الطلب");
      }
      
      const orderData = await orderRes.json();
      setOrder(orderData);
      
      // Set data from the order response
      setPayments(orderData.payments || []);
      setRefunds(orderData.refunds || []);
      setDelivery(orderData.delivery);
      
      // Set selected customer from order
      if (orderData.customer_id) {
        setSelectedCustomer({
          customer_id: orderData.customer_id,
          name: orderData.customer_name,
          phone: orderData.customer_phone
        });
        
        // Fetch customer addresses
        fetchCustomerAddresses(orderData.customer_id);
      }
      
    } catch (error) {
      console.error("Error fetching order:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch("https://backend.mypet-eg.com/api/customers", {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  // Fetch customer addresses
  const fetchCustomerAddresses = async (customerId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch(`https://backend.mypet-eg.com/api/customers/${customerId}`, {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setCustomerAddresses(data.addresses || []);
      }
    } catch (error) {
      console.error("Error fetching customer addresses:", error);
    }
  };

  // Fetch delivery statuses
  const fetchDeliveryStatuses = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch("https://backend.mypet-eg.com/api/deliveries/statuses", {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setDeliveryStatuses(data.statuses || []);
      }
    } catch (error) {
      console.error("Error fetching delivery statuses:", error);
    }
  };

  // Fetch delivery persons
  const fetchDeliveryPersons = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch("https://backend.mypet-eg.com/api/deliveries/persons", {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setDeliveryPersons(data.delivery_persons || []);
      }
    } catch (error) {
      console.error("Error fetching delivery persons:", error);
    }
  };

  // Fetch payment statuses
  const fetchPaymentStatuses = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch("https://backend.mypet-eg.com/api/payments/statuses", {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setPaymentStatuses(data.statuses || []);
      }
    } catch (error) {
      console.error("Error fetching payment statuses:", error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchOrderData();
      fetchCustomers();
      fetchDeliveryStatuses();
      fetchDeliveryPersons();
      fetchPaymentStatuses();
    }
  }, [id]);

  // Update customer for order
  const updateOrderCustomer = async (customerId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch(`https://backend.mypet-eg.com/api/orders/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ customer_id: customerId })
      });
      
      if (res.ok) {
        setSuccess("تم تحديث العميل بنجاح");
        fetchOrderData();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const data = await res.json();
        throw new Error(data.error || "فشل في تحديث العميل");
      }
    } catch (error) {
      setError(error.message);
      setTimeout(() => setError(null), 3000);
    }
  };

  // Create new customer and assign to order
  const createNewCustomer = async () => {
    try {
      if (!newCustomer.phone.trim()) {
        setError("رقم الهاتف مطلوب");
        return;
      }
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const customerData = {
        name: newCustomer.name,
        phone: newCustomer.phone,
        addresses: newCustomer.address ? [newCustomer.address] : []
      };
      
      const res = await fetch("https://backend.mypet-eg.com/api/customers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(customerData)
      });
      
      if (res.ok) {
        const data = await res.json();
        updateOrderCustomer(data.customer_id);
        setShowCustomerModal(false);
        setNewCustomer({ name: "", phone: "", address: "" });
        setShowNewCustomerForm(false);
        fetchCustomers();
      } else {
        const data = await res.json();
        throw new Error(data.message || "فشل في إنشاء العميل");
      }
    } catch (error) {
      setError(error.message);
      setTimeout(() => setError(null), 3000);
    }
  };

  // Create or update delivery
  const createOrUpdateDelivery = async () => {
    try {
      if (!selectedCustomer) {
        setError("يجب تحديد عميل أولاً");
        return;
      }
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const url = delivery ? 
        `https://backend.mypet-eg.com/api/deliveries/${delivery.delivery_id}` :
        "https://backend.mypet-eg.com/api/deliveries";
      
      const method = delivery ? "PUT" : "POST";
      
      // Prepare the delivery data according to database schema
      const deliveryPayload = {
        order_id: id,
        status_id: deliveryData.status_id || 1
      };
      
      // Add delivery_user_id if selected
      if (deliveryData.delivery_user_id) {
        deliveryPayload.delivery_user_id = deliveryData.delivery_user_id;
      }
      
      console.log("Sending delivery data:", deliveryPayload);
      
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(deliveryPayload)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        console.error("Delivery API error:", errorData);
        throw new Error(errorData.error || errorData.message || "فشل في حفظ التوصيل");
      }
      
      const result = await res.json();
      console.log("Delivery API success:", result);
      
      setSuccess(delivery ? "تم تحديث التوصيل بنجاح" : "تم إنشاء التوصيل بنجاح");
      setShowDeliveryModal(false);
      setDeliveryData({ 
        delivery_user_id: null, 
        status_id: 1
      });
      
      // Refresh delivery data
      fetchOrderData();
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Delivery error:", error);
      setError(error.message || "حدث خطأ غير معروف");
      setTimeout(() => setError(null), 3000);
    }
  };

  // Initialize delivery modal with existing data
  const handleOpenDeliveryModal = () => {
    if (!selectedCustomer) {
      setError("يجب إضافة عميل أولاً لبدء التوصيل");
      return;
    }
    
    if (delivery) {
      // Load existing delivery data
      setDeliveryData({
        delivery_user_id: delivery.delivery_user_id || null,
        status_id: delivery.status_id || 1
      });
    } else {
      // Set default values
      setDeliveryData({
        delivery_user_id: null,
        status_id: 1
      });
    }
    
    setShowDeliveryModal(true);
  };

  // Create new payment
  const createPayment = async () => {
    try {
      if (!newPayment.amount || parseFloat(newPayment.amount) <= 0) {
        setError("المبلغ مطلوب ويجب أن يكون أكبر من صفر");
        return;
      }
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch("https://backend.mypet-eg.com/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          order_id: id,
          method: newPayment.method,
          status_id: newPayment.status_id,
          amount: parseFloat(newPayment.amount)
        })
      });
      
      if (res.ok) {
        setSuccess("تم إنشاء الدفع بنجاح");
        setShowPaymentModal(false);
        setNewPayment({ method: "cash", amount: "", status_id: 1 });
        fetchOrderData();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const data = await res.json();
        throw new Error(data.error || data.message || "فشل في إنشاء الدفع");
      }
    } catch (error) {
      setError(error.message);
      setTimeout(() => setError(null), 3000);
    }
  };

const createRefund = async () => {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    // For partial_items, prepare items array
    let requestData = {
      order_id: id,
      refund_type: newRefund.refund_type,
      reason: newRefund.reason,
      reason_details: newRefund.reason_details
    };
    
    if (newRefund.refund_type === "partial_items") {
      if (newRefund.items.length === 0) {
        setError("يجب تحديد منتجات للإرجاع");
        return;
      }
      requestData.items = newRefund.items.map(item => ({
        order_item_id: item.order_item_id,
        quantity: item.quantity,
        refund_amount: item.refund_amount,
        reason: newRefund.reason // Include reason at item level
      }));
    } else {
      if (!newRefund.amount || parseFloat(newRefund.amount) <= 0) {
        setError("المبلغ مطلوب ويجب أن يكون أكبر من صفر");
        return;
      }
      requestData.amount = parseFloat(newRefund.amount);
    }
    
    console.log("Sending refund data:", requestData);
    
    const res = await fetch("https://backend.mypet-eg.com/api/refunds", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(requestData)
    });
    
    if (res.ok) {
      const refundData = await res.json();
      const refundId = refundData.refund?.refund_id || refundData.refund_id;
      
      if (!refundId) {
        throw new Error("No refund ID returned");
      }
      
      // Approve the refund with stock restoration
      const approveRes = await fetch(`https://backend.mypet-eg.com/api/refunds/${refundId}/approve`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ 
          restore_stock: newRefund.restore_stock 
        })
      });
      
      if (!approveRes.ok) {
        const errorData = await approveRes.json();
        console.warn("Refund approved but stock restoration may have failed:", errorData);
      }
      
      setSuccess("تم إنشاء الموافقة على المردود بنجاح");
      setShowRefundModal(false);
      setNewRefund({
        refund_type: "partial_amount",
        amount: "",
        reason: "",
        reason_details: "",
        restore_stock: true,
        items: []
      });
      fetchOrderData();
      setTimeout(() => setSuccess(null), 3000);
    } else {
      const data = await res.json();
      throw new Error(data.error || "فشل في إنشاء المردود");
    }
  } catch (error) {
    setError(error.message);
    setTimeout(() => setError(null), 3000);
  }
};

  // Approve refund and restore stock
  const approveRefund = async (refundId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch(`https://backend.mypet-eg.com/api/refunds/${refundId}/approve`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ restore_stock: newRefund.restore_stock })
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "فشل في الموافقة على المردود");
      }
    } catch (error) {
      console.error("Error approving refund:", error);
    }
  };

  // Handle partial item selection for refund
  const handleItemSelection = (item) => {
    const existingIndex = newRefund.items.findIndex(i => i.order_item_id === item.order_item_id);
    
    if (existingIndex > -1) {
      // Remove item
      const updatedItems = [...newRefund.items];
      updatedItems.splice(existingIndex, 1);
      setNewRefund(prev => ({ ...prev, items: updatedItems }));
    } else {
      // Add item with full quantity as default
      const refundItem = {
        order_item_id: item.order_item_id,
        quantity: item.quantity,
        refund_amount: item.quantity * item.price
      };
      setNewRefund(prev => ({ ...prev, items: [...prev.items, refundItem] }));
    }
  };

  // Update refund item quantity
  const updateRefundItemQuantity = (itemId, quantity) => {
    const updatedItems = newRefund.items.map(item => {
      if (item.order_item_id === itemId) {
        const orderItem = order.items.find(i => i.order_item_id === itemId);
        const maxQuantity = orderItem ? orderItem.quantity : 0;
        const actualQuantity = Math.min(Math.max(1, quantity), maxQuantity);
        const price = orderItem ? orderItem.price : 0;
        return {
          ...item,
          quantity: actualQuantity,
          refund_amount: actualQuantity * price
        };
      }
      return item;
    });
    setNewRefund(prev => ({ ...prev, items: updatedItems }));
  };

  // Calculate total refund amount
  const calculateRefundTotal = () => {
    if (newRefund.refund_type === "partial_items") {
      return newRefund.items.reduce((sum, item) => sum + (item.refund_amount || 0), 0);
    }
    return parseFloat(newRefund.amount) || 0;
  };

  const copyOrderId = () => {
    if (order) {
      navigator.clipboard.writeText(`#${order.order_id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const toggleItemExpansion = (itemId) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "0.00 ج.م";
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 2
    }).format(parseFloat(amount));
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getChannelInfo = (channel) => {
    const channelMap = {
      'branch': { label: 'الفرع', color: 'bg-blue-100 text-blue-800', icon: Building },
      'website': { label: 'الموقع', color: 'bg-purple-100 text-purple-800', icon: ShoppingBag },
      'instashop': { label: 'إنستاشوب', color: 'bg-pink-100 text-pink-800', icon: ShoppingBag },
      'talabat': { label: 'طلبات', color: 'bg-orange-100 text-orange-800', icon: ShoppingBag }
    };
    return channelMap[channel] || { label: channel, color: 'bg-gray-100 text-gray-800', icon: ShoppingBag };
  };

  const getPaymentStatus = (paid, total) => {
    const paidAmount = parseFloat(paid) || 0;
    const totalAmount = parseFloat(total) || 0;
    
    if (paidAmount === 0) return { text: 'غير مدفوع', color: 'bg-red-100 text-red-800' };
    if (paidAmount < totalAmount) return { text: 'مدفوع جزئياً', color: 'bg-yellow-100 text-yellow-800' };
    if (paidAmount >= totalAmount) return { text: 'مدفوع بالكامل', color: 'bg-green-100 text-green-800' };
    return { text: 'غير محدد', color: 'bg-gray-100 text-gray-800' };
  };

  const getDeliveryStatus = (status) => {
    const statusMap = {
      'pending': { text: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      'assigned': { text: 'مُكلف', color: 'bg-blue-100 text-blue-800', icon: User },
      'delivered': { text: 'تم التسليم', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      'failed': { text: 'فشل التوصيل', color: 'bg-red-100 text-red-800', icon: XCircle },
      'cancelled': { text: 'ملغي', color: 'bg-gray-100 text-gray-800', icon: XCircle }
    };
    
    if (!status) return { text: 'غير محدد', color: 'bg-gray-100 text-gray-800', icon: AlertCircle };
    
    const statusKey = status.toLowerCase();
    return statusMap[statusKey] || { text: status, color: 'bg-gray-100 text-gray-800', icon: AlertCircle };
  };

  const getRefundStatus = (status) => {
    const statusMap = {
      'pending': { text: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-800' },
      'approved': { text: 'مقبول', color: 'bg-blue-100 text-blue-800' },
      'completed': { text: 'مكتمل', color: 'bg-green-100 text-green-800' },
      'rejected': { text: 'مرفوض', color: 'bg-red-100 text-red-800' }
    };
    return statusMap[status] || { text: status, color: 'bg-gray-100 text-gray-800' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">جاري تحميل بيانات الطلب...</p>
        </div>
      </div>
    );
  }

  if (!order && !error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6" dir="rtl">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-600 mb-2">الطلب غير موجود</h2>
          <p className="text-gray-500 mb-6">الطلب الذي تبحث عنه غير موجود أو تم حذفه</p>
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700"
          >
            <ArrowLeft className="w-4 h-4" />
            العودة للطلبات
          </Link>
        </div>
      </div>
    );
  }

  // Calculate totals
  const totalPaid = payments.reduce((sum, payment) => {
    if (payment.status_name === 'paid') {
      return sum + parseFloat(payment.amount || 0);
    }
    return sum;
  }, 0);
  
  const totalRefunded = refunds.reduce((sum, refund) => sum + parseFloat(refund.amount || 0), 0);
  const netTotal = parseFloat(order.total) - totalRefunded;
  const dueAmount = netTotal - totalPaid;
  
  const channelInfo = getChannelInfo(order.channel);
  const paymentStatus = getPaymentStatus(totalPaid, netTotal);
  const deliveryStatus = getDeliveryStatus(delivery?.status_name);

  const tabs = [
    { id: "details", label: "التفاصيل", icon: FileText },
    { id: "payments", label: "المدفوعات", icon: CreditCard, count: payments.length },
    { id: "refunds", label: "المردودات", icon: RotateCcw, count: refunds.length },
    { id: "delivery", label: "التوصيل", icon: Truck },
    { id: "items", label: "المنتجات", icon: Package, count: order.items?.length || 0 }
  ];

  // Filter customers based on search
  const filteredCustomers = customers.filter(customer =>
    customer.name?.toLowerCase().includes(searchCustomer.toLowerCase()) ||
    customer.phone?.includes(searchCustomer)
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6" dir="rtl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link
              to="/orders"
              className="p-2 hover:bg-white rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-gray-900">طلب #{order.order_id}</h1>
                <button
                  onClick={copyOrderId}
                  className="p-1 text-gray-400 hover:text-gray-600"
                  title="نسخ رقم الطلب"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(order.created_at)}</span>
                <span className="flex items-center gap-1">
                  {React.createElement(channelInfo.icon, { className: "w-4 h-4" })}
                  <span className={`px-2 py-1 rounded-full text-xs ${channelInfo.color}`}>
                    {channelInfo.label}
                  </span>
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={fetchOrderData}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              تحديث
            </button>
            <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2">
              <Printer className="w-4 h-4" />
              طباعة
            </button>
            <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2">
              <Download className="w-4 h-4" />
              تصدير
            </button>
          </div>
        </div>
        
        {/* Success/Error Alerts */}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-700">{success}</p>
            </div>
          </div>
        )}
        
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <div>
                <p className="text-red-700 font-medium">حدث خطأ</p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 mb-1">المبلغ الإجمالي</p>
                <p className="text-xl font-bold">{formatCurrency(order.total)}</p>
              </div>
              <DollarSign className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 mb-1">حالة الدفع</p>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${paymentStatus.color}`}>
                    {paymentStatus.text}
                  </span>
                  <span className="text-sm text-gray-600">{formatCurrency(totalPaid)}</span>
                </div>
              </div>
              <CardIcon className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 mb-1">حالة التوصيل</p>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${deliveryStatus.color}`}>
                    {deliveryStatus.text}
                  </span>
                </div>
              </div>
              <Truck className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 mb-1">المتبقي</p>
                <p className={`text-xl font-bold ${dueAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatCurrency(dueAmount)}
                </p>
              </div>
              <Hash className="w-6 h-6 text-gray-400" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 border-b border-gray-200">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 font-medium flex items-center gap-2 border-b-2 transition-colors ${
                  isActive
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.count !== undefined && (
                  <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      
      {/* Main Content */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        {/* Details Tab */}
        {activeTab === "details" && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-6">
                {/* Customer Info with Edit */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <User className="w-5 h-5 text-gray-500" />
                      معلومات العميل
                    </h2>
                    <button
                      onClick={() => setShowCustomerModal(true)}
                      className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
                    >
                      <Edit2 className="w-4 h-4" />
                      {selectedCustomer ? 'تعديل' : 'إضافة عميل'}
                    </button>
                  </div>
                  
                  {selectedCustomer ? (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                            <User className="w-6 h-6 text-red-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg">
                              {selectedCustomer.name || "زائر"}
                            </h3>
                            {selectedCustomer.phone && (
                              <div className="flex items-center gap-2 text-gray-600 mt-1">
                                <Phone className="w-4 h-4" />
                                <span>{selectedCustomer.phone}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <Link
                          to={`/customers/${selectedCustomer.customer_id}`}
                          className="text-red-600 hover:text-red-700 text-sm flex items-center gap-1"
                        >
                          <ExternalLink className="w-4 h-4" />
                          ملف العميل
                        </Link>
                      </div>
                      
                      {/* Customer Addresses */}
                      {customerAddresses.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <p className="text-sm font-medium text-gray-700 mb-2">عناوين العميل:</p>
                          <div className="space-y-2">
                            {customerAddresses.map((address, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                                <MapPin className="w-4 h-4 mt-0.5" />
                                <span>{address}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-lg p-6 text-center">
                      <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 mb-3">لم يتم إضافة عميل لهذا الطلب</p>
                      <button
                        onClick={() => setShowCustomerModal(true)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        إضافة عميل
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Order Summary */}
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-gray-500" />
                    ملخص الطلب
                  </h2>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">المجموع الفرعي</span>
                        <span className="font-medium">{formatCurrency(order.total)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">المدفوع</span>
                        <span className="font-medium text-green-600">{formatCurrency(totalPaid)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">المسترد</span>
                        <span className="font-medium text-blue-600">{formatCurrency(totalRefunded)}</span>
                      </div>
                      <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                        <span className="text-gray-600">المتبقي</span>
                        <span className={`font-bold ${dueAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {formatCurrency(dueAmount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Right Column */}
              <div className="space-y-6">
                {/* Order Info */}
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-4">معلومات الطلب</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">رقم الطلب</span>
                      <span className="font-medium">#{order.order_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">التاريخ</span>
                      <span className="font-medium">{formatDateTime(order.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">القناة</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${channelInfo.color}`}>
                        {channelInfo.label}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">الفرع</span>
                      <span className="font-medium">{order.branch_name || "غير محدد"}</span>
                    </div>
                    {order.created_by_name && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">تم الإنشاء بواسطة</span>
                        <span className="font-medium">{order.created_by_name}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Branch Info */}
                {order.branch_name && (
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Building className="w-5 h-5 text-gray-500" />
                      معلومات الفرع
                    </h2>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="font-medium mb-2">{order.branch_name}</p>
                      {order.branch_address && (
                        <div className="flex items-start gap-2 text-sm text-gray-600 mb-1">
                          <MapPin className="w-4 h-4 mt-0.5" />
                          <span>{order.branch_address}</span>
                        </div>
                      )}
                      {order.branch_phone && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span>{order.branch_phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Payments Tab */}
        {activeTab === "payments" && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">المدفوعات</h2>
              <button 
                onClick={() => setShowPaymentModal(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                دفع جديد
              </button>
            </div>
            
            {/* Payment Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">الإجمالي</p>
                  <p className="font-bold text-lg">{formatCurrency(order.total)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">المدفوع</p>
                  <p className="font-bold text-lg text-green-600">{formatCurrency(totalPaid)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">المسترد</p>
                  <p className="font-bold text-lg text-blue-600">{formatCurrency(totalRefunded)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">المتبقي</p>
                  <p className={`font-bold text-lg ${dueAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatCurrency(dueAmount)}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Payment Methods Summary */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-700 mb-3">طرق الدفع</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {['cash', 'visa', 'wallet'].map(method => {
                  const methodPayments = payments.filter(p => p.method === method);
                  const methodTotal = methodPayments.reduce((sum, p) => {
                    if (p.status_name === 'paid') {
                      return sum + parseFloat(p.amount || 0);
                    }
                    return sum;
                  }, 0);
                  
                  if (methodPayments.length === 0) return null;
                  
                  return (
                    <div key={method} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`p-2 rounded ${
                            method === 'cash' ? 'bg-green-100' :
                            method === 'visa' ? 'bg-blue-100' :
                            'bg-purple-100'
                          }`}>
                            <CreditCard className={`w-4 h-4 ${
                              method === 'cash' ? 'text-green-600' :
                              method === 'visa' ? 'text-blue-600' :
                              'text-purple-600'
                            }`} />
                          </div>
                          <span className="font-medium">
                            {method === 'cash' ? 'كاش' :
                             method === 'visa' ? 'فيزا' :
                             'محفظة'}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatCurrency(methodTotal)}</p>
                          <p className="text-xs text-gray-500">{methodPayments.length} عملية</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Payment List */}
            {payments.length > 0 ? (
              <div>
                <h3 className="font-medium text-gray-700 mb-3">سجل المدفوعات</h3>
                <div className="space-y-3">
                  {payments.map((payment, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <div className={`p-2 rounded-lg ${
                              payment.method === 'cash' ? 'bg-green-100 text-green-600' :
                              payment.method === 'visa' ? 'bg-blue-100 text-blue-600' :
                              'bg-purple-100 text-purple-600'
                            }`}>
                              <CreditCard className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-medium">
                                {payment.method === 'cash' ? 'كاش' :
                                 payment.method === 'visa' ? 'فيزا' :
                                 'محفظة'}
                              </p>
                              <p className="text-sm text-gray-500">{formatDate(payment.created_at)}</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg mb-1">{formatCurrency(payment.amount)}</p>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            payment.status_name === 'paid' ? 'bg-green-100 text-green-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {payment.status_name === 'paid' ? 'مدفوع' : 'معلق'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">لا توجد مدفوعات</p>
                <p className="text-sm text-gray-400 mt-2">لم يتم تسجيل أي مدفوعات لهذا الطلب بعد</p>
              </div>
            )}
          </div>
        )}
        
        {/* Refunds Tab */}
        {activeTab === "refunds" && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">المردودات</h2>
              <button 
                onClick={() => setShowRefundModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                مردود جديد
              </button>
            </div>
            
            {/* Refund Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">عدد المردودات</p>
                  <p className="font-bold text-lg">{refunds.length}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">إجمالي المسترد</p>
                  <p className="font-bold text-lg text-blue-600">{formatCurrency(totalRefunded)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">نسبة الاسترداد</p>
                  <p className="font-bold text-lg">
                    {order.total > 0 ? ((totalRefunded / order.total) * 100).toFixed(1) : 0}%
                  </p>
                </div>
              </div>
            </div>
            
            {/* Refund Status Summary */}
            {refunds.length > 0 && (
              <div className="mb-6">
                <h3 className="font-medium text-gray-700 mb-3">حالات المردودات</h3>
                <div className="flex flex-wrap gap-2">
                  {['pending', 'approved', 'completed', 'rejected'].map(status => {
                    const statusRefunds = refunds.filter(r => r.status === status);
                    const statusTotal = statusRefunds.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
                    
                    if (statusRefunds.length === 0) return null;
                    
                    const statusInfo = getRefundStatus(status);
                    
                    return (
                      <div key={status} className="flex-1 min-w-[120px] bg-gray-50 rounded-lg p-3">
                        <div className={`px-2 py-1 rounded-full text-xs ${statusInfo.color} inline-block mb-2`}>
                          {statusInfo.text}
                        </div>
                        <p className="font-bold">{formatCurrency(statusTotal)}</p>
                        <p className="text-xs text-gray-500">{statusRefunds.length} مردود</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* Refund List */}
            {refunds.length > 0 ? (
              <div>
                <h3 className="font-medium text-gray-700 mb-3">سجل المردودات</h3>
                <div className="space-y-3">
                  {refunds.map((refund, index) => {
                    const statusBadge = getRefundStatus(refund.status);
                    
                    return (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <p className="font-medium">مردود #{refund.refund_id}</p>
                            <p className="text-sm text-gray-500">{formatDate(refund.created_at)}</p>
                            <p className="text-sm text-gray-600 mt-2">
                              نوع: {refund.refund_type === 'full_order' ? 'إرجاع كامل' :
                                    refund.refund_type === 'partial_items' ? 'إرجاع جزئي' :
                                    'مبلغ جزئي'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg mb-1">{formatCurrency(refund.amount)}</p>
                            <span className={`px-2 py-1 rounded-full text-xs ${statusBadge.color}`}>
                              {statusBadge.text}
                            </span>
                          </div>
                        </div>
                        
                        {refund.reason && (
                          <div className="bg-gray-50 rounded p-3">
                            <p className="text-sm font-medium text-gray-700 mb-1">السبب:</p>
                            <p className="text-gray-600">{refund.reason}</p>
                          </div>
                        )}
                        
                        {refund.reason_details && (
                          <p className="text-sm text-gray-600 mt-2">{refund.reason_details}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <RotateCcw className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">لا توجد مردودات</p>
                <p className="text-sm text-gray-400 mt-2">لم يتم تسجيل أي مردودات لهذا الطلب</p>
              </div>
            )}
          </div>
        )}
        
        {/* Delivery Tab */}
        {activeTab === "delivery" && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">التوصيل</h2>
              <button 
                onClick={handleOpenDeliveryModal}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
              >
                {delivery ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {delivery ? 'تعديل التوصيل' : 'إضافة التوصيل'}
              </button>
            </div>
            
            {delivery ? (
              <div className="space-y-6">
                {/* Delivery Status */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${deliveryStatus.color.split(' ')[0]}`}>
                        {React.createElement(deliveryStatus.icon, { className: "w-5 h-5" })}
                      </div>
                      <div>
                        <p className="font-medium">{deliveryStatus.text}</p>
                        <p className="text-sm text-gray-500">
                          آخر تحديث: {formatDate(delivery.updated_at)}
                        </p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm ${deliveryStatus.color}`}>
                      {deliveryStatus.text}
                    </span>
                  </div>
                </div>
                
                {/* Delivery Person Only */}
                <div>
                  <h3 className="font-medium text-gray-700 mb-3">مندوب التوصيل</h3>
                  {delivery.delivery_person_name ? (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium">{delivery.delivery_person_name}</p>
                          {delivery.delivery_person_phone && (
                            <p className="text-sm text-gray-600">{delivery.delivery_person_phone}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-lg p-4 text-center">
                      <p className="text-gray-500">لم يتم تخصيص مندوب</p>
                    </div>
                  )}
                </div>
                
                {/* Delivery Timeline */}
                <div>
                  <h3 className="font-medium text-gray-700 mb-3">التوقيت</h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">تاريخ الإنشاء</span>
                      <span>{formatDate(delivery.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">آخر تحديث</span>
                      <span>{formatDate(delivery.updated_at)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">لم يتم بدء التوصيل بعد</p>
                {!selectedCustomer ? (
                  <p className="text-sm text-red-500 mb-4">يجب إضافة عميل أولاً لبدء التوصيل</p>
                ) : (
                  <button 
                    onClick={handleOpenDeliveryModal}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    بدء التوصيل
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        
        {/* Items Tab */}
        {activeTab === "items" && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">المنتجات</h2>
              <div className="text-gray-600">{order.items?.length || 0} منتجات</div>
            </div>
            
            {order.items && order.items.length > 0 ? (
              <div className="space-y-4">
                {order.items.map((item, index) => {
                  const isExpanded = expandedItems[item.order_item_id];
                  const itemTotal = parseFloat(item.quantity * item.price);
                  
                  return (
                    <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="p-4 hover:bg-gray-50">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                <Package className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="font-medium">{item.product_name}</p>
                                {item.brand_name && (
                                  <p className="text-sm text-gray-600">{item.brand_name}</p>
                                )}
                                {item.variation_sku && (
                                  <p className="text-xs text-gray-500">متغير: {item.variation_sku}</p>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="font-bold text-lg">{formatCurrency(itemTotal)}</p>
                            <div className="flex items-center gap-4 mt-2">
                              <span className="text-gray-600">{item.quantity} × {formatCurrency(item.price)}</span>
                              <button
                                onClick={() => toggleItemExpansion(item.order_item_id)}
                                className="text-gray-400 hover:text-gray-600"
                              >
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {isExpanded && (
                        <div className="bg-gray-50 p-4 border-t border-gray-200">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-gray-600 mb-2">تفاصيل المنتج</p>
                              <div className="space-y-1">
                                {item.product_type && (
                                  <p className="text-sm"><span className="font-medium">النوع:</span> {item.product_type}</p>
                                )}
                                <p className="text-sm"><span className="font-medium">الكود:</span> {item.product_id}</p>
                                {item.variation_price && (
                                  <p className="text-sm"><span className="font-medium">سعر المتغير:</span> {formatCurrency(item.variation_price)}</p>
                                )}
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-600 mb-2">حساب السعر</p>
                              <div className="space-y-1">
                                <p className="text-sm"><span className="font-medium">الكمية:</span> {item.quantity}</p>
                                <p className="text-sm"><span className="font-medium">سعر الوحدة:</span> {formatCurrency(item.price)}</p>
                                <p className="text-sm font-medium"><span className="font-medium">المجموع:</span> {formatCurrency(itemTotal)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {/* Order Total */}
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-lg">الإجمالي</span>
                    <span className="font-bold text-xl text-red-600">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">لا توجد منتجات في هذا الطلب</p>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Customer Modal */}
      {showCustomerModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">{selectedCustomer ? 'تعديل العميل' : 'إضافة عميل'}</h3>
                <button
                  onClick={() => {
                    setShowCustomerModal(false);
                    setSearchCustomer("");
                    setNewCustomer({ name: "", phone: "", address: "" });
                    setShowNewCustomerForm(false);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {!showNewCustomerForm ? (
                <>
                  {/* Search Existing Customers */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      بحث عن عميل موجود
                    </label>
                    <div className="relative">
                      <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={searchCustomer}
                        onChange={(e) => setSearchCustomer(e.target.value)}
                        placeholder="ابحث بالاسم أو رقم الهاتف"
                        className="w-full p-3 pr-10 border border-gray-300 rounded-lg"
                      />
                    </div>
                    
                    {/* Customer List */}
                    <div className="mt-3 max-h-60 overflow-y-auto">
                      {filteredCustomers.length > 0 ? (
                        filteredCustomers.slice(0, 5).map(customer => (
                          <div
                            key={customer.customer_id}
                            onClick={() => {
                              updateOrderCustomer(customer.customer_id);
                              setShowCustomerModal(false);
                              setSearchCustomer("");
                            }}
                            className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer flex items-center justify-between mb-2 border border-gray-200"
                          >
                            <div>
                              <p className="font-medium">{customer.name || "زائر"}</p>
                              <p className="text-sm text-gray-500">{customer.phone}</p>
                            </div>
                            <Users className="w-5 h-5 text-gray-400" />
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-4">
                          <User className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                          <p className="text-gray-500">لم يتم العثور على عملاء</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Divider */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">أو</span>
                    </div>
                  </div>
                  
                  {/* Add New Customer Button */}
                  <button
                    onClick={() => setShowNewCustomerForm(true)}
                    className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    إضافة عميل جديد
                  </button>
                </>
              ) : (
                /* New Customer Form */
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-700 mb-2">إضافة عميل جديد</h4>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      اسم العميل (اختياري)
                    </label>
                    <input
                      type="text"
                      value={newCustomer.name}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="أدخل اسم العميل"
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رقم الهاتف *
                    </label>
                    <input
                      type="tel"
                      value={newCustomer.phone}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="أدخل رقم الهاتف"
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      العنوان (اختياري)
                    </label>
                    <textarea
                      value={newCustomer.address}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="أدخل عنوان العميل"
                      className="w-full p-3 border border-gray-300 rounded-lg h-24"
                    />
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setShowNewCustomerForm(false)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      رجوع
                    </button>
                    <button
                      onClick={createNewCustomer}
                      className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      حفظ العميل
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Delivery Modal */}
      {showDeliveryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">{delivery ? 'تعديل التوصيل' : 'إضافة التوصيل'}</h3>
                <button
                  onClick={() => {
                    setShowDeliveryModal(false);
                    setDeliveryData({ 
                      delivery_user_id: null, 
                      status_id: 1 
                    });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Customer Info */}
              {selectedCustomer ? (
                <>
                  <div className="mb-6 bg-gray-50 rounded-lg p-4">
                    <p className="font-medium mb-1">{selectedCustomer.name || "زائر"}</p>
                    <p className="text-sm text-gray-600">{selectedCustomer.phone}</p>
                    {customerAddresses.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <p className="text-sm font-medium text-gray-700 mb-1">العنوان:</p>
                        <p className="text-sm text-gray-600">{customerAddresses[0]}</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Delivery Form */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        مندوب التوصيل (اختياري)
                      </label>
                      <select
                        value={deliveryData.delivery_user_id || ""}
                        onChange={(e) => setDeliveryData(prev => ({ 
                          ...prev, 
                          delivery_user_id: e.target.value ? parseInt(e.target.value) : null 
                        }))}
                        className="w-full p-3 border border-gray-300 rounded-lg"
                      >
                        <option value="">اختر مندوب</option>
                        {deliveryPersons.map(person => (
                          <option key={person.user_id} value={person.user_id}>
                            {person.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        حالة التوصيل
                      </label>
                      <select
                        value={deliveryData.status_id}
                        onChange={(e) => setDeliveryData(prev => ({ 
                          ...prev, 
                          status_id: parseInt(e.target.value) 
                        }))}
                        className="w-full p-3 border border-gray-300 rounded-lg"
                      >
                        {deliveryStatuses.map(status => (
                          <option key={status.status_id} value={status.status_id}>
                            {status.name === 'pending' ? 'قيد الانتظار' :
                             status.name === 'assigned' ? 'مُكلف' :
                             status.name === 'delivered' ? 'تم التسليم' :
                             status.name === 'failed' ? 'فشل التوصيل' :
                             status.name === 'cancelled' ? 'ملغي' :
                             status.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  {/* Delivery Summary */}
                  <div className="bg-gray-50 rounded-lg p-4 mt-6">
                    <h4 className="font-medium text-gray-700 mb-2">ملخص التوصيل</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">العميل:</span>
                        <span>{selectedCustomer.name || "زائر"}</span>
                      </div>
                      {customerAddresses.length > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">العنوان:</span>
                          <span className="text-right max-w-[200px] truncate">
                            {customerAddresses[0]}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600">المندوب:</span>
                        <span>
                          {deliveryData.delivery_user_id 
                            ? deliveryPersons.find(p => p.user_id === deliveryData.delivery_user_id)?.name || "غير محدد"
                            : "غير محدد"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">الحالة:</span>
                        <span>
                          {deliveryStatuses.find(s => s.status_id === deliveryData.status_id)?.name || "قيد الانتظار"}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-3 mt-8">
                    <button
                      onClick={() => {
                        setShowDeliveryModal(false);
                        setDeliveryData({ 
                          delivery_user_id: null, 
                          status_id: 1 
                        });
                      }}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      إلغاء
                    </button>
                    <button
                      onClick={createOrUpdateDelivery}
                      className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                    >
                      {delivery ? 'تحديث التوصيل' : 'حفظ التوصيل'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <AlertCircle className="w-12 h-12 text-red-300 mx-auto mb-4" />
                  <p className="text-red-600 mb-4">يجب إضافة عميل أولاً</p>
                  <button
                    onClick={() => {
                      setShowDeliveryModal(false);
                      setShowCustomerModal(true);
                    }}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    إضافة عميل
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">إضافة دفع جديد</h3>
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setNewPayment({ method: "cash", amount: "", status_id: 1 });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Payment Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">إجمالي الطلب:</span>
                    <span className="font-bold">{formatCurrency(order.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">المدفوع:</span>
                    <span className="text-green-600">{formatCurrency(totalPaid)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">المتبقي:</span>
                    <span className={`font-bold ${dueAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {formatCurrency(dueAmount)}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Payment Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    طريقة الدفع
                  </label>
                  <select
                    value={newPayment.method}
                    onChange={(e) => setNewPayment(prev => ({ ...prev, method: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  >
                    <option value="cash">كاش</option>
                    <option value="visa">فيزا</option>
                    <option value="wallet">محفظة</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    المبلغ
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">ج.م</span>
                    <input
                      type="number"
                      value={newPayment.amount}
                      onChange={(e) => setNewPayment(prev => ({ ...prev, amount: e.target.value }))}
                      placeholder="أدخل المبلغ"
                      className="w-full p-3 pl-12 border border-gray-300 rounded-lg"
                      min="0"
                      max={dueAmount}
                      step="0.01"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    أقصى مبلغ مسموح به: {formatCurrency(dueAmount)}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    حالة الدفع
                  </label>
                  <select
                    value={newPayment.status_id}
                    onChange={(e) => setNewPayment(prev => ({ ...prev, status_id: parseInt(e.target.value) }))}
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  >
                    {paymentStatuses.map(status => (
                      <option key={status.status_id} value={status.status_id}>
                        {status.name === 'paid' ? 'مدفوع' :
                         status.name === 'pending delivery' ? 'معلق للتوصيل' :
                         status.name === 'pending client' ? 'معلق للعميل' :
                         status.name === 'pending bank' ? 'معلق للبنك' :
                         status.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setNewPayment({ method: "cash", amount: "", status_id: 1 });
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  onClick={createPayment}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  حفظ الدفع
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Refund Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">إضافة مردود جديد</h3>
                <button
                  onClick={() => {
                    setShowRefundModal(false);
                    setNewRefund({
                      refund_type: "partial_amount",
                      amount: "",
                      reason: "",
                      reason_details: "",
                      restore_stock: true,
                      items: []
                    });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Refund Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">المدفوع:</span>
                    <span className="text-green-600">{formatCurrency(totalPaid)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">المسترد:</span>
                    <span className="text-blue-600">{formatCurrency(totalRefunded)}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-gray-700">المتاح للاسترداد:</span>
                    <span className="text-red-600">{formatCurrency(Math.max(0, totalPaid - totalRefunded))}</span>
                  </div>
                </div>
              </div>
              
              {/* Refund Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    نوع المردود
                  </label>
                  <select
                    value={newRefund.refund_type}
                    onChange={(e) => setNewRefund(prev => ({ 
                      ...prev, 
                      refund_type: e.target.value,
                      items: e.target.value === "partial_items" ? [] : prev.items
                    }))}
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  >
                    <option value="partial_amount">مبلغ جزئي</option>
                    <option value="full_order">طلب كامل</option>
                    <option value="partial_items">منتجات جزئية</option>
                  </select>
                </div>
                
                {newRefund.refund_type === "partial_items" ? (
                  <div>
                    <h4 className="font-medium text-gray-700 mb-3">اختر المنتجات للإرجاع</h4>
                    <div className="space-y-2 mb-4">
                      {order.items?.map((item) => {
                        const isSelected = newRefund.items.find(i => i.order_item_id === item.order_item_id);
                        const selectedItem = newRefund.items.find(i => i.order_item_id === item.order_item_id);
                        
                        return (
                          <div key={item.order_item_id} className="border border-gray-200 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={!!isSelected}
                                  onChange={() => handleItemSelection(item)}
                                  className="w-4 h-4 text-red-600"
                                />
                                <div>
                                  <p className="font-medium">{item.product_name}</p>
                                  <p className="text-sm text-gray-600">
                                    {formatCurrency(item.price)} × {item.quantity}
                                  </p>
                                </div>
                              </div>
                              <p className="font-bold">{formatCurrency(item.quantity * item.price)}</p>
                            </div>
                            
                            {isSelected && (
                              <div className="mt-2 pt-2 border-t border-gray-200">
                                <label className="block text-sm text-gray-600 mb-1">الكمية للإرجاع:</label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min="1"
                                    max={item.quantity}
                                    value={selectedItem?.quantity || 1}
                                    onChange={(e) => updateRefundItemQuantity(item.order_item_id, parseInt(e.target.value))}
                                    className="w-24 p-2 border border-gray-300 rounded"
                                  />
                                  <span className="text-sm text-gray-500">من {item.quantity}</span>
                                  <span className="text-sm font-medium">
                                    المبلغ: {formatCurrency(selectedItem?.refund_amount || 0)}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Total for partial items */}
                    {newRefund.items.length > 0 && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-blue-800">المجموع:</span>
                          <span className="font-bold text-xl text-blue-800">
                            {formatCurrency(calculateRefundTotal())}
                          </span>
                        </div>
                        <p className="text-sm text-blue-600 mt-1">
                          {newRefund.items.length} منتج مختار للإرجاع
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      المبلغ
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-gray-500">ج.م</span>
                      <input
                        type="number"
                        value={newRefund.amount}
                        onChange={(e) => setNewRefund(prev => ({ ...prev, amount: e.target.value }))}
                        placeholder="أدخل المبلغ"
                        className="w-full p-3 pl-12 border border-gray-300 rounded-lg"
                        min="0"
                        max={Math.max(0, totalPaid - totalRefunded)}
                        step="0.01"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      أقصى مبلغ مسموح به: {formatCurrency(Math.max(0, totalPaid - totalRefunded))}
                    </p>
                  </div>
                )}
                
                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="restore_stock"
                      checked={newRefund.restore_stock}
                      onChange={(e) => setNewRefund(prev => ({ ...prev, restore_stock: e.target.checked }))}
                      className="w-4 h-4 text-red-600"
                    />
                    <label htmlFor="restore_stock" className="text-sm text-gray-700">
                      إعادة المنتجات إلى المخزون
                    </label>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    السبب
                  </label>
                  <input
                    type="text"
                    value={newRefund.reason}
                    onChange={(e) => setNewRefund(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="سبب المردود"
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تفاصيل إضافية (اختياري)
                  </label>
                  <textarea
                    value={newRefund.reason_details}
                    onChange={(e) => setNewRefund(prev => ({ ...prev, reason_details: e.target.value }))}
                    placeholder="تفاصيل إضافية"
                    className="w-full p-3 border border-gray-300 rounded-lg h-24"
                  />
                </div>
                
                {/* Summary */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">المجموع:</span>
                    <span className="font-bold text-lg">{formatCurrency(calculateRefundTotal())}</span>
                  </div>
                  {newRefund.restore_stock && (
                    <p className="text-sm text-green-600">سيتم إعادة المنتجات إلى المخزون تلقائياً</p>
                  )}
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => {
                    setShowRefundModal(false);
                    setNewRefund({
                      refund_type: "partial_amount",
                      amount: "",
                      reason: "",
                      reason_details: "",
                      restore_stock: true,
                      items: []
                    });
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  onClick={createRefund}
                  disabled={
                    (newRefund.refund_type === "partial_items" && newRefund.items.length === 0) ||
                    (newRefund.refund_type !== "partial_items" && (!newRefund.amount || parseFloat(newRefund.amount) <= 0))
                  }
                  className={`flex-1 px-4 py-3 rounded-lg ${
                    ((newRefund.refund_type === "partial_items" && newRefund.items.length > 0) ||
                     (newRefund.refund_type !== "partial_items" && newRefund.amount && parseFloat(newRefund.amount) > 0))
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  إنشاء والموافقة على المردود
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}