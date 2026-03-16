import React, { useState, useEffect } from "react";
import { 
  Search, Plus, Edit2, Trash2, ChevronDown, ChevronRight, 
  Folder, Package, X, Download, Copy, Check, Layers, 
  FolderTree, TrendingUp, FolderPlus, Hash, List,
  Eye
} from "lucide-react";
import * as XLSX from 'xlsx';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "",
    parent_id: ""
  });

  // Fetch categories
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/categories", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في تحميل التصنيفات");
      
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Toggle category expansion
  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  // Add category
  const handleAddCategory = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          parent_id: formData.parent_id || null
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إضافة التصنيف");
      }
      
      fetchCategories();
      setShowAddModal(false);
      setFormData({ name: "", parent_id: "" });
      alert("تم إضافة التصنيف بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة التصنيف");
    }
  };

  // Edit category
  const handleEditCategory = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/categories/${selectedCategory.category_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name,
          parent_id: formData.parent_id || null
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في تحديث التصنيف");
      }
      
      fetchCategories();
      setShowEditModal(false);
      setSelectedCategory(null);
      setFormData({ name: "", parent_id: "" });
      alert("تم تحديث التصنيف بنجاح");
    } catch (error) {
      alert(error.message || "فشل في تحديث التصنيف");
    }
  };

  // Delete category
  const handleDeleteCategory = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/categories/${selectedCategory.category_id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف التصنيف");
      }
      
      fetchCategories();
      setShowDeleteModal(false);
      setSelectedCategory(null);
      alert("تم حذف التصنيف بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف التصنيف");
    }
  };

  // Get main categories
  const mainCategories = categories.filter(cat => cat.parent_id === null);
  
  // Get subcategories for a parent
  const getSubcategories = (parentId) => {
    return categories.filter(cat => cat.parent_id === parentId);
  };

  // Filter categories based on search
  const filterCategories = (categoryList) => {
    if (!searchTerm) return categoryList;
    
    return categoryList.filter(cat =>
      cat.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Calculate stats
  const stats = {
    total: categories.length,
    mainCategories: mainCategories.length,
    subcategories: categories.filter(cat => cat.parent_id !== null).length,
    withProducts: categories.filter(cat => cat.product_count > 0).length,
    mostProducts: categories.reduce((max, cat) => 
      cat.product_count > max.count ? { name: cat.name, count: cat.product_count } : max
    , { name: 'لا يوجد', count: 0 })
  };

  // Export to Excel
  const exportToExcel = () => {
    const excelData = categories.map(category => {
      const parent = categories.find(c => c.category_id === category.parent_id);
      return {
        "اسم التصنيف": category.name,
        "التصنيف الأب": parent?.name || "لا يوجد",
        "عدد المنتجات": category.product_count || 0,
        "عدد التصنيفات الفرعية": getSubcategories(category.category_id).length
      };
    });

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "التصنيفات");
    XLSX.writeFile(wb, "التصنيفات.xlsx");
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

  // Render category tree
  const renderCategoryTree = (category, level = 0) => {
    const subcategories = getSubcategories(category.category_id);
    const filteredSubcategories = filterCategories(subcategories);
    const isExpanded = expandedCategories.includes(category.category_id);
    const hasSubcategories = subcategories.length > 0;
    
    return (
      <div key={category.category_id} className="mb-2">
        <div 
          className={`flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors ${
            level > 0 ? "mr-8 border-r-2 border-blue-200" : ""
          }`}
        >
          <div className="flex items-center flex-1">
            {hasSubcategories ? (
              <button
                onClick={() => toggleCategory(category.category_id)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors ml-2"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                )}
              </button>
            ) : (
              <div className="w-10 ml-2"></div> // Spacer for alignment
            )}
            
            <div className={`p-3 rounded-xl ${
              level === 0 ? 'bg-gradient-to-br from-blue-100 to-blue-200' : 
              level === 1 ? 'bg-gradient-to-br from-green-100 to-green-200' :
              'bg-gradient-to-br from-purple-100 to-purple-200'
            }`}>
              <Folder className={`w-5 h-5 ${
                level === 0 ? 'text-blue-600' : 
                level === 1 ? 'text-green-600' :
                'text-purple-600'
              }`} />
            </div>
            
            <div className="flex-1 mr-4">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="font-bold text-lg text-gray-900">{category.name}</h3>
                <button
                  onClick={() => copyToClipboard(category.name, `category-${category.category_id}`)}
                  className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                  title="نسخ اسم التصنيف"
                >
                  {copiedIndex === `category-${category.category_id}` ? (
                    <Check className="w-4 h-4 text-red-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Hash className="w-4 h-4" />
                  ID: {category.category_id}
                </div>
                <div className="flex items-center gap-1">
                  <Package className="w-4 h-4" />
                  {category.product_count || 0} منتج
                </div>
                {hasSubcategories && (
                  <div className="flex items-center gap-1">
                    <FolderTree className="w-4 h-4" />
                    {subcategories.length} تصنيف فرعي
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedCategory(category);
                setFormData({
                  name: category.name,
                  parent_id: category.parent_id || ""
                });
                setShowEditModal(true);
              }}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="تعديل"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setSelectedCategory(category);
                setShowDeleteModal(true);
              }}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="حذف"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Subcategories */}
        {isExpanded && filteredSubcategories.length > 0 && (
          <div className="mr-8 mt-2">
            {filteredSubcategories.map(subcategory => 
              renderCategoryTree(subcategory, level + 1)
            )}
          </div>
        )}
        
        {isExpanded && filteredSubcategories.length === 0 && subcategories.length > 0 && (
          <div className="mr-8 mt-2 p-4 text-center border-2 border-dashed border-gray-200 rounded-xl">
            <p className="text-gray-500">لا توجد تصنيفات فرعية تطابق البحث</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">إدارة التصنيفات</h1>
            <p className="text-gray-500 mt-1">تنظيم وتصنيف المنتجات في مجموعات</p>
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
              إضافة تصنيف جديد
            </button>
          </div>
        </div>


        {/* Search Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ابحث عن تصنيف..."
              className="w-full pr-12 pl-4 py-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Categories Tree */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 p-3 rounded-xl">
                <FolderTree className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">شجرة التصنيفات</h2>
                <p className="text-sm text-gray-500">
                  {filterCategories(mainCategories).length} تصنيف رئيسي • {stats.total} إجمالي التصنيفات
                </p>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل التصنيفات...</p>
          </div>
        ) : filterCategories(mainCategories).length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Folder className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا توجد تصنيفات</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإضافة أول تصنيف لك</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة أول تصنيف
            </button>
          </div>
        ) : (
          <div className="p-6">
            {filterCategories(mainCategories).map(category => 
              renderCategoryTree(category)
            )}
          </div>
        )}
      </div>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-red-50 p-3 rounded-xl">
                    <FolderPlus className="w-6 h-6 text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">إضافة تصنيف جديد</h2>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddCategory}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">اسم التصنيف *</label>
                    <input
                      type="text"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="أدخل اسم التصنيف"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">التصنيف الأب (اختياري)</label>
                    <select
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all bg-white"
                      value={formData.parent_id}
                      onChange={(e) => setFormData({...formData, parent_id: e.target.value})}
                    >
                      <option value="">بدون تصنيف أب</option>
                      {mainCategories.map(category => (
                        <option key={category.category_id} value={category.category_id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-2">اختياري - يمكنك ترك التصنيف كتصنيف رئيسي</p>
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

      {/* Edit Category Modal */}
      {showEditModal && selectedCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-50 p-3 rounded-xl">
                    <Edit2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">تعديل التصنيف</h2>
                </div>
                <button 
                  onClick={() => setShowEditModal(false)} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleEditCategory}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">اسم التصنيف *</label>
                    <input
                      type="text"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">التصنيف الأب (اختياري)</label>
                    <select
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all bg-white"
                      value={formData.parent_id}
                      onChange={(e) => setFormData({...formData, parent_id: e.target.value})}
                    >
                      <option value="">بدون تصنيف أب</option>
                      {mainCategories
                        .filter(cat => cat.category_id !== selectedCategory.category_id)
                        .map(category => (
                          <option key={category.category_id} value={category.category_id}>
                            {category.name}
                          </option>
                        ))
                      }
                    </select>
                    <p className="text-xs text-gray-500 mt-2">اختياري - اختر "بدون تصنيف أب" لجعل التصنيف رئيسياً</p>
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
      {showDeleteModal && selectedCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف التصنيف "{selectedCategory.name}"؟
                  <br />
                  <span className="text-sm text-red-600 font-medium">هذا الإجراء لا يمكن التراجع عنه</span>
                </p>
                {selectedCategory.product_count > 0 && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                    <p className="text-sm text-yellow-700">
                      ⚠️ هذا التصنيف يحتوي على {selectedCategory.product_count} منتج
                    </p>
                  </div>
                )}
                {getSubcategories(selectedCategory.category_id).length > 0 && (
                  <div className="mt-2 p-3 bg-red-50 rounded-lg">
                    <p className="text-sm text-red-700">
                      ⚠️ هذا التصنيف يحتوي على {getSubcategories(selectedCategory.category_id).length} تصنيف فرعي سيتم حذفها أيضاً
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
                <button
                  onClick={handleDeleteCategory}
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