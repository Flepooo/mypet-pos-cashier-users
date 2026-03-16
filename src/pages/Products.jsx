import React, { useState, useEffect } from "react";
import {
  Search, Plus, Edit2, Trash2, Eye, Package, DollarSign, X,
  Download, Filter, Layers, Box, ChevronLeft, ChevronRight, AlertCircle,
  Tag, Hash, Users, TrendingUp, Clock, Copy, Check, ShoppingBag,
  Grid, List, Star, Archive, Image as ImageIcon, Globe, Shield,
  BarChart3, TrendingDown, ShoppingCart, Percent, Award, Zap,
  ShoppingBasket, Palette, Ruler, PackagePlus, PackageX
} from "lucide-react";
import * as XLSX from 'xlsx';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState({ 
    add: false, 
    edit: false, 
    delete: false, 
    view: false, 
    variations: false,
    addAttributes: false // New modal for adding attributes
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVariation, setSelectedVariation] = useState(null); // For attribute operations
  const [pagination, setPagination] = useState({ 
    page: 1, 
    limit: 10, 
    total: 0, 
    total_pages: 1 
  });
  const [filters, setFilters] = useState({ 
    type: "all", 
    brand_id: "", 
    category_id: "",
    status: "all"
  });
  const [formData, setFormData] = useState({
    name: "", 
    brand_id: "", 
    type: "simple", 
    description: "",
    price: "", 
    cost_price: "", 
    sku: "",
    categories: []
  });
  const [variationForm, setVariationForm] = useState({
    sku: "",
    price: "",
    cost_price: ""
    // No attributes here - we'll add them separately
  });
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [productVariations, setProductVariations] = useState({});
  const [loadingVariations, setLoadingVariations] = useState({});
  const [availableAttributes, setAvailableAttributes] = useState([]);
  const [selectedAttributeValues, setSelectedAttributeValues] = useState([]);

  const API_URL = "https://backend.mypet-eg.com/api/products";
  const API_VARIATIONS_URL = "https://backend.mypet-eg.com/api/variations";
  const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');

  // Fetch data
  useEffect(() => {
    fetchProducts(pagination.page);
    fetchBrands();
    fetchCategories();
    fetchAttributes();
  }, [pagination.page]);

  const fetchProducts = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page,
        limit: pagination.limit,
        ...(searchTerm && { search: searchTerm }),
        ...(filters.type !== 'all' && { type: filters.type }),
        ...(filters.brand_id && { brand_id: filters.brand_id }),
        ...(filters.category_id && { category_id: filters.category_id }),
        ...(filters.status !== 'all' && { status: filters.status })
      });

      const res = await fetch(`${API_URL}?${params}`, { 
        headers: { "Authorization": `Bearer ${getToken()}` }
      });
      
      if (!res.ok) throw new Error("فشل في تحميل المنتجات");
      
      const data = await res.json();
      setProducts(data.products || []);
      setPagination(data.pagination);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBrands = async () => {
    try {
      const res = await fetch("https://backend.mypet-eg.com/api/brands", {
        headers: { "Authorization": `Bearer ${getToken()}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBrands(data);
      }
    } catch (error) {
      console.error("Error fetching brands:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("https://backend.mypet-eg.com/api/categories", {
        headers: { "Authorization": `Bearer ${getToken()}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchAttributes = async () => {
    try {
      const res = await fetch("https://backend.mypet-eg.com/api/attributes", {
        headers: { "Authorization": `Bearer ${getToken()}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Fetch values for each attribute
        const attributesWithValues = await Promise.all(
          data.map(async (attribute) => {
            const valuesRes = await fetch(
              `https://backend.mypet-eg.com/api/attributes/${attribute.attribute_id}`,
              { headers: { "Authorization": `Bearer ${getToken()}` } }
            );
            if (valuesRes.ok) {
              const attributeData = await valuesRes.json();
              return { ...attribute, values: attributeData.values || [] };
            }
            return { ...attribute, values: [] };
          })
        );
        setAttributes(attributesWithValues);
      }
    } catch (error) {
      console.error("Error fetching attributes:", error);
    }
  };

  // Fetch variations for a specific product with attributes
  const fetchProductVariations = async (productId) => {
    try {
      setLoadingVariations(prev => ({ ...prev, [productId]: true }));
      
      const res = await fetch(`${API_URL}/${productId}/variations`, {
        headers: { "Authorization": `Bearer ${getToken()}` }
      });
      
      if (res.ok) {
        const variations = await res.json();
        
        // Fetch attributes for each variation
        const variationsWithAttributes = await Promise.all(
          variations.map(async (variation) => {
            try {
              const attrRes = await fetch(
                `${API_VARIATIONS_URL}/${variation.variation_id}/attributes`,
                { headers: { "Authorization": `Bearer ${getToken()}` } }
              );
              
              if (attrRes.ok) {
                const attributes = await attrRes.json();
                return { ...variation, attributes: attributes };
              }
              return { ...variation, attributes: [] };
            } catch (error) {
              console.error(`Error fetching attributes for variation ${variation.variation_id}:`, error);
              return { ...variation, attributes: [] };
            }
          })
        );
        
        setProductVariations(prev => ({ 
          ...prev, 
          [productId]: variationsWithAttributes 
        }));
      }
    } catch (error) {
      console.error("Error fetching variations:", error);
    } finally {
      setLoadingVariations(prev => ({ ...prev, [productId]: false }));
    }
  };

  // Fetch attributes with values for adding to variations
  const fetchAttributesForVariation = async (currentValueIds = []) => {
    try {
      const token = getToken();
      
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

  // Fetch variation attributes
  const fetchVariationAttributes = async (variationId) => {
    try {
      const token = getToken();
      
      const response = await fetch(`${API_VARIATIONS_URL}/${variationId}/attributes`, {
        method: "GET",
        headers: { "Authorization": `Bearer ${token}` }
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

  // Apply filters
  const applyFilters = () => {
    fetchProducts(1);
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({ type: "all", brand_id: "", category_id: "", status: "all" });
    setSearchTerm("");
    setTimeout(() => fetchProducts(1), 0);
  };

  // Calculate stats
  const stats = {
    total: pagination.total || 0,
    simple: products.filter(p => p.type === 'simple').length,
    variable: products.filter(p => p.type === 'variable').length,
    avgPrice: products.length > 0 
      ? products.reduce((sum, p) => sum + (p.avg_price || p.price || 0), 0) / products.length 
      : 0
  };

  // Handle form submission
  const handleSubmit = async (e, isEdit = false) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        brand_id: formData.brand_id || null,
        type: formData.type,
        description: formData.description || null
      };

      if (formData.type === "simple") {
        if (!formData.price) {
          alert("السعر مطلوب للمنتجات البسيطة");
          return;
        }
        payload.price = parseFloat(formData.price);
        payload.cost_price = formData.cost_price ? parseFloat(formData.cost_price) : null;
        payload.sku = formData.sku || null;
      }

      const url = isEdit ? `${API_URL}/${selectedProduct.product_id}` : API_URL;
      const method = isEdit ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json", 
          "Authorization": `Bearer ${getToken()}` 
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
      }

      fetchProducts();
      setShowModal({ add: false, edit: false, delete: false, view: false });
      setFormData({ 
        name: "", 
        brand_id: "", 
        type: "simple", 
        description: "", 
        price: "", 
        cost_price: "", 
        sku: "",
        categories: []
      });
      alert(isEdit ? "تم تحديث المنتج بنجاح" : "تم إضافة المنتج بنجاح");
    } catch (error) {
      alert(error.message);
    }
  };

  // Handle variation submission - STEP 1: Create variation without attributes
  const handleAddVariation = async (e) => {
    e.preventDefault();
    try {
      if (!variationForm.price) {
        alert("السعر مطلوب للمتغير");
        return;
      }

      const payload = {
        product_id: selectedProduct.product_id,
        sku: variationForm.sku || null,
        price: parseFloat(variationForm.price),
        cost_price: variationForm.cost_price ? parseFloat(variationForm.cost_price) : null
      };

      const res = await fetch(API_VARIATIONS_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          "Authorization": `Bearer ${getToken()}` 
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
      }

      const data = await res.json();
      
      // Refresh variations
      await fetchProductVariations(selectedProduct.product_id);
      
      // Close the variations modal
      setShowModal({ ...showModal, variations: false });
      
      // Reset form
      setVariationForm({ sku: "", price: "", cost_price: "" });
      
      // Show success message
      alert("✅ تم إضافة المتغير بنجاح");
      
      // Automatically open add attributes modal for the new variation
      const newVariation = data.variation || { variation_id: data.variation_id };
      if (newVariation.variation_id) {
        setTimeout(() => {
          openAddAttributesModal(newVariation);
        }, 500);
      }
      
    } catch (error) {
      alert(error.message);
    }
  };

  // Open add attributes modal - STEP 2: Add attributes to existing variation
  const openAddAttributesModal = async (variation) => {
    setSelectedVariation(variation);
    setSelectedAttributeValues([]);
    
    // Fetch current variation attributes to exclude already assigned ones
    const currentAttributes = await fetchVariationAttributes(variation.variation_id);
    const currentValueIds = currentAttributes.map(attr => attr.value_id);
    
    // Fetch available attributes with values
    const attributesWithAvailableValues = await fetchAttributesForVariation(currentValueIds);
    setAvailableAttributes(attributesWithAvailableValues);
    
    setShowModal({ ...showModal, addAttributes: true });
  };

  // Handle add attributes submission
  const handleAddAttributes = async () => {
    if (selectedAttributeValues.length === 0) {
      alert("الرجاء اختيار قيمة خاصية واحدة على الأقل");
      return;
    }

    try {
      const token = getToken();
      
      const response = await fetch(`${API_VARIATIONS_URL}/${selectedVariation.variation_id}/attributes`, {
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
      
      // Refresh variations for the product
      await fetchProductVariations(selectedProduct.product_id);
      
      // Close modal and reset
      setSelectedAttributeValues([]);
      setShowModal({ ...showModal, addAttributes: false });
      
      alert("✅ تم إضافة الخصائص بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة الخصائص");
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

  // Remove attribute from variation
  const handleRemoveAttribute = async (variationId, valueId) => {
    if (!confirm("هل أنت متأكد من حذف هذه الخاصية؟")) {
      return;
    }

    try {
      const token = getToken();
      
      const response = await fetch(`${API_VARIATIONS_URL}/${variationId}/attributes/${valueId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف الخاصية");
      }
      
      // Refresh variations for the product
      await fetchProductVariations(selectedProduct.product_id);
      
      alert("✅ تم حذف الخاصية بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف الخاصية");
    }
  };

  // Delete product
  const handleDelete = async () => {
    try {
      const res = await fetch(`${API_URL}/${selectedProduct.product_id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${getToken()}` }
      });
      if (!res.ok) throw new Error("فشل في حذف المنتج");
      
      fetchProducts();
      setShowModal({ ...showModal, delete: false });
      alert("تم حذف المنتج بنجاح");
    } catch (error) {
      alert(error.message);
    }
  };

  // Delete variation
  const handleDeleteVariation = async (variationId) => {
    if (!confirm("هل أنت متأكد من حذف هذا المتغير؟")) return;
    
    try {
      const res = await fetch(`${API_VARIATIONS_URL}/${variationId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${getToken()}` }
      });
      
      if (!res.ok) throw new Error("فشل في حذف المتغير");
      
      fetchProductVariations(selectedProduct.product_id);
      alert("✅ تم حذف المتغير بنجاح");
    } catch (error) {
      alert(error.message);
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    const data = products.map(p => ({
      "الرقم": p.product_id,
      "الاسم": p.name,
      "النوع": p.type === 'simple' ? 'بسيط' : 'متنوع',
      "الماركة": p.brand_name || "-",
      "التصنيفات": p.categories || "-",
      "SKU": p.sku || "-",
      "السعر": formatPrice(p.price || p.min_price || 0),
      "عدد المتغيرات": p.variation_count || 0
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المنتجات");
    XLSX.writeFile(wb, "المنتجات.xlsx");
  };

  // Format price
  const formatPrice = (price) => {
    if (!price) return "0.00 ج.م";
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP'
    }).format(price);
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

  // Get product icon
  const getProductIcon = (type) => {
    return type === 'simple' ? ShoppingBag : Layers;
  };

  // Get attribute display with color preview
  const renderAttributeBadge = (attribute, value, showRemove = false, onRemove = null) => {
    const isColor = attribute?.name?.toLowerCase().includes('لون') || 
                    attribute?.name?.toLowerCase().includes('color');
    
    return (
      <div 
        className="group relative inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-red-50 to-orange-50 text-red-700 rounded-lg text-sm border border-red-100"
      >
        {isColor && (
          <div 
            className="w-3 h-3 rounded-full border border-gray-200 shadow-sm" 
            style={{ backgroundColor: value?.toLowerCase() }}
          />
        )}
        <span className="font-medium">{attribute?.name}:</span>
        <span className="font-semibold">{value}</span>
        {showRemove && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity border border-red-200"
          >
            <X className="w-3 h-3 text-red-600" />
          </button>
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
            <h1 className="text-3xl font-bold text-gray-900">إدارة المنتجات</h1>
            <p className="text-gray-500 mt-1">عرض وإدارة منتجات المتجر</p>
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
              onClick={() => setShowModal({ ...showModal, add: true })}
              className="bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all"
            >
              <Plus className="w-5 h-5" />
              إضافة منتج جديد
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {/* Total Products */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">إجمالي المنتجات</p>
                <h3 className="text-3xl font-bold text-gray-900">{stats.total}</h3>
                <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  نشط
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-xl">
                <Package className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>

          {/* Simple Products */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 shadow-sm text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm mb-1">منتجات بسيطة</p>
                <h3 className="text-3xl font-bold">{stats.simple}</h3>
                <p className="text-red-100 text-sm mt-2">
                  {stats.total > 0 ? ((stats.simple / stats.total) * 100).toFixed(1) : 0}% من الإجمالي
                </p>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                <ShoppingBag className="w-8 h-8" />
              </div>
            </div>
          </div>

          {/* Variable Products */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">منتجات متنوعة</p>
                <h3 className="text-3xl font-bold text-gray-900">{stats.variable}</h3>
                <p className="text-purple-600 text-sm mt-2 flex items-center gap-1">
                  <Layers className="w-4 h-4" />
                  مع متغيرات
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-xl">
                <Layers className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative md:col-span-2">
              <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="ابحث عن منتج بالاسم أو SKU..."
                className="w-full pr-12 pl-4 py-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && fetchProducts(1)}
              />
            </div>
            
            <select 
              className="p-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
              value={filters.type}
              onChange={(e) => setFilters({...filters, type: e.target.value})}
            >
              <option value="all">جميع الأنواع</option>
              <option value="simple">بسيطة</option>
              <option value="variable">متنوعة</option>
            </select>
            
            <select 
              className="p-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
              value={filters.brand_id}
              onChange={(e) => setFilters({...filters, brand_id: e.target.value})}
            >
              <option value="">جميع الماركات</option>
              {brands.map(brand => (
                <option key={brand.brand_id} value={brand.brand_id}>
                  {brand.name}
                </option>
              ))}
            </select>
            
            <div className="flex gap-2">
              <button
                onClick={applyFilters}
                className="flex-1 bg-red-600 text-white px-5 py-3 rounded-xl hover:bg-red-700 flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <Filter className="w-5 h-5" />
                تطبيق
              </button>
              <button
                onClick={resetFilters}
                className="px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                title="إعادة ضبط"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-red-50 p-3 rounded-xl">
                <Package className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">قائمة المنتجات</h2>
                <p className="text-sm text-gray-500">
                  صفحة {pagination.page} من {pagination.total_pages} • {products.length} منتج
                </p>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل المنتجات...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا يوجد منتجات</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإضافة أول منتج لك</p>
            <button
              onClick={() => setShowModal({ ...showModal, add: true })}
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة أول منتج
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">المنتج</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">النوع والمعلومات</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">السعر</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الماركة والتصنيف</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">المتغيرات</th>
                    <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => {
                    const ProductIcon = getProductIcon(product.type);
                    return (
                      <tr key={product.product_id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className={`p-3 rounded-xl ${
                              product.type === 'simple' 
                                ? 'bg-gradient-to-br from-blue-100 to-blue-200' 
                                : 'bg-gradient-to-br from-purple-100 to-purple-200'
                            }`}>
                              <ProductIcon className={`w-6 h-6 ${
                                product.type === 'simple' ? 'text-blue-600' : 'text-purple-600'
                              }`} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold text-gray-900">{product.name}</span>
                                <button
                                  onClick={() => copyToClipboard(product.name, `product-${product.product_id}`)}
                                  className="p-1 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                                  title="نسخ اسم المنتج"
                                >
                                  {copiedIndex === `product-${product.product_id}` ? (
                                    <Check className="w-3.5 h-3.5 text-red-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                              {product.sku && (
                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                  <Hash className="w-3 h-3" />
                                  SKU: {product.sku}
                                </div>
                              )}
                              <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                                <Clock className="w-3 h-3" />
                                #{product.product_id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="space-y-2">
                            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                              product.type === 'simple' 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-purple-100 text-purple-800'
                            }`}>
                              <ProductIcon className="w-3.5 h-3.5" />
                              {product.type === 'simple' ? 'منتج بسيط' : 'منتج متنوع'}
                            </div>
                            {product.type === 'variable' && product.variation_count > 0 && (
                              <div className="text-sm text-gray-600 flex items-center gap-1">
                                <Layers className="w-3.5 h-3.5" />
                                {product.variation_count} متغير
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="space-y-3">
                            <div>
                              <div className="font-bold text-lg text-gray-900">
                                {product.type === 'simple' 
                                  ? formatPrice(product.price)
                                  : product.min_price === product.max_price
                                    ? formatPrice(product.min_price)
                                    : `${formatPrice(product.min_price)} - ${formatPrice(product.max_price)}`
                                }
                              </div>
                              {product.type === 'simple' && product.cost_price && (
                                <div className="text-sm text-gray-500">
                                  التكلفة: {formatPrice(product.cost_price)}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="space-y-2">
                            {product.brand_name && (
                              <div className="text-sm text-gray-600 flex items-center gap-2">
                                <Award className="w-4 h-4 text-gray-400" />
                                <span>{product.brand_name}</span>
                              </div>
                            )}
                            {product.categories && (
                              <div className="flex flex-wrap gap-1">
                                {product.categories.split(',').slice(0, 2).map((cat, idx) => (
                                  <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                    {cat}
                                  </span>
                                ))}
                                {product.categories.split(',').length > 2 && (
                                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                    +{product.categories.split(',').length - 2}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          {product.type === 'variable' && product.variation_count > 0 ? (
                            <button
                              onClick={() => {
                                setSelectedProduct(product);
                                fetchProductVariations(product.product_id);
                                setShowModal({ ...showModal, view: true });
                              }}
                              className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors text-sm"
                            >
                              <Layers className="w-4 h-4" />
                              <span>عرض {product.variation_count} متغير</span>
                            </button>
                          ) : product.type === 'variable' ? (
                            <span className="text-gray-400 text-sm">لا توجد متغيرات</span>
                          ) : (
                            <span className="text-gray-400 text-sm">-</span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedProduct(product);
                                if (product.type === 'variable') {
                                  fetchProductVariations(product.product_id);
                                }
                                setShowModal({ ...showModal, view: true });
                              }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="عرض التفاصيل"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedProduct(product);
                                setFormData({
                                  name: product.name,
                                  brand_id: product.brand_id || "",
                                  type: product.type,
                                  description: product.description || "",
                                  price: product.price || "",
                                  cost_price: product.cost_price || "",
                                  sku: product.sku || ""
                                });
                                setShowModal({ ...showModal, edit: true });
                              }}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="تعديل"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            {product.type === 'variable' && (
                              <button
                                onClick={() => {
                                  setSelectedProduct(product);
                                  setShowModal({ ...showModal, variations: true });
                                }}
                                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                title="إضافة متغير"
                              >
                                <PackagePlus className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedProduct(product);
                                setShowModal({ ...showModal, delete: true });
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

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="flex items-center justify-between p-6 border-t border-gray-100">
                <div className="text-sm text-gray-600">
                  عرض {products.length} من أصل {pagination.total} منتج
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                    disabled={pagination.page === 1}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
                      pagination.page === 1
                        ? 'opacity-50 cursor-not-allowed bg-gray-100 text-gray-400'
                        : 'hover:bg-gray-50 border border-gray-200 text-gray-700'
                    }`}
                  >
                    <ChevronRight className="w-5 h-5" />
                    السابق
                  </button>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(5, pagination.total_pages) }, (_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPagination(p => ({ ...p, page: pageNum }))}
                          className={`w-10 h-10 rounded-xl font-medium transition-all ${
                            pagination.page === pageNum
                              ? 'bg-red-600 text-white'
                              : 'hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    {pagination.total_pages > 5 && (
                      <span className="text-gray-400">...</span>
                    )}
                  </div>
                  <button
                    onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                    disabled={pagination.page === pagination.total_pages}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
                      pagination.page === pagination.total_pages
                        ? 'opacity-50 cursor-not-allowed bg-gray-100 text-gray-400'
                        : 'hover:bg-gray-50 border border-gray-200 text-gray-700'
                    }`}
                  >
                    التالي
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {(showModal.add || showModal.edit) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-red-50 p-3 rounded-xl">
                    <Plus className="w-6 h-6 text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {showModal.add ? 'إضافة منتج جديد' : 'تعديل المنتج'}
                  </h2>
                </div>
                <button 
                  onClick={() => setShowModal({ add: false, edit: false })} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => handleSubmit(e, showModal.edit)}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">اسم المنتج *</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="أدخل اسم المنتج"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">النوع *</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, type: "simple"})}
                          className={`p-4 border rounded-xl transition-all ${
                            formData.type === "simple" 
                              ? 'border-red-500 bg-red-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${formData.type === "simple" ? 'bg-red-100' : 'bg-gray-100'}`}>
                              <ShoppingBag className={`w-5 h-5 ${formData.type === "simple" ? 'text-red-600' : 'text-gray-500'}`} />
                            </div>
                            <div className="text-right">
                              <div className="font-medium text-gray-900">بسيط</div>
                              <div className="text-xs text-gray-500">سعر واحد</div>
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, type: "variable"})}
                          className={`p-4 border rounded-xl transition-all ${
                            formData.type === "variable" 
                              ? 'border-red-500 bg-red-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${formData.type === "variable" ? 'bg-red-100' : 'bg-gray-100'}`}>
                              <Layers className={`w-5 h-5 ${formData.type === "variable" ? 'text-red-600' : 'text-gray-500'}`} />
                            </div>
                            <div className="text-right">
                              <div className="font-medium text-gray-900">متنوع</div>
                              <div className="text-xs text-gray-500">متعدد المتغيرات</div>
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">الماركة</label>
                      <select 
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={formData.brand_id}
                        onChange={(e) => setFormData({...formData, brand_id: e.target.value})}
                      >
                        <option value="">اختر ماركة</option>
                        {brands.map(brand => (
                          <option key={brand.brand_id} value={brand.brand_id}>
                            {brand.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  {formData.type === "simple" && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">السعر *</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          required 
                          className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: e.target.value})}
                          placeholder="0.00"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">سعر التكلفة</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                          value={formData.cost_price}
                          onChange={(e) => setFormData({...formData, cost_price: e.target.value})}
                          placeholder="0.00"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">كود SKU</label>
                        <input 
                          type="text" 
                          className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                          value={formData.sku}
                          onChange={(e) => setFormData({...formData, sku: e.target.value})}
                          placeholder="مثل: PROD-001"
                        />
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">الوصف</label>
                    <textarea 
                      rows="4" 
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="أدخل وصف المنتج..."
                    />
                  </div>
                </div>
                
                <div className="flex gap-3 mt-8">
                  <button
                    type="submit"
                    className="flex-1 bg-red-600 text-white py-3.5 rounded-xl hover:bg-red-700 font-medium transition-all"
                  >
                    {showModal.add ? 'إضافة المنتج' : 'حفظ التعديلات'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal({ add: false, edit: false })}
                    className="flex-1 py-3.5 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Product Modal */}
      {showModal.view && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-red-50 p-3 rounded-xl">
                    <Eye className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">تفاصيل المنتج</h2>
                    <p className="text-sm text-gray-500">معلومات كاملة عن المنتج</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowModal({ ...showModal, view: false })} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{selectedProduct.name}</h3>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-sm text-gray-500">#{selectedProduct.product_id}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        selectedProduct.type === 'simple' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {selectedProduct.type === 'simple' ? 'منتج بسيط' : 'منتج متنوع'}
                      </span>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-red-600 to-red-700 text-white px-4 py-3 rounded-xl">
                    <div className="text-2xl font-bold">
                      {selectedProduct.type === 'simple' 
                        ? formatPrice(selectedProduct.price)
                        : selectedProduct.min_price === selectedProduct.max_price
                          ? formatPrice(selectedProduct.min_price)
                          : `${formatPrice(selectedProduct.min_price)} - ${formatPrice(selectedProduct.max_price)}`
                      }
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">الماركة</label>
                      <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                        {selectedProduct.brand_name || 'غير محدد'}
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">SKU</label>
                      <div className="flex items-center gap-2">
                        <p className="text-gray-900 bg-gray-50 p-3 rounded-lg flex-1">
                          {selectedProduct.sku || 'غير محدد'}
                        </p>
                        {selectedProduct.sku && (
                          <button
                            onClick={() => copyToClipboard(selectedProduct.sku, 'view-sku')}
                            className="p-2 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                          >
                            {copiedIndex === 'view-sku' ? (
                              <Check className="w-4 h-4 text-red-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">النوع</label>
                      <p className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-medium ${
                        selectedProduct.type === 'simple' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {selectedProduct.type === 'simple' ? (
                          <>
                            <ShoppingBag className="w-4 h-4" />
                            منتج بسيط
                          </>
                        ) : (
                          <>
                            <Layers className="w-4 h-4" />
                            منتج متنوع
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {selectedProduct.type === 'simple' && selectedProduct.cost_price && (
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">سعر التكلفة</label>
                        <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                          {formatPrice(selectedProduct.cost_price)}
                        </p>
                      </div>
                    )}
                    
                    {selectedProduct.type === 'variable' && (
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">عدد المتغيرات</label>
                        <p className="text-gray-900 bg-gray-50 p-3 rounded-lg flex items-center gap-2">
                          <Layers className="w-4 h-4" />
                          {selectedProduct.variation_count || 0} متغير
                        </p>
                      </div>
                    )}
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">التصنيفات</label>
                      <div className="flex flex-wrap gap-2">
                        {selectedProduct.categories ? (
                          selectedProduct.categories.split(',').map((cat, idx) => (
                            <span key={idx} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-sm">
                              {cat}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-500">لا توجد تصنيفات</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                {selectedProduct.type === 'variable' && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-semibold text-gray-700">المتغيرات</label>
                      <button
                        type="button"
                        onClick={() => {
                          setShowModal({ ...showModal, view: false, variations: true });
                        }}
                        className="text-sm bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        إضافة متغير جديد
                      </button>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      {loadingVariations[selectedProduct.product_id] ? (
                        <div className="text-center py-8">
                          <div className="inline-block animate-spin rounded-full h-8 w-8 border-3 border-red-600 border-t-transparent"></div>
                          <p className="mt-2 text-gray-500">جاري تحميل المتغيرات...</p>
                        </div>
                      ) : productVariations[selectedProduct.product_id] && 
                         productVariations[selectedProduct.product_id].length > 0 ? (
                        <div className="space-y-4">
                          {productVariations[selectedProduct.product_id].map((variation) => (
                            <div 
                              key={variation.variation_id} 
                              className="bg-white p-5 rounded-xl border border-gray-200 hover:border-red-200 transition-all shadow-sm"
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  {/* Variation Header */}
                                  <div className="flex items-center gap-3 mb-3">
                                    <div className="bg-purple-100 p-2 rounded-lg">
                                      <Layers className="w-4 h-4 text-purple-600" />
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <span className="font-bold text-gray-900">
                                        {formatPrice(variation.price)}
                                      </span>
                                      {variation.cost_price && (
                                        <span className="text-sm bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                          التكلفة: {formatPrice(variation.cost_price)}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  
                                  {/* SKU if exists */}
                                  {variation.sku && (
                                    <div className="flex items-center gap-2 text-sm bg-gray-50 px-3 py-1.5 rounded-lg inline-flex mb-3">
                                      <Hash className="w-3.5 h-3.5 text-gray-500" />
                                      <span className="text-gray-600">SKU:</span>
                                      <span className="font-mono font-medium text-gray-900">{variation.sku}</span>
                                      <button
                                        onClick={() => copyToClipboard(variation.sku, `sku-${variation.variation_id}`)}
                                        className="p-1 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 mr-1"
                                      >
                                        {copiedIndex === `sku-${variation.variation_id}` ? (
                                          <Check className="w-3.5 h-3.5 text-red-600" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                    </div>
                                  )}
                                  
                                  {/* Attributes Display */}
                                  <div className="mt-3">
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                                        <Tag className="w-3.5 h-3.5" />
                                        الخصائص:
                                      </div>
                                      <button
                                        onClick={() => openAddAttributesModal(variation)}
                                        className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 flex items-center gap-1"
                                      >
                                        <Plus className="w-3 h-3" />
                                        إضافة خاصية
                                      </button>
                                    </div>
                                    {variation.attributes && variation.attributes.length > 0 ? (
                                      <div className="flex flex-wrap gap-2">
                                        {variation.attributes.map((attr, idx) => {
                                          const attribute = attributes.find(a => a.attribute_id === attr.attribute_id);
                                          return renderAttributeBadge(
                                            attribute || { name: attr.name }, 
                                            attr.value,
                                            true,
                                            () => handleRemoveAttribute(variation.variation_id, attr.value_id)
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <div className="text-sm text-gray-400 italic flex items-center gap-1">
                                        <AlertCircle className="w-4 h-4" />
                                        لا توجد خصائص لهذا المتغير
                                        <button
                                          onClick={() => openAddAttributesModal(variation)}
                                          className="text-blue-600 hover:text-blue-700 mr-2"
                                        >
                                          إضافة الآن
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                
                                {/* Actions */}
                                <div className="flex items-center gap-2 mr-4">
                                  <button
                                    onClick={() => handleDeleteVariation(variation.variation_id)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="حذف المتغير"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-400">
                          <Layers className="w-16 h-16 mx-auto mb-3 opacity-30" />
                          <p className="text-gray-500 font-medium">لا توجد متغيرات لهذا المنتج بعد</p>
                          <p className="text-sm text-gray-400 mt-1">أضف متغيرات جديدة لتخصيص المنتج</p>
                          <button
                            type="button"
                            onClick={() => {
                              setShowModal({ ...showModal, view: false, variations: true });
                            }}
                            className="mt-4 bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 text-sm flex items-center gap-2 mx-auto transition-all"
                          >
                            <Plus className="w-4 h-4" />
                            إضافة أول متغير
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {selectedProduct.description && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">الوصف</label>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <p className="text-gray-700 whitespace-pre-line leading-relaxed">{selectedProduct.description}</p>
                    </div>
                  </div>
                )}
                
                <div className="pt-4 border-t border-gray-100 flex gap-3">
                  <button
                    onClick={() => setShowModal({ ...showModal, view: false })}
                    className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-medium transition-all"
                  >
                    إغلاق
                  </button>
                  {selectedProduct.type === 'variable' && (
                    <button
                      onClick={() => {
                        setShowModal({ ...showModal, view: false, variations: true });
                      }}
                      className="flex-1 bg-red-600 text-white py-3 rounded-xl hover:bg-red-700 font-medium transition-all flex items-center justify-center gap-2"
                    >
                      <PackagePlus className="w-4 h-4" />
                      إضافة متغير
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Variation Modal - STEP 1: Create variation without attributes */}
      {showModal.variations && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-purple-50 p-3 rounded-xl">
                    <Layers className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">إضافة متغير جديد</h2>
                    <p className="text-sm text-gray-500">لـ {selectedProduct.name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setShowModal({ ...showModal, variations: false });
                    setVariationForm({ sku: "", price: "", cost_price: "" });
                  }} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddVariation}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      رقم SKU <span className="text-gray-400 text-xs">(اختياري)</span>
                    </label>
                    <input 
                      type="text" 
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={variationForm.sku}
                      onChange={(e) => setVariationForm({...variationForm, sku: e.target.value})}
                      placeholder="مثل: VAR-001"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        سعر البيع <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="number" 
                        step="0.01" 
                        required 
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={variationForm.price}
                        onChange={(e) => setVariationForm({...variationForm, price: e.target.value})}
                        placeholder="0.00"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        سعر التكلفة <span className="text-gray-400 text-xs">(اختياري)</span>
                      </label>
                      <input 
                        type="number" 
                        step="0.01" 
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={variationForm.cost_price}
                        onChange={(e) => setVariationForm({...variationForm, cost_price: e.target.value})}
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-start gap-3">
                      <div className="bg-blue-100 p-2 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-blue-800">ملاحظة:</p>
                        <p className="text-xs text-blue-600 mt-1">
                          سيتم إضافة المتغير أولاً، ثم يمكنك إضافة الخصائص (اللون، المقاس، إلخ) بعد ذلك
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-8">
                  <button
                    type="submit"
                    disabled={!variationForm.price}
                    className={`
                      flex-1 py-3.5 rounded-xl font-medium transition-all
                      ${variationForm.price 
                        ? 'bg-red-600 text-white hover:bg-red-700' 
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }
                    `}
                  >
                    إضافة المتغير
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal({ ...showModal, variations: false });
                      setVariationForm({ sku: "", price: "", cost_price: "" });
                    }}
                    className="flex-1 py-3.5 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Attributes Modal - STEP 2: Add attributes to existing variation */}
      {showModal.addAttributes && selectedVariation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-green-50 p-3 rounded-xl">
                    <Tag className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">إضافة خصائص</h2>
                    <p className="text-sm text-gray-500">
                      {selectedVariation.sku || `متغير #${selectedVariation.variation_id}`}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setShowModal({ ...showModal, addAttributes: false });
                    setSelectedAttributeValues([]);
                  }} 
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-5">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    معلومات المتغير
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div className="flex justify-between">
                      <span>رقم SKU:</span>
                      <span className="font-medium">{selectedVariation.sku || `VAR-${selectedVariation.variation_id}`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>السعر:</span>
                      <span className="font-bold text-green-600">{formatPrice(selectedVariation.price)}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    اختر الخصائص
                  </div>
                  
                  {availableAttributes.length > 0 ? (
                    <div className="space-y-4">
                      {availableAttributes.map((attribute) => (
                        <div key={attribute.attribute_id} className="border border-gray-200 rounded-xl p-4">
                          <div className="font-medium text-gray-700 mb-3 flex items-center gap-2">
                            {attribute.name?.toLowerCase().includes('لون') ? (
                              <Palette className="w-4 h-4 text-purple-500" />
                            ) : attribute.name?.toLowerCase().includes('مقاس') ? (
                              <Ruler className="w-4 h-4 text-blue-500" />
                            ) : (
                              <Tag className="w-4 h-4 text-gray-500" />
                            )}
                            {attribute.name}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {attribute.values && attribute.values.length > 0 ? (
                              attribute.values.map((value) => (
                                <button
                                  type="button"
                                  key={value.value_id}
                                  onClick={() => handleAttributeValueSelect(value.value_id)}
                                  className={`
                                    relative px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                                    ${selectedAttributeValues.includes(value.value_id)
                                      ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-md transform scale-105' 
                                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }
                                    ${attribute.name?.toLowerCase().includes('لون') ? 'flex items-center gap-2' : ''}
                                  `}
                                >
                                  {attribute.name?.toLowerCase().includes('لون') && (
                                    <div 
                                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm" 
                                      style={{ backgroundColor: value.value?.toLowerCase() }}
                                    />
                                  )}
                                  {value.value}
                                  {selectedAttributeValues.includes(value.value_id) && (
                                    <Check className="w-3.5 h-3.5 absolute -top-1 -right-1 bg-white text-red-600 rounded-full p-0.5 shadow-md" />
                                  )}
                                </button>
                              ))
                            ) : (
                              <div className="col-span-4 text-center py-4 text-gray-400 bg-gray-50 rounded-lg">
                                لا توجد قيم لهذه الخاصية
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-xl">
                      <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p className="text-gray-500 font-medium">لا توجد خصائص متاحة</p>
                      <p className="text-sm text-gray-400 mt-1">
                        جميع الخصائص المتاحة مضافة بالفعل أو لا توجد خصائص في النظام
                      </p>
                    </div>
                  )}
                </div>
                
                {selectedAttributeValues.length > 0 && (
                  <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                    <div className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-700">
                        تم اختيار {selectedAttributeValues.length} خاصية
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedAttributeValues.map((valueId) => {
                        // Find the attribute and value details
                        let found = null;
                        for (const attr of availableAttributes) {
                          const value = attr.values.find(v => v.value_id === valueId);
                          if (value) {
                            found = { attribute: attr, value };
                            break;
                          }
                        }
                        return found ? (
                          <span key={valueId} className="px-2 py-1 bg-white text-green-700 rounded-lg text-xs border border-green-200">
                            {found.attribute.name}: {found.value.value}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex gap-3 mt-8">
                <button
                  onClick={handleAddAttributes}
                  disabled={selectedAttributeValues.length === 0}
                  className={`
                    flex-1 py-3.5 rounded-xl font-medium transition-all
                    ${selectedAttributeValues.length > 0
                      ? 'bg-red-600 text-white hover:bg-red-700' 
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }
                  `}
                >
                  إضافة الخصائص ({selectedAttributeValues.length})
                </button>
                <button
                  onClick={() => {
                    setShowModal({ ...showModal, addAttributes: false });
                    setSelectedAttributeValues([]);
                  }}
                  className="flex-1 py-3.5 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showModal.delete && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center">
                <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">تأكيد الحذف</h2>
                <p className="text-gray-600 mb-6">
                  هل أنت متأكد من حذف المنتج <span className="font-bold text-red-600">{selectedProduct.name}</span>؟
                </p>
                <p className="text-sm text-gray-500 mb-8">
                  لا يمكن التراجع عن هذا الإجراء وسيتم حذف جميع البيانات المرتبطة بهذا المنتج.
                </p>
                
                <div className="flex gap-3">
                  <button
                    onClick={handleDelete}
                    className="flex-1 bg-red-600 text-white py-3.5 rounded-xl hover:bg-red-700 font-medium transition-all"
                  >
                    نعم، احذف المنتج
                  </button>
                  <button
                    onClick={() => setShowModal({ ...showModal, delete: false })}
                    className="flex-1 py-3.5 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}