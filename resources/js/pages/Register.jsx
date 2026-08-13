import React from 'react';
import Navbar from '../components/Navbar';

export default function Register() {
    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <Navbar />

            <main className="mx-auto max-w-md px-6 py-20">
                <h1 className="text-4xl font-semibold">
                    Create account
                </h1>

                <p className="mt-3 text-gray-500">
                    Join Velora today.
                </p>
            </main>
        </div>
    );
}