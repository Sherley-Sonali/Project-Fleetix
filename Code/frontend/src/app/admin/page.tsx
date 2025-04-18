"use client";

import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useState, useEffect } from 'react';
import { Users, Route, Car, BarChart3, Map } from 'lucide-react';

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

    return (
        <div className={`flex flex-col min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} transition-colors duration-300`}>
            <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

            <header className="bg-blue-600 text-white py-6 shadow-md mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                    <p className="mt-2 text-green-100">Manage your transportation system</p>
                </div>
            </header>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Link href="/admin/employees"
                        className={`group flex flex-col p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'}`}
                    >
                        <div className="flex items-center mb-4">
                            <div className={`p-3 rounded-full ${isDarkMode ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-600'} mr-4`}>
                                <Users size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-green-500">Manage Employees</h2>
                        </div>
                        <p className={`mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Add, edit, or remove employee details and assign routes.</p>
                        <div className={`mt-4 self-end text-sm font-medium ${isDarkMode ? 'text-green-400' : 'text-green-600'} group-hover:underline`}>
                            Manage →
                        </div>
                    </Link>

                    <Link href="/admin/routes"
                        className={`group flex flex-col p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'}`}
                    >
                        <div className="flex items-center mb-4">
                            <div className={`p-3 rounded-full ${isDarkMode ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-600'} mr-4`}>
                                <Route size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-green-500">Route Management</h2>
                        </div>
                        <p className={`mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Generate and optimize transportation routes for efficiency.</p>
                        <div className={`mt-4 self-end text-sm font-medium ${isDarkMode ? 'text-green-400' : 'text-green-600'} group-hover:underline`}>
                            Configure →
                        </div>
                    </Link>

                    <Link href="/admin/drivers"
                        className={`group flex flex-col p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'}`}
                    >
                        <div className="flex items-center mb-4">
                            <div className={`p-3 rounded-full ${isDarkMode ? 'bg-purple-900 text-purple-300' : 'bg-purple-100 text-purple-600'} mr-4`}>
                                <Car size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-purple-500">Driver Management</h2>
                        </div>
                        <p className={`mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>View and update driver information and assignments.</p>
                        <div className={`mt-4 self-end text-sm font-medium ${isDarkMode ? 'text-purple-400' : 'text-purple-600'} group-hover:underline`}>
                            Manage →
                        </div>
                    </Link>

                    <Link href="/admin/cabs"
                        className={`group flex flex-col p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'}`}
                    >
                        <div className="flex items-center mb-4">
                            <div className={`p-3 rounded-full ${isDarkMode ? 'bg-amber-900 text-amber-300' : 'bg-amber-100 text-amber-600'} mr-4`}>
                                <Map size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-amber-500">Fleet Management</h2>
                        </div>
                        <p className={`mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Manage cab details, maintenance status and availability.</p>
                        <div className={`mt-4 self-end text-sm font-medium ${isDarkMode ? 'text-amber-400' : 'text-amber-600'} group-hover:underline`}>
                            View Fleet →
                        </div>
                    </Link>

                    <Link href="/admin/reports"
                        className={`group flex flex-col p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'}`}
                    >
                        <div className="flex items-center mb-4">
                            <div className={`p-3 rounded-full ${isDarkMode ? 'bg-red-900 text-red-300' : 'bg-red-100 text-red-600'} mr-4`}>
                                <BarChart3 size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-red-500">Analytics & Reports</h2>
                        </div>
                        <p className={`mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>View system reports, usage statistics and performance metrics.</p>
                        <div className={`mt-4 self-end text-sm font-medium ${isDarkMode ? 'text-red-400' : 'text-red-600'} group-hover:underline`}>
                            View Reports →
                        </div>
                    </Link>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
