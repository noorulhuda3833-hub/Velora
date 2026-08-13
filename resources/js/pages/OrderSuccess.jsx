import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Navbar from '../components/Navbar';

export default function OrderSuccess() {
    const { id } = useParams();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            setError('Please login to view your order.');
            setLoading(false);
            return;
        }

        fetch(`/api/orders/${id}`, {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`,
            },
        })
            .then(async (response) => {
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Unable to load order.'
                    );
                }

                return data;
            })
            .then((data) => {
                setOrder(data.order);
            })
            .catch((error) => {
                setError(error.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#080808] text-white">
                <Navbar />

                <div className="flex min-h-[70vh] items-center justify-center">
                    <p className="text-sm text-gray-500">
                        Loading order...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="min-h-screen bg-[#080808] text-white">
                <Navbar />

                <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">

                    <h1 className="text-3xl font-semibold">
                        Order not found
                    </h1>

                    <p className="mt-3 text-gray-500">
                        {error || 'We could not find this order.'}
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

    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <Navbar />

            <main className="mx-auto max-w-5xl px-6 py-16">

                {/* SUCCESS */}

                <div className="text-center">

                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-green-500/20 bg-green-500/10">

                        <span className="text-2xl text-green-400">
                            ✓
                        </span>

                    </div>

                    <p className="mt-8 text-xs uppercase tracking-[0.3em] text-gray-500">
                        Order Confirmed
                    </p>

                    <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
                        Thank you for your order.
                    </h1>

                    <p className="mx-auto mt-4 max-w-xl text-gray-500">
                        Your order has been received successfully.
                        We'll prepare your items for delivery.
                    </p>

                    <p className="mt-5 text-sm text-gray-600">
                        Order #{order.id}
                    </p>

                </div>

                {/* ORDER DETAILS */}

                <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_340px]">

                    {/* ITEMS */}

                    <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 md:p-8">

                        <div className="flex items-center justify-between">

                            <h2 className="text-xl font-semibold">
                                Order Details
                            </h2>

                            <span className="rounded-full border border-white/10 px-3 py-1 text-xs capitalize text-gray-400">
                                {order.status}
                            </span>

                        </div>

                        <div className="mt-8 space-y-5">

                            {order.items?.map((item) => {

                                const product = item.product;

                                return (
                                    <div
                                        key={item.id}
                                        className="flex gap-4 border-b border-white/10 pb-5 last:border-0 last:pb-0"
                                    >

                                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white/[0.03]">

                                            {product?.image ? (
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

                                            <h3 className="truncate text-sm font-medium">
                                                {product?.name ||
                                                    'Product'}
                                            </h3>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Quantity: {item.quantity}
                                            </p>

                                        </div>

                                        <div className="text-right">

                                            <p className="text-sm font-medium">
                                                $
                                                {(
                                                    Number(item.price) *
                                                    item.quantity
                                                ).toFixed(2)}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-600">
                                                ${Number(item.price).toFixed(2)} each
                                            </p>

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                    </div>

                    {/* SUMMARY */}

                    <div className="h-fit rounded-3xl border border-white/10 bg-white/[0.02] p-6">

                        <h2 className="text-xl font-semibold">
                            Order Summary
                        </h2>

                        <div className="mt-6 space-y-4 text-sm">

                            <div className="flex justify-between">

                                <span className="text-gray-500">
                                    Order
                                </span>

                                <span>
                                    #{order.id}
                                </span>

                            </div>

                            <div className="flex justify-between">

                                <span className="text-gray-500">
                                    Status
                                </span>

                                <span className="capitalize">
                                    {order.status}
                                </span>

                            </div>

                            <div className="border-t border-white/10 pt-5">

                                <div className="flex items-center justify-between">

                                    <span className="text-gray-500">
                                        Total
                                    </span>

                                    <span className="text-2xl font-semibold">
                                        $
                                        {Number(
                                            order.total_amount
                                        ).toFixed(2)}
                                    </span>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* SHIPPING */}

                <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.02] p-6 md:p-8">

                    <h2 className="text-xl font-semibold">
                        Shipping Information
                    </h2>

                    <div className="mt-6 grid gap-6 md:grid-cols-3">

                        <div>
                            <p className="text-xs uppercase tracking-wider text-gray-600">
                                Name
                            </p>

                            <p className="mt-2 text-sm text-gray-300">
                                {order.shipping_name}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs uppercase tracking-wider text-gray-600">
                                Phone
                            </p>

                            <p className="mt-2 text-sm text-gray-300">
                                {order.shipping_phone}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs uppercase tracking-wider text-gray-600">
                                Address
                            </p>

                            <p className="mt-2 text-sm leading-6 text-gray-300">
                                {order.shipping_address}
                            </p>
                        </div>

                    </div>

                </div>

                {/* ACTIONS */}

                <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">

                    <Link
                        to="/products"
                        className="rounded-full bg-white px-7 py-3 text-sm font-medium text-black transition hover:bg-gray-200"
                    >
                        Continue Shopping
                    </Link>

                    <Link
                        to="/"
                        className="rounded-full border border-white/10 px-7 py-3 text-sm text-gray-400 transition hover:border-white/20 hover:text-white"
                    >
                        Back to Home
                    </Link>

                </div>

            </main>
        </div>
    );
}