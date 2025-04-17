'use client';

import React, { useState, useEffect, useRef } from 'react';
import { User, Mail, Phone, MapPin, Clock, Settings, Shield, Edit, Save, X, Briefcase, Car, Calendar, UserCog, Navigation, Search, LogOut } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useRouter } from 'next/navigation';

// Define types
type UserType = 'admin' | 'employee' | 'driver';

// Set fixed user type - in production this would come from authentication
const FIXED_USER_TYPE: UserType = 'employee'; // Change this to 'admin' or 'driver' to see different views

// Location suggestion interface
interface LocationSuggestion {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

// User data interfaces
interface CommonUserFields {
    id: number;
    name: string;
    email: string;
    password: string;
    gender: 'M' | 'F';
    dob: string;
    contact: string;
    profileImage: string;
    joinDate: string;
}

interface AdminData extends CommonUserFields {
    userType: 'admin';
    adminRank: string;
}

interface EmployeeData extends CommonUserFields {
    userType: 'employee';
    pickupLocPref: string;
    dropoffLocPref: string;
    shiftStartTime: string;
    shiftEndTime: string;
}

interface DriverData extends CommonUserFields {
    userType: 'driver';
    DLid: string;
    vehicleLicensePlate: string;
    capacity: number;
    drivesCount: number;
}

type UserData = AdminData | EmployeeData | DriverData;

// Sample profile data for each user type
const adminData: AdminData = {
    id: 100,
    userType: 'admin',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    password: '********',
    gender: 'F',
    dob: '1985-05-15',
    contact: '+1 (555) 123-4567',
    profileImage: 'https://randomuser.me/api/portraits/women/12.jpg',
    joinDate: 'January 2023',
    adminRank: 'System Administrator'
};

const employeeData: EmployeeData = {
    id: 200,
    userType: 'employee',
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: '********',
    gender: 'M',
    dob: '1990-03-21',
    contact: '+1 (555) 987-6543',
    profileImage: 'https://randomuser.me/api/portraits/men/32.jpg',
    joinDate: 'March 2023',
    pickupLocPref: '(40.7128, -74.0060)', // New York
    dropoffLocPref: '(40.7831, -73.9712)', // Central Park
    shiftStartTime: '09:00',
    shiftEndTime: '17:00'
};

const driverData: DriverData = {
    id: 300,
    userType: 'driver',
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    password: '********',
    gender: 'M',
    dob: '1988-11-03',
    contact: '+1 (555) 456-7890',
    profileImage: 'https://randomuser.me/api/portraits/lego/5.jpg',
    joinDate: 'June 2023',
    DLid: 'DL-12345678',
    vehicleLicensePlate: 'ABC-1234',
    capacity: 4,
    drivesCount: 152
};

export default function ProfilePage() {
    const router = useRouter();
    const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [userData, setUserData] = useState<UserData>(() => {
        // Initialize data based on fixed user type
        if (FIXED_USER_TYPE === 'admin') {
            return adminData;
        } else if (FIXED_USER_TYPE === 'driver') {
            return driverData;
        } else {
            return employeeData;
        }
    });
    const [formData, setFormData] = useState<UserData>(userData);

    // Remove showPasswordFields state since we'll show them automatically in edit mode
    // const [showPasswordFields, setShowPasswordFields] = useState<boolean>(false);

    // Location modal states
    const [showLocationModal, setShowLocationModal] = useState<boolean>(false);
    const [searchAddress, setSearchAddress] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
    const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
    const [selectedLocation, setSelectedLocation] = useState<LocationSuggestion | null>(null);
    const [locationType, setLocationType] = useState<'pickup' | 'dropoff'>('pickup');
    const suggestionsRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Check for saved theme preference in localStorage
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            setIsDarkMode(true);
            document.documentElement.classList.add('dark');
        } else if (savedTheme === 'light') {
            setIsDarkMode(false);
            document.documentElement.classList.remove('dark');
        } else {
            // If no preference is set, check for system preference
            const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
            setIsDarkMode(prefersDarkMode);
            localStorage.setItem('theme', prefersDarkMode ? 'dark' : 'light');
            if (prefersDarkMode) document.documentElement.classList.add('dark');
        }
    }, []);

    useEffect(() => {
        // Close suggestions when clicking outside
        const handleClickOutside = (event: MouseEvent) => {
            if (
                suggestionsRef.current &&
                !suggestionsRef.current.contains(event.target as Node) &&
                inputRef.current &&
                !inputRef.current.contains(event.target as Node)
            ) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const toggleTheme = () => {
        const newDarkModeValue = !isDarkMode;
        setIsDarkMode(newDarkModeValue);
        localStorage.setItem('theme', newDarkModeValue ? 'dark' : 'light');

        // Apply theme to document if needed for global theming
        if (newDarkModeValue) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    };

    const handleEditToggle = () => {
        if (editMode) {
            // If saving, update the user data
            setUserData({ ...formData });
        } else {
            // If entering edit mode, initialize form data with current user data
            setFormData({ ...userData });
        }
        setEditMode(!editMode);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target as HTMLInputElement;

        if (name.includes('.')) {
            // Handle nested objects
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...(prev as any)[parent],
                    [child]: value
                }
            }));
        } else {
            // Handle top-level fields
            setFormData(prev => ({
                ...prev,
                [name]: type === 'number' ? Number(value) : value
            }));
        }
    };

    const cancelEdit = () => {
        setEditMode(false);
        setFormData({ ...userData });
    };

    // Geocoding functionality
    const fetchSuggestions = async (query: string) => {
        if (!query.trim() || query.length < 3) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        setIsLoading(true);

        try {
            const encodedAddress = encodeURIComponent(query);
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&limit=5`;

            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'GeocodingDemo/1.0',
                    'Accept-Language': 'en',
                },
            });

            const data = await response.json();

            if (data && data.length > 0) {
                setSuggestions(data);
                setShowSuggestions(true);
            } else {
                setSuggestions([]);
                setShowSuggestions(false);
            }
        } catch (error) {
            console.error('Error fetching suggestions:', error);
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchAddress(value);

        // Debounce the API call
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = setTimeout(() => {
            fetchSuggestions(value);
        }, 300);
    };

    const handleSuggestionClick = (suggestion: LocationSuggestion) => {
        setSearchAddress(suggestion.display_name);
        setSelectedLocation(suggestion);
        setShowSuggestions(false);
    };

    const openLocationModal = (type: 'pickup' | 'dropoff') => {
        setLocationType(type);
        setSearchAddress('');
        setSelectedLocation(null);
        setShowLocationModal(true);
    };

    const applySelectedLocation = () => {
        if (selectedLocation && formData.userType === 'employee') {
            const lat = parseFloat(selectedLocation.lat);
            const lon = parseFloat(selectedLocation.lon);
            const coordString = `(${lat.toFixed(4)}, ${lon.toFixed(4)})`; // Format: (40.7128, -74.0060)

            if (locationType === 'pickup') {
                setFormData(prev => ({
                    ...prev,
                    pickupLocPref: coordString
                }) as EmployeeData);
            } else {
                setFormData(prev => ({
                    ...prev,
                    dropoffLocPref: coordString
                }) as EmployeeData);
            }
        }
        setShowLocationModal(false);
    };

    const clearSearch = () => {
        setSearchAddress('');
        setSuggestions([]);
        setShowSuggestions(false);
        setSelectedLocation(null);
    };

    const handleLogout = () => {
        // Clear authentication data from localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        // Redirect to home page
        router.push('/');
    };

    // Render user type specific fields
    const renderSpecificFields = () => {
        switch (userData.userType) {
            case 'admin':
                return (
                    <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-md transition-colors duration-300`}>
                        <div className="flex items-center mb-4">
                            <UserCog className="text-green-500 mr-2" />
                            <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                Admin Information
                            </h3>
                        </div>

                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>ID</p>
                                <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                    {userData.id}
                                </p>
                            </div>
                            <div>
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Admin Rank</p>
                                {editMode ? (
                                    <input
                                        type="text"
                                        name="adminRank"
                                        value={formData.adminRank}
                                        onChange={handleInputChange}
                                        className={`w-full p-2 text-sm rounded border ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white'
                                            : 'bg-white border-gray-300 text-gray-900'
                                            } transition-colors duration-300`}
                                    />
                                ) : (
                                    <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        {userData.adminRank}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-6">
                            <Link href="/admin" className={`w-full flex items-center justify-center px-4 py-2 ${isDarkMode ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-600 hover:bg-purple-700'
                                } text-white rounded-md transition-all duration-300`}>
                                <UserCog size={18} className="mr-2" />
                                Access Admin Panel
                            </Link>
                        </div>
                    </div>
                );

            case 'employee':
                return (
                    <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-md transition-colors duration-300`}>
                        <div className="flex items-center mb-4">
                            <Briefcase className="text-green-500 mr-2" />
                            <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                Employee Information
                            </h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Employee ID</p>
                                <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                    {userData.id}
                                </p>
                            </div>

                            <div>
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Preferred Pickup Location</p>
                                {editMode ? (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={(formData as EmployeeData).pickupLocPref}
                                            readOnly
                                            className={`w-full p-2 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                        <button
                                            onClick={() => openLocationModal('pickup')}
                                            className={`px-3 rounded-md ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white`}>
                                            <MapPin size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        {userData.pickupLocPref}
                                    </p>
                                )}
                            </div>

                            <div>
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Preferred Dropoff Location</p>
                                {editMode ? (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={(formData as EmployeeData).dropoffLocPref}
                                            readOnly
                                            className={`w-full p-2 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                        <button
                                            onClick={() => openLocationModal('dropoff')}
                                            className={`px-3 rounded-md ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white`}>
                                            <MapPin size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        {userData.dropoffLocPref}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Shift Start</p>
                                    {editMode ? (
                                        <input
                                            type="time"
                                            name="shiftStartTime"
                                            value={(formData as EmployeeData).shiftStartTime}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {userData.shiftStartTime}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Shift End</p>
                                    {editMode ? (
                                        <input
                                            type="time"
                                            name="shiftEndTime"
                                            value={(formData as EmployeeData).shiftEndTime}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {userData.shiftEndTime}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Password section - only show when in edit mode */}
                            {editMode && (
                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <h4 className={`font-medium mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        Change Password
                                    </h4>

                                    <div className="space-y-3 mb-3">
                                        <input
                                            type="password"
                                            placeholder="Current password"
                                            className={`w-full p-2 rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                        <input
                                            type="password"
                                            placeholder="New password"
                                            className={`w-full p-2 rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                        <input
                                            type="password"
                                            placeholder="Confirm password"
                                            className={`w-full p-2 rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    </div>
                                    <button
                                        className={`px-4 py-2 text-sm font-medium ${isDarkMode
                                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                            : 'bg-blue-500 hover:bg-blue-600 text-white'
                                            } rounded-md transition-colors duration-300`}
                                    >
                                        Update Password
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                );

            case 'driver':
                return (
                    <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-md transition-colors duration-300`}>
                        <div className="flex items-center mb-4">
                            <Car className="text-green-500 mr-2" />
                            <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                Driver Information
                            </h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Driver ID</p>
                                <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                    {userData.id}
                                </p>
                            </div>

                            <div>
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Driver's License ID</p>
                                {editMode ? (
                                    <input
                                        type="text"
                                        name="DLid"
                                        value={formData.DLid}
                                        onChange={handleInputChange}
                                        className={`w-full p-2 text-sm rounded border ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white'
                                            : 'bg-white border-gray-300 text-gray-900'
                                            } transition-colors duration-300`}
                                    />
                                ) : (
                                    <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        {userData.DLid}
                                    </p>
                                )}
                            </div>

                            <div>
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Vehicle License Plate</p>
                                {editMode ? (
                                    <input
                                        type="text"
                                        name="vehicleLicensePlate"
                                        value={formData.vehicleLicensePlate}
                                        onChange={handleInputChange}
                                        className={`w-full p-2 text-sm rounded border ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white'
                                            : 'bg-white border-gray-300 text-gray-900'
                                            } transition-colors duration-300`}
                                    />
                                ) : (
                                    <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        {userData.vehicleLicensePlate}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Vehicle Capacity</p>
                                    {editMode ? (
                                        <input
                                            type="number"
                                            name="capacity"
                                            value={formData.capacity}
                                            onChange={handleInputChange}
                                            min="1"
                                            max="10"
                                            className={`w-full p-2 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {userData.capacity} passengers
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Completed Drives</p>
                                    <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        {userData.drivesCount}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} transition-colors duration-300`}>
            <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-28 min-h-screen">

                {/* Hero section */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
                    <div className="text-center">
                        <h1 className={`mt-8 text-6xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'} sm:text-5xl lg:text-7xl transition-colors duration-300`}>
                            Hey! <span className="text-green-500">John</span>
                        </h1>
                        <p className={`mt-6 text-xl max-w-3xl mx-auto ${isDarkMode ? 'text-gray-300' : 'text-gray-500'} transition-colors duration-300`}>
                            Manage your personal information and preferences
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Sidebar with profile picture and basic info */}
                    <div className={`col-span-1 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-md transition-colors duration-300 h-fit`}>
                        <div className="flex flex-col items-center text-center">
                            <div className="relative mb-4">
                                <img
                                    src={userData.profileImage}
                                    alt={userData.name}
                                    className="w-32 h-32 rounded-full object-cover border-4 border-green-500"
                                />
                                <div className={`absolute bottom-0 right-0 p-1 rounded-full ${isDarkMode ? 'bg-gray-700' : 'bg-white'}`}>
                                    <div className="bg-green-500 w-3 h-3 rounded-full"></div>
                                </div>
                            </div>

                            <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                {userData.name}
                            </h2>

                            <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mb-1 transition-colors duration-300 flex items-center justify-center gap-1`}>
                                {userData.userType === 'admin' && <UserCog size={14} />}
                                {userData.userType === 'employee' && <Briefcase size={14} />}
                                {userData.userType === 'driver' && <Car size={14} />}
                                <span className="capitalize">{userData.userType}</span>
                            </div>

                            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mb-4 transition-colors duration-300`}>
                                Member since {userData.joinDate}
                            </p>

                            <button
                                onClick={handleEditToggle}
                                className={`w-full flex items-center justify-center px-4 py-2 ${editMode
                                    ? isDarkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'
                                    : isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'
                                    } text-white rounded-md transition-all duration-300`}
                            >
                                {editMode ? (
                                    <>
                                        <Save size={16} className="mr-2" />
                                        Save Changes
                                    </>
                                ) : (
                                    <>
                                        <Edit size={16} className="mr-2" />
                                        Edit Profile
                                    </>
                                )}
                            </button>

                            {editMode ? (
                                <button
                                    onClick={cancelEdit}
                                    className={`w-full mt-4 flex items-center justify-center px-4 py-2 ${isDarkMode ? 'bg-red-700 hover:bg-red-600' : 'bg-red-500 hover:bg-red-400'
                                        } text-white rounded-md transition-all duration-300`}
                                >
                                    <X size={16} className="mr-2" />
                                    Cancel
                                </button>
                            ) : (
                                <button
                                    onClick={handleLogout}
                                    className={`w-full mt-4 flex items-center justify-center px-4 py-2 ${isDarkMode ? 'bg-red-700 hover:bg-red-600' : 'bg-red-500 hover:bg-red-400'
                                        } text-white rounded-md transition-all duration-300`}
                                >
                                    <LogOut size={16} className="mr-2" />
                                    Logout
                                </button>
                            )}
                        </div>

                        <hr className={`my-6 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} transition-colors duration-300`} />

                        <div className="space-y-4">
                            {/* Common user info fields */}
                            <div className="flex items-start">
                                <User className={`flex-shrink-0 mr-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Full Name</p>
                                    {editMode ? (
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 mt-1 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {userData.name}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-start">
                                <Mail className={`flex-shrink-0 mr-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Email</p>
                                    {editMode ? (
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 mt-1 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {userData.email}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-start">
                                <Phone className={`flex-shrink-0 mr-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Contact</p>
                                    {editMode ? (
                                        <input
                                            type="tel"
                                            name="contact"
                                            value={formData.contact}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 mt-1 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {userData.contact}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-start">
                                <Calendar className={`flex-shrink-0 mr-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Date of Birth</p>
                                    {editMode ? (
                                        <input
                                            type="date"
                                            name="dob"
                                            value={formData.dob}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 mt-1 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {new Date(userData.dob).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-start">
                                <User className={`flex-shrink-0 mr-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Gender</p>
                                    {editMode ? (
                                        <select
                                            name="gender"
                                            value={formData.gender}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 mt-1 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        >
                                            <option value="M">Male</option>
                                            <option value="F">Female</option>
                                        </select>
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {userData.gender === 'M' ? 'Male' : userData.gender === 'F' ? 'Female' : 'Other'}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main content */}
                    <div className="col-span-1 lg:col-span-2 space-y-6">
                        {/* Role-specific info section */}
                        {renderSpecificFields()}

                        {/* Preferences section */}
                        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-md transition-colors duration-300`}>
                            <div className="flex items-center mb-4">
                                <Settings className="text-green-500 mr-2" />
                                <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                    Account Preferences
                                </h3>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            Dark Mode
                                        </h4>
                                        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>
                                            Enable dark theme for the application
                                        </p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={isDarkMode}
                                            onChange={toggleTheme}
                                        />
                                        <div className={`w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer 
                                            ${isDarkMode ? 'peer-checked:bg-green-500' : 'peer-checked:bg-green-500'} 
                                            after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
                                            after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all 
                                            after:duration-300 peer-checked:after:translate-x-5`}
                                        ></div>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Location Selection Modal */}
            {showLocationModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl w-full max-w-lg p-6`}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                Select {locationType === 'pickup' ? 'Pickup' : 'Dropoff'} Location
                            </h3>
                            <button
                                onClick={() => setShowLocationModal(false)}
                                className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="relative mb-6">
                            <div className="relative">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Enter address or location name"
                                    value={searchAddress}
                                    onChange={handleAddressChange}
                                    className={`w-full p-3 pr-10 border ${isDarkMode
                                        ? 'bg-gray-700 border-gray-600 text-white'
                                        : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent`}
                                />
                                {searchAddress && (
                                    <button
                                        onClick={clearSearch}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>

                            {/* Suggestions dropdown */}
                            {showSuggestions && suggestions.length > 0 && (
                                <div
                                    ref={suggestionsRef}
                                    className={`absolute z-50 w-full mt-1 rounded-md shadow-lg ${isDarkMode ? 'bg-gray-700 border border-gray-600' : 'bg-white border border-gray-200'} max-h-60 overflow-auto`}
                                >
                                    <ul className="py-1">
                                        {suggestions.map((suggestion) => (
                                            <li
                                                key={suggestion.place_id}
                                                onClick={() => handleSuggestionClick(suggestion)}
                                                className={`px-4 py-2 cursor-pointer flex items-start gap-2 ${isDarkMode ? 'hover:bg-gray-600 text-gray-200' : 'hover:bg-gray-100 text-gray-700'}`}
                                            >
                                                <MapPin size={18} className="text-green-500 mt-1 flex-shrink-0" />
                                                <span className="truncate">{suggestion.display_name}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {selectedLocation && (
                            <div className={`p-4 mb-6 rounded-md ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                                <div className="flex items-start gap-2 mb-2">
                                    <MapPin size={18} className="text-green-500 mt-1 flex-shrink-0" />
                                    <span className={`${isDarkMode ? 'text-white' : 'text-gray-800'} font-medium`}>Selected Location:</span>
                                </div>
                                <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} pl-6`}>{selectedLocation.display_name}</p>
                                <div className="flex items-center gap-2 mt-2 pl-6">
                                    <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                        Coordinates: {parseFloat(selectedLocation.lat).toFixed(4)}, {parseFloat(selectedLocation.lon).toFixed(4)}
                                    </span>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setShowLocationModal(false)}
                                className={`px-4 py-2 rounded ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={applySelectedLocation}
                                disabled={!selectedLocation}
                                className={`px-4 py-2 rounded ${selectedLocation
                                    ? isDarkMode ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-green-500 text-white hover:bg-green-600'
                                    : isDarkMode ? 'bg-gray-600 text-gray-400 cursor-not-allowed' : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    }`}
                            >
                                Apply Location
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Footer isDarkMode={isDarkMode} />
        </div>
    );
}
