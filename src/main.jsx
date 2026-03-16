// main.jsx or App.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './Home'
import NotFound from './NotFound'
import Layout from './components/Layout.jsx'
import LoginPage from './pages/Login.jsx'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Customers from './pages/Customers.jsx'
import Users from './pages/Users.jsx'
import Products from './pages/Products.jsx'
import Branches from './pages/Branches.jsx'
import BranchDetails from './pages/BranchDetails.jsx'
import Orders from './pages/Orders.jsx'
import Categories from './pages/Categories.jsx'
import Attributes from './pages/Attributes.jsx'
import Variations from './pages/Variations.jsx'
import BranchOrder from './pages/BranchOrder.jsx'
import Deliveries from './pages/Deliveries.jsx'
import Refunds from './pages/Refunds.jsx'
import BranchStock from './pages/BranchStock.jsx'
import BranchOrders from './pages/BranchOrders.jsx'
import BranchExpenses from './pages/BranchExpenses.jsx'
import CreateOrder from './pages/CreateOrder.jsx'
import OrderDetailsPage from './pages/OrderDetails.jsx'
import OrderDetails from './pages/OrderDetails.jsx'
import SettingsPage from './pages/Settings.jsx'
import Attendance from './pages/Attendance.jsx'
import StockPage from './pages/Stock.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <Router>
        <Routes>
          <Route path='/' element={<Layout />}>
            <Route index element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path='login' element={<LoginPage />} />

            <Route path='stock' element={
                <ProtectedRoute>
                  <StockPage />
                </ProtectedRoute>
              } 
            />
            <Route path='orders' element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              } 
            />
            <Route path='orders/:id' element={
                <ProtectedRoute>
                  <OrderDetails />
                </ProtectedRoute>
              } 
            />
            <Route path='create' element={
                <ProtectedRoute>
                  <CreateOrder />
                </ProtectedRoute>
              } 
            />
            <Route path='attendance' element={
                <ProtectedRoute>
                  <Attendance />
                </ProtectedRoute>
              } 
            />
            <Route path='*' element={<NotFound />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  </StrictMode>,
)