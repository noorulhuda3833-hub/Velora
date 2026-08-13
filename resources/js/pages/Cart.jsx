import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Navbar from '../components/Navbar';

export default function Cart() {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingItem, setUpdatingItem] = useState(null);

    const fetchCart = async () => {
        const token = localStorage.getItem('token');

        if (!token) {
            setError('Please login to view your cart.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/cart', {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load cart.'
                );
            }

            setCart(data.cart);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    // ==========================================
    // UPDATE QUANTITY
    // ==========================================

    const updateQuantity = async (item, quantity) => {
        if (quantity < 1) {
            return;
        }

        const token = localStorage.getItem('token');

        setUpdatingItem(item.id);
        setError('');

        try {
            const response = await fetch(
                `/api/cart/${item.id}`,
                {
                    method: 'PATCH',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        quantity: quantity,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to update quantity.'
                );
            }

            await fetchCart();
        } catch (error) {
            setError(error.message);
        } finally {
            setUpdatingItem(null);
        }
    };

    // ==========================================
    // REMOVE PRODUCT
    // ==========================================

    const removeItem = async (itemId) => {
        const token = localStorage.getItem('token');

        setUpdatingItem(itemId);
        setError('');

        try {
            const response = await fetch(
                `/api/cart/${itemId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to remove item.'
                );
            }

            await fetchCart();
        } catch (error) {
            setError(error.message);
        } finally {
            setUpdatingItem(null);
        }
    };

    const items = cart?.items || [];

    // ==========================================
    // CART TOTAL
    // ==========================================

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
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <div className="min-h-screen bg-[#080808] text-white">
                <Navbar />

                <div className="flex min-h-[70vh] items-center justify-center">
                    <p className="text-sm text-gray-500">
                        Loading cart...
                    </p>
                </div>
            </div>
        );
    }

    // ==========================================
    // ERROR
    // ==========================================

    if (error && !cart) {
        return (
            <div className="min-h-screen bg-[#080808] text-white">
                <Navbar />

                <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
                    <h1 className="text-2xl font-semibold">
                        Unable to load cart
                    </h1>

                    <p className="mt-3 text-gray-500">
                        {error}
                    </p>

                    <Link
                        to="/products"
                        className="mt-8 rounded-full border border-white/10 px-6 py-3 text-sm transition hover:bg-white hover:text-black"
                    >
                        Continue Shopping
                    </Link>
                </div>
            </div>
        );
    }

    // ==========================================
    // MAIN
    // ==========================================

    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <Navbar />

            <main className="mx-auto max-w-6xl px-6 py-16">

                {/* Header */}

                <div className="mb-12">
                    <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                        Your Selection
                    </p>

                    <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
                        Shopping Cart
                    </h1>

                    <p className="mt-3 text-gray-500">
                        Review the products you've selected.
                    </p>
                </div>

                {/* Error */}

                {error && (
                    <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {/* Empty Cart */}

                {items.length === 0 ? (
                    <div className="rounded-3xl border border-white/10 bg-white/[0.02] px-6 py-20 text-center">

                        <h2 className="text-2xl font-semibold">
                            Your cart is empty
                        </h2>

                        <p className="mt-3 text-gray-500">
                            Discover something you love from the Velora collection.
                        </p>

                        <Link
                            to="/products"
                            className="mt-8 inline-block rounded-full bg-white px-7 py-3 text-sm font-medium text-black transition hover:bg-gray-200"
                        >
                            Continue Shopping
                        </Link>

                    </div>
                ) : (

                    <div className="grid gap-10 lg:grid-cols-[1fr_360px]">

                        {/* Cart Items */}

                        <div className="space-y-4">

                            {items.map((item) => {

                                const product = item.product;

                                const price =
                                    product.discount_price &&
                                    Number(product.discount_price) <
                                        Number(product.price)
                                        ? Number(product.discount_price)
                                        : Number(product.price);

                                const isUpdating =
                                    updatingItem === item.id;

                                return (
                                    <div
                                        key={item.id}
                                        className="flex gap-5 rounded-3xl border border-white/10 bg-white/[0.02] p-4"
                                    >

                                        {/* Product Image */}

                                        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-white/[0.03] sm:h-36 sm:w-36">

                                            {product.image ? (
                                                <img
                                                    src={`/storage/${product.image}`}
                                                    alt={product.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-xs text-gray-600">
                                                    No Image
                                                </div>
                                            )}

                                        </div>

                                        {/* Product Information */}

                                        <div className="flex min-w-0 flex-1 flex-col justify-between py-1">

                                            <div>

                                                <p className="text-xs uppercase tracking-[0.2em] text-gray-600">
                                                    {product.category?.name ||
                                                        'Collection'}
                                                </p>

                                                <h2 className="mt-2 truncate text-lg font-medium">
                                                    {product.name}
                                                </h2>

                                                <p className="mt-2 text-sm text-gray-500">
                                                    ${price.toFixed(2)} each
                                                </p>

                                            </div>

                                            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

                                                {/* Quantity Controls */}

                                                <div className="flex items-center rounded-full border border-white/10">

                                                    {/* MINUS */}

                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item,
                                                                item.quantity - 1
                                                            )
                                                        }
                                                        disabled={
                                                            isUpdating ||
                                                            item.quantity <= 1
                                                        }
                                                        className="flex h-9 w-9 items-center justify-center text-gray-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                                    >
                                                        −
                                                    </button>

                                                    {/* QUANTITY */}

                                                    <span className="w-8 text-center text-sm">
                                                        {isUpdating
                                                            ? '...'
                                                            : item.quantity}
                                                    </span>

                                                    {/* PLUS */}

                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item,
                                                                item.quantity + 1
                                                            )
                                                        }
                                                        disabled={
                                                            isUpdating ||
                                                            item.quantity >=
                                                                product.stock_quantity
                                                        }
                                                        className="flex h-9 w-9 items-center justify-center text-gray-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                                    >
                                                        +
                                                    </button>

                                                </div>

                                                {/* Item Total */}

                                                <span className="text-lg font-medium">
                                                    $
                                                    {(
                                                        price *
                                                        item.quantity
                                                    ).toFixed(2)}
                                                </span>

                                                {/* Remove */}

                                                <button
                                                    onClick={() =>
                                                        removeItem(item.id)
                                                    }
                                                    disabled={isUpdating}
                                                    className="text-sm text-gray-500 transition hover:text-red-400 disabled:opacity-30"
                                                >
                                                    Remove
                                                </button>

                                            </div>

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                        {/* Order Summary */}

                        <div className="h-fit rounded-3xl border border-white/10 bg-white/[0.02] p-6">

                            <h2 className="text-xl font-semibold">
                                Order Summary
                            </h2>

                            <div className="mt-6 flex items-center justify-between border-b border-white/10 pb-5 text-sm">

                                <span className="text-gray-500">
                                    Items
                                </span>

                                <span>
                                    {items.reduce(
                                        (sum, item) =>
                                            sum + item.quantity,
                                        0
                                    )}
                                </span>

                            </div>

                            <div className="mt-5 flex items-center justify-between">

                                <span className="text-gray-500">
                                    Total
                                </span>

                                <span className="text-2xl font-semibold">
                                    ${total.toFixed(2)}
                                </span>

                            </div>

                            {/* CHECKOUT */}

                            <Link
                                to="/checkout"
                                className="mt-7 block w-full rounded-full bg-white px-6 py-4 text-center text-sm font-medium text-black transition hover:bg-gray-200"
                            >
                                Proceed to Checkout
                            </Link>

                            <Link
                                to="/products"
                                className="mt-4 block text-center text-sm text-gray-500 transition hover:text-white"
                            >
                                Continue Shopping
                            </Link>

                        </div>

                    </div>
                )}

            </main>
        </div>
    );
}