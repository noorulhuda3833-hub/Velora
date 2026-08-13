import React from 'react';
import { Routes, Route } from 'react-router-dom';

// =========================
// CUSTOMER PAGES
// =========================

import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';

// =========================
// ADMIN PAGES
// =========================

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminOrders from './pages/admin/AdminOrders';


export default function AppRoot() {
    return (
        <Routes>

            {/* =========================
                CUSTOMER
            ========================= */}

            <Route
                path="/"
                element={<Home />}
            />

            <Route
                path="/products"
                element={<Products />}
            />

            <Route
                path="/products/:id"
                element={<ProductDetails />}
            />

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/register"
                element={<Register />}
            />

            <Route
                path="/cart"
                element={<Cart />}
            />

            <Route
                path="/checkout"
                element={<Checkout />}
            />

            <Route
                path="/order-success/:id"
                element={<OrderSuccess />}
            />


            {/* =========================
                ADMIN
            ========================= */}

            <Route
                path="/admin/login"
                element={<AdminLogin />}
            />

            <Route
                path="/admin"
                element={<AdminDashboard />}
            />

            <Route
                path="/admin/products"
                element={<AdminProducts />}
            />

            <Route
                path="/admin/categories"
                element={<AdminCategories />}
            />

            <Route
                path="/admin/orders"
                element={<AdminOrders />}
            />

        </Routes>
    );
}