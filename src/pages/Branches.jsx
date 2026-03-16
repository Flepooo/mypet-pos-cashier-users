"use client";
import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Phone,
  MapPin,
  Calendar,
  X,
  Download,
  Building,
  Users,
  TrendingUp,
  AlertCircle,
  Copy,
  Check,
  Eye,
  Home,
  Mail,
  Package,
  DollarSign,
  ShoppingCart,
  List
} from "lucide-react";
import * as XLSX from 'xlsx';
import { Link } from "react-router-dom";

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: ""
  });

  // Fetch branches
  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/branches", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في تحميل الفروع");
      
      const data = await response.json();
      setBranches(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter branches
  const filteredBranches = branches.filter(branch =>
    branch.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    branch.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    branch.phone?.includes(searchTerm)
  );

  // Add branch
  const handleAddBranch = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/branches", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error("فشل في إضافة الفرع");
      
      fetchBranches();
      setShowAddModal(false);
      setFormData({
        name: "",
        address: "",
        phone: ""
      });
      alert("تم إضافة الفرع بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة الفرع");
    }
  };

  // Edit branch
  const handleEditBranch = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/branches/${selectedBranch.branch_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error("فشل في تحديث الفرع");
      
      fetchBranches();
      setShowEditModal(false);
      setSelectedBranch(null);
      setFormData({
        name: "",
        address: "",
        phone: ""
      });
      alert("تم تحديث الفرع بنجاح");
    } catch (error) {
      alert(error.message || "فشل في تحديث الفرع");
    }
  };

  // Delete branch
  const handleDeleteBranch = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/branches/${selectedBranch.branch_id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في حذف الفرع");
      
      fetchBranches();
      setShowDeleteModal(false);
      setSelectedBranch(null);
      alert("تم حذف الفرع بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف الفرع");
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

  // Open edit modal
  const openEditModal = (branch) => {
    setSelectedBranch(branch);
    setFormData({
      name: branch.name,
      address: branch.address,
      phone: branch.phone
    });
    setShowEditModal(true);
  };

  // Open delete modal
  const openDeleteModal = (branch) => {
    setSelectedBranch(branch);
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
    const excelData = branches.map(branch => ({
      "اسم الفرع": branch.name,
      "العنوان": branch.address,
      "رقم الهاتف": branch.phone,
      "تاريخ الإضافة": formatDate(branch.created_at),
      "رقم الفرع": branch.branch_id
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الفروع");
    XLSX.writeFile(wb, "الفروع.xlsx");
  };

  // Calculate stats
  const stats = {
    total: branches.length,
    mainBranch: branches.filter(b => b.branch_id === 1).length,
    withPhone: branches.filter(b => b.phone && b.phone.trim() !== "").length
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <Building className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">إدارة الفروع</h1>
              <p className="text-gray-500 mt-1">عرض وإدارة فروع المتجر</p>
            </div>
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
              إضافة فرع جديد
            </button>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                to="/branches"
                className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-700 rounded-xl font-medium"
              >
                <Building className="w-5 h-5" />
                جميع الفروع
              </Link>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Home className="w-4 h-4" />
              <span>الإدارة</span>
              <span>›</span>
              <span className="text-red-600 font-medium">الفروع</span>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ابحث عن فرع بالاسم أو العنوان أو الهاتف..."
              className="w-full pr-12 pl-4 py-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Branches Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">قائمة الفروع</h2>
            <span className="text-sm text-gray-500">عدد النتائج: {filteredBranches.length}</span>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل الفروع...</p>
          </div>
        ) : filteredBranches.length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا يوجد فروع</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإضافة أول فرع لك</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة أول فرع
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">اسم الفرع</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">رقم الهاتف</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">العنوان</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredBranches.map((branch) => (
                  <tr key={branch.branch_id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          branch.branch_id === 1 
                            ? 'bg-gradient-to-br from-red-100 to-red-200' 
                            : 'bg-gradient-to-br from-gray-100 to-gray-200'
                        }`}>
                          <Building className={`w-5 h-5 ${
                            branch.branch_id === 1 ? 'text-red-700' : 'text-gray-700'
                          }`} />
                        </div>
                        <div>
                          <span className="font-medium text-gray-900 block">{branch.name}</span>
                          <span className="text-xs text-gray-500">#{branch.branch_id}</span>
                        </div>
                        {branch.branch_id === 1 && (
                          <span className="bg-red-100 text-red-600 text-xs font-medium px-2 py-1 rounded-full">
                            رئيسي
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Phone className="w-4 h-4 text-gray-400" />
                        {branch.phone || <span className="text-gray-400">لا يوجد</span>}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="max-w-xs">
                        <div className="flex items-center justify-between group bg-gray-50 rounded-lg px-3 py-2">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <MapPin className="w-4 h-4 text-red-600 flex-shrink-0" />
                            <span className="text-sm text-gray-700 truncate">
                              {branch.address}
                            </span>
                          </div>
                          <button
                            onClick={() => copyToClipboard(branch.address, branch.branch_id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all rounded hover:bg-red-50"
                            title="نسخ العنوان"
                          >
                            {copiedIndex === branch.branch_id ? (
                              <Check className="w-4 h-4 text-red-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {/* View Details */}
                        <Link
                          to={`/branches/${branch.branch_id}`}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="عرض التفاصيل"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        
                        {/* Stock Management */}
                        <Link
                          to={`/branches/${branch.branch_id}/stock`}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="إدارة المخزون"
                        >
                          <Package className="w-4 h-4" />
                        </Link>
                        
                        {/* Expenses */}
                        <Link
                          to={`/branches/${branch.branch_id}/expenses`}
                          className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          title="المصروفات"
                        >
                          <DollarSign className="w-4 h-4" />
                        </Link>
                        
                        {/* Create Order */}
                        <Link
                          to={`/branches/${branch.branch_id}/order`}
                          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                          title="إنشاء طلب"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </Link>
                        
                        {/* View Orders */}
                        <Link
                          to={`/branches/${branch.branch_id}/orders`}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="عرض الطلبات"
                        >
                          <List className="w-4 h-4" />
                        </Link>
                        
                        {/* Edit Branch */}
                        <button
                          onClick={() => openEditModal(branch)}
                          className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                          title="تعديل"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        
                        {/* Delete Branch */}
                        {branch.branch_id !== 1 && (
                          <button
                            onClick={() => openDeleteModal(branch)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Branch Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <Plus className="w-5 h-5 text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">إضافة فرع جديد</h2>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddBranch}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">اسم الفرع *</label>
                    <input
                      type="text"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="أدخل اسم الفرع"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">العنوان *</label>
                    <textarea
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      rows="4"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      placeholder="أدخل عنوان الفرع"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الهاتف</label>
                    <input
                      type="tel"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="أدخل رقم الهاتف (اختياري)"
                    />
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

      {/* Edit Branch Modal */}
      {showEditModal && selectedBranch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Edit2 className="w-5 h-5 text-orange-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">تعديل بيانات الفرع</h2>
                </div>
                <button 
                  onClick={() => setShowEditModal(false)} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleEditBranch}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">اسم الفرع *</label>
                    <input
                      type="text"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">العنوان *</label>
                    <textarea
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      rows="4"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الهاتف</label>
                    <input
                      type="tel"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedBranch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف الفرع "{selectedBranch.name}"؟
                  <br />
                  <span className="text-sm text-red-600 font-medium">هذا الإجراء لا يمكن التراجع عنه</span>
                </p>
                {selectedBranch.branch_id === 1 && (
                  <div className="mt-4 p-4 bg-red-50 rounded-xl">
                    <p className="text-sm text-red-700 font-medium">
                      ⚠️ لا يمكن حذف الفرع الرئيسي
                    </p>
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
                {selectedBranch.branch_id !== 1 && (
                  <button
                    onClick={handleDeleteBranch}
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
                  >
                    حذف
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}