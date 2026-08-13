import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [editingProduct, setEditingProduct] = useState(null);

    const [form, setForm] = useState({
        name: '',
        category_id: '',
        description: '',
        price: '',
        discount_price: '',
        stock_quantity: '',
        status: true,
        image: null,
    });

    const token = localStorage.getItem('token');

    const headers = {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
    };

    // =========================
    // LOAD PRODUCTS
    // =========================

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch('/api/admin/products', {
                headers,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load products.'
                );
            }

            setProducts(data.products || data.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // LOAD CATEGORIES
    // =========================

    const loadCategories = async () => {
        try {
            const response = await fetch('/api/admin/categories', {
                headers,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load categories.'
                );
            }

            setCategories(data.categories || data.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadProducts();
        loadCategories();
    }, []);

    // =========================
    // FORM CHANGE
    // =========================

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]:
                type === 'checkbox'
                    ? checked
                    : type === 'file'
                      ? files[0]
                      : value,
        }));
    };

    // =========================
    // RESET FORM
    // =========================

    const resetForm = () => {
        setForm({
            name: '',
            category_id: '',
            description: '',
            price: '',
            discount_price: '',
            stock_quantity: '',
            status: true,
            image: null,
        });

        setEditingProduct(null);
    };

    // =========================
    // EDIT PRODUCT
    // =========================

    const startEdit = (product) => {
        setEditingProduct(product);

        setForm({
            name: product.name || '',
            category_id: product.category_id || '',
            description: product.description || '',
            price: product.price || '',
            discount_price: product.discount_price || '',
            stock_quantity: product.stock_quantity ?? '',
            status: Boolean(product.status),
            image: null,
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    // =========================
    // SAVE PRODUCT
    // =========================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const formData = new FormData();

            formData.append('name', form.name);
            formData.append('category_id', form.category_id);
            formData.append('description', form.description);
            formData.append('price', form.price);
            formData.append(
                'discount_price',
                form.discount_price || ''
            );
            formData.append(
                'stock_quantity',
                form.stock_quantity
            );
            formData.append('status', form.status ? '1' : '0');

            if (form.image) {
                formData.append('image', form.image);
            }

            let url = '/api/admin/products';
            let method = 'POST';

            if (editingProduct) {
                url = `/api/admin/products/${editingProduct.id}`;

                // Laravel handles multipart PUT/PATCH
                // through _method.
                formData.append('_method', 'PUT');
            }

            const response = await fetch(url, {
                method,
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.errors) {
                    const validationErrors = Object.values(
                        data.errors
                    )
                        .flat()
                        .join(' ');

                    throw new Error(validationErrors);
                }

                throw new Error(
                    data.message || 'Unable to save product.'
                );
            }

            setSuccess(
                editingProduct
                    ? 'Product updated successfully.'
                    : 'Product created successfully.'
            );

            resetForm();
            await loadProducts();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // =========================
    // DELETE PRODUCT
    // =========================

    const deleteProduct = async (product) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${product.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setError('');
            setSuccess('');

            const response = await fetch(
                `/api/admin/products/${product.id}`,
                {
                    method: 'DELETE',
                    headers,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to delete product.'
                );
            }

            setSuccess('Product deleted successfully.');

            await loadProducts();
        } catch (err) {
            setError(err.message);
        }
    };

    // =========================
    // IMAGE URL
    // =========================

    const getImageUrl = (image) => {
        if (!image) {
            return null;
        }

        return `/storage/${image}`;
    };

    return (
        <div className="min-h-screen bg-[#080808] text-white">

            {/* HEADER */}

            <header className="border-b border-white/10 bg-[#0b0b0b]">

                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

                    <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-cyan-400">
                            Velora
                        </p>

                        <h1 className="mt-1 text-xl font-semibold">
                            Product Management
                        </h1>
                    </div>

                    <Link
                        to="/admin"
                        className="rounded-full border border-white/10 px-5 py-2 text-sm text-gray-400 transition hover:border-white/20 hover:text-white"
                    >
                        ← Dashboard
                    </Link>

                </div>

            </header>


            <main className="mx-auto max-w-7xl px-6 py-12">

                {/* MESSAGES */}

                {error && (
                    <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-6 rounded-2xl border border-green-500/20 bg-green-500/10 px-5 py-4 text-sm text-green-400">
                        {success}
                    </div>
                )}


                {/* FORM */}

                <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-7">

                    <div className="mb-7">

                        <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                            {editingProduct
                                ? 'Edit Product'
                                : 'New Product'}
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            {editingProduct
                                ? 'Update Product'
                                : 'Add Product'}
                        </h2>

                    </div>


                    <form
                        onSubmit={handleSubmit}
                        className="grid gap-6 md:grid-cols-2"
                    >

                        {/* NAME */}

                        <div>
                            <label className="text-sm text-gray-400">
                                Product Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-white/30"
                                placeholder="Velora X1 Headphones"
                            />
                        </div>


                        {/* CATEGORY */}

                        <div>
                            <label className="text-sm text-gray-400">
                                Category
                            </label>

                            <select
                                name="category_id"
                                value={form.category_id}
                                onChange={handleChange}
                                required
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-white/30"
                            >
                                <option value="">
                                    Select category
                                </option>

                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>


                        {/* PRICE */}

                        <div>
                            <label className="text-sm text-gray-400">
                                Price
                            </label>

                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                name="price"
                                value={form.price}
                                onChange={handleChange}
                                required
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-white/30"
                                placeholder="149.99"
                            />
                        </div>


                        {/* DISCOUNT */}

                        <div>
                            <label className="text-sm text-gray-400">
                                Discount Price
                            </label>

                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                name="discount_price"
                                value={form.discount_price}
                                onChange={handleChange}
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-white/30"
                                placeholder="119.99"
                            />
                        </div>


                        {/* STOCK */}

                        <div>
                            <label className="text-sm text-gray-400">
                                Stock Quantity
                            </label>

                            <input
                                type="number"
                                min="0"
                                name="stock_quantity"
                                value={form.stock_quantity}
                                onChange={handleChange}
                                required
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-white/30"
                                placeholder="25"
                            />
                        </div>


                        {/* IMAGE */}

                        <div>
                            <label className="text-sm text-gray-400">
                                Product Image
                            </label>

                            <input
                                type="file"
                                name="image"
                                accept="image/*"
                                onChange={handleChange}
                                className="mt-2 block w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-gray-400 file:mr-4 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:text-black"
                            />
                        </div>


                        {/* DESCRIPTION */}

                        <div className="md:col-span-2">

                            <label className="text-sm text-gray-400">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows="4"
                                className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-white/30"
                                placeholder="Premium wireless headphones with immersive sound..."
                            />

                        </div>


                        {/* STATUS */}

                        <div className="md:col-span-2">

                            <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-400">

                                <input
                                    type="checkbox"
                                    name="status"
                                    checked={form.status}
                                    onChange={handleChange}
                                    className="h-4 w-4"
                                />

                                Product is active

                            </label>

                        </div>


                        {/* BUTTONS */}

                        <div className="flex gap-3 md:col-span-2">

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-full bg-white px-7 py-3 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving
                                    ? 'Saving...'
                                    : editingProduct
                                      ? 'Update Product'
                                      : 'Add Product'}
                            </button>

                            {editingProduct && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="rounded-full border border-white/10 px-7 py-3 text-sm text-gray-400 transition hover:border-white/20 hover:text-white"
                                >
                                    Cancel
                                </button>
                            )}

                        </div>

                    </form>

                </section>


                {/* PRODUCT LIST */}

                <section className="mt-10">

                    <div className="mb-6">

                        <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                            Inventory
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            Products
                        </h2>

                    </div>


                    {loading ? (
                        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center text-gray-500">
                            Loading products...
                        </div>
                    ) : products.length === 0 ? (
                        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center text-gray-500">
                            No products found.
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-3xl border border-white/10">

                            <div className="overflow-x-auto">

                                <table className="w-full min-w-[900px]">

                                    <thead className="border-b border-white/10 bg-white/[0.03]">

                                        <tr className="text-left text-xs uppercase tracking-wider text-gray-500">

                                            <th className="px-6 py-4">
                                                Product
                                            </th>

                                            <th className="px-6 py-4">
                                                Category
                                            </th>

                                            <th className="px-6 py-4">
                                                Price
                                            </th>

                                            <th className="px-6 py-4">
                                                Stock
                                            </th>

                                            <th className="px-6 py-4">
                                                Status
                                            </th>

                                            <th className="px-6 py-4 text-right">
                                                Actions
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {products.map((product) => {

                                            const imageUrl =
                                                getImageUrl(
                                                    product.image
                                                );

                                            return (
                                                <tr
                                                    key={product.id}
                                                    className="border-b border-white/5 last:border-0"
                                                >

                                                    <td className="px-6 py-5">

                                                        <div className="flex items-center gap-4">

                                                            <div className="h-14 w-14 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">

                                                                {imageUrl ? (
                                                                    <img
                                                                        src={imageUrl}
                                                                        alt={product.name}
                                                                        className="h-full w-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="flex h-full items-center justify-center text-xs text-gray-600">
                                                                        No image
                                                                    </div>
                                                                )}

                                                            </div>

                                                            <div>
                                                                <p className="font-medium">
                                                                    {product.name}
                                                                </p>

                                                                <p className="mt-1 text-xs text-gray-600">
                                                                    ID #{product.id}
                                                                </p>
                                                            </div>

                                                        </div>

                                                    </td>


                                                    <td className="px-6 py-5 text-sm text-gray-400">
                                                        {product.category?.name ||
                                                            '—'}
                                                    </td>


                                                    <td className="px-6 py-5">

                                                        {product.discount_price &&
                                                        Number(
                                                            product.discount_price
                                                        ) <
                                                            Number(
                                                                product.price
                                                            ) ? (
                                                            <div>
                                                                <p>
                                                                    $
                                                                    {
                                                                        product.discount_price
                                                                    }
                                                                </p>

                                                                <p className="text-xs text-gray-600 line-through">
                                                                    $
                                                                    {
                                                                        product.price
                                                                    }
                                                                </p>
                                                            </div>
                                                        ) : (
                                                            <p>
                                                                $
                                                                {
                                                                    product.price
                                                                }
                                                            </p>
                                                        )}

                                                    </td>


                                                    <td className="px-6 py-5 text-sm text-gray-400">
                                                        {
                                                            product.stock_quantity
                                                        }
                                                    </td>


                                                    <td className="px-6 py-5">

                                                        {product.status ? (
                                                            <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                                                                Active
                                                            </span>
                                                        ) : (
                                                            <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs text-red-400">
                                                                Inactive
                                                            </span>
                                                        )}

                                                    </td>


                                                    <td className="px-6 py-5">

                                                        <div className="flex justify-end gap-2">

                                                            <button
                                                                onClick={() =>
                                                                    startEdit(
                                                                        product
                                                                    )
                                                                }
                                                                className="rounded-full border border-white/10 px-4 py-2 text-xs text-gray-400 transition hover:border-white/20 hover:text-white"
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                onClick={() =>
                                                                    deleteProduct(
                                                                        product
                                                                    )
                                                                }
                                                                className="rounded-full border border-red-500/20 px-4 py-2 text-xs text-red-400 transition hover:bg-red-500/10"
                                                            >
                                                                Delete
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>
                                            );
                                        })}

                                    </tbody>

                                </table>

                            </div>

                        </div>
                    )}

                </section>

            </main>

        </div>
    );
}