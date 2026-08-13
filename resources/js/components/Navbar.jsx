import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();

    const token = localStorage.getItem('token');

    const logout = async () => {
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

        navigate('/login');
    };

    return (
        <header className="border-b border-white/10 bg-[#080808]">
            <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

                {/* Logo */}
                <Link
                    to="/"
                    className="text-xl font-semibold tracking-tight text-white"
                >
                    VELORA
                </Link>

                {/* Navigation */}
                <div className="hidden items-center gap-8 md:flex">

                    <Link
                        to="/"
                        className="text-sm text-gray-400 transition hover:text-white"
                    >
                        Home
                    </Link>

                    <Link
                        to="/products"
                        className="text-sm text-gray-400 transition hover:text-white"
                    >
                        Products
                    </Link>

                    <Link
                        to="/cart"
                        className="text-sm text-gray-400 transition hover:text-white"
                    >
                        Cart
                    </Link>

                </div>

                {/* Account */}
                <div className="flex items-center gap-3">

                    {token ? (
                        <button
                            onClick={logout}
                            className="rounded-full border border-white/10 px-5 py-2 text-sm text-gray-300 transition hover:bg-white hover:text-black"
                        >
                            Logout
                        </button>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="hidden text-sm text-gray-400 transition hover:text-white sm:block"
                            >
                                Login
                            </Link>

                            <Link
                                to="/register"
                                className="rounded-full bg-white px-5 py-2 text-sm font-medium text-black transition hover:bg-gray-200"
                            >
                                Register
                            </Link>
                        </>
                    )}

                </div>

            </nav>
        </header>
    );
}