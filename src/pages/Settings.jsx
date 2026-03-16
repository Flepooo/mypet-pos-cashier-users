"use client";
import React, { useState } from "react";
import { 
  BookOpen, 
  ShoppingCart, 
  Package, 
  Truck, 
  CreditCard, 
  User, 
  Building,
  Globe,
  MessageSquare,
  PhoneCall,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Download,
  Printer,
  Search,
  Filter,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Home,
  ArrowLeft,
  Settings,
  HelpCircle,
  FileText,
  Layers,
  BarChart,
  Users,
  Tag,
  Star,
  Hash,
  ExternalLink,
  Store
} from "lucide-react";
import { Link } from "react-router-dom";

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("introduction");

  const sections = [
    { id: "introduction", title: "مقدمة النظام", icon: BookOpen },
    { id: "orders", title: "إدارة الطلبات", icon: ShoppingCart },
    { id: "products", title: "إدارة المنتجات", icon: Package },
    { id: "delivery", title: "نظام التوصيل", icon: Truck },
    { id: "payments", title: "المدفوعات", icon: CreditCard },
    { id: "customers", title: "إدارة العملاء", icon: User },
    { id: "branches", title: "إدارة الفروع", icon: Building },
    { id: "channels", title: "قنوات الطلبات", icon: Globe },
    { id: "advanced", title: "ميزات متقدمة", icon: Settings }
  ];

  const documentationContent = {
    introduction: {
      title: "مقدمة نظام إدارة الطلبات",
      content: [
        {
          type: "paragraph",
          text: "مرحباً بك في نظام إدارة الطلبات المتكامل. هذا النظام مصمم لمساعدتك في إدارة جميع جوانب عملك، من إنشاء الطلبات وحتى التوصيل والمتابعة."
        },
        {
          type: "features",
          title: "المميزات الرئيسية:",
          items: [
            { icon: ShoppingCart, text: "إنشاء وتتبع الطلبات" },
            { icon: Package, text: "إدارة المخزون والمنتجات" },
            { icon: Truck, text: "نظام توصيل متكامل" },
            { icon: CreditCard, text: "إدارة المدفوعات" },
            { icon: User, text: "قاعدة بيانات العملاء" },
            { icon: Building, text: "إدارة الفروع المتعددة" }
          ]
        },
        {
          type: "steps",
          title: "كيف تبدأ:",
          steps: [
            "قم بتسجيل الدخول باستخدام بياناتك",
            "أضف فروعك من صفحة الفروع",
            "أضف منتجاتك ومخزونها",
            "ابدأ بإنشاء طلباتك الأولى"
          ]
        }
      ]
    },
    orders: {
      title: "إدارة الطلبات",
      content: [
        {
          type: "paragraph",
          text: "نظام الطلبات هو القلب النابض لنظامك. يمكنك من خلاله إنشاء الطلبات وتتبعها وإدارتها بكفاءة عالية."
        },
        {
          type: "steps",
          title: "إنشاء طلب جديد:",
          steps: [
            "انتقل إلى صفحة الطلبات الرئيسية",
            "انقر على زر 'طلب جديد'",
            "اختر العميل (أو أدخل بيانات عميل جديد)",
            "اختر الفرع وقناة الطلب",
            "أضف المنتجات المراد طلبها",
            "حدد طريقة الدفع والتوصيل",
            "انقر على 'إنشاء الطلب'"
          ]
        },
        {
          type: "actions",
          title: "الإجراءات المتاحة للطلبات:",
          items: [
            { icon: Eye, text: "عرض التفاصيل - عرض كافة معلومات الطلب" },
            { icon: Edit2, text: "تعديل الطلب - تعديل بيانات الطلب" },
            { icon: Trash2, text: "حذف الطلب - حذف الطلب نهائياً" },
            { icon: CreditCard, text: "إضافة دفعة - إضافة مدفوعات للطلب" },
            { icon: Truck, text: "بدء التوصيل - إضافة معلومات التوصيل" },
            { icon: Download, text: "تصدير - تصدير بيانات الطلب" },
            { icon: Printer, text: "طباعة - طباعة فاتورة الطلب" }
          ]
        },
        {
          type: "tips",
          title: "نصائح مهمة:",
          items: [
            "يمكنك البحث عن الطلبات برقم الطلب أو اسم العميل",
            "استخدم الفلاتر لتصفية الطلبات حسب الحالة أو التاريخ",
            "يمكنك تصدير جميع الطلبات إلى ملف Excel",
            "يمكنك إلغاء الطلبات واستعادة المخزون"
          ]
        }
      ]
    },
    products: {
      title: "إدارة المنتجات والمخزون",
      content: [
        {
          type: "paragraph",
          text: "إدارة المنتجات تتيح لك التحكم الكامل في مخزونك وتصنيفات منتجاتك."
        },
        {
          type: "steps",
          title: "إضافة منتج جديد:",
          steps: [
            "انتقل إلى صفحة المنتجات",
            "انقر على 'إضافة منتج جديد'",
            "أدخل بيانات المنتج الأساسية (الاسم، السعر، الكود)",
            "اختر التصنيف والعلامة التجارية",
            "حدد نوع المنتج (بسيط أو متغير)",
            "للمنتجات المتغيرة: أضف المتغيرات المختلفة",
            "حدد المخزون في كل فرع",
            "انقر على 'حفظ المنتج'"
          ]
        },
        {
          type: "features",
          title: "أنواع المنتجات:",
          items: [
            { icon: Tag, text: "منتجات بسيطة - منتجات ذات سعر ومخزون واحد" },
            { icon: Layers, text: "منتجات متغيرة - منتجات لها متغيرات (أحجام، ألوان)" },
            { icon: Building, text: "مخزون متعدد - إدارة المخزون في كل فرع" },
            { icon: BarChart, text: "تقارير المخزون - متابعة حركة المخزون" }
          ]
        }
      ]
    },
    delivery: {
      title: "نظام التوصيل",
      content: [
        {
          type: "paragraph",
          text: "نظام التوصيل المتكامل يسمح لك بتتبع حالة توصيل كل طلب وتعيين مندوبي التوصيل."
        },
        {
          type: "steps",
          title: "بدء التوصيل لطلب:",
          steps: [
            "افتح صفحة تفاصيل الطلب",
            "انقر على 'بدء التوصيل'",
            "اختر مندوب التوصيل",
            "حدد حالة التوصيل (قيد الانتظار، في الطريق، إلخ)",
            "أدخل عنوان التوصيل",
            "أضف أي ملاحظات",
            "انقر على 'حفظ'"
          ]
        },
        {
          type: "features",
          title: "حالات التوصيل:",
          items: [
            { icon: AlertCircle, text: "قيد الانتظار - الطلب بانتظار التوصيل" },
            { icon: Truck, text: "مخصص - تم تعيين مندوب التوصيل" },
            { icon: Truck, text: "في الطريق - المنتجات في طريقها للعميل" },
            { icon: CheckCircle, text: "تم التوصيل - اكتملت عملية التوصيل" },
            { icon: AlertCircle, text: "فشل التوصيل - لم يكتمل التوصيل" }
          ]
        }
      ]
    },
    payments: {
      title: "إدارة المدفوعات",
      content: [
        {
          type: "paragraph",
          text: "نظام المدفوعات يسمح لك بتتبع جميع المعاملات المالية المرتبطة بالطلبات."
        },
        {
          type: "steps",
          title: "إضافة دفعة لطلب:",
          steps: [
            "افتح صفحة تفاصيل الطلب",
            "انقر على 'إضافة دفعة'",
            "اختر طريقة الدفع (كاش، فيزا، محفظة)",
            "أدخل المبلغ المدفوع",
            "أضف أي ملاحظات",
            "انقر على 'إضافة الدفعة'"
          ]
        },
        {
          type: "features",
          title: "طرق الدفع المتاحة:",
          items: [
            { icon: CreditCard, text: "كاش - الدفع النقدي" },
            { icon: CreditCard, text: "فيزا - الدفع بالبطاقة" },
            { icon: CreditCard, text: "محفظة - الدفع الإلكتروني" },
            { icon: CreditCard, text: "تحويل بنكي - التحويل البنكي" }
          ]
        },
        {
          type: "tips",
          title: "حالات الدفع:",
          items: [
            "غير مدفوع - لم يتم دفع أي مبلغ",
            "مدفوع جزئياً - تم دفع جزء من المبلغ",
            "مدفوع بالكامل - تم دفع كامل المبلغ"
          ]
        }
      ]
    },
    customers: {
      title: "إدارة العملاء",
      content: [
        {
          type: "paragraph",
          text: "نظام إدارة العملاء يتيح لك بناء قاعدة بيانات عملائك وتتبع تاريخ مشترياتهم."
        },
        {
          type: "steps",
          title: "إضافة عميل جديد:",
          steps: [
            "انتقل إلى صفحة العملاء",
            "انقر على 'إضافة عميل جديد'",
            "أدخل بيانات العميل (الاسم، الهاتف)",
            "أضف العنوان (اختياري)",
            "انقر على 'حفظ العميل'"
          ]
        },
        {
          type: "features",
          title: "ميزات إدارة العملاء:",
          items: [
            { icon: User, text: "ملف العميل - بيانات العميل الكاملة" },
            { icon: ShoppingCart, text: "سجل الطلبات - جميع طلبات العميل" },
            { icon: CreditCard, text: "المدفوعات - تاريخ مدفوعات العميل" },
            { icon: Truck, text: "التوصيلات - تاريخ توصيلات العميل" },
            { icon: Tag, text: "العناوين - عناوين التوصيل للعميل" }
          ]
        }
      ]
    },
    branches: {
      title: "إدارة الفروع",
      content: [
        {
          type: "paragraph",
          text: "يمكنك إدارة فروع متعددة من خلال النظام، مع إدارة مخزون منفصل لكل فرع."
        },
        {
          type: "steps",
          title: "إضافة فرع جديد:",
          steps: [
            "انتقل إلى صفحة الفروع",
            "انقر على 'إضافة فرع جديد'",
            "أدخل بيانات الفرع (الاسم، العنوان، الهاتف)",
            "حدد المستخدمين المسؤولين عن الفرع",
            "انقر على 'حفظ الفرع'"
          ]
        },
        {
          type: "features",
          title: "ميزات إدارة الفروع:",
          items: [
            { icon: Building, text: "إدارة المخزون - مخزون منفصل لكل فرع" },
            { icon: ShoppingCart, text: "طلبات الفرع - جميع طلبات كل فرع" },
            { icon: BarChart, text: "تقارير الفرع - إحصائيات كل فرع" },
            { icon: Users, text: "موظفو الفرع - المستخدمين المسؤولين" }
          ]
        }
      ]
    },
    channels: {
      title: "قنوات الطلبات",
      content: [
        {
          type: "paragraph",
          text: "النظام يدعم عدة قنوات لاستقبال الطلبات، مما يتيح لك تتبع مصدر كل طلب."
        },
        {
          type: "features",
          title: "القنوات المتاحة:",
          items: [
            { icon: Store, text: "الفرع - الطلبات من داخل الفرع" },
            { icon: Globe, text: "الموقع - الطلبات من الموقع الإلكتروني" },
            { icon: MessageSquare, text: "إنستاشوب - الطلبات من إنستاشوب" },
            { icon: ShoppingCart, text: "طلبات - الطلبات من تطبيق طلبات" },
            { icon: MessageSquare, text: "واتساب - الطلبات عبر واتساب" },
            { icon: PhoneCall, text: "هاتف - الطلبات عبر الهاتف" }
          ]
        },
        {
          type: "tips",
          title: "فوائد تتبع القنوات:",
          items: [
            "تحليل أداء كل قناة",
            "تخصيص الاستراتيجيات التسويقية",
            "تحديد القنوات الأكثر ربحية",
            "تحسين تجربة العملاء حسب القناة"
          ]
        }
      ]
    },
    advanced: {
      title: "الميزات المتقدمة",
      content: [
        {
          type: "paragraph",
          text: "يحتوي النظام على العديد من الميزات المتقدمة التي تزيد من كفاءة عملك."
        },
        {
          type: "features",
          title: "الميزات المتقدمة:",
          items: [
            { icon: BarChart, text: "تقارير متقدمة - إحصائيات وتحليلات مفصلة" },
            { icon: Download, text: "تصدير البيانات - تصدير جميع البيانات لملفات Excel" },
            { icon: Printer, text: "طباعة الفواتير - طباعة فواتير مهنية" },
            { icon: Search, text: "بحث متقدم - بحث في جميع البيانات" },
            { icon: Filter, text: "فلاتر متقدمة - تصفية البيانات بمعايير متعددة" },
            { icon: Settings, text: "إعدادات النظام - تخصيص النظام حسب احتياجاتك" }
          ]
        },
        {
          type: "tips",
          title: "نصائح للمستخدمين المتقدمين:",
          items: [
            "استخدم التقارير لاتخاذ قرارات استراتيجية",
            "صدر البيانات بانتظام للنسخ الاحتياطي",
            "استخدم الفلاتر للعثور على البيانات بسرعة",
            "خصص الفواتير لتناسب علامتك التجارية"
          ]
        }
      ]
    }
  };

  const SectionIcon = sections.find(s => s.id === activeSection)?.icon || BookOpen;
  const currentSection = documentationContent[activeSection];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6" dir="rtl">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Link
                to="/orders"
                className="p-2 hover:bg-white rounded-xl transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">دليل استخدام النظام</h1>
                <p className="text-gray-500">كل ما تحتاج معرفته لاستخدام نظام إدارة الطلبات</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-red-600 text-white px-4 py-2 rounded-xl flex items-center gap-2">
                <Star className="w-4 h-4" />
                <span className="font-medium">الإصدار 1.0</span>
              </div>
            </div>
          </div>

          {/* Quick Start Card */}
          <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-2xl p-6 text-white mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold mb-2">ابدأ هنا!</h2>
                <p className="text-red-100">دليل سريع للبدء في استخدام النظام</p>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                <Rocket className="w-8 h-8" />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white bg-opacity-10 p-4 rounded-xl">
                <div className="text-black text-sm mb-1">الخطوة الأولى</div>
                <div className="font-bold text-red-600">إضافة المنتجات</div>
              </div>
              <div className="bg-white bg-opacity-10 p-4 rounded-xl">
                <div className="text-black text-sm mb-1">الخطوة الثانية</div>
                <div className="font-bold text-red-600">إنشاء أول طلب</div>
              </div>
              <div className="bg-white bg-opacity-10 p-4 rounded-xl">
                <div className="text-black text-sm mb-1">الخطوة الثالثة</div>
                <div className="font-bold text-red-600">تتبع الطلبات</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex gap-8">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 sticky top-6">
              <div className="p-6 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-red-600" />
                  أقسام الدليل
                </h3>
              </div>
              <div className="p-4">
                <div className="space-y-2">
                  {sections.map((section) => {
                    const Icon = section.icon;
                    return (
                      <button
                        key={section.id}
                        onClick={() => setActiveSection(section.id)}
                        className={`w-full text-right px-4 py-3 rounded-xl transition-all flex items-center justify-between ${
                          activeSection === section.id
                            ? 'bg-red-600 text-white'
                            : 'hover:bg-gray-100 text-gray-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-4 h-4" />
                          <span>{section.title}</span>
                        </div>
                        {activeSection === section.id && (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="p-6 border-t border-gray-100">
                <Link
                  to="/orders"
                  className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 flex items-center justify-center gap-2 font-medium transition-colors"
                >
                  <Home className="w-4 h-4" />
                  العودة للطلبات
                </Link>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              {/* Content Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <SectionIcon className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{currentSection.title}</h2>
                    <p className="text-gray-500">دليل تفصيلي لاستخدام هذه الميزة</p>
                  </div>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-6">
                <div className="space-y-8">
                  {currentSection.content.map((block, index) => (
                    <div key={index} className="space-y-4">
                      {block.type === 'paragraph' && (
                        <p className="text-gray-700 text-lg leading-relaxed">{block.text}</p>
                      )}

                      {block.type === 'steps' && (
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <ChevronRight className="w-5 h-5 text-red-600" />
                            {block.title}
                          </h3>
                          <div className="space-y-3">
                            {block.steps.map((step, stepIndex) => (
                              <div key={stepIndex} className="flex items-start gap-3 bg-gray-50 p-4 rounded-xl">
                                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                                  <span className="font-bold text-red-600">{stepIndex + 1}</span>
                                </div>
                                <p className="text-gray-700 pt-1">{step}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {block.type === 'features' && (
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-4">{block.title}</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {block.items.map((item, itemIndex) => {
                              const Icon = item.icon;
                              return (
                                <div key={itemIndex} className="border border-gray-200 rounded-xl p-4 hover:border-red-300 transition-colors">
                                  <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
                                      <Icon className="w-5 h-5 text-red-600" />
                                    </div>
                                    <div className="font-medium text-gray-900">{item.text}</div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {block.type === 'actions' && (
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-4">{block.title}</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {block.items.map((item, itemIndex) => {
                              const Icon = item.icon;
                              return (
                                <div key={itemIndex} className="border border-gray-200 rounded-xl p-4 hover:border-red-300 transition-colors">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                      <Icon className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                      <div className="font-medium text-gray-900">{item.text}</div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {block.type === 'tips' && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
                          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-yellow-600" />
                            {block.title}
                          </h3>
                          <div className="space-y-2">
                            {block.items.map((item, itemIndex) => (
                              <div key={itemIndex} className="flex items-start gap-2">
                                <ChevronRight className="w-4 h-4 text-yellow-600 mt-1" />
                                <span className="text-gray-700">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-12 pt-8 border-t border-gray-100">
                  <button
                    onClick={() => {
                      const currentIndex = sections.findIndex(s => s.id === activeSection);
                      if (currentIndex > 0) {
                        setActiveSection(sections[currentIndex - 1].id);
                      }
                    }}
                    disabled={sections.findIndex(s => s.id === activeSection) === 0}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <ChevronRight className="w-5 h-5" />
                    القسم السابق
                  </button>
                  
                  <button
                    onClick={() => {
                      const currentIndex = sections.findIndex(s => s.id === activeSection);
                      if (currentIndex < sections.length - 1) {
                        setActiveSection(sections[currentIndex + 1].id);
                      }
                    }}
                    disabled={sections.findIndex(s => s.id === activeSection) === sections.length - 1}
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    القسم التالي
                    <ChevronRight className="w-5 h-5 rotate-180" />
                  </button>
                </div>
              </div>
            </div>

            {/* FAQ Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mt-8">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-red-600" />
                  أسئلة متكررة
                </h3>
              </div>
              <div className="p-6">
                <div className="space-y-6">
                  <div>
                    <h4 className="font-bold text-gray-900 mb-2">كيف يمكنني استعادة طلب محذوف؟</h4>
                    <p className="text-gray-600">للأسف، لا يمكن استعادة الطلبات المحذوفة. ننصحك بتصدير نسخة احتياطية من بياناتك بانتظام.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-gray-900 mb-2">هل يمكنني إضافة أكثر من مندوب توصيل؟</h4>
                    <p className="text-gray-600">نعم، يمكنك إضافة عدد غير محدود من مندوبي التوصيل من خلال صفحة إدارة المستخدمين.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-gray-900 mb-2">كيف أضيف فاتورة مخصصة؟</h4>
                    <p className="text-gray-600">يمكنك تخصيص الفواتير من خلال إعدادات النظام → تخصيص الفواتير.</p>
                  </div>
                </div>
                
                <div className="mt-8 p-4 bg-gray-50 rounded-xl">
                  <p className="text-gray-600 text-sm">
                    لم تجد إجابتك؟ 
                    <a href="mailto:support@example.com" className="text-red-600 hover:text-red-700 font-medium mr-1">
                      تواصل مع الدعم
                    </a>
                    وسنكون سعداء بمساعدتك.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>نظام إدارة الطلبات © {new Date().getFullYear()} | الإصدار 1.0</p>
          <p className="mt-1">تم التطوير لخدمة أعمالك بكفاءة واحترافية</p>
        </div>
      </div>
    </div>
  );
}

// Add missing Rocket icon component
const Rocket = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);