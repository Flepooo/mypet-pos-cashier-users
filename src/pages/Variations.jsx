"use client";
import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Tag, DollarSign, Package, Layers, X, Hash, Box, Filter, Check, AlertCircle } from "lucide-react";

export default function Variations() {
  const [variations, setVariations] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAttributesModal, setShowAttributesModal] = useState(false);
  const [showAddAttributesModal, setShowAddAttributesModal] = useState(false);
  const [availableAttributes, setAvailableAttributes] = useState([]);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [selectedAttributeValues, setSelectedAttributeValues] = useState([]);
  
  const [formData, setFormData] = useState({
    product_id: "",
    sku: "",
    price: "",
    cost_price: ""
  });

  const [filters, setFilters] = useState({
    product_id: "",
    search: ""
  });

  // Fetch variations and products
  useEffect(() => {
    fetchVariations();
    fetchProducts();
  }, []);

  const fetchVariations = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      let url = "https://backend.mypet-eg.com/api/variations";
      const params = new URLSearchParams();
      
      if (filters.product_id) {
        params.append('product_id', filters.product_id);
      }
      if (filters.search) {
        params.append('sku', filters.search);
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

      if (!response.ok) throw new Error("فشل في تحميل المتغيرات");
      
      const data = await response.json();
      setVariations(data);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل في تحميل المتغيرات");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/products?type=variable", {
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

  // Fetch variation attributes
  const fetchVariationAttributes = async (variationId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/variations/${variationId}/attributes`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error("Error fetching variation attributes:", error);
      return [];
    }
  };

  // Fetch attributes with values for adding to variations
  const fetchAttributesForVariation = async (currentValueIds = []) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/attributes/values", {
        method: "GET",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        const allValues = await response.json();
        
        // Filter out already assigned values
        const availableValues = allValues.filter(
          v => !currentValueIds.includes(v.value_id)
        );
        
        // Group by attribute
        const grouped = availableValues.reduce((acc, value) => {
          const attrId = value.attribute_id;
          if (!acc[attrId]) {
            acc[attrId] = {
              attribute_id: attrId,
              name: value.attribute_name,
              values: []
            };
          }
          acc[attrId].values.push(value);
          return acc;
        }, {});
        
        return Object.values(grouped);
      }
      return [];
    } catch (error) {
      console.error("Error fetching attribute values:", error);
      return [];
    }
  };

  // Apply filters
  const applyFilters = () => {
    fetchVariations();
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      product_id: "",
      search: ""
    });
    setTimeout(() => {
      fetchVariations();
    }, 0);
  };

  // Add variation
  const handleAddVariation = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch("https://backend.mypet-eg.com/api/variations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          product_id: parseInt(formData.product_id),
          sku: formData.sku,
          price: parseFloat(formData.price),
          cost_price: formData.cost_price ? parseFloat(formData.cost_price) : null
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إضافة المتغير");
      }
      
      fetchVariations();
      setShowAddModal(false);
      setFormData({
        product_id: "",
        sku: "",
        price: "",
        cost_price: ""
      });
      alert("تم إضافة المتغير بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة المتغير");
    }
  };

  // Delete variation
  const handleDeleteVariation = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/variations/${selectedVariation.variation_id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف المتغير");
      }
      
      fetchVariations();
      setShowDeleteModal(false);
      setSelectedVariation(null);
      alert("تم حذف المتغير بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف المتغير");
    }
  };

  // Add attributes to variation
  const handleAddAttributes = async () => {
    if (selectedAttributeValues.length === 0) {
      alert("الرجاء اختيار قيمة خصائص واحدة على الأقل");
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/variations/${selectedVariation.variation_id}/attributes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          value_ids: selectedAttributeValues
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في إضافة الخصائص");
      }
      
      // Refresh variations
      await fetchVariations();
      
      // Update selected variation with new attributes
      const updatedAttributes = await fetchVariationAttributes(selectedVariation.variation_id);
      setSelectedVariation({
        ...selectedVariation,
        attributes: updatedAttributes
      });
      
      setSelectedAttributeValues([]);
      setShowAddAttributesModal(false);
      alert("تم إضافة الخصائص بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة الخصائص");
    }
  };

  // Remove attribute from variation
  const handleRemoveAttribute = async (valueId) => {
    if (!confirm("هل أنت متأكد من حذف هذه الخاصية؟")) {
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`https://backend.mypet-eg.com/api/variations/${selectedVariation.variation_id}/attributes/${valueId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف الخاصية");
      }
      
      // Refresh variations
      await fetchVariations();
      
      // Update selected variation with new attributes
      const updatedAttributes = await fetchVariationAttributes(selectedVariation.variation_id);
      setSelectedVariation({
        ...selectedVariation,
        attributes: updatedAttributes
      });
      
      alert("تم حذف الخاصية بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف الخاصية");
    }
  };

  // Handle attribute value selection
  const handleAttributeValueSelect = (valueId) => {
    setSelectedAttributeValues(prev => {
      if (prev.includes(valueId)) {
        return prev.filter(id => id !== valueId);
      } else {
        return [...prev, valueId];
      }
    });
  };

  // Open add attributes modal
  const openAddAttributesModal = async (variation) => {
    setSelectedVariation(variation);
    setSelectedAttributeValues([]);
    
    // Fetch current variation attributes to exclude already assigned ones
    const currentAttributes = await fetchVariationAttributes(variation.variation_id);
    const currentValueIds = currentAttributes.map(attr => attr.value_id);
    
    // Fetch available attributes with values
    const attributesWithAvailableValues = await fetchAttributesForVariation(currentValueIds);
    setAvailableAttributes(attributesWithAvailableValues);
    
    setShowAddAttributesModal(true);
  };

  // Open attributes modal
  const openAttributesModal = async (variation) => {
    // Fetch fresh attributes for the variation
    const attributes = await fetchVariationAttributes(variation.variation_id);
    setSelectedVariation({
      ...variation,
      attributes: attributes
    });
    setShowAttributesModal(true);
  };

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return "0.00";
    return parseFloat(amount).toFixed(2) + " ج.م";
  };

  // Get product name
  const getProductName = (productId) => {
    const product = products.find(p => p.product_id === productId);
    return product ? product.name : "غير معروف";
  };

  return (
    <div className="p-6" dir="rtl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">متغيرات المنتجات</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
          >
            <Plus className="w-5 h-5 ml-2" />
            إضافة متغير
          </button>
        </div>
        <p className="text-gray-600 mt-2">إدارة متغيرات المنتجات (الألوان، المقاسات، إلخ)</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">المنتج</label>
            <select
              className="w-full p-2 border border-gray-300 rounded-lg bg-white"
              value={filters.product_id}
              onChange={(e) => setFilters({...filters, product_id: e.target.value})}
            >
              <option value="">جميع المنتجات</option>
              {products.map(product => (
                <option key={product.product_id} value={product.product_id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">رقم SKU</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded-lg"
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
              placeholder="ابحث برقم SKU"
            />
          </div>
          
          <div className="flex items-end space-x-3 space-x-reverse">
            <button
              onClick={applyFilters}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center"
            >
              <Filter className="w-5 h-5 ml-2" />
              تطبيق
            </button>
            <button
              onClick={resetFilters}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              إعادة ضبط
            </button>
          </div>
        </div>
      </div>

      {/* Variations List */}
      <div className="bg-white rounded-lg border border-gray-200">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">جاري تحميل المتغيرات...</p>
          </div>
        ) : variations.length === 0 ? (
          <div className="p-8 text-center">
            <Layers className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-500 mb-2">لا يوجد متغيرات</h3>
            <p className="text-gray-400 mb-6">ابدأ بإضافة متغيرات جديدة</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              إضافة أول متغير
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-4 text-right text-gray-600">رقم SKU</th>
                  <th className="py-3 px-4 text-right text-gray-600">المنتج</th>
                  <th className="py-3 px-4 text-right text-gray-600">الخصائص</th>
                  <th className="py-3 px-4 text-right text-gray-600">السعر</th>
                  <th className="py-3 px-4 text-right text-gray-600">رقم المتغير</th>
                  <th className="py-3 px-4 text-right text-gray-600">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {variations.map((variation) => (
                  <tr key={variation.variation_id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center ml-3">
                          <Hash className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-800">
                            {variation.sku || `VAR-${variation.variation_id}`}
                          </div>
                          {variation.brand_name && (
                            <div className="text-xs text-gray-500">{variation.brand_name}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <Package className="w-4 h-4 text-gray-400 ml-2" />
                        <div>
                          <div className="font-medium text-gray-800">{variation.product_name}</div>
                          <div className="text-sm text-gray-500">ID: {variation.product_id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="max-w-xs">
                        {variation.attributes && variation.attributes.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {variation.attributes.map((attr, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                                {attr.name}: {attr.value}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">لا توجد خصائص</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-left">
                        <div className="font-bold text-green-600">
                          {formatCurrency(variation.price)}
                        </div>
                        {variation.cost_price && (
                          <div className="text-xs text-gray-500">
                            التكلفة: {formatCurrency(variation.cost_price)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <Box className="w-4 h-4 text-gray-400 ml-2" />
                        <span className="text-sm text-gray-600">#{variation.variation_id}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => openAddAttributesModal(variation)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="إضافة خصائص"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openAttributesModal(variation)}
                          className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
                          title="عرض الخصائص"
                        >
                          <Tag className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedVariation(variation);
                            setShowDeleteModal(true);
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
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

      {/* Add Variation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">إضافة متغير جديد</h2>
                <button 
                  onClick={() => setShowAddModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddVariation}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">المنتج *</label>
                    <select
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                      value={formData.product_id}
                      onChange={(e) => setFormData({...formData, product_id: e.target.value})}
                    >
                      <option value="">اختر منتج</option>
                      {products.map(product => (
                        <option key={product.product_id} value={product.product_id}>
                          {product.name} (ID: {product.product_id})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">رقم SKU (اختياري)</label>
                    <input
                      type="text"
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      value={formData.sku}
                      onChange={(e) => setFormData({...formData, sku: e.target.value})}
                      placeholder="مثال: T-SHIRT-RED-M"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">سعر البيع *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">سعر التكلفة (اختياري)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      value={formData.cost_price}
                      onChange={(e) => setFormData({...formData, cost_price: e.target.value})}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 space-x-reverse mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    حفظ
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Attributes Modal */}
      {showAttributesModal && selectedVariation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">خصائص المتغير</h2>
                <button 
                  onClick={() => setShowAttributesModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="font-medium text-gray-800 mb-2">معلومات المتغير</div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div className="flex justify-between">
                      <span>رقم SKU:</span>
                      <span className="font-medium">{selectedVariation.sku || `VAR-${selectedVariation.variation_id}`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>المنتج:</span>
                      <span className="font-medium">{selectedVariation.product_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>السعر:</span>
                      <span className="font-bold text-green-600">{formatCurrency(selectedVariation.price)}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="font-medium text-gray-800 mb-3 flex justify-between items-center">
                    <span>الخصائص المحددة</span>
                    <button
                      onClick={() => {
                        setShowAttributesModal(false);
                        openAddAttributesModal(selectedVariation);
                      }}
                      className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                    >
                      إضافة خاصية
                    </button>
                  </div>
                  {selectedVariation.attributes && selectedVariation.attributes.length > 0 ? (
                    <div className="space-y-2">
                      {selectedVariation.attributes.map((attr, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center">
                            <Tag className="w-4 h-4 text-gray-400 ml-2" />
                            <span className="font-medium">{attr.name}</span>
                          </div>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <span className="px-3 py-1 bg-white border rounded-lg">{attr.value}</span>
                            <button
                              onClick={() => handleRemoveAttribute(attr.value_id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="حذف الخاصية"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      لا توجد خصائص محددة
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-center">
                  <button
                    onClick={() => setShowAttributesModal(false)}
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

      {/* Add Attributes Modal */}
      {showAddAttributesModal && selectedVariation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">إضافة خصائص للمتغير</h2>
                <button 
                  onClick={() => setShowAddAttributesModal(false)} 
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="font-medium text-gray-800 mb-2">المتغير المحدد</div>
                  <div className="text-sm text-gray-600">
                    <div>رقم SKU: {selectedVariation.sku || `VAR-${selectedVariation.variation_id}`}</div>
                    <div>المنتج: {selectedVariation.product_name}</div>
                  </div>
                </div>
                
                <div>
                  <div className="font-medium text-gray-800 mb-3">اختر الخصائص</div>
                  {availableAttributes.length > 0 ? (
                    <div className="space-y-4">
                      {availableAttributes.map((attribute) => (
                        <div key={attribute.attribute_id} className="border border-gray-200 rounded-lg p-4">
                          <div className="font-medium text-gray-700 mb-2">{attribute.name}</div>
                          <div className="space-y-2">
                            {attribute.values && attribute.values.length > 0 ? (
                              attribute.values.map((value) => (
                                <label
                                  key={value.value_id}
                                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                                >
                                  <div className="flex items-center">
                                    <input
                                      type="checkbox"
                                      checked={selectedAttributeValues.includes(value.value_id)}
                                      onChange={() => handleAttributeValueSelect(value.value_id)}
                                      className="ml-2"
                                    />
                                    <span>{value.value}</span>
                                  </div>
                                  <span className="text-xs text-gray-500">
                                    #{value.value_id}
                                  </span>
                                </label>
                              ))
                            ) : (
                              <div className="text-gray-400 text-sm">لا توجد قيم متاحة</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p>لا توجد خصائص متاحة لإضافتها</p>
                      <p className="text-sm text-gray-400 mt-1">
                        جميع الخصائص المتاحة مضافة بالفعل أو لا توجد خصائص محددة في النظام
                      </p>
                    </div>
                  )}
                </div>
                
                {selectedAttributeValues.length > 0 && (
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center">
                      <Check className="w-5 h-5 text-green-600 ml-2" />
                      <span className="font-medium text-green-700">
                        تم اختيار {selectedAttributeValues.length} خاصية
                      </span>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end space-x-3 space-x-reverse">
                <button
                  onClick={() => setShowAddAttributesModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleAddAttributes}
                  disabled={selectedAttributeValues.length === 0}
                  className={`px-6 py-2 rounded-lg ${
                    selectedAttributeValues.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700'
                  } text-white`}
                >
                  إضافة الخصائص
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedVariation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <h2 className="text-lg font-bold mb-2">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف المتغير؟
                  <br />
                  <span className="font-medium">{selectedVariation.sku || `VAR-${selectedVariation.variation_id}`}</span>
                </p>
                {selectedVariation.attributes && selectedVariation.attributes.length > 0 && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                    <p className="text-sm text-yellow-700">
                      ⚠️ هذا المتغير يحتوي على {selectedVariation.attributes.length} خصائص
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
                  onClick={handleDeleteVariation}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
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