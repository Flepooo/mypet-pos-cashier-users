"use client";
import React, { useState, useEffect, useContext } from "react";
import {
  Search,
  X,
  Plus,
  Minus,
  ShoppingCart,
  User,
  Store,
  Globe,
  ShoppingBag,
  Package,
  Truck,
  CreditCard,
  CheckCircle,
  Phone,
  MapPin,
  Calculator,
  Save,
  ArrowLeft,
  Filter,
  Grid,
  List,
  ArrowRight,
  Home,
  ChevronRight,
  Zap,
  Printer,
  FileText,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function BranchesOrderPage() {
  const { id: branchId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [fastOrderLoading, setFastOrderLoading] = useState(false);
  const [showCheckoutPanel, setShowCheckoutPanel] = useState(false);
  
  // Branch state
  const [branch, setBranch] = useState(null);
  const [branchLoading, setBranchLoading] = useState(true);
  
  // Products state
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  
  // Barcode scanning state
  const [scanMode, setScanMode] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState("");
  
  // Cart state
  const [activeCart, setActiveCart] = useState(1);
  const [carts, setCarts] = useState({
    1: [],
    2: [],
    3: []
  });
  
  // Customer state
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerData, setCustomerData] = useState(null);
  const [customerFound, setCustomerFound] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [showCustomerPanel, setShowCustomerPanel] = useState(false);
  
  // User state
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  
  // Order details state
  const [channel, setChannel] = useState("branch");
  
  // Delivery state
  const [deliveryRequired, setDeliveryRequired] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [deliveryFees, setDeliveryFees] = useState(0);
  const [deliveryUser, setDeliveryUser] = useState("");
  
  // Payment state
  const [payments, setPayments] = useState([]);
  const [showAddPayment, setShowAddPayment] = useState(false);
  
  // Success modal
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState(null);

  // Channel options
  const channelOptions = [
    { value: "branch", label: "الفرع", icon: Store, color: "text-blue-600 bg-blue-50" },
    { value: "website", label: "الموقع", icon: Globe, color: "text-purple-600 bg-purple-50" },
    { value: "instashop", label: "إنستاشوب", icon: ShoppingBag, color: "text-pink-600 bg-pink-50" },
    { value: "talabat", label: "طلبات", icon: ShoppingCart, color: "text-orange-600 bg-orange-50" }
  ];

  // Payment methods - FIXED: Match database exactly
  const paymentMethods = [
    { value: "cash", label: "نقدي", icon: "💵" },
    { value: "visa", label: "فيزا", icon: "💳" },
    { value: "wallet", label: "محفظة", icon: "📱" }
  ];

  // Payment status mapping - IMPORTANT: Map to status_id numbers
  const paymentStatusMap = {
    "paid": 1,
    "pending delivery": 2,
    "pending client": 3,
    "pending bank": 4
  };

  const paymentStatuses = [
    { value: "paid", label: "مدفوع" },
    { value: "pending delivery", label: "بانتظار التوصيل" },
    { value: "pending client", label: "بانتظار العميل" },
    { value: "pending bank", label: "بانتظار البنك" }
  ];

  // Fetch branch details
  useEffect(() => {
    if (branchId) {
      fetchBranchDetails();
    }
  }, [branchId]);

  // Fetch other initial data
  useEffect(() => {
    if (branchId) {
      fetchCategories();
      fetchBrands();
      fetchUsers();
      fetchProducts();
    }
  }, [branchId]);

  // Set default user from auth context
  useEffect(() => {
    if (user && users.length > 0) {
      const currentUser = users.find(u => u.user_id === user.user_id);
      if (currentUser) {
        setSelectedUser(user.user_id.toString());
      }
    }
  }, [user, users]);

  // Filter products when filters change
  useEffect(() => {
    if (branchId) {
      filterProducts();
    }
  }, [selectedCategory, selectedBrand, searchProduct, products]);

  // Keyboard shortcuts for barcode scanning
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+B or Cmd+B to toggle scan mode
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        setScanMode(!scanMode);
      }
      
      // Escape to exit scan mode
      if (e.key === 'Escape' && scanMode) {
        setScanMode(false);
        setBarcodeInput("");
      }
      
      // Enter to search in scan mode
      if (e.key === 'Enter' && scanMode && barcodeInput) {
        searchAndAddByBarcode(barcodeInput.trim());
        setBarcodeInput("");
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scanMode, barcodeInput]);

  const fetchBranchDetails = async () => {
    try {
      setBranchLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`https://backend.mypet-eg.com/api/branches/${branchId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch branch details");
      }
      
      const data = await response.json();
      setBranch(data.branch || data);
    } catch (error) {
      console.error("Error fetching branch:", error);
      navigate("/branches");
    } finally {
      setBranchLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`https://backend.mypet-eg.com/api/create/categories?branch_id=${branchId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchBrands = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`https://backend.mypet-eg.com/api/create/brands?branch_id=${branchId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      setBrands(data.brands || []);
    } catch (error) {
      console.error("Error fetching brands:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`https://backend.mypet-eg.com/api/create/users?branch_id=${branchId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      setUsers(data.users || []);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const params = new URLSearchParams({ branch_id: branchId });
      
      if (selectedCategory) params.append('category_id', selectedCategory);
      if (selectedBrand) params.append('brand_id', selectedBrand);
      if (searchProduct) params.append('search', searchProduct);
      
      const response = await fetch(
        `https://backend.mypet-eg.com/api/create/products?${params.toString()}`,
        { headers: { "Authorization": `Bearer ${token}` } }
      );
      const data = await response.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];
    
    if (selectedCategory) {
      filtered = filtered.filter(product => 
        product.category_id?.toString() === selectedCategory
      );
    }
    
    if (selectedBrand) {
      filtered = filtered.filter(product => 
        product.brand_id?.toString() === selectedBrand
      );
    }
    
    if (searchProduct) {
      const searchTerm = searchProduct.toLowerCase();
      filtered = filtered.filter(product => 
        product.name?.toLowerCase().includes(searchTerm) ||
        product.sku?.toLowerCase().includes(searchTerm)
      );
    }
    
    setFilteredProducts(filtered);
  };

  // Fixed addToCart function - adds only 1 quantity
  const addToCart = (product, variation = null) => {
    setCarts(prev => {
      const currentCart = [...prev[activeCart]];
      const existingItemIndex = currentCart.findIndex(item => {
        if (variation) {
          return item.variation_id === variation.variation_id;
        }
        return item.product_id === product.product_id && !item.variation_id;
      });

      if (existingItemIndex > -1) {
        // Increase quantity by 1
        const newQuantity = currentCart[existingItemIndex].quantity + 1;
        const updatedItem = {
          ...currentCart[existingItemIndex],
          quantity: newQuantity,
          total: newQuantity * currentCart[existingItemIndex].price
        };
        currentCart[existingItemIndex] = updatedItem;
        return {
          ...prev,
          [activeCart]: currentCart
        };
      } else {
        // Add new item to cart with quantity 1
        const cartItem = {
          product_id: product.product_id,
          variation_id: variation?.variation_id || null,
          product_name: product.name,
          variation_name: variation ? `${variation.sku} - ${variation.attributes}` : null,
          quantity: 1,
          price: variation ? parseFloat(variation.price) : parseFloat(product.price),
          stock: variation ? variation.stock : product.stock,
          total: variation ? parseFloat(variation.price) : parseFloat(product.price)
        };
        return {
          ...prev,
          [activeCart]: [...currentCart, cartItem]
        };
      }
    });
  };

  const updateCartItemQuantity = (cartIndex, itemIndex, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(cartIndex, itemIndex);
      return;
    }

    setCarts(prev => {
      const updatedCart = [...prev[cartIndex]];
      updatedCart[itemIndex].quantity = newQuantity;
      updatedCart[itemIndex].total = newQuantity * updatedCart[itemIndex].price;
      return {
        ...prev,
        [cartIndex]: updatedCart
      };
    });
  };

  const updateCartItemPrice = (cartIndex, itemIndex, newPrice) => {
    setCarts(prev => {
      const updatedCart = [...prev[cartIndex]];
      updatedCart[itemIndex].price = parseFloat(newPrice);
      updatedCart[itemIndex].total = updatedCart[itemIndex].quantity * parseFloat(newPrice);
      return {
        ...prev,
        [cartIndex]: updatedCart
      };
    });
  };

  const removeFromCart = (cartIndex, itemIndex) => {
    setCarts(prev => ({
      ...prev,
      [cartIndex]: prev[cartIndex].filter((_, i) => i !== itemIndex)
    }));
  };

  // Barcode scanning functions
  const handleBarcodeInput = (value) => {
    setBarcodeInput(value);
  };

  const searchAndAddByBarcode = async (barcode) => {
    try {
      // First, search in local products
      const foundProduct = products.find(product => 
        product.sku === barcode || 
        (product.variations && product.variations.some(v => v.sku === barcode))
      );
      
      if (foundProduct) {
        // If it's a variable product with matching variation SKU
        if (foundProduct.variations) {
          const foundVariation = foundProduct.variations.find(v => v.sku === barcode);
          if (foundVariation) {
            addToCart(foundProduct, foundVariation);
            showBarcodeFeedback(true, foundProduct.name, foundVariation.attributes);
            return;
          }
        }
        
        // If it's a simple product or product SKU matches
        if (foundProduct.sku === barcode) {
          addToCart(foundProduct);
          showBarcodeFeedback(true, foundProduct.name);
          return;
        }
      }
      
      // If not found locally, search via API
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(
        `https://backend.mypet-eg.com/api/create/products/search?sku=${encodeURIComponent(barcode)}&branch_id=${branchId}`,
        { headers: { "Authorization": `Bearer ${token}` } }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.products && data.products.length > 0) {
          const apiProduct = data.products[0];
          
          // Update local products list
          setProducts(prev => {
            const exists = prev.some(p => p.product_id === apiProduct.product_id);
            if (!exists) {
              return [...prev, apiProduct];
            }
            return prev;
          });
          
          // Add to cart
          if (apiProduct.type === 'variable' && apiProduct.variations) {
            const variation = apiProduct.variations.find(v => v.sku === barcode);
            if (variation) {
              addToCart(apiProduct, variation);
              showBarcodeFeedback(true, apiProduct.name, variation.attributes);
            }
          } else {
            addToCart(apiProduct);
            showBarcodeFeedback(true, apiProduct.name);
          }
        } else {
          showBarcodeFeedback(false);
        }
      } else {
        showBarcodeFeedback(false);
      }
    } catch (error) {
      console.error("Error searching by barcode:", error);
      showBarcodeFeedback(false);
    }
  };

  const showBarcodeFeedback = (success, productName = "", variationName = "") => {
    // Create a temporary feedback message
    const feedbackDiv = document.createElement('div');
    feedbackDiv.className = success 
      ? 'fixed top-4 right-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl shadow-lg z-50 flex items-center gap-2'
      : 'fixed top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl shadow-lg z-50 flex items-center gap-2';
    
    feedbackDiv.innerHTML = success
      ? `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> تم إضافة ${productName}${variationName ? ` - ${variationName}` : ''} إلى السلة`
      : '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg> المنتج غير موجود';
    
    document.body.appendChild(feedbackDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
      if (document.body.contains(feedbackDiv)) {
        document.body.removeChild(feedbackDiv);
      }
    }, 3000);
  };

  const searchCustomerByPhone = async () => {
    if (!customerPhone) {
      alert("يرجى إدخال رقم الهاتف");
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(
        `https://backend.mypet-eg.com/api/create/customer/phone/${customerPhone}`,
        { headers: { "Authorization": `Bearer ${token}` } }
      );
      const data = await response.json();

      if (data.found) {
        setCustomerData(data.customer);
        setCustomerFound(true);
        setCustomerName(data.customer.name || "");
      } else {
        setCustomerFound(false);
        setCustomerData(null);
        setShowCustomerPanel(true);
      }
    } catch (error) {
      console.error("Error searching customer:", error);
      alert("فشل البحث عن العميل");
    }
  };

  const createNewCustomer = async () => {
    if (!customerPhone || !customerName) {
      alert("يرجى إدخال رقم الهاتف والاسم");
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch('https://backend.mypet-eg.com/api/create/customer', {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          phone: customerPhone,
          name: customerName,
          address: newAddress || null,
          branch_id: branchId
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل إنشاء العميل");
      }

      const data = await response.json();
      setCustomerData(data);
      setCustomerFound(true);
      setShowCustomerPanel(false);
      alert("تم إنشاء العميل بنجاح");
    } catch (error) {
      console.error("Error creating customer:", error);
      alert(error.message || "فشل إنشاء العميل");
    }
  };

  const calculateCartTotal = (cartIndex) => {
    return carts[cartIndex].reduce((sum, item) => sum + item.total, 0);
  };

  const calculateGrandTotal = () => {
    let total = calculateCartTotal(activeCart);
    if (deliveryRequired && deliveryFees) {
      total += parseFloat(deliveryFees);
    }
    return total;
  };

  const addPayment = () => {
    const grandTotal = calculateGrandTotal();
    const currentPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
    const remaining = grandTotal - currentPaid;
    
    setPayments(prev => [...prev, {
      method: "cash",
      amount: remaining > 0 ? remaining : 0,
      status: "paid"
    }]);
    setShowAddPayment(false);
  };

  const autoFillPayment = () => {
    const total = calculateGrandTotal();
    setPayments([{
      method: "cash",
      amount: total,
      status: "paid"
    }]);
  };

  const updatePayment = (index, field, value) => {
    setPayments(prev => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  const removePayment = (index) => {
    setPayments(prev => prev.filter((_, i) => i !== index));
  };

  // Print receipt function
  const printReceipt = () => {
    if (!createdOrderId) return;
    
    // Open print window
    const printWindow = window.open(`/print/order/${createdOrderId}`, '_blank');
    if (printWindow) {
      printWindow.focus();
      // Automatically trigger print after a short delay
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };

  const createOrder = async (isFastOrder = false) => {
    console.log("Creating order...", { isFastOrder });
    
    // Validation
    if (!selectedUser) {
      alert("يرجى اختيار الموظف");
      return;
    }

    if (carts[activeCart].length === 0) {
      alert("يرجى إضافة منتجات للطلب");
      return;
    }

    if (!channel) {
      alert("يرجى اختيار قناة الطلب");
      return;
    }

    // Check if payments cover the order total (for normal orders only)
    if (!isFastOrder) {
      const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
      const orderTotal = calculateGrandTotal();
      
      if (totalPaid < orderTotal) {
        if (!confirm(`المبلغ المدفوع (${formatCurrency(totalPaid)}) أقل من إجمالي الطلب (${formatCurrency(orderTotal)}). هل تريد المتابعة؟`)) {
          return;
        }
      }
    }

    // Set loading state based on order type
    if (isFastOrder) {
      setFastOrderLoading(true);
    } else {
      setLoading(true);
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      // Prepare order data
      let orderData;
      
      if (isFastOrder) {
        // Fast order: Use current user, no customer info, full payment
        const grandTotal = calculateGrandTotal();
        orderData = {
          customer_id: null,
          customer_phone: null,
          customer_name: null,
          branch_id: branchId,
          channel: channel,
          items: carts[activeCart],
          notes: "طلب سريع",
          created_by: user.user_id.toString(),
          delivery_required: false,
          delivery_address_id: null,
          delivery_new_address: null,
          delivery_fees: 0,
          delivery_user_id: null,
          payments: [{
            method: "cash",
            amount: parseFloat(grandTotal),
            status: "paid"
          }]
        };
      } else {
        // Normal order: Use form data
        const processedPayments = payments.map(payment => ({
          method: payment.method,
          amount: parseFloat(payment.amount) || 0,
          status: payment.status // Send status name, backend will convert to status_id
        }));
        
        orderData = {
          customer_id: customerData?.customer_id || null,
          customer_phone: customerPhone || null,
          customer_name: customerName || null,
          branch_id: branchId,
          channel: channel,
          items: carts[activeCart],
          notes: "",
          created_by: selectedUser,
          delivery_required: deliveryRequired,
          delivery_address_id: selectedAddress || null,
          delivery_new_address: newAddress || null,
          delivery_fees: deliveryRequired ? parseFloat(deliveryFees) : 0,
          delivery_user_id: deliveryUser || null,
          payments: processedPayments
        };
      }

      console.log("Sending order data:", orderData);

      const response = await fetch('https://backend.mypet-eg.com/api/create/complete', {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      const responseText = await response.text();
      console.log("Response status:", response.status);
      console.log("Response text:", responseText);

      if (!response.ok) {
        let errorMessage = "فشل إنشاء الطلب";
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (e) {
          errorMessage = responseText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = JSON.parse(responseText);
      console.log("Order created successfully:", data);
      
      setCreatedOrderId(data.order_id);
      setShowSuccessModal(true);

      // Reset cart after successful order
      setCarts(prev => ({
        ...prev,
        [activeCart]: []
      }));

      // Reset form for fast order
      if (isFastOrder) {
        setCustomerPhone("");
        setCustomerData(null);
        setCustomerFound(false);
        setCustomerName("");
        setPayments([]);
      }

    } catch (error) {
      console.error("Error creating order:", error);
      alert(error.message || "فشل إنشاء الطلب");
    } finally {
      setLoading(false);
      setFastOrderLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "0.00 ج.م";
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 2
    }).format(parseFloat(amount));
  };

  if (branchLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل بيانات الفرع...</p>
        </div>
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Store className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-700 mb-2">الفرع غير موجود</h3>
          <p className="text-gray-500 mb-6">تعذر العثور على بيانات الفرع المطلوب</p>
          <Link
            to="/branches"
            className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
          >
            <Home className="w-5 h-5" />
            العودة للفروع
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex gap-4 h-[calc(100vh-3rem)]">
        {/* Categories Sidebar - Full Height */}
        <div className="w-64 flex-shrink-0 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col h-full">
          {/* Search */}
          <div className="mb-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                البحث
              </div>
              <button
                onClick={() => setScanMode(!scanMode)}
                className={`p-2 rounded-lg ${scanMode ? 'bg-red-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                title="وضع المسح الضوئي (Ctrl+B)"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </button>
            </h3>
            
            {scanMode ? (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="ضع أو اكتب الباركود هنا..."
                    value={barcodeInput}
                    onChange={(e) => handleBarcodeInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && barcodeInput.trim()) {
                        searchAndAddByBarcode(barcodeInput.trim());
                        setBarcodeInput("");
                      }
                    }}
                    className="w-full pr-10 pl-3 py-3 border-2 border-red-300 bg-red-50 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                    autoFocus
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-red-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span>وضع المسح نشط. سيتم إضافة المنتج تلقائياً</span>
                </div>
                <button
                  onClick={() => {
                    setScanMode(false);
                    setBarcodeInput("");
                  }}
                  className="w-full py-2 text-sm border border-gray-300 rounded-xl hover:bg-gray-50"
                >
                  الخروج من وضع المسح
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="اسم المنتج أو SKU..."
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                  className="w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
            )}
          </div>
          
          {/* Categories */}
          <div className="flex-1 overflow-y-auto mb-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Filter className="w-5 h-5" />
              التصنيفات
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory("")}
                className={`w-full text-right px-4 py-3 rounded-xl transition-all ${
                  selectedCategory === ""
                    ? 'bg-red-600 text-white'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                كل التصنيفات
              </button>
              {categories.map(cat => (
                <button
                  key={cat.category_id}
                  onClick={() => setSelectedCategory(cat.category_id.toString())}
                  className={`w-full text-right px-4 py-3 rounded-xl transition-all ${
                    selectedCategory === cat.category_id.toString()
                      ? 'bg-red-600 text-white'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
          
          {/* Brand Filter */}
          <div className="flex-1 overflow-y-auto">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              العلامات التجارية
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedBrand("")}
                className={`w-full text-right px-4 py-3 rounded-xl transition-all ${
                  selectedBrand === ""
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                كل العلامات
              </button>
              {brands.map(brand => (
                <button
                  key={brand.brand_id}
                  onClick={() => setSelectedBrand(brand.brand_id.toString())}
                  className={`w-full text-right px-4 py-3 rounded-xl transition-all ${
                    selectedBrand === brand.brand_id.toString()
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content - Products - Full Height */}
        <div className="flex-1 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col h-full">
          {/* View Mode Toggle */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">المنتجات</h2>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg ${viewMode === "grid" ? 'bg-red-100 text-red-600' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg ${viewMode === "list" ? 'bg-red-100 text-red-600' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Products Display - Scrollable */}
          <div className="flex-1 overflow-y-auto">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">لا توجد منتجات في هذا الفرع</p>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map(product => (
                  <div key={product.product_id} className="border border-gray-200 rounded-xl p-4 hover:border-red-300 transition-all flex flex-col">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-sm line-clamp-2">{product.name}</h4>
                        {product.brand_name && (
                          <p className="text-xs text-gray-500 mt-1">{product.brand_name}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">كود: {product.sku}</p>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.type === 'simple' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'
                      }`}>
                        {product.type === 'simple' ? 'بسيط' : 'متغير'}
                      </div>
                    </div>

                    {/* Variable Product - Show Each Variation Separately */}
                    {product.type === 'variable' && product.variations && (
                      <div className="space-y-3 mt-2">
                        {product.variations.map(variation => (
                          <div key={variation.variation_id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex-1">
                                <div className="font-medium text-xs text-gray-900 mb-1">
                                  {product.name}
                                </div>
                                {variation.attributes && (
                                  <div className="text-xs text-gray-700 font-medium mb-1">
                                    {variation.attributes}
                                  </div>
                                )}
                                <div className="text-xs text-gray-500">
                                  SKU: {variation.sku}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-sm text-gray-900">
                                  {formatCurrency(variation.price)}
                                </div>
                                <div className={`text-xs ${
                                  variation.stock?.quantity > 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  متاح: {variation.stock?.quantity || 0}
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => addToCart(product, variation)}
                              disabled={!variation.stock || variation.stock.quantity <= 0}
                              className="w-full py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                              <Plus className="w-3 h-3" />
                              إضافة للسلة
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Simple Product */}
                    {product.type === 'simple' && (
                      <div className="mt-auto">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-lg font-bold text-gray-900">
                            {formatCurrency(product.price)}
                          </span>
                          <div className={`px-2 py-1 rounded-full text-xs ${
                            product.stock?.quantity > 0 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            متاح: {product.stock?.quantity || 0}
                          </div>
                        </div>
                        <button
                          onClick={() => addToCart(product)}
                          disabled={!product.stock || product.stock.quantity <= 0}
                          className="w-full py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          إضافة للسلة
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              /* List View */
              <div className="space-y-3">
                {filteredProducts.map(product => (
                  <div key={product.product_id} className="border border-gray-200 rounded-xl p-4 hover:border-red-300 transition-all">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex-1">
                        <div className="flex items-start gap-4">
                          <div>
                            <h4 className="font-bold text-gray-900">{product.name}</h4>
                            {product.brand_name && (
                              <p className="text-sm text-gray-500">{product.brand_name}</p>
                            )}
                            <p className="text-xs text-gray-500 mt-1">كود: {product.sku}</p>
                          </div>
                          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                            product.type === 'simple' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'
                          }`}>
                            {product.type === 'simple' ? 'بسيط' : 'متغير'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Variable Product in List View */}
                    {product.type === 'variable' && product.variations && (
                      <div className="space-y-3 mt-3">
                        {product.variations.map(variation => (
                          <div key={variation.variation_id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <div className="flex justify-between items-center mb-2">
                              <div>
                                {variation.attributes && (
                                  <div className="text-sm text-gray-900 font-medium mb-1">
                                    {variation.attributes}
                                  </div>
                                )}
                                <div className="text-xs text-gray-500">
                                  SKU: {variation.sku}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-gray-900">
                                  {formatCurrency(variation.price)}
                                </div>
                                <div className={`text-xs ${
                                  variation.stock?.quantity > 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  متاح: {variation.stock?.quantity || 0}
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => addToCart(product, variation)}
                              disabled={!variation.stock || variation.stock.quantity <= 0}
                              className="w-full py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                              <Plus className="w-3 h-3" />
                              إضافة للسلة
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Simple Product in List View */}
                    {product.type === 'simple' && (
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <span className="text-lg font-bold text-gray-900">
                            {formatCurrency(product.price)}
                          </span>
                          <div className={`px-2 py-1 rounded-full text-xs ${
                            product.stock?.quantity > 0 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            متاح: {product.stock?.quantity || 0}
                          </div>
                        </div>
                        <button
                          onClick={() => addToCart(product)}
                          disabled={!product.stock || product.stock.quantity <= 0}
                          className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          إضافة للسلة
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar - Full Height Cart */}
        <div className="w-96 flex-shrink-0 h-full">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 h-full flex flex-col">
            {/* Cart Tabs */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex gap-2">
                {[1, 2, 3].map(cartNum => (
                  <button
                    key={cartNum}
                    onClick={() => setActiveCart(cartNum)}
                    className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                      activeCart === cartNum
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    سلة {cartNum}
                    {carts[cartNum].length > 0 && (
                      <span className="mr-2 px-2 py-0.5 bg-white text-red-600 rounded-full text-xs">
                        {carts[cartNum].length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Cart Items - Scrollable */}
            <div className="flex-1 overflow-y-auto p-4">
              {carts[activeCart].length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">السلة فارغة</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {carts[activeCart].map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm text-gray-900">{item.product_name}</h4>
                          {item.variation_name && (
                            <p className="text-xs text-gray-500 mt-1">{item.variation_name}</p>
                          )}
                        </div>
                        <button
                          onClick={() => removeFromCart(activeCart, index)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        <button
                          onClick={() => updateCartItemQuantity(activeCart, index, item.quantity - 1)}
                          className="w-7 h-7 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateCartItemQuantity(activeCart, index, parseInt(e.target.value) || 1)}
                          className="w-16 p-1 text-center border border-gray-300 rounded text-sm"
                        />
                        <button
                          onClick={() => updateCartItemQuantity(activeCart, index, item.quantity + 1)}
                          className="w-7 h-7 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <span className="text-xs text-gray-500 mr-auto">
                          × {formatCurrency(item.price)}
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">السعر:</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.price}
                            onChange={(e) => updateCartItemPrice(activeCart, index, e.target.value)}
                            className="w-24 p-1 text-sm border border-gray-300 rounded"
                          />
                        </div>
                        <span className="font-bold text-sm text-gray-900">
                          {formatCurrency(item.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Summary - Fixed at Bottom */}
            <div className="border-t border-gray-200 p-4">
              {/* Cart Total */}
              {carts[activeCart].length > 0 && (
                <div className="mb-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-900">الإجمالي:</span>
                    <span className="text-lg font-bold text-red-600">
                      {formatCurrency(calculateCartTotal(activeCart))}
                    </span>
                  </div>
                </div>
              )}

              {/* Two Action Buttons */}
              <div className="flex gap-3">
                {/* Fast Order Button */}
                <button
                  onClick={() => createOrder(true)}
                  disabled={carts[activeCart].length === 0 || fastOrderLoading}
                  className="flex-1 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {fastOrderLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      جاري الإنشاء...
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5" />
                      طلب سريع
                    </>
                  )}
                </button>

                {/* Checkout Button */}
                <button
                  onClick={() => setShowCheckoutPanel(true)}
                  disabled={carts[activeCart].length === 0}
                  className="flex-1 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <ChevronRight className="w-5 h-5" />
                  تفاصيل الطلب
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Panel */}
      {showCheckoutPanel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            {/* Panel Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">إتمام الطلب</h2>
                <button
                  onClick={() => setShowCheckoutPanel(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Panel Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="space-y-8">
                {/* Customer Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <User className="w-5 h-5" />
                    معلومات العميل
                  </h3>
                  
                  {/* Select User */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الموظف المسؤول *
                    </label>
                    <select
                      value={selectedUser}
                      onChange={(e) => setSelectedUser(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                      required
                    >
                      <option value="">اختر الموظف</option>
                      {users.map(user => (
                        <option key={user.user_id} value={user.user_id}>
                          {user.name} - {user.role}
                        </option>
                      ))}
                    </select>
                    {user && (
                      <p className="text-sm text-gray-500 mt-1">
                        المستخدم الحالي: <span className="font-medium">{user.name}</span>
                      </p>
                    )}
                  </div>

                  {/* Customer Phone Search */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      رقم هاتف العميل
                    </label>
                    <div className="flex gap-3">
                      <div className="flex-1 relative">
                        <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="tel"
                          placeholder="أدخل رقم الهاتف"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                        />
                      </div>
                      <button
                        onClick={searchCustomerByPhone}
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                      >
                        بحث
                      </button>
                    </div>
                  </div>

                  {/* Customer Found */}
                  {customerFound && customerData && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-green-900 mb-1">تم العثور على العميل</h3>
                          <div className="text-sm text-green-800">
                            <p><strong>الاسم:</strong> {customerData.name}</p>
                            <p><strong>الهاتف:</strong> {customerData.phone}</p>
                            {customerData.addresses && customerData.addresses.length > 0 && (
                              <p><strong>العناوين:</strong> {customerData.addresses.length} عنوان</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* New Customer Form */}
                  {showCustomerPanel && !customerFound && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <h3 className="font-bold text-blue-900 mb-4">إنشاء عميل جديد</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            اسم العميل *
                          </label>
                          <input
                            type="text"
                            placeholder="أدخل اسم العميل"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            العنوان (اختياري)
                          </label>
                          <textarea
                            placeholder="أدخل عنوان العميل"
                            value={newAddress}
                            onChange={(e) => setNewAddress(e.target.value)}
                            rows={3}
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                        <button
                          onClick={createNewCustomer}
                          className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                        >
                          إنشاء العميل
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Channel Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      قناة الطلب *
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {channelOptions.map(option => {
                        const Icon = option.icon;
                        return (
                          <button
                            key={option.value}
                            onClick={() => setChannel(option.value)}
                            className={`p-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${
                              channel === option.value
                                ? 'border-red-500 bg-red-50 text-red-600'
                                : 'border-gray-200 hover:border-red-200 hover:bg-red-50'
                            }`}
                          >
                            <Icon className="w-6 h-6" />
                            <span className="text-sm font-medium">{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Delivery Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Truck className="w-5 h-5" />
                    معلومات التوصيل
                  </h3>

                  {/* Delivery Required Toggle */}
                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deliveryRequired}
                        onChange={(e) => setDeliveryRequired(e.target.checked)}
                        className="w-5 h-5 text-red-600 focus:ring-red-500 rounded"
                      />
                      <span className="font-semibold text-gray-900">يتطلب توصيل</span>
                    </label>
                  </div>

                  {deliveryRequired && (
                    <div className="space-y-4 bg-gray-50 p-4 rounded-xl">
                      {/* Select Address */}
                      {customerData && customerData.addresses && customerData.addresses.length > 0 && (
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            اختر العنوان
                          </label>
                          <select
                            value={selectedAddress}
                            onChange={(e) => setSelectedAddress(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                          >
                            <option value="">اختر عنوان</option>
                            {customerData.addresses.map(addr => (
                              <option key={addr.address_id} value={addr.address_id}>
                                {addr.address}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Or Add New Address */}
                      {(!selectedAddress || !customerData?.addresses?.length) && (
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            عنوان التوصيل *
                          </label>
                          <textarea
                            placeholder="أدخل عنوان التوصيل"
                            value={newAddress}
                            onChange={(e) => setNewAddress(e.target.value)}
                            rows={3}
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                          />
                        </div>
                      )}

                      {/* Delivery Fees */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          رسوم التوصيل (ج.م)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={deliveryFees}
                          onChange={(e) => setDeliveryFees(e.target.value)}
                          className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                        />
                      </div>

                      {/* Delivery Person */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          مندوب التوصيل
                        </label>
                        <select
                          value={deliveryUser}
                          onChange={(e) => setDeliveryUser(e.target.value)}
                          className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                        >
                          <option value="">اختر المندوب</option>
                          {users.filter(u => u.role === 'delivery' || u.role === 'admin').map(user => (
                            <option key={user.user_id} value={user.user_id}>
                              {user.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment Information */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      معلومات الدفع
                    </h3>
                    <button
                      onClick={addPayment}
                      className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      إضافة دفعة
                    </button>
                  </div>

                  {payments.length === 0 ? (
                    <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-xl">
                      <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 mb-2">لم يتم إضافة أي دفعات</p>
                      <button
                        onClick={autoFillPayment}
                        className="w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 flex items-center justify-center gap-2 mb-2"
                      >
                        <CreditCard className="w-5 h-5" />
                        تعبئة المبلغ تلقائياً ({formatCurrency(calculateGrandTotal())})
                      </button>
                      <p className="text-sm text-gray-400">يمكنك إضافة دفعات الآن أو لاحقاً</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {payments.map((payment, index) => (
                        <div key={index} className="border border-gray-200 rounded-xl p-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                طريقة الدفع
                              </label>
                              <select
                                value={payment.method}
                                onChange={(e) => updatePayment(index, 'method', e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                              >
                                {paymentMethods.map(method => (
                                  <option key={method.value} value={method.value}>
                                    {method.icon} {method.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                المبلغ (ج.م)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={payment.amount}
                                onChange={(e) => updatePayment(index, 'amount', e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                الحالة
                              </label>
                              <div className="flex gap-2">
                                <select
                                  value={payment.status}
                                  onChange={(e) => updatePayment(index, 'status', e.target.value)}
                                  className="flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                                >
                                  {paymentStatuses.map(status => (
                                    <option key={status.value} value={status.value}>
                                      {status.label}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={() => removePayment(index)}
                                  className="p-3 border border-red-300 text-red-600 rounded-xl hover:bg-red-50"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Payment Summary */}
                      <div className="bg-gray-50 rounded-xl p-4">
                        <div className="flex justify-between items-center text-sm mb-2">
                          <span className="text-gray-600">إجمالي الطلب:</span>
                          <span className="font-medium">{formatCurrency(calculateCartTotal(activeCart))}</span>
                        </div>
                        {deliveryRequired && deliveryFees > 0 && (
                          <div className="flex justify-between items-center text-sm mb-2">
                            <span className="text-gray-600">رسوم التوصيل:</span>
                            <span className="font-medium">{formatCurrency(deliveryFees)}</span>
                          </div>
                        )}
                        <div className="flex justify-between items-center text-sm mb-2 pb-2 border-b">
                          <span className="text-gray-600">الإجمالي النهائي:</span>
                          <span className="font-bold text-lg">{formatCurrency(calculateGrandTotal())}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm mb-2">
                          <span className="text-gray-600">إجمالي المدفوع:</span>
                          <span className="font-medium text-green-600">
                            {formatCurrency(payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0))}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">المتبقي:</span>
                          <span className="font-bold text-red-600">
                            {formatCurrency(calculateGrandTotal() - payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0))}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => setShowCheckoutPanel(false)}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 flex items-center gap-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    العودة للمنتجات
                  </button>
                  <button
                    onClick={() => createOrder(false)}
                    disabled={loading}
                    className="flex-1 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        جاري الإنشاء...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        إنشاء الطلب
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold mb-2 text-gray-900 text-center">تم إنشاء الطلب بنجاح</h2>
            <p className="text-gray-600 mb-6 text-center">
              تم إنشاء الطلب رقم <span className="font-bold text-red-600">#{createdOrderId}</span> بنجاح
            </p>
            
            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Print Receipt Button */}
              <button
                onClick={printReceipt}
                className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 flex items-center justify-center gap-2"
              >
                <Printer className="w-5 h-5" />
                طباعة الفاتورة
              </button>
              
              {/* Go to Order Page Button */}
              <button
                onClick={() => navigate(`/orders/${createdOrderId}`)}
                className="w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 flex items-center justify-center gap-2"
              >
                <FileText className="w-5 h-5" />
                الذهاب إلى صفحة الطلب
              </button>
              
              {/* Close for New Order Button */}
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  // Reset customer info for new order
                  setCustomerPhone("");
                  setCustomerData(null);
                  setCustomerFound(false);
                  setCustomerName("");
                  setPayments([]);
                  setDeliveryRequired(false);
                  setDeliveryFees(0);
                  setNewAddress("");
                  setSelectedAddress("");
                  setDeliveryUser("");
                  setShowCheckoutPanel(false);
                }}
                className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 flex items-center justify-center gap-2"
              >
                <X className="w-5 h-5" />
                إغلاق وبدء طلب جديد
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}