import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Navbar from '../components/Navbar';

export default function Checkout() {
    const navigate = useNavigate();

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        shipping_name: '',
        shipping_phone: '',
        shipping_address: '',
    });

    // ==========================================
    // LOAD CART
    // ==========================================

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/login');
            return;
        }

        fetch('/api/cart', {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`,
            },
        })
            .then(async (response) => {
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Unable to load cart.'
                    );
                }

                return data;
            })
            .then((data) => {
                setCart(data.cart);
            })
            .catch((error) => {
                setError(error.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [navigate]);

    // ==========================================
    // FORM CHANGE
    // ==========================================

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        });
    };

    // ==========================================
    // CALCULATE TOTAL
    // ==========================================

    const items = cart?.items || [];

    const total = items.reduce((sum, item) => {
        const product = item.product;

        const price =
            product.discount_price &&
            Number(product.discount_price) < Number(product.price)
                ? Number(product.discount_price)
                : Number(product.price);

        return sum + price * item.quantity;
    }, 0);

    // ==========================================
    // PLACE ORDER
    // ==========================================

    const placeOrder = async (event) => {
        event.preventDefault();

        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/login');
            return;
        }

        setPlacingOrder(true);
        setError('');

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(form),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to place order.'
                );
            }

            // Save order temporarily so confirmation page can use it.
            localStorage.setItem(
                'lastOrder',
                JSON.stringify(data.order)
            );

            navigate(`/order-success/${data.order.id}`);
        } catch (error) {
            setError(error.message);
        } finally {
            setPlacingOrder(false);
        }
    };

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <div className="min-h-screen bg-[#080808] text-white">
                <Navbar />

                <div className="flex min-h-[70vh] items-center justify-center">
                    <p className="text-sm text-gray-500">
                        Loading checkout...
                    </p>
                </div>
            </div>
        );
    }

    // ==========================================
    // EMPTY CART
    // ==========================================

    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-[#080808] text-white">
                <Navbar />

                <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">

                    <h1 className="text-3xl font-semibold">
                        Your cart is empty
                    </h1>

                    <p className="mt-3 text-gray-500">
                        Add something to your cart before checking out.
                    </p>

                    <Link
                        to="/products"
                        className="mt-8 rounded-full bg-white px-7 py-3 text-sm font-medium text-black transition hover:bg-gray-200"
                    >
                        Continue Shopping
                    </Link>

                </div>
            </div>
        );
    }

    // ==========================================
    // CHECKOUT
    // ==========================================

    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <Navbar />

            <main className="mx-auto max-w-6xl px-6 py-16">

                {/* Header */}

                <div className="mb-12">

                    <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                        Velora Checkout
                    </p>

                    <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
                        Complete your order
                    </h1>

                    <p className="mt-3 text-gray-500">
                        Enter your shipping information to place your order.
                    </p>

                </div>

                {error && (
                    <div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">
                        {error}
                    </div>
                )}

                <div className="grid gap-10 lg:grid-cols-[1fr_380px]">

                    {/* ======================================
                        SHIPPING FORM
                    ====================================== */}

                    <form
                        onSubmit={placeOrder}
                        className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 md:p-8"
                    >

                        <h2 className="text-xl font-semibold">
                            Shipping Information
                        </h2>

                        <div className="mt-8 space-y-6">

                            {/* NAME */}

                            <div>
                                <label className="mb-2 block text-sm text-gray-400">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="shipping_name"
                                    value={form.shipping_name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    required
                                    className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-700 focus:border-white/30"
                                />
                            </div>

                            {/* PHONE */}

                            <div>
                                <label className="mb-2 block text-sm text-gray-400">
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    name="shipping_phone"
                                    value={form.shipping_phone}
                                    onChange={handleChange}
                                    placeholder="03XX XXXXXXX"
                                    required
                                    className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-700 focus:border-white/30"
                                />
                            </div>

                            {/* ADDRESS */}

                            <div>
                                <label className="mb-2 block text-sm text-gray-400">
                                    Shipping Address
                                </label>

                                <textarea
                                    name="shipping_address"
                                    value={form.shipping_address}
                                    onChange={handleChange}
                                    placeholder="Enter your complete delivery address"
                                    required
                                    rows="5"
                                    className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-700 focus:border-white/30"
                                />
                            </div>

                        </div>

                        <div className="mt-8 border-t border-white/10 pt-8">

                            <button
                                type="submit"
                                disabled={placingOrder}
                                className="w-full rounded-full bg-white px-6 py-4 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:bg-gray-800 disabled:text-gray-500"
                            >
                                {placingOrder
                                    ? 'Placing Order...'
                                    : `Place Order — $${total.toFixed(2)}`}
                            </button>

                        </div>

                    </form>

                    {/* ======================================
                        ORDER SUMMARY
                    ====================================== */}

                    <div className="h-fit rounded-3xl border border-white/10 bg-white/[0.02] p-6">

                        <div className="flex items-center justify-between">

                            <h2 className="text-xl font-semibold">
                                Order Summary
                            </h2>

                            <Link
                                to="/cart"
                                className="text-xs text-gray-500 transition hover:text-white"
                            >
                                Edit Cart
                            </Link>

                        </div>

                        <div className="mt-6 space-y-5">

                            {items.map((item) => {

                                const product = item.product;

                                const price =
                                    product.discount_price &&
                                    Number(product.discount_price) <
                                        Number(product.price)
                                        ? Number(product.discount_price)
                                        : Number(product.price);

                                return (
                                    <div
                                        key={item.id}
                                        className="flex gap-4"
                                    >

                                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white/[0.03]">

                                            {product.image ? (
                                                <img
                                                    src={`/storage/${product.image}`}
                                                    alt={product.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-[10px] text-gray-600">
                                                    No Image
                                                </div>
                                            )}

                                        </div>

                                        <div className="min-w-0 flex-1">

                                            <p className="truncate text-sm font-medium">
                                                {product.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Qty: {item.quantity}
                                            </p>

                                        </div>

                                        <p className="text-sm font-medium">
                                            ${(price * item.quantity).toFixed(2)}
                                        </p>

                                    </div>
                                );
                            })}

                        </div>

                        <div className="mt-7 border-t border-white/10 pt-6">

                            <div className="flex items-center justify-between">

                                <span className="text-sm text-gray-500">
                                    Total
                                </span>

                                <span className="text-2xl font-semibold">
                                    ${total.toFixed(2)}
                                </span>

                            </div>

                        </div>

                    </div>

                </div>

            </main>
        </div>
    );
}