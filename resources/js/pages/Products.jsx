import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Navbar from '../components/Navbar';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetch('/api/products')
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Unable to load products.');
                }

                return response.json();
            })
            .then((data) => {
                setProducts(data.products || []);
            })
            .catch((error) => {
                setError(error.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <Navbar />

            <main className="mx-auto max-w-7xl px-6 py-16">

                {/* Page Header */}
                <div className="mb-12">
                    <p className="text-xs uppercase tracking-[0.35em] text-gray-500">
                        Velora Collection
                    </p>

                    <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
                        Products
                    </h1>

                    <p className="mt-4 max-w-xl text-gray-500">
                        Explore our carefully selected collection of premium
                        products.
                    </p>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex min-h-[300px] items-center justify-center">
                        <p className="text-sm text-gray-500">
                            Loading products...
                        </p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
                        <p className="text-sm text-red-400">
                            {error}
                        </p>
                    </div>
                )}

                {/* Empty */}
                {!loading && !error && products.length === 0 && (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-16 text-center">
                        <h2 className="text-xl font-medium">
                            No products available
                        </h2>

                        <p className="mt-3 text-sm text-gray-500">
                            Check back soon for new products.
                        </p>
                    </div>
                )}

                {/* Products */}
                {!loading && !error && products.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                        {products.map((product) => {

                            const imageUrl = product.image
                                ? `/storage/${product.image}`
                                : null;

                            return (
                                <Link
                                    key={product.id}
                                    to={`/products/${product.id}`}
                                    className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.04]"
                                >

                                    {/* Image */}
                                    <div className="aspect-square overflow-hidden bg-white/5">

                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={product.name}
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <span className="text-sm text-gray-600">
                                                    No Image
                                                </span>
                                            </div>
                                        )}

                                    </div>

                                    {/* Product Information */}
                                    <div className="p-5">

                                        <p className="text-[11px] uppercase tracking-[0.2em] text-gray-600">
                                            {product.category?.name || 'Product'}
                                        </p>

                                        <h2 className="mt-2 line-clamp-2 min-h-[48px] font-medium text-white">
                                            {product.name}
                                        </h2>

                                        <div className="mt-4 flex items-center gap-3">

                                            {product.discount_price ? (
                                                <>
                                                    <span className="text-lg font-medium">
                                                        ${product.discount_price}
                                                    </span>

                                                    <span className="text-sm text-gray-600 line-through">
                                                        ${product.price}
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="text-lg font-medium">
                                                    ${product.price}
                                                </span>
                                            )}

                                        </div>

                                        {/* Stock */}
                                        <div className="mt-4">

                                            {product.stock_quantity > 0 ? (
                                                <span className="text-xs text-gray-500">
                                                    {product.stock_quantity} in stock
                                                </span>
                                            ) : (
                                                <span className="text-xs text-red-400">
                                                    Out of stock
                                                </span>
                                            )}

                                        </div>

                                    </div>

                                </Link>
                            );
                        })}

                    </div>
                )}

            </main>
        </div>
    );
}