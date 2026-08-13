import React from 'react';
import { Link } from 'react-router-dom';

import Navbar from '../components/Navbar';

export default function Home() {
    return (
        <div className="min-h-screen bg-[#080808] text-white">

            <Navbar />

            <main>

                {/* Hero */}
                <section className="mx-auto max-w-7xl px-6 py-24 md:py-32">

                    <div className="max-w-3xl">

                        <p className="mb-5 text-xs font-medium uppercase tracking-[0.35em] text-gray-500">
                            Modern essentials
                        </p>

                        <h1 className="text-5xl font-semibold leading-tight tracking-tight md:text-7xl">
                            Designed for
                            <span className="block text-gray-500">
                                the modern lifestyle.
                            </span>
                        </h1>

                        <p className="mt-8 max-w-xl text-lg leading-8 text-gray-400">
                            Discover a curated collection of premium products
                            designed with simplicity, quality and style in mind.
                        </p>

                        <div className="mt-10 flex gap-4">

                            <Link
                                to="/products"
                                className="rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition hover:bg-gray-200"
                            >
                                Explore Collection
                            </Link>

                            <Link
                                to="/products"
                                className="rounded-full border border-white/15 px-7 py-3.5 text-sm font-medium text-white transition hover:border-white/40"
                            >
                                View Products
                            </Link>

                        </div>

                    </div>

                </section>

                {/* Simple feature section */}
                <section className="border-y border-white/10">

                    <div className="mx-auto grid max-w-7xl md:grid-cols-3">

                        <div className="border-b border-white/10 p-8 md:border-b-0 md:border-r">
                            <p className="text-sm text-gray-500">
                                01
                            </p>

                            <h3 className="mt-4 text-lg font-medium">
                                Curated Products
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-gray-500">
                                Carefully selected products for everyday life.
                            </p>
                        </div>

                        <div className="border-b border-white/10 p-8 md:border-b-0 md:border-r">
                            <p className="text-sm text-gray-500">
                                02
                            </p>

                            <h3 className="mt-4 text-lg font-medium">
                                Simple Shopping
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-gray-500">
                                A clean shopping experience without unnecessary complexity.
                            </p>
                        </div>

                        <div className="p-8">
                            <p className="text-sm text-gray-500">
                                03
                            </p>

                            <h3 className="mt-4 text-lg font-medium">
                                Built for You
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-gray-500">
                                Designed to make discovering products effortless.
                            </p>
                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
}