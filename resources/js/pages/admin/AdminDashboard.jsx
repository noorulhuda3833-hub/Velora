import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem('user') || 'null'
    );

    const logout = async () => {
        const token = localStorage.getItem('token');

        try {
            await fetch('/api/logout', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });
        } catch (error) {
            console.error(error);
        }

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        navigate('/admin/login');
    };

    return (
        <div className="min-h-screen bg-[#080808] text-white">

            <header className="border-b border-white/10 bg-[#0b0b0b]">

                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

                    <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-cyan-400">
                            Velora
                        </p>

                        <h1 className="mt-1 text-xl font-semibold">
                            Admin Dashboard
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">

                        <span className="hidden text-sm text-gray-500 sm:block">
                            {user?.name || 'Administrator'}
                        </span>

                        <button
                            onClick={logout}
                            className="rounded-full border border-white/10 px-5 py-2 text-sm text-gray-400 transition hover:border-white/20 hover:text-white"
                        >
                            Logout
                        </button>

                    </div>

                </div>

            </header>

            <main className="mx-auto max-w-7xl px-6 py-12">

                <div className="mb-10">
                    <p className="text-sm text-gray-500">
                        Welcome back
                    </p>

                    <h2 className="mt-2 text-3xl font-semibold">
                        Store Overview
                    </h2>
                </div>

                <div className="grid gap-5 md:grid-cols-3">

                    <Link
                        to="/admin/products"
                        className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 transition hover:border-white/20 hover:bg-white/[0.05]"
                    >
                        <p className="text-sm text-gray-500">
                            Store
                        </p>

                        <h3 className="mt-3 text-2xl font-semibold">
                            Products
                        </h3>

                        <p className="mt-3 text-sm text-gray-500">
                            Add, edit and remove products.
                        </p>
                    </Link>

                    <Link
                        to="/admin/categories"
                        className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 transition hover:border-white/20 hover:bg-white/[0.05]"
                    >
                        <p className="text-sm text-gray-500">
                            Store
                        </p>

                        <h3 className="mt-3 text-2xl font-semibold">
                            Categories
                        </h3>

                        <p className="mt-3 text-sm text-gray-500">
                            Manage your product categories.
                        </p>
                    </Link>

                    <Link
                        to="/admin/orders"
                        className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 transition hover:border-white/20 hover:bg-white/[0.05]"
                    >
                        <p className="text-sm text-gray-500">
                            Sales
                        </p>

                        <h3 className="mt-3 text-2xl font-semibold">
                            Orders
                        </h3>

                        <p className="mt-3 text-sm text-gray-500">
                            View customer orders.
                        </p>
                    </Link>

                </div>

            </main>

        </div>
    );
}