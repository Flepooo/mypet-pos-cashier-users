import React from 'react'
import { Bell, Box, Building, List, ListOrdered, ListOrderedIcon, Menu, ShoppingCart, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="px-6 py-2">
        <div className="flex items-center justify-between">
          {/* Left side - Page title and breadcrumb */}
          <div className="flex items-center space-x-4 space-x-reverse">
            <button className="md:hidden p-2 hover:bg-gray-100 rounded-lg">
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">لوحة التحكم</h1>
              <nav className="flex items-center space-x-2 space-x-reverse text-sm">
                <span className="text-gray-500">الرئيسية</span>
                <span className="text-gray-400">/</span>
                <span className="text-blue-600">الصفحة الحالية</span>
              </nav>
            </div>
          </div>

          {/* Right side - Search and notifications */}
          <div className="flex items-center space-x-4 space-x-reverse">
            {/* Notifications */}
            <button className="relative p-2 hover:bg-gray-100 rounded-lg">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 left-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <Link to={"/"} className="relative p-2 hover:bg-gray-100 rounded-lg">
              <ShoppingCart className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 left-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Link>
            <Link to={"/customers"} className="relative p-2 hover:bg-gray-100 rounded-lg mr-4">
              <Users className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 left-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Link>
            <Link to={"/products"} className="relative p-2 hover:bg-gray-100 rounded-lg mr-4">
              <Box className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 left-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Link>
            <Link to={"/branches"} className="relative p-2 hover:bg-gray-100 rounded-lg mr-4">
              <Building className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 left-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Link>
            <Link to={"/orders"} className="relative p-2 hover:bg-gray-100 rounded-lg mr-4">
              <List className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 left-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Link>
          </div>

        </div>
      </div>
    </header>
  )
}