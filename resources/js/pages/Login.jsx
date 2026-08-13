import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Navbar from '../components/Navbar';

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (event) => {
        event.preventDefault();

        setError('');
        setLoading(true);

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Invalid email or password.'
                );
            }

            // Save authentication token
            localStorage.setItem('token', data.token);

            // Save user information
            if (data.user) {
                localStorage.setItem(
                    'user',
                    JSON.stringify(data.user)
                );
            }

            // Go to products after successful login
            navigate('/products');

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <Navbar />

            <main className="mx-auto flex min-h-[80vh] max-w-md items-center px-6 py-16">

                <div className="w-full">

                    {/* Heading */}
                    <div className="mb-10">
                        <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                            Velora Account
                        </p>

                        <h1 className="mt-4 text-4xl font-semibold tracking-tight">
                            Welcome back
                        </h1>

                        <p className="mt-3 text-gray-500">
                            Login to your Velora account.
                        </p>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                            {error}
                        </div>
                    )}

                    {/* Login Form */}
                    <form
                        onSubmit={handleLogin}
                        className="space-y-6"
                    >

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm text-gray-400"
                            >
                                Email
                            </label>

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                placeholder="you@example.com"
                                required
                                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-white outline-none transition placeholder:text-gray-700 focus:border-white/30"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm text-gray-400"
                            >
                                Password
                            </label>

                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                placeholder="Enter your password"
                                required
                                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-white outline-none transition placeholder:text-gray-700 focus:border-white/30"
                            />
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-full bg-white px-6 py-4 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:bg-gray-800 disabled:text-gray-500"
                        >
                            {loading ? 'Logging in...' : 'Login'}
                        </button>

                    </form>

                    {/* Register */}
                    <p className="mt-8 text-center text-sm text-gray-500">
                        Don't have an account?{' '}
                        <Link
                            to="/register"
                            className="text-white transition hover:text-gray-300"
                        >
                            Create one
                        </Link>
                    </p>

                </div>

            </main>
        </div>
    );
}