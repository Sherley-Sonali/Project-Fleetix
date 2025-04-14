"use client";

import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useState, useEffect } from 'react';

const AdminDashboard: React.FC = () => {
    const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            setIsDarkMode(true);
        } else if (savedTheme === 'light') {
            setIsDarkMode(false);
        } else {
            const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
            setIsDarkMode(prefersDarkMode);
        }
    }, []);

    const toggleTheme = () => {
        const newDarkModeValue = !isDarkMode;
        setIsDarkMode(newDarkModeValue);
        localStorage.setItem('theme', newDarkModeValue ? 'dark' : 'light');
    };

    // Wrap the entire content in a flex container and use flex-grow to push the footer to the bottom
    return (
        <div className={`flex flex-col min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} transition-colors duration-300`}>
            <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

            <header className="bg-blue-600 text-white py-4 shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                </div>
            </header>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Link href="/admin/employees" className={`block p-6 rounded-lg shadow hover:shadow-lg transition ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-900'}`}> 
                        <h2 className="text-xl font-bold text-blue-400">Manage Employees</h2>
                        <p className="mt-2">Add, edit, or remove employee details.</p>
                    </Link>

                    <Link href="/admin/routes" className={`block p-6 rounded-lg shadow hover:shadow-lg transition ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-900'}`}> 
                        <h2 className="text-xl font-bold text-blue-400">Route Management</h2>
                        <p className="mt-2">Generate and manage routes.</p>
                    </Link>

                    <Link href="/admin/drivers" className={`block p-6 rounded-lg shadow hover:shadow-lg transition ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-900'}`}> 
                        <h2 className="text-xl font-bold text-blue-400">Driver Details</h2>
                        <p className="mt-2">View and update driver information.</p>
                    </Link>

                    <Link href="/admin/cabs" className={`block p-6 rounded-lg shadow hover:shadow-lg transition ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-900'}`}> 
                        <h2 className="text-xl font-bold text-blue-400">Cab Details</h2>
                        <p className="mt-2">Manage cab information and availability.</p>
                    </Link>

                    <Link href="/admin/reports" className={`block p-6 rounded-lg shadow hover:shadow-lg transition ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-900'}`}> 
                        <h2 className="text-xl font-bold text-blue-400">Reports</h2>
                        <p className="mt-2">View system reports and analytics.</p>
                    </Link>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
