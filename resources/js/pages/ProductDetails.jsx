import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Navbar from '../components/Navbar';

export default function ProductDetails() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [addingToCart, setAddingToCart] = useState(false);
    const [cartMessage, setCartMessage] = useState('');
    const [cartError, setCartError] = useState('');

    useEffect(() => {
        fetch(`/api/products/${id}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Product not found.');
                }

                return response.json();
            })
            .then((data) => {
                setProduct(data.product || data);
            })
            .catch((error) => {
                setError(error.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [id]);

    const handleAddToCart = async () => {
        const token = localStorage.getItem('token');

        setCartMessage('');
        setCartError('');

        if (!token) {
            setCartError('Please login before adding products to your cart.');
            return;
        }

        setAddingToCart(true);

        try {
            const response = await fetch('/api/cart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    product_id: product.id,
                    quantity: 1,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to add product to cart.'
                );
            }

            setCartMessage('Product added to cart.');
        } catch (error) {
            setCartError(error.message);
        } finally {
            setAddingToCart(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#080808] text-white">
                <Navbar />

                <div className="flex min-h-[70vh] items-center justify-center">
                    <p className="text-sm text-gray-500">
                        Loading product...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen bg-[#080808] text-white">
                <Navbar />

                <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
                    <h1 className="text-2xl font-semibold">
                        Product not found
                    </h1>

                    <p className="mt-3 text-gray-500">
                        The product you're looking for doesn't exist.
                    </p>

                    <Link
                        to="/products"
                        className="mt-8 rounded-full border border-white/10 px-6 py-3 text-sm transition hover:bg-white hover:text-black"
                    >
                        Back to Products
                    </Link>
                </div>
            </div>
        );
    }

    const imageUrl = product.image
        ? `/storage/${product.image}`
        : null;

    const hasDiscount =
        product.discount_price &&
        Number(product.discount_price) < Number(product.price);

    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <Navbar />

            <main className="mx-auto max-w-7xl px-6 py-16">

                {/* Breadcrumb */}
                <div className="mb-10">
                    <Link
                        to="/products"
                        className="text-sm text-gray-500 transition hover:text-white"
                    >
                        ← Back to Products
                    </Link>
                </div>

                <div className="grid gap-12 lg:grid-cols-2">

                    {/* Product Image */}
                    <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02]">
                        <div className="aspect-square">

                            {imageUrl ? (
                                <img
                                    src={imageUrl}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center">
                                    <span className="text-gray-600">
                                        No Image Available
                                    </span>
                                </div>
                            )}

                        </div>
                    </div>

                    {/* Product Information */}
                    <div className="flex flex-col justify-center">

                        {/* Category */}
                        <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                            {product.category?.name || 'Collection'}
                        </p>

                        {/* Name */}
                        <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
                            {product.name}
                        </h1>

                        {/* Price */}
                        <div className="mt-7 flex items-center gap-4">

                            {hasDiscount ? (
                                <>
                                    <span className="text-3xl font-medium">
                                        ${product.discount_price}
                                    </span>

                                    <span className="text-lg text-gray-600 line-through">
                                        ${product.price}
                                    </span>
                                </>
                            ) : (
                                <span className="text-3xl font-medium">
                                    ${product.price}
                                </span>
                            )}

                        </div>

                        {/* Description */}
                        <div className="mt-8 border-t border-white/10 pt-8">
                            <p className="leading-7 text-gray-400">
                                {product.description ||
                                    'A premium product from the Velora collection.'}
                            </p>
                        </div>

                        {/* Stock */}
                        <div className="mt-8">

                            {product.stock_quantity > 0 ? (
                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-green-500" />

                                    <span className="text-sm text-gray-400">
                                        {product.stock_quantity} items available
                                    </span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-red-500" />

                                    <span className="text-sm text-red-400">
                                        Out of stock
                                    </span>
                                </div>
                            )}

                        </div>

                        {/* Add to Cart */}
                        <button
                            onClick={handleAddToCart}
                            disabled={
                                product.stock_quantity <= 0 ||
                                addingToCart
                            }
                            className="mt-10 w-full rounded-full bg-white px-8 py-4 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:bg-gray-800 disabled:text-gray-500"
                        >
                            {addingToCart
                                ? 'Adding...'
                                : product.stock_quantity > 0
                                    ? 'Add to Cart'
                                    : 'Out of Stock'}
                        </button>

                        {/* Success Message */}
                        {cartMessage && (
                            <p className="mt-4 text-center text-sm text-green-400">
                                {cartMessage}
                            </p>
                        )}

                        {/* Error Message */}
                        {cartError && (
                            <p className="mt-4 text-center text-sm text-red-400">
                                {cartError}
                            </p>
                        )}

                    </div>
                </div>
            </main>
        </div>
    );
}