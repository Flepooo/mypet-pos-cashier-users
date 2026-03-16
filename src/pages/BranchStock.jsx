"use client";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Package,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  Layers,
  Hash,
  Box,
  X,
  Building,
  Search,
  Download,
  TrendingUp,
  Users,
  Home,
  Calendar,
  Filter,
  Eye,
  ArrowLeft,
  Info,
  Tag
} from "lucide-react";
import * as XLSX from 'xlsx';

export default function BranchStock() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stockLoading, setStockLoading] = useState(false);
  const [stock, setStock] = useState([]);
  const [stockSummary, setStockSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [variations, setVariations] = useState([]);
  const [productVariations, setProductVariations] = useState({});
  const [otherBranches, setOtherBranches] = useState([]);

  // Modal states
  const [showAddStockModal, setShowAddStockModal] = useState(false);
  const [showAdjustStockModal, setShowAdjustStockModal] = useState(false);
  const [showTransferStockModal, setShowTransferStockModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Selected items
  const [selectedStockItem, setSelectedStockItem] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form states
  const [stockForm, setStockForm] = useState({
    product_id: "",
    variation_id: "",
    quantity: "",
    expiry_date: "",
  });

  const [adjustForm, setAdjustForm] = useState({
    adjustment: "",
    reason: "",
    notes: "",
  });

  const [transferForm, setTransferForm] = useState({
    to_branch_id: "",
    quantity: "",
    notes: "",
  });

  // Filter states
  const [stockFilters, setStockFilters] = useState({
    search: "",
    product_id: "",
    low_stock: false,
    expired: false,
  });

  // Fetch data
  useEffect(() => {
    fetchBranchDetails();
    fetchProducts();
    fetchOtherBranches();
  }, [id]);

  useEffect(() => {
    if (branch) {
      fetchBranchStock();
    }
  }, [branch, stockFilters]);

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

  const fetchBranchStock = async () => {
    try {
      setStockLoading(true);
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      let url = `https://backend.mypet-eg.com/api/stock/branch/${id}`;
      const params = new URLSearchParams();

      if (stockFilters.product_id) {
        params.append("product_id", stockFilters.product_id);
      }
      if (stockFilters.low_stock) {
        params.append("low_stock", "true");
      }
      if (stockFilters.expired) {
        params.append("expired", "true");
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("فشل في تحميل المخزون");
      }

      const data = await response.json();
      let filteredStock = data.stock || [];

      // Filter by search term
      if (stockFilters.search) {
        const searchLower = stockFilters.search.toLowerCase();
        filteredStock = filteredStock.filter(
          (item) =>
            item.product_name?.toLowerCase().includes(searchLower) ||
            item.sku?.toLowerCase().includes(searchLower) ||
            item.brand_name?.toLowerCase().includes(searchLower) ||
            item.variation_attributes?.toLowerCase().includes(searchLower)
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
        // Cache variations for this product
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

  const fetchOtherBranches = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/branches", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Filter out current branch
        const other = data.filter((branch) => branch.branch_id != id);
        setOtherBranches(other);
      }
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  };

  // Get product price
  const getProductPrice = (item) => {
    if (item.product_type === 'variable' && item.variation_id) {
      return item.sell_price || 0;
    } else if (item.product_type === 'simple') {
      return item.product_price || 0;
    }
    return 0;
  };

  // Get total value
  const getTotalValue = (item) => {
    const price = getProductPrice(item);
    return (price * item.quantity) || 0;
  };

  // Handle product change in form
  const handleProductChange = (productId) => {
    const product = products.find(p => p.product_id == productId);
    setSelectedProduct(product);
    
    setStockForm((prev) => ({
      ...prev,
      product_id: productId,
      variation_id: "",
    }));
    
    if (productId) {
      // Check if we already have variations cached
      if (productVariations[productId]) {
        setVariations(productVariations[productId]);
      } else {
        fetchVariations(productId);
      }
    } else {
      setVariations([]);
    }
  };

  // Delete branch
  const handleDeleteBranch = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(`https://backend.mypet-eg.com/api/branches/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف الفرع");
      }

      navigate("/branches");
      alert("تم حذف الفرع بنجاح");
    } catch (error) {
      alert(error.message || "فشل في حذف الفرع");
    }
  };

  // Add stock
  const handleAddStock = async (e) => {
    e.preventDefault();

    // Validate variable products require variation
    if (selectedProduct && selectedProduct.type === 'variable' && !stockForm.variation_id) {
      alert("يجب اختيار متغير للمنتج المتغير");
      return;
    }

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/stock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          branch_id: parseInt(id),
          product_id: parseInt(stockForm.product_id),
          variation_id: selectedProduct?.type === 'variable' ? parseInt(stockForm.variation_id) : null,
          quantity: parseInt(stockForm.quantity),
          expiry_date: stockForm.expiry_date || null,
        }),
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
        expiry_date: "",
      });
      setSelectedProduct(null);
      alert("تم إضافة المخزون بنجاح");
    } catch (error) {
      alert(error.message || "فشل في إضافة المخزون");
    }
  };

  // Adjust stock
  const handleAdjustStock = async (e) => {
    e.preventDefault();

    if (!selectedStockItem) return;

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(
        `https://backend.mypet-eg.com/api/stock/${selectedStockItem.stock_id}/adjust`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            adjustment: parseInt(adjustForm.adjustment),
            reason: adjustForm.reason,
            notes: adjustForm.notes,
          }),
        }
      );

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
        notes: "",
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
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch("https://backend.mypet-eg.com/api/stock/transfer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          from_branch_id: parseInt(id),
          to_branch_id: parseInt(transferForm.to_branch_id),
          product_id: selectedStockItem.product_id,
          variation_id: selectedStockItem.variation_id,
          quantity: parseInt(transferForm.quantity),
          notes: transferForm.notes,
        }),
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
        notes: "",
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
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await fetch(
        `https://backend.mypet-eg.com/api/stock/${stockId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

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

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return "0.00";
    return (
      new Intl.NumberFormat("ar-EG", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(amount) + " ج.م"
    );
  };

  // Get stock status color
  const getStockStatusColor = (quantity) => {
    if (quantity <= 0) return "bg-red-100 text-red-800";
    if (quantity <= 10) return "bg-yellow-100 text-yellow-800";
    return "bg-green-100 text-green-800";
  };

  // Get stock status text
  const getStockStatusText = (quantity) => {
    if (quantity <= 0) return "نفذ";
    if (quantity <= 10) return "منخفض";
    return "متوفر";
  };

  // Get product type badge
  const getProductTypeBadge = (type) => {
    if (type === 'simple') {
      return <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">بسيط</span>;
    } else if (type === 'variable') {
      return <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">متغير</span>;
    }
    return null;
  };

  // Reset filters
  const resetStockFilters = () => {
    setStockFilters({
      search: "",
      product_id: "",
      low_stock: false,
      expired: false,
    });
  };

  // Export to Excel
  const exportToExcel = () => {
    const excelData = stock.map(item => ({
      "اسم المنتج": item.product_name || "",
      "النوع": item.product_type === 'simple' ? 'بسيط' : 'متغير',
      "المتغير": item.variation_attributes || item.variation_sku || "",
      "SKU": item.sku || `PRD-${item.product_id}`,
      "الكمية": item.quantity,
      "الحالة": getStockStatusText(item.quantity),
      "السعر للقطعة": formatCurrency(getProductPrice(item)),
      "القيمة الإجمالية": formatCurrency(getTotalValue(item)),
      "اسم الفرع": branch?.name || ""
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "مخزون الفرع");
    XLSX.writeFile(wb, `مخزون_الفرع_${branch?.name || id}.xlsx`);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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
            <h1 className="text-3xl font-bold text-gray-900">{branch.name}</h1>
            <p className="text-gray-500 mt-1">إدارة وتتبع مخزون الفرع</p>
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
              onClick={() => setShowAddStockModal(true)}
              className="bg-red-600 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all"
            >
              <Plus className="w-5 h-5" />
              إضافة مخزون
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {/* Total Items */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 shadow-sm text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm mb-1">إجمالي المخزون</p>
                <h3 className="text-3xl font-bold">{stockSummary?.total_items || 0}</h3>
                <p className="text-red-100 text-sm mt-2">
                  {stockSummary?.total_products || 0} منتج
                </p>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                <Package className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>

          {/* Low Stock */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">مخزون منخفض</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {stockSummary?.low_stock_count || 0}
                </h3>
                <p className="text-yellow-600 text-sm mt-2 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  منتجات تحتاج تعبئة
                </p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-xl">
                <AlertCircle className="w-8 h-8 text-yellow-600" />
              </div>
            </div>
          </div>

          {/* Expired */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">منتهي الصلاحية</p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {stockSummary?.expired_count || 0}
                </h3>
                <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  منتجات منتهية
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-xl">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">البحث</label>
              <div className="relative">
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  className="w-full pr-12 pl-4 py-3 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                  value={stockFilters.search}
                  onChange={(e) =>
                    setStockFilters({ ...stockFilters, search: e.target.value })
                  }
                  placeholder="ابحث بالاسم أو SKU أو المتغير"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">المنتج</label>
              <select
                className="w-full p-3.5 border-0 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                value={stockFilters.product_id}
                onChange={(e) =>
                  setStockFilters({ ...stockFilters, product_id: e.target.value })
                }
              >
                <option value="">جميع المنتجات</option>
                {products.map((product) => (
                  <option key={product.product_id} value={product.product_id}>
                    {product.name} ({product.type === 'simple' ? 'بسيط' : 'متغير'})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end space-y-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="w-5 h-5 text-red-600 rounded focus:ring-red-500"
                  checked={stockFilters.low_stock}
                  onChange={(e) =>
                    setStockFilters({
                      ...stockFilters,
                      low_stock: e.target.checked,
                    })
                  }
                />
                <span className="text-sm text-gray-700">
                  عرض المخزون المنخفض فقط
                </span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="w-5 h-5 text-red-600 rounded focus:ring-red-500"
                  checked={stockFilters.expired}
                  onChange={(e) =>
                    setStockFilters({
                      ...stockFilters,
                      expired: e.target.checked,
                    })
                  }
                />
                <span className="text-sm text-gray-700">
                  عرض المنتهي الصلاحية فقط
                </span>
              </label>
            </div>

            <div className="flex items-end gap-3">
              <button
                onClick={fetchBranchStock}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-xl hover:bg-red-700 flex items-center justify-center gap-2 shadow-sm"
              >
                <RefreshCw className="w-5 h-5" />
                تحديث
              </button>
              <button
                onClick={resetStockFilters}
                className="px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
              >
                إعادة ضبط
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stock List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">قائمة المخزون</h2>
            <span className="text-sm text-gray-500">عدد النتائج: {stock.length}</span>
          </div>
        </div>

        {stockLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل المخزون...</p>
          </div>
        ) : stock.length === 0 ? (
          <div className="p-12 text-center">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">لا يوجد مخزون</p>
            <p className="text-gray-400 text-sm mb-6">ابدأ بإضافة مخزون جديد</p>
            <button
              onClick={() => setShowAddStockModal(true)}
              className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة أول مخزون
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">المنتج</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">النوع/المتغير</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">الكمية</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">السعر/القيمة</th>
                  <th className="py-4 px-6 text-right text-sm font-semibold text-gray-700">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stock.map((item) => (
                  <tr
                    key={item.stock_id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                          <Package className="w-5 h-5 text-red-700" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 flex items-center gap-2">
                            {item.product_name}
                            {getProductTypeBadge(item.product_type)}
                          </div>
                          {item.brand_name && (
                            <div className="text-xs text-gray-500">
                              {item.brand_name}
                            </div>
                          )}
                          <div className="text-xs text-gray-500 mt-1">
                            SKU: {item.sku || `PRD-${item.product_id}`}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {item.product_type === 'variable' && item.variation_id ? (
                        <div className="space-y-1">
                        <div className="font-medium text-gray-700">
                            {item.variation_attributes ? 
                              (typeof item.variation_attributes === 'string' 
                                ? item.variation_attributes 
                                : Array.isArray(item.variation_attributes)
                                  ? item.variation_attributes.map(attr => 
                                      `${attr.name}: ${attr.value}`).join(', ')
                                  : String(item.variation_attributes)
                              )
                              : `المتغير #${item.variation_id}`
                            }
                          </div>
                          {item.variation_sku && (
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <Hash className="w-3 h-3" />
                              {item.variation_sku}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-gray-400 text-sm">-</div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="font-bold text-gray-900 text-lg">
                            {item.quantity}
                          </div>
                          <div
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStockStatusColor(item.quantity)}`}
                          >
                            {getStockStatusText(item.quantity)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-green-700 text-lg">
                        {formatCurrency(getTotalValue(item))}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatCurrency(getProductPrice(item))} للقطعة
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedStockItem(item);
                            setAdjustForm({
                              adjustment: "",
                              reason: "",
                              notes: "",
                            });
                            setShowAdjustStockModal(true);
                          }}
                          className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="تعديل المخزون"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        {otherBranches.length > 0 && (
                          <button
                            onClick={() => {
                              setSelectedStockItem(item);
                              setTransferForm({
                                to_branch_id: "",
                                quantity: "",
                                notes: "",
                              });
                              setShowTransferStockModal(true);
                            }}
                            className="p-2.5 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="نقل المخزون"
                          >
                            <ArrowRight className="w-5 h-5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteStock(item.stock_id)}
                          className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="حذف المخزون"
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
        )}
      </div>

      {/* Branch Actions */}
      {branch.branch_id !== 1 && (
        <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-900 mb-1">إجراءات الفرع</h3>
              <p className="text-gray-500 text-sm">إجراءات متقدمة لإدارة الفرع</p>
            </div>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 flex items-center gap-2 shadow-sm transition-all"
            >
              <Trash2 className="w-5 h-5" />
              حذف الفرع
            </button>
          </div>
        </div>
      )}

      {/* Add Stock Modal */}
      {showAddStockModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">إضافة مخزون جديد</h2>
                <button
                  onClick={() => setShowAddStockModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddStock}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      المنتج *
                    </label>
                    <select
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={stockForm.product_id}
                      onChange={(e) => handleProductChange(e.target.value)}
                    >
                      <option value="">اختر منتج</option>
                      {products.map((product) => (
                        <option
                          key={product.product_id}
                          value={product.product_id}
                        >
                          {product.name} ({product.type === 'simple' ? 'بسيط' : 'متغير'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedProduct && selectedProduct.type === 'variable' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        المتغير *
                      </label>
                      {variations.length === 0 ? (
                        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                          <div className="flex items-center gap-2 text-yellow-700">
                            <Info className="w-5 h-5" />
                            <span className="text-sm">لا يوجد متغيرات لهذا المنتج. يرجى إضافة متغير أولاً.</span>
                          </div>
                        </div>
                      ) : (
                        <select
                          required
                          className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                          value={stockForm.variation_id}
                          onChange={(e) =>
                            setStockForm({
                              ...stockForm,
                              variation_id: e.target.value,
                            })
                          }
                        >
                          <option value="">اختر متغير</option>
                          {variations.map((variation) => (
                            <option
                              key={variation.variation_id}
                              value={variation.variation_id}
                            >
                          {variation.attributes ? 
                            (typeof variation.attributes === 'string' 
                              ? variation.attributes 
                              : Array.isArray(variation.attributes)
                                ? variation.attributes.map(attr => 
                                    typeof attr === 'object' 
                                      ? `${attr.name}: ${attr.value}`
                                      : String(attr)
                                  ).join(', ')
                                : String(variation.attributes)
                            )
                            : variation.sku || `VAR-${variation.variation_id}`
                          } - {formatCurrency(variation.price)}                      
                          </option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الكمية *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={stockForm.quantity}
                      onChange={(e) =>
                        setStockForm({ ...stockForm, quantity: e.target.value })
                      }
                      placeholder="أدخل الكمية"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      تاريخ الانتهاء (اختياري)
                    </label>
                    <input
                      type="date"
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={stockForm.expiry_date}
                      onChange={(e) =>
                        setStockForm({
                          ...stockForm,
                          expiry_date: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAddStockModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={selectedProduct?.type === 'variable' && !stockForm.variation_id}
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    حفظ
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {showAdjustStockModal && selectedStockItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">تعديل المخزون</h2>
                <button
                  onClick={() => setShowAdjustStockModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6 p-6 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl">
                <div className="font-bold text-gray-800 mb-3">المخزون الحالي</div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-red-600" />
                    <span className="text-gray-700">المنتج: {selectedStockItem.product_name}</span>
                  </div>
                  {selectedStockItem.product_type === 'variable' && selectedStockItem.variation_id && (
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-red-600" />
<span className="text-gray-700">
  المتغير: {selectedStockItem.variation_attributes ? 
    (typeof selectedStockItem.variation_attributes === 'string' 
      ? selectedStockItem.variation_attributes 
      : Array.isArray(selectedStockItem.variation_attributes)
        ? selectedStockItem.variation_attributes.map(attr => 
            `${attr.name}: ${attr.value}`).join(', ')
        : String(selectedStockItem.variation_attributes)
    )
    : `#${selectedStockItem.variation_id}`
  }
</span>                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Box className="w-4 h-4 text-red-600" />
                    <span className="text-gray-700">الكمية الحالية: {selectedStockItem.quantity}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-red-600" />
                    <span className="text-gray-700">السعر: {formatCurrency(getProductPrice(selectedStockItem))}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-red-600" />
                    <span className="text-gray-700 font-bold">القيمة الإجمالية: {formatCurrency(getTotalValue(selectedStockItem))}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleAdjustStock}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      التعديل *
                    </label>
                    <div className="flex items-center gap-3">
                      <select
                        className="w-32 p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={Math.sign(parseInt(adjustForm.adjustment) || 0)}
                        onChange={(e) => {
                          const sign = parseInt(e.target.value);
                          const absValue = Math.abs(
                            parseInt(adjustForm.adjustment) || 0,
                          );
                          setAdjustForm({
                            ...adjustForm,
                            adjustment: (sign * absValue).toString(),
                          });
                        }}
                      >
                        <option value="1">+ زيادة</option>
                        <option value="-1">- نقص</option>
                      </select>
                      <input
                        type="number"
                        required
                        min="1"
                        className="flex-1 p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={Math.abs(parseInt(adjustForm.adjustment) || 0)}
                        onChange={(e) => {
                          const absValue = parseInt(e.target.value) || 0;
                          const sign = Math.sign(
                            parseInt(adjustForm.adjustment) || 1,
                          );
                          setAdjustForm({
                            ...adjustForm,
                            adjustment: (sign * absValue).toString(),
                          });
                        }}
                        placeholder="الكمية"
                      />
                    </div>
                    <p className="text-sm text-gray-600 mt-3 bg-gray-50 p-3 rounded-lg">
                      الكمية الجديدة:{" "}
                      <span className="font-bold text-red-600">
                        {selectedStockItem.quantity +
                          (parseInt(adjustForm.adjustment) || 0)}
                      </span>
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      السبب *
                    </label>
                    <select
                      required
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      value={adjustForm.reason}
                      onChange={(e) =>
                        setAdjustForm({ ...adjustForm, reason: e.target.value })
                      }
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
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      ملاحظات (اختياري)
                    </label>
                    <textarea
                      className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                      rows="3"
                      value={adjustForm.notes}
                      onChange={(e) =>
                        setAdjustForm({ ...adjustForm, notes: e.target.value })
                      }
                      placeholder="أي ملاحظات إضافية"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowAdjustStockModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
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
      {showTransferStockModal &&
        selectedStockItem &&
        otherBranches.length > 0 && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">نقل المخزون</h2>
                  <button
                    onClick={() => setShowTransferStockModal(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mb-6 p-6 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl">
                  <div className="font-bold text-gray-800 mb-3">المخزون المحدد</div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-red-600" />
                      <span className="text-gray-700">المنتج: {selectedStockItem.product_name}</span>
                    </div>
                    {selectedStockItem.product_type === 'variable' && selectedStockItem.variation_id && (
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-red-600" />
                        <span className="text-gray-700">
                          المتغير: {selectedStockItem.variation_attributes ? 
                            (typeof selectedStockItem.variation_attributes === 'string' 
                              ? selectedStockItem.variation_attributes 
                              : Array.isArray(selectedStockItem.variation_attributes)
                                ? selectedStockItem.variation_attributes.map(attr => 
                                    `${attr.name}: ${attr.value}`).join(', ')
                                : String(selectedStockItem.variation_attributes)
                            )
                            : `#${selectedStockItem.variation_id}`
                          }
                        </span>            
                    </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Box className="w-4 h-4 text-red-600" />
                      <span className="text-gray-700">الكمية المتاحة: {selectedStockItem.quantity}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-red-600" />
                      <span className="text-gray-700 font-bold">القيمة: {formatCurrency(getTotalValue(selectedStockItem))}</span>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleTransferStock}>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        الفرع الوجهة *
                      </label>
                      <select
                        required
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={transferForm.to_branch_id}
                        onChange={(e) =>
                          setTransferForm({
                            ...transferForm,
                            to_branch_id: e.target.value,
                          })
                        }
                      >
                        <option value="">اختر الفرع الوجهة</option>
                        {otherBranches.map((branch) => (
                          <option
                            key={branch.branch_id}
                            value={branch.branch_id}
                          >
                            {branch.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        الكمية *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max={selectedStockItem.quantity}
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        value={transferForm.quantity}
                        onChange={(e) =>
                          setTransferForm({
                            ...transferForm,
                            quantity: e.target.value,
                          })
                        }
                        placeholder={`الحد الأقصى: ${selectedStockItem.quantity}`}
                      />
                      <p className="text-sm text-gray-600 mt-3 bg-gray-50 p-3 rounded-lg">
                        الكمية المتبقية:{" "}
                        <span className="font-bold text-red-600">
                          {selectedStockItem.quantity -
                            (parseInt(transferForm.quantity) || 0)}
                        </span>
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        ملاحظات (اختياري)
                      </label>
                      <textarea
                        className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                        rows="3"
                        value={transferForm.notes}
                        onChange={(e) =>
                          setTransferForm({
                            ...transferForm,
                            notes: e.target.value,
                          })
                        }
                        placeholder="سبب النقل أو أي ملاحظات"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 mt-8">
                    <button
                      type="button"
                      onClick={() => setShowTransferStockModal(false)}
                      className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">تأكيد الحذف</h2>
                <p className="text-gray-600">
                  هل أنت متأكد من حذف الفرع "{branch.name}"؟
                  <br />
                  <span className="text-sm text-red-600 font-medium">هذا الإجراء لا يمكن التراجع عنه</span>
                </p>
                {stockSummary && stockSummary.total_items > 0 && (
                  <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-100">
                    <p className="text-sm text-red-700 font-medium flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      ⚠️ هذا الفرع يحتوي على {stockSummary.total_items} وحدة مخزون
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
                  onClick={handleDeleteBranch}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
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