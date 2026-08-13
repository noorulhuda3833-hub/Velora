import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function AdminCategories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [editingCategory, setEditingCategory] = useState(null);

    const [form, setForm] = useState({
        name: '',
        description: '',
    });

    const token = localStorage.getItem('token');

    const headers = {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
    };

    // =========================
    // LOAD CATEGORIES
    // =========================

    const loadCategories = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(
                '/api/admin/categories',
                {
                    headers,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        'Unable to load categories.'
                );
            }

            setCategories(
                data.categories ||
                    data.data ||
                    []
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    // =========================
    // FORM CHANGE
    // =========================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // =========================
    // RESET
    // =========================

    const resetForm = () => {
        setForm({
            name: '',
            description: '',
        });

        setEditingCategory(null);
    };

    // =========================
    // EDIT
    // =========================

    const startEdit = (category) => {
        setEditingCategory(category);

        setForm({
            name: category.name || '',
            description: category.description || '',
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    // =========================
    // SAVE
    // =========================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const url = editingCategory
                ? `/api/admin/categories/${editingCategory.id}`
                : '/api/admin/categories';

            const method = editingCategory
                ? 'PUT'
                : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    ...headers,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: form.name,
                    description: form.description,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.errors) {
                    const validationErrors =
                        Object.values(data.errors)
                            .flat()
                            .join(' ');

                    throw new Error(
                        validationErrors
                    );
                }

                throw new Error(
                    data.message ||
                        'Unable to save category.'
                );
            }

            setSuccess(
                editingCategory
                    ? 'Category updated successfully.'
                    : 'Category created successfully.'
            );

            resetForm();

            await loadCategories();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // =========================
    // DELETE
    // =========================

    const deleteCategory = async (category) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${category.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setError('');
            setSuccess('');

            const response = await fetch(
                `/api/admin/categories/${category.id}`,
                {
                    method: 'DELETE',
                    headers,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        'Unable to delete category.'
                );
            }

            setSuccess(
                'Category deleted successfully.'
            );

            await loadCategories();
        } catch (err) {
            setError(err.message);
        }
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
                            Category Management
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
                            {editingCategory
                                ? 'Edit Category'
                                : 'New Category'}
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            {editingCategory
                                ? 'Update Category'
                                : 'Add Category'}
                        </h2>

                    </div>


                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >

                        {/* NAME */}

                        <div>

                            <label className="text-sm text-gray-400">
                                Category Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none transition focus:border-white/30"
                                placeholder="Electronics"
                            />

                        </div>


                        {/* DESCRIPTION */}

                        <div>

                            <label className="text-sm text-gray-400">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows="4"
                                className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none transition focus:border-white/30"
                                placeholder="Premium electronic products."
                            />

                        </div>


                        {/* BUTTONS */}

                        <div className="flex gap-3">

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-full bg-white px-7 py-3 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving
                                    ? 'Saving...'
                                    : editingCategory
                                      ? 'Update Category'
                                      : 'Add Category'}
                            </button>

                            {editingCategory && (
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


                {/* CATEGORY LIST */}

                <section className="mt-10">

                    <div className="mb-6">

                        <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                            Store
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            Categories
                        </h2>

                    </div>


                    {loading ? (

                        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center text-gray-500">
                            Loading categories...
                        </div>

                    ) : categories.length === 0 ? (

                        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center text-gray-500">
                            No categories found.
                        </div>

                    ) : (

                        <div className="overflow-hidden rounded-3xl border border-white/10">

                            <div className="overflow-x-auto">

                                <table className="w-full min-w-[700px]">

                                    <thead className="border-b border-white/10 bg-white/[0.03]">

                                        <tr className="text-left text-xs uppercase tracking-wider text-gray-500">

                                            <th className="px-6 py-4">
                                                ID
                                            </th>

                                            <th className="px-6 py-4">
                                                Name
                                            </th>

                                            <th className="px-6 py-4">
                                                Description
                                            </th>

                                            <th className="px-6 py-4 text-right">
                                                Actions
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {categories.map(
                                            (category) => (
                                                <tr
                                                    key={
                                                        category.id
                                                    }
                                                    className="border-b border-white/5 last:border-0"
                                                >

                                                    <td className="px-6 py-5 text-sm text-gray-500">
                                                        #
                                                        {
                                                            category.id
                                                        }
                                                    </td>

                                                    <td className="px-6 py-5 font-medium">
                                                        {
                                                            category.name
                                                        }
                                                    </td>

                                                    <td className="px-6 py-5 text-sm text-gray-500">
                                                        {
                                                            category.description ||
                                                            '—'
                                                        }
                                                    </td>

                                                    <td className="px-6 py-5">

                                                        <div className="flex justify-end gap-2">

                                                            <button
                                                                onClick={() =>
                                                                    startEdit(
                                                                        category
                                                                    )
                                                                }
                                                                className="rounded-full border border-white/10 px-4 py-2 text-xs text-gray-400 transition hover:border-white/20 hover:text-white"
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                onClick={() =>
                                                                    deleteCategory(
                                                                        category
                                                                    )
                                                                }
                                                                className="rounded-full border border-red-500/20 px-4 py-2 text-xs text-red-400 transition hover:bg-red-500/10"
                                                            >
                                                                Delete
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>
                                            )
                                        )}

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