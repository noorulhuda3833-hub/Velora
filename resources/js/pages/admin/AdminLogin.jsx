import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function AdminLogin() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Invalid credentials.'
                );
            }

            localStorage.setItem('token', data.token);

            const meResponse = await fetch('/api/me', {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${data.token}`,
                },
            });

            const meData = await meResponse.json();

            if (!meResponse.ok) {
                throw new Error('Unable to verify admin account.');
            }

            if (meData.user?.role !== 'admin') {
                localStorage.removeItem('token');

                throw new Error(
                    'This account does not have administrator access.'
                );
            }

            localStorage.setItem(
                'user',
                JSON.stringify(meData.user)
            );

            navigate('/admin');
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#080808] text-white">

            <main className="flex min-h-screen items-center justify-center px-6">

                <div className="w-full max-w-md">

                    <div className="mb-10 text-center">

                        <p className="text-xs uppercase tracking-[0.35em] text-cyan-400">
                            Velora
                        </p>

                        <h1 className="mt-4 text-4xl font-semibold">
                            Admin Panel
                        </h1>

                        <p className="mt-3 text-gray-500">
                            Sign in to manage your store.
                        </p>

                    </div>

                    <form
                        onSubmit={handleLogin}
                        className="rounded-3xl border border-white/10 bg-white/[0.03] p-7"
                    >

                        {error && (
                            <div className="mb-5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="text-sm text-gray-400">
                                Email
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                required
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-white/30"
                                placeholder="admin@example.com"
                            />
                        </div>

                        <div className="mt-5">
                            <label className="text-sm text-gray-400">
                                Password
                            </label>

                            <input
                                type="password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                required
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-white/30"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-7 w-full rounded-full bg-white px-6 py-4 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading
                                ? 'Signing in...'
                                : 'Sign In'}
                        </button>

                        <Link
                            to="/"
                            className="mt-5 block text-center text-sm text-gray-500 transition hover:text-white"
                        >
                            ← Back to Store
                        </Link>

                    </form>

                </div>

            </main>

        </div>
    );
}