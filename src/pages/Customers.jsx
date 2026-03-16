import React, { useState, useEffect } from "react";
import { 
  Search, Plus, Edit2, Trash2, Phone, MapPin, Calendar, X, 
  Download, Copy, Check, Users, TrendingUp, UserPlus, 
  Eye, Package, DollarSign, Clock, CheckCircle, XCircle, 
  Truck, ShoppingBag, FileText, Home, Mail, Map
} from "lucide-react";
import * as XLSX from 'xlsx';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    addresses: [""]
  });

  // Fetch customers
  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/customers", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في تحميل العملاء");
      
      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch customer orders
  const fetchCustomerOrders = async (customerId) => {
    try {
      setOrdersLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/customers/${customerId}/orders`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في تحميل الطلبات");
      
      const data = await response.json();
      setCustomerOrders(data);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setCustomerOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Open view modal
  const openViewModal = async (customer) => {
    setSelectedCustomer(customer);
    setShowViewModal(true);
    await fetchCustomerOrders(customer.customer_id);
  };

  // Filter customers
  const filteredCustomers = customers.filter(customer =>
    customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone?.includes(searchTerm)
  );

  // Add address field
  const addAddressField = () => {
    setFormData({
      ...formData,
      addresses: [...formData.addresses, ""]
    });
  };

  // Remove address field
  const removeAddressField = (index) => {
    const newAddresses = [...formData.addresses];
    newAddresses.splice(index, 1);
    setFormData({
      ...formData,
      addresses: newAddresses
    });
  };

  // Update address field
  const updateAddressField = (index, value) => {
    const newAddresses = [...formData.addresses];
    newAddresses[index] = value;
    setFormData({
      ...formData,
      addresses: newAddresses
    });
  };

  // Add customer
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const validAddresses = formData.addresses.filter(addr => addr.trim() !== "");
      
      const response = await fetch("https://backend.mypet-eg.com/api/customers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          addresses: validAddresses
        })
      });

      if (!response.ok) throw new Error("فشل في إضافة العميل");
      
      fetchCustomers();
      setShowAddModal(false);
      setFormData({ name: "", phone: "", addresses: [""] });
      alert("تم إضافة العميل بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة العميل");
    }
  };

  // Edit customer
  const handleEditCustomer = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      // Filter out empty addresses
      const validAddresses = formData.addresses.filter(addr => addr.trim() !== "");
      
      const response = await fetch(`https://backend.mypet-eg.com/api/customers/${selectedCustomer.customer_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          addresses: validAddresses
        })
      });

      if (!response.ok) throw new Error("Failed to update customer");
      
      fetchCustomers();
      setShowEditModal(false);
      setSelectedCustomer(null);
      setFormData({ name: "", phone: "", addresses: [""] });
      alert("Customer updated successfully");
    } catch (error) {
      alert(error.message || "Failed to update customer");
    }
  };

  // Delete customer
  const handleDeleteCustomer = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/customers/${selectedCustomer.customer_id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في حذف العميل");
      
      fetchCustomers();
      setShowDeleteModal(false);
      setSelectedCustomer(null);
      alert("تم حذف العميل بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف العميل");
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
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

  // Open edit modal
  const openEditModal = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      name: customer.name,
      phone: customer.phone,
      addresses: customer.addresses && customer.addresses.length > 0 
        ? [...customer.addresses]
        : [""]
    });
    setShowEditModal(true);
  };

  // Open delete modal
  const openDeleteModal = (customer) => {
    setSelectedCustomer(customer);
    setShowDeleteModal(true);
  };

  // Copy address to clipboard
  const copyToClipboard = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    const excelData = customers.map(customer => ({
      "اسم العميل": customer.name,
      "رقم الهاتف": customer.phone,
      "العناوين": customer.addresses ? customer.addresses.join("\n\n") : "",
      "تاريخ الإضافة": formatDate(customer.created_at),
      "عدد العناوين": customer.addresses ? customer.addresses.length : 0
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "العملاء");
    XLSX.writeFile(wb, "العملاء.xlsx");
  };

  // Calculate stats
  const stats = {
    total: customers.length,
    newThisMonth: customers.filter(c => {
      const created = new Date(c.created_at);
      const now = new Date();
      return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
    }).length,
    withMultipleAddresses: customers.filter(c => c.addresses && c.addresses.length > 1).length
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP'
    }).format(amount || 0);
  };

  // Format order status
  const getStatusBadge = (status) => {
    const statuses = {
      'pending': { text: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      'processing': { text: 'قيد المعالجة', color: 'bg-blue-100 text-blue-800', icon: Package },
      'shipped': { text: 'تم الشحن', color: 'bg-purple-100 text-purple-800', icon: Truck },
      'delivered': { text: 'تم التسليم', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      'cancelled': { text: 'ملغى', color: 'bg-red-100 text-red-800', icon: XCircle }
    };
    
    return statuses[status] || { text: status, color: 'bg-gray-100 text-gray-800', icon: FileText };
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">إدارة العملاء</h1>
            <p className="text-gray-500 mt-1">عرض وإدارة بيانات العملاء</p>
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
              onClick={() => setShowAddModal(true)}
              className="bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all"
            >
              <Plus className="w-5 h-5" />
              إضافة عميل جديد
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Total Customers */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">إجمالي العملاء</p>
                <h3 className="text-3xl font-bold text-gray-900">{stats.total}</h3>
                <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  نشط
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-xl">
                <Users className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>

          {/* New This Month */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 shadow-sm text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm mb-1">عملاء جدد هذا الشهر</p>
                <h3 className="text-3xl font-bold">{stats.newThisMonth}</h3>
                <p className="text-red-100 text-sm mt-2">+{stats.newThisMonth} من الشهر السابق</p>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                <UserPlus className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ابحث عن عميل بالاسم أو رقم الهاتف..."
              className="w-full pr-12 pl-4 py-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">قائمة العملاء</h2>
            <span className="text-sm text-gray-500">عدد النتائج: {filteredCustomers.length}</span>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل العملاء...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا يوجد عملاء</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإضافة أول عميل لك</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة أول عميل
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">اسم العميل</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">رقم الهاتف</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">العناوين</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">تاريخ الإضافة</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.customer_id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                          <span className="font-bold text-red-700">
                            {customer.name?.charAt(0) || 'ع'}
                          </span>
                        </div>
                        <span className="font-medium text-gray-900">{customer.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Phone className="w-4 h-4 text-gray-400" />
                        {customer.phone}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="max-w-xs">
                        {customer.addresses && customer.addresses.length > 0 ? (
                          <div className="space-y-2">
                            {customer.addresses.slice(0, 2).map((address, index) => (
                              <div key={index} className="flex items-center justify-between group bg-gray-50 rounded-lg px-3 py-2">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <MapPin className="w-4 h-4 text-red-600 flex-shrink-0" />
                                  <span className="text-sm text-gray-700 truncate">
                                    {address}
                                  </span>
                                </div>
                                <button
                                  onClick={() => copyToClipboard(address, `${customer.customer_id}-${index}`)}
                                  className="p-1.5 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all rounded hover:bg-red-50"
                                  title="نسخ العنوان"
                                >
                                  {copiedIndex === `${customer.customer_id}-${index}` ? (
                                    <Check className="w-4 h-4 text-red-600" />
                                  ) : (
                                    <Copy className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            ))}
                            {customer.addresses.length > 2 && (
                              <div className="text-xs text-red-600 font-medium px-3">
                                +{customer.addresses.length - 2} عنوان آخر
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">لا توجد عناوين</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {formatDate(customer.created_at)}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openViewModal(customer)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="عرض التفاصيل"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(customer)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="تعديل"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(customer)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="حذف"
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

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">إضافة عميل جديد</h2>
                <button 
                  onClick={() => setShowAddModal(false)} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddCustomer}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">اسم العميل *</label>
                    <input
                      type="text"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="أدخل اسم العميل"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الهاتف *</label>
                    <input
                      type="tel"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="أدخل رقم الهاتف"
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-semibold text-gray-700">العناوين</label>
                      <button
                        type="button"
                        onClick={addAddressField}
                        className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        إضافة عنوان
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      {formData.addresses.map((address, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="text"
                            className="flex-1 p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                            value={address}
                            onChange={(e) => updateAddressField(index, e.target.value)}
                            placeholder="أدخل العنوان"
                          />
                          {formData.addresses.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeAddressField(index)}
                              className="p-3.5 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    حفظ
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Customer Modal */}
      {showEditModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">تعديل بيانات العميل</h2>
                <button 
                  onClick={() => setShowEditModal(false)} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleEditCustomer}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">اسم العميل *</label>
                    <input
                      type="text"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الهاتف *</label>
                    <input
                      type="tel"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-semibold text-gray-700">العناوين</label>
                      <button
                        type="button"
                        onClick={addAddressField}
                        className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        إضافة عنوان
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      {formData.addresses.map((address, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="text"
                            className="flex-1 p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                            value={address}
                            onChange={(e) => updateAddressField(index, e.target.value)}
                          />
                          {formData.addresses.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeAddressField(index)}
                              className="p-3.5 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    تحديث
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Customer Details Modal */}
      {showViewModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">تفاصيل العميل</h2>
                <button 
                  onClick={() => setShowViewModal(false)} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Customer Info Section */}
              <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-6 mb-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                    <span className="font-bold text-3xl text-red-700">
                      {selectedCustomer.name?.charAt(0) || 'ع'}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">{selectedCustomer.name}</h3>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span className="font-medium">{selectedCustomer.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 mt-1">
                      <Calendar className="w-4 h-4" />
                      <span>تاريخ الإضافة: {formatDate(selectedCustomer.created_at)}</span>
                    </div>
                  </div>
                </div>
                
                {/* Addresses Section */}
                <div>
                  <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Map className="w-5 h-5 text-red-600" />
                    عناوين العميل
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedCustomer.addresses && selectedCustomer.addresses.length > 0 ? (
                      selectedCustomer.addresses.map((address, index) => (
                        <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                          <div className="flex items-start gap-3">
                            <div className="bg-red-100 p-2 rounded-lg">
                              <Home className="w-5 h-5 text-red-600" />
                            </div>
                            <div className="flex-1">
                              <p className="text-gray-700 mb-2">{address}</p>
                              <button
                                onClick={() => copyToClipboard(address, `view-${index}`)}
                                className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                              >
                                {copiedIndex === `view-${index}` ? (
                                  <Check className="w-4 h-4" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                                {copiedIndex === `view-${index}` ? 'تم النسخ' : 'نسخ العنوان'}
                              </button>
                            </div>
                            <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded">
                              العنوان {index + 1}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-2 text-center py-8 text-gray-500">
                        <MapPin className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>لا توجد عناوين مسجلة</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Orders History Section */}
              <div>
                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-red-600" />
                  تاريخ الطلبات
                </h4>
                
                {ordersLoading ? (
                  <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-red-600 border-t-transparent mb-3"></div>
                    <p className="text-gray-600">جاري تحميل الطلبات...</p>
                  </div>
                ) : customerOrders.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-xl">
                    <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500 mb-2">لا توجد طلبات سابقة</p>
                    <p className="text-gray-400 text-sm">لم يقم هذا العميل بأي طلب حتى الآن</p>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">رقم الطلب</th>
                            <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">التاريخ</th>
                            <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">المبلغ الإجمالي</th>
                            <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">عدد المنتجات</th>
                            <th className="py-3 px-6 text-right text-sm font-semibold text-gray-700">الحالة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {customerOrders.map((order) => {
                            const status = getStatusBadge(order.status);
                            const StatusIcon = status.icon;
                            return (
                              <tr key={order.order_id} className="hover:bg-white transition-colors">
                                <td className="py-3 px-6">
                                  <div className="font-medium text-gray-900">#{order.order_id}</div>
                                </td>
                                <td className="py-3 px-6">
                                  <div className="text-sm text-gray-600">
                                    {formatDateTime(order.order_date || order.created_at)}
                                  </div>
                                </td>
                                <td className="py-3 px-6">
                                  <div className="flex items-center gap-1 font-bold text-gray-900">
                                    <DollarSign className="w-4 h-4" />
                                    {formatCurrency(order.total_amount)}
                                  </div>
                                </td>
                                <td className="py-3 px-6">
                                  <div className="flex items-center gap-2">
                                    <Package className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-700">{order.items_count || 0}</span>
                                  </div>
                                </td>
                                <td className="py-3 px-6">
                                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${status.color}`}>
                                    <StatusIcon className="w-4 h-4" />
                                    {status.text}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <div className="p-4 bg-gray-100 border-t border-gray-200">
                      <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-600">
                          إجمالي الطلبات: {customerOrders.length}
                        </div>
                        <div className="text-sm font-medium text-gray-900">
                          إجمالي الإنفاق: {formatCurrency(customerOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    openEditModal(selectedCustomer);
                  }}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors flex items-center gap-2"
                >
                  <Edit2 className="w-5 h-5" />
                  تعديل البيانات
                </button>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف العميل "{selectedCustomer.name}"؟
                  <br />
                  <span className="text-sm text-red-600 font-medium">هذا الإجراء لا يمكن التراجع عنه</span>
                </p>
              </div>
              
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleDeleteCustomer}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                >
                  حذف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}