import React from 'react';
import { Link } from 'react-router-dom';

export default function AdminOrders() {
    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <header className="border-b border-white/10 bg-[#0b0b0b]">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
                    <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-cyan-400">
                            Velora
                        </p>

                        <h1 className="mt-1 text-xl font-semibold">
                            Orders
                        </h1>
                    </div>

                    <Link
                        to="/admin"
                        className="rounded-full border border-white/10 px-5 py-2 text-sm text-gray-400 hover:text-white"
                    >
                        ← Dashboard
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-6 py-12">
                <h2 className="text-3xl font-semibold">
                    Order Management
                </h2>

                <p className="mt-3 text-gray-500">
                    View and manage customer orders here.
                </p>
            </main>
        </div>
    );
}