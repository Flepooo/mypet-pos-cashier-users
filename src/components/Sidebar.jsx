import React from "react";
import {
  LogOut,
  ChevronLeft,
  ChevronRight,
  Building,
  List,
  Grid,
  UserCircle,
  X,
  Clock
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Sidebar({ onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const isLoggedIn = () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const user = localStorage.getItem('user') || sessionStorage.getItem('user');
    return !!(token && user);
  };

  const getUserInfo = () => {
    try {
      const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
      return userData ? JSON.parse(userData) : null;
    } catch {
      return null;
    }
  };

  const user = getUserInfo();

  const navItems = [
    {
      id: "home",
      label: "الرئيسية",
      icon: <Grid className="w-5 h-5" />,
      path: "/"
    },
    {
      id: "orders",
      label: "الطلبات",
      icon: <List className="w-5 h-5" />,
      path: "/orders"
    },
    {
      id: "stock",
      label: "المخزون",
      icon: <Building className="w-5 h-5" />,
      path: "/stock"
    },
    {
      id: "attendance",
      label: "الحضور",
      icon: <Clock className="w-5 h-5" />,
      path: "/attendance"
    },
    {
      id: "profile",
      label: "الملف الشخصي",
      icon: <UserCircle className="w-5 h-5" />,
      path: "/profile"
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('authHeader');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  if (!isLoggedIn()) return null;

  return (
    <aside
      className={`
        bg-white border-l border-gray-100
        flex flex-col transition-all duration-300
        ${isCollapsed ? 'w-20' : 'w-72'}
        h-screen sticky top-0 shadow-sm
      `}
      dir="rtl"
    >
      {/* Header */}
      <div className="p-5 border-b border-gray-100">
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          {!isCollapsed && (
            <Link to="/" className="flex items-center gap-3" onClick={onClose}>
              <div>
                <h1 className="font-bold text-gray-900 text-lg">My Pet</h1>
                <p className="text-xs text-gray-500">نظام إدارة المبيعات</p>
              </div>
            </Link>
          )}

          <div className="flex items-center gap-2">
            {/* Desktop collapse toggle */}
            {!isCollapsed ? (
              <button
                onClick={() => setIsCollapsed(true)}
                className="hidden lg:flex p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            ) : (
              <button
                onClick={() => setIsCollapsed(false)}
                className="hidden lg:flex p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
            )}

            {/* Mobile close button */}
            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="إغلاق القائمة"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* User Info */}
      {!isCollapsed && user && (
        <div className="p-4 border-b border-gray-100 bg-gradient-to-br from-gray-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">
                {user.name ? user.name.charAt(0) : 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 text-sm truncate">
                {user.name || 'مستخدم'}
              </h3>
              <p className="text-xs text-gray-500 truncate">
                {user.role === 'super_admin' ? 'مدير عام' : 'مدير'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));

            return (
              <li key={item.id}>
                <Link
                  to={item.path}
                  onClick={onClose}
                  className={`
                    flex items-center rounded-xl px-3 py-3 transition-all
                    ${isActive
                      ? 'bg-gradient-to-r from-red-50 to-red-100 text-red-700 shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                    ${isCollapsed ? 'justify-center' : ''}
                  `}
                  title={isCollapsed ? item.label : ''}
                >
                  <div className={`flex-shrink-0 ${isActive ? 'text-red-600' : 'text-gray-500'}`}>
                    {item.icon}
                  </div>
                  {!isCollapsed && (
                    <span className="mr-3 font-medium text-sm">{item.label}</span>
                  )}
                  {!isCollapsed && isActive && (
                    <div className="mr-auto w-1.5 h-1.5 bg-red-600 rounded-full flex-shrink-0" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className={`
            flex items-center rounded-xl px-3 py-3
            text-red-600 hover:bg-red-50
            transition-all w-full
            ${isCollapsed ? 'justify-center' : ''}
          `}
          title={isCollapsed ? "تسجيل الخروج" : ""}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && (
            <span className="mr-3 font-medium text-sm">تسجيل الخروج</span>
          )}
        </button>
      </div>
    </aside>
  );
}