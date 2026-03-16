import React, { useState, useEffect } from "react";
import { 
  Search, Plus, Edit2, Trash2, Tag, Hash, X, 
  Layers, List, Download, Copy, Check, Palette, 
  Ruler, Package, Filter, Star, TrendingUp,
} from "lucide-react";
import * as XLSX from 'xlsx';

export default function Attributes() {
  const [attributes, setAttributes] = useState([]);
  const [attributeValues, setAttributeValues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddAttributeModal, setShowAddAttributeModal] = useState(false);
  const [showAddValueModal, setShowAddValueModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAttribute, setSelectedAttribute] = useState(null);
  const [selectedValue, setSelectedValue] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  
  const [attributeForm, setAttributeForm] = useState({
    name: "",
    description: ""
  });

  const [valueForm, setValueForm] = useState({
    attribute_id: "",
    value: ""
  });

  // Fetch attributes and values
  useEffect(() => {
    fetchAttributes();
    fetchAttributeValues();
  }, []);

  const fetchAttributes = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/attributes", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في تحميل السمات");
      
      const data = await response.json();
      setAttributes(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttributeValues = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/attributes/values", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("فشل في تحميل قيم السمات");
      
      const data = await response.json();
      setAttributeValues(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // Add attribute
  const handleAddAttribute = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/attributes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(attributeForm)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إضافة السمة");
      }
      
      fetchAttributes();
      setShowAddAttributeModal(false);
      setAttributeForm({ name: "", description: "" });
      alert("تم إضافة السمة بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة السمة");
    }
  };

  // Add attribute value
  const handleAddValue = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/attributes/values", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(valueForm)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إضافة القيمة");
      }
      
      fetchAttributeValues();
      setShowAddValueModal(false);
      setValueForm({ attribute_id: "", value: "" });
      alert("تم إضافة القيمة بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة القيمة");
    }
  };

  // Delete attribute
  const handleDeleteAttribute = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/attributes/${selectedAttribute.attribute_id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف السمة");
      }
      
      fetchAttributes();
      fetchAttributeValues();
      setShowDeleteModal(false);
      setSelectedAttribute(null);
      alert("تم حذف السمة بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف السمة");
    }
  };

  // Delete attribute value
  const handleDeleteValue = async (value) => {
    if (!window.confirm(`هل تريد حذف القيمة "${value.value}"؟`)) return;
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/attributes/values/${value.value_id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف القيمة");
      }
      
      fetchAttributeValues();
      alert("تم حذف القيمة بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف القيمة");
    }
  };

  // Get values for a specific attribute
  const getValuesForAttribute = (attributeId) => {
    return attributeValues.filter(value => value.attribute_id === attributeId);
  };

  // Filter attributes
  const filteredAttributes = attributes.filter(attr =>
    attr.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Export to Excel
  const exportToExcel = () => {
    const excelData = attributes.map(attribute => {
      const values = getValuesForAttribute(attribute.attribute_id);
      return {
        "اسم السمة": attribute.name,
        "عدد القيم": values.length,
        "القيم": values.map(v => v.value).join(", "),
        "عدد الاستخدامات": attribute.usage_count || 0
      };
    });

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "السمات");
    XLSX.writeFile(wb, "السمات.xlsx");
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

  // Get attribute icon based on name
  const getAttributeIcon = (attributeName) => {
    const name = attributeName?.toLowerCase() || '';
    if (name.includes('لون') || name.includes('color')) return Palette;
    if (name.includes('حجم') || name.includes('size')) return Ruler;
    if (name.includes('نوع') || name.includes('type')) return Package;
    if (name.includes('علامة') || name.includes('brand')) return Star;
    if (name.includes('مادة') || name.includes('material')) return Layers;
    if (name.includes('جودة') || name.includes('quality')) return Filter;
    return Tag;
  };

  // Calculate stats
  const stats = {
    total: attributes.length,
    withValues: attributes.filter(attr => getValuesForAttribute(attr.attribute_id).length > 0).length,
    totalValues: attributeValues.length,
    mostUsed: attributes.reduce((max, attr) => {
      const values = getValuesForAttribute(attr.attribute_id);
      return values.length > max.values ? { attribute: attr.name, values: values.length } : max;
    }, { attribute: 'لا يوجد', values: 0 })
  };

  // Open add value modal for specific attribute
  const openAddValueModalForAttribute = (attribute) => {
    setSelectedAttribute(attribute);
    setValueForm({
      attribute_id: attribute.attribute_id,
      value: ""
    });
    setShowAddValueModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">إدارة السمات</h1>
            <p className="text-gray-500 mt-1">إدارة سمات المنتجات وقيمها</p>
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
              onClick={() => setShowAddAttributeModal(true)}
              className="bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all"
            >
              <Plus className="w-5 h-5" />
              إضافة سمة جديدة
            </button>
          </div>
        </div>


        {/* Search and Action Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ابحث عن سمة..."
              className="w-full pr-12 pl-4 py-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Attributes Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-red-50 p-3 rounded-xl">
                <Tag className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">السمات وقيمها</h2>
                <p className="text-sm text-gray-500">{filteredAttributes.length} سمة - {stats.totalValues} قيمة</p>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل السمات...</p>
          </div>
        ) : filteredAttributes.length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Tag className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا توجد سمات</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإضافة أول سمة لك</p>
            <button
              onClick={() => setShowAddAttributeModal(true)}
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة أول سمة
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredAttributes.map((attribute) => {
              const values = getValuesForAttribute(attribute.attribute_id);
              const Icon = getAttributeIcon(attribute.name);
              
              return (
                <div key={attribute.attribute_id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="bg-gradient-to-br from-red-100 to-red-200 p-3 rounded-xl">
                        <Icon className="w-6 h-6 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <h3 className="font-bold text-lg text-gray-900">{attribute.name}</h3>
                            <button
                              onClick={() => openAddValueModalForAttribute(attribute)}
                              className="inline-flex items-center gap-1.5 text-sm text-green-600 hover:text-green-700 font-medium bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              إضافة قيمة
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => copyToClipboard(attribute.name, `attr-${attribute.attribute_id}`)}
                              className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                              title="نسخ اسم السمة"
                            >
                              {copiedIndex === `attr-${attribute.attribute_id}` ? (
                                <Check className="w-4 h-4 text-red-600" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => {
                                setSelectedAttribute(attribute);
                                setShowDeleteModal(true);
                              }}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="حذف السمة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <Hash className="w-4 h-4" />
                            ID: {attribute.attribute_id}
                          </div>
                          <div className="flex items-center gap-1">
                            <List className="w-4 h-4" />
                            {values.length} قيمة
                          </div>
                          <div className="flex items-center gap-1">
                            <Layers className="w-4 h-4" />
                            {attribute.usage_count || 0} استخدام
                          </div>
                        </div>

                        {/* Values Section */}
                        <div className="mt-6">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-gray-800">قيم السمة:</h4>
                            {values.length > 0 && (
                              <span className="text-sm text-gray-500">
                                {values.length} {values.length === 1 ? 'قيمة' : 'قيم'}
                              </span>
                            )}
                          </div>
                          
                          {values.length === 0 ? (
                            <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-xl">
                              <List className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                              <p className="text-gray-500 mb-3">لا توجد قيم لهذه السمة</p>
                              <button
                                onClick={() => openAddValueModalForAttribute(attribute)}
                                className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-medium"
                              >
                                <Plus className="w-4 h-4" />
                                إضافة أول قيمة
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {values.map((value) => (
                                <div 
                                  key={value.value_id}
                                  className="group relative inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg transition-colors"
                                >
                                  <span>{value.value}</span>
                                  <button
                                    onClick={() => handleDeleteValue(value)}
                                    className="text-red-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                    title="حذف القيمة"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                              {/* Add Value Button at the end of values list */}
                              <button
                                onClick={() => openAddValueModalForAttribute(attribute)}
                                className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 px-3 py-2 rounded-lg transition-colors border border-green-200"
                              >
                                <Plus className="w-4 h-4" />
                                إضافة قيمة
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Attribute Modal */}
      {showAddAttributeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-red-50 p-3 rounded-xl">
                    <Tag className="w-6 h-6 text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">إضافة سمة جديدة</h2>
                </div>
                <button 
                  onClick={() => setShowAddAttributeModal(false)} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddAttribute}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">اسم السمة *</label>
                    <input
                      type="text"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={attributeForm.name}
                      onChange={(e) => setAttributeForm({...attributeForm, name: e.target.value})}
                      placeholder="مثال: اللون، الحجم، المادة"
                    />
                    <p className="text-xs text-gray-500 mt-2">يستخدم لوصف خاصية المنتج</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">وصف السمة (اختياري)</label>
                    <textarea
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={attributeForm.description}
                      onChange={(e) => setAttributeForm({...attributeForm, description: e.target.value})}
                      placeholder="وصف مختصر للسمة"
                      rows="3"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAddAttributeModal(false)}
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

      {/* Add Value Modal */}
      {showAddValueModal && selectedAttribute && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-green-50 p-3 rounded-xl">
                    <List className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">إضافة قيمة جديدة</h2>
                    <p className="text-sm text-gray-500">السمة: {selectedAttribute.name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowAddValueModal(false)} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddValue}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">السمة</label>
                    <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-red-100 to-red-200 p-2 rounded-lg">
                          {(() => {
                            const Icon = getAttributeIcon(selectedAttribute.name);
                            return <Icon className="w-5 h-5 text-red-600" />;
                          })()}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{selectedAttribute.name}</div>
                          <div className="text-xs text-gray-500">ID: {selectedAttribute.attribute_id}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">القيمة الجديدة *</label>
                    <input
                      type="text"
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={valueForm.value}
                      onChange={(e) => setValueForm({...valueForm, value: e.target.value})}
                      placeholder="مثال: أحمر، كبير، XL، قطن"
                      autoFocus
                    />
                    <p className="text-xs text-gray-500 mt-2">يجب أن تكون القيمة فريدة لهذه السمة</p>
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAddValueModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 font-medium transition-colors"
                  >
                    حفظ القيمة
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedAttribute && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف السمة "{selectedAttribute.name}"؟
                  <br />
                  <span className="text-sm text-red-600 font-medium">هذا الإجراء لا يمكن التراجع عنه</span>
                </p>
                {getValuesForAttribute(selectedAttribute.attribute_id).length > 0 && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                    <p className="text-sm text-yellow-700">
                      ⚠️ هذه السمة تحتوي على {getValuesForAttribute(selectedAttribute.attribute_id).length} قيمة سيتم حذفها أيضاً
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
                  onClick={handleDeleteAttribute}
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