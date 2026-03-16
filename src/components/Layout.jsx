import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function Layout() {
  const location = useLocation();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const hideLayoutPages = [
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/404',
    '/500',
    '/403',
    '*'
  ];

  const shouldHideLayout = hideLayoutPages.includes(location.pathname);

  const isLoggedIn = () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const user = localStorage.getItem('user') || sessionStorage.getItem('user');
    return !!(token && user);
  };

  const shouldShowLayout = !shouldHideLayout && isLoggedIn();

  return (
    <div className="min-h-screen bg-gray-50 flex" dir="rtl">

      {shouldShowLayout && (
        <>
          {/* Mobile overlay backdrop */}
          {isMobileSidebarOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
          )}

          {/* Sidebar — hidden off-screen on mobile, slide in when open */}
          <div
            className={`
              fixed inset-y-0 right-0 z-50 lg:static lg:z-auto
              transition-transform duration-300 ease-in-out
              ${isMobileSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
            `}
          >
            <Sidebar onClose={() => setIsMobileSidebarOpen(false)} />
          </div>
        </>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Mobile Top Bar */}
        {shouldShowLayout && (
          <header className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {(() => {
                  try {
                    const u = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || '{}');
                    return u.name ? u.name.charAt(0) : 'U';
                  } catch { return 'U'; }
                })()}
              </span>
            </div>
            <h1 className="text-lg font-bold text-gray-900">My Pet</h1>
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="فتح القائمة"
            >
              {/* Hamburger icon */}
              <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </header>
        )}

        <main className={`flex-1 ${shouldShowLayout ? 'p-4 md:p-6' : 'p-0'}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}