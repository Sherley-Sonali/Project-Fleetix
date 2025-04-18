"use client";

import Navbar from '@/components/Navbar';
import { useState, useEffect } from 'react';
import { UserCircle, Users, Car, Edit, Trash2, Clock, MapPin, AlertCircle } from 'lucide-react';
import axios from 'axios';

// Define enums to match backend
enum UserRole {
    ADMIN = "admin",
    EMPLOYEE = "employee",
    DRIVER = "driver"
}

// Define interfaces for our data models
interface BaseUser {
    id: string;
    name: string;
    email: string;
    password: string;
    contact?: string;
    gender?: string;
}

interface EmployeeData extends BaseUser {
    pickupLocation: string;
    dropLocation: string;
    shiftStartTime: string;
    shiftEndTime: string;
}

interface DriverData extends BaseUser {
    vehicleLicensePlate: string;
    drivesCount: number;
    capacity: number;
}

const ManageEmployees: React.FC = () => {
    const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
    const [activeTab, setActiveTab] = useState<'employees' | 'drivers'>('employees');
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [editId, setEditId] = useState<string | null>(null);

    // Employee states
    const [newEmployee, setNewEmployee] = useState<EmployeeData>({
        id: "",
        name: "",
        email: "",
        password: "",
        contact: "",
        gender: "",
        pickupLocation: "",
        dropLocation: "",
        shiftStartTime: "",
        shiftEndTime: ""
    });

    const [employees, setEmployees] = useState<EmployeeData[]>([]);

    // Driver states
    const [newDriver, setNewDriver] = useState<DriverData>({
        id: "",
        name: "",
        email: "",
        password: "",
        contact: "",
        gender: "",
        vehicleLicensePlate: "",
        drivesCount: 0,
        capacity: 4
    });

    const [drivers, setDrivers] = useState<DriverData[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // API base URL from environment variable - make sure this matches your backend URL
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

    // Get token from local storage
    const getToken = () => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('token');
        }
        return null;
    };

    // Configure axios with auth header
    const authAxios = () => {
        const token = getToken();
        console.log("Current API URL:", API_URL);

        // For debugging connection issues
        if (!token) {
            console.warn("No authentication token found. Requests may fail if authentication is required.");
        }

        return axios.create({
            baseURL: API_URL,
            headers: {
                Authorization: token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json',
            },
            // Add timeout to prevent infinite waiting on connection issues
            timeout: 10000
        });
    };

    useEffect(() => {
        // Theme settings
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            setIsDarkMode(true);
        } else if (savedTheme === 'light') {
            setIsDarkMode(false);
        } else {
            const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
            setIsDarkMode(prefersDarkMode);
        }

        // Fetch employees and drivers from API
        fetchEmployees();
        fetchDrivers();
    }, []);

    // Show success message with auto-dismiss
    const showSuccess = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => {
            setSuccessMessage(null);
        }, 5000); // Hide after 5 seconds
    };

    // API function to fetch employees
    const fetchEmployees = async () => {
        setLoading(true);
        setError(null);
        try {
            console.log("Fetching employees from:", API_URL + '/employees');
            const response = await authAxios().get('/employees');
            console.log("Employee data received:", response.data);

            if (!response.data) {
                throw new Error("No data received from server");
            }

            setEmployees(response.data.map((emp: any) => ({
                id: emp.userId,
                name: emp.user.name,
                email: emp.user.email,
                password: "",
                contact: emp.user.Contact || "",
                gender: emp.user.gender || "",
                pickupLocation: emp.pickupLocation,
                dropLocation: emp.dropLocation,
                shiftStartTime: new Date(emp.shiftStartTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
                shiftEndTime: new Date(emp.shiftEndTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
            })));
        } catch (err: any) {
            console.error('Error fetching employees:', err);
            if (err.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.error("Error response data:", err.response.data);
                console.error("Error response status:", err.response.status);
                setError(`Failed to fetch employees: ${err.response.status} ${err.response?.data?.message || ''}`);
            } else if (err.request) {
                // The request was made but no response was received
                console.error("Error request:", err.request);
                setError("Failed to fetch employees: No response received from server");
            } else {
                // Something happened in setting up the request that triggered an Error
                console.error("Error message:", err.message);
                setError(`Failed to fetch employees: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    // API function to fetch drivers with improved error handling
    const fetchDrivers = async () => {
        setLoading(true);
        setError(null);
        try {
            console.log("Fetching drivers from:", API_URL + '/drivers');
            const response = await authAxios().get('/drivers');
            console.log("Driver data received:", response.data);

            if (!response.data) {
                throw new Error("No data received from server");
            }

            // Transform the driver data for frontend display
            setDrivers(response.data.map((driver: any) => {
                // Verify driver data structure
                if (!driver.user) {
                    console.warn(`Driver with ID ${driver.userId} is missing user data`);
                    return {
                        id: driver.userId,
                        name: "Unknown",
                        email: "unknown@example.com",
                        password: "",
                        contact: "",
                        gender: "",
                        vehicleLicensePlate: driver.vehicleLicensePlate || "Unknown",
                        drivesCount: driver.drivesCount || 0,
                        capacity: driver.capacity || 0
                    };
                }

                return {
                    id: driver.userId,
                    name: driver.user.name,
                    email: driver.user.email,
                    password: "",
                    contact: driver.user.contact || "",
                    gender: driver.user.gender || "",
                    vehicleLicensePlate: driver.vehicleLicensePlate,
                    drivesCount: driver.drivesCount,
                    capacity: driver.capacity
                };
            }));
        } catch (err: any) {
            console.error('Error fetching drivers:', err);
            if (err.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.error("Error response data:", err.response.data);
                console.error("Error response status:", err.response.status);
                setError(`Failed to fetch drivers: ${err.response.status} ${err.response?.data?.message || ''}`);
            } else if (err.request) {
                // The request was made but no response was received
                console.error("Error request:", err.request);
                setError("Failed to fetch drivers: No response received from server. Check your network connection or server status.");
            } else {
                // Something happened in setting up the request that triggered an Error
                console.error("Error message:", err.message);
                setError(`Failed to fetch drivers: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const toggleTheme = () => {
        const newDarkModeValue = !isDarkMode;
        setIsDarkMode(newDarkModeValue);
        localStorage.setItem('theme', newDarkModeValue ? 'dark' : 'light');
    };

    // Employee handlers
    const handleEmployeeInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewEmployee({ ...newEmployee, [name]: value });
    };

    const handleAddEmployee = async () => {
        setLoading(true);
        setError(null);

        try {
            if (!newEmployee.name || !newEmployee.email || !newEmployee.pickupLocation || !newEmployee.dropLocation) {
                throw new Error("Please fill in all required fields.");
            }
            if (isEditMode && editId) {
                // Update existing employee
                // First, update or create user
                const userData = {
                    name: newEmployee.name,
                    email: newEmployee.email,
                    contact: newEmployee.contact,
                    gender: newEmployee.gender
                };

                // Only include password if it's provided (for updates)
                if (newEmployee.password) {
                    Object.assign(userData, { password: newEmployee.password });
                }

                // Update user data
                await authAxios().put(`/users/${editId}`, userData);

                // Update employee-specific data
                const employeeData = {
                    pickupLocation: newEmployee.pickupLocation,
                    dropLocation: newEmployee.dropLocation,
                    shiftStartTime: newEmployee.shiftStartTime,
                    shiftEndTime: newEmployee.shiftEndTime
                };

                await authAxios().put(`/employees/${editId}`, employeeData);

                showSuccess("Employee updated successfully");
            } else {
                // Create new user first
                try {
                    // Safely format the time values with validation
                    let formattedStartTime = null;
                    let formattedEndTime = null;

                    try {
                        // Only process if time values are provided and not empty strings
                        if (newEmployee.shiftStartTime && newEmployee.shiftStartTime.trim() !== '') {
                            const startDate = new Date(newEmployee.shiftStartTime);
                            // Verify the date is valid before calling toISOString()
                            if (!isNaN(startDate.getTime())) {
                                formattedStartTime = startDate.toISOString();
                            }
                        }

                        if (newEmployee.shiftEndTime && newEmployee.shiftEndTime.trim() !== '') {
                            const endDate = new Date(newEmployee.shiftEndTime);
                            // Verify the date is valid before calling toISOString()
                            if (!isNaN(endDate.getTime())) {
                                formattedEndTime = endDate.toISOString();
                            }
                        }
                    } catch (dateError) {
                        console.warn("Failed to parse date values:", dateError);
                        // Continue with null values for dates if parsing fails
                    }

                    console.log("Formatted times:", {
                        original: { start: newEmployee.shiftStartTime, end: newEmployee.shiftEndTime },
                        formatted: { start: formattedStartTime, end: formattedEndTime }
                    });

                    // Try to create the user
                    const userResponse = await authAxios().post('/users', {
                        name: newEmployee.name,
                        email: newEmployee.email,
                        password: newEmployee.password || 'defaultPassword123', // Provide a default if empty
                        contact: newEmployee.contact,
                        gender: newEmployee.gender,
                        role: UserRole.EMPLOYEE
                    });

                    const userId = userResponse.data.userId;
                    console.log("Created user with ID:", userId);

                    // Then create employee record
                    await authAxios().post('/employees', {
                        userId: userId,
                        pickupLocation: newEmployee.pickupLocation,
                        dropLocation: newEmployee.dropLocation,
                        shiftStartTime: formattedStartTime,
                        shiftEndTime: formattedEndTime
                    });

                    showSuccess("Employee added successfully");
                } catch (userError: any) {
                    // Check if this is a 400 error with "User already exists" message
                    if (userError.response?.status === 400 &&
                        userError.response?.data?.message?.includes("already exists")) {

                        console.warn("User already exists error, trying again with force=true parameter");

                        // Try again with the force=true parameter to get the existing user's ID
                        const forceResponse = await authAxios().post('/users?force=true', {
                            name: newEmployee.name,
                            email: newEmployee.email,
                            password: newEmployee.password || 'defaultPassword123',
                            contact: newEmployee.contact,
                            gender: newEmployee.gender,
                            role: UserRole.EMPLOYEE
                        });

                        const userId = forceResponse.data.userId;
                        console.log("Using existing user with ID:", userId);

                        // Format the time values properly
                        const formattedStartTime = newEmployee.shiftStartTime ? new Date(newEmployee.shiftStartTime).toISOString() : null;
                        const formattedEndTime = newEmployee.shiftEndTime ? new Date(newEmployee.shiftEndTime).toISOString() : null;

                        // Create employee record with the existing user's ID
                        await authAxios().post('/employees', {
                            userId: userId,
                            pickupLocation: newEmployee.pickupLocation,
                            dropLocation: newEmployee.dropLocation,
                            shiftStartTime: formattedStartTime,
                            shiftEndTime: formattedEndTime
                        });

                        showSuccess("Employee added successfully (using existing user account)");
                    } else {
                        // This is some other error, rethrow it to be caught by the outer catch
                        throw userError;
                    }
                }
            }

            // Refresh the employee list
            fetchEmployees();

            // Reset form and state
            setIsEditMode(false);
            setEditId(null);
            setNewEmployee({
                id: "",
                name: "",
                email: "",
                password: "",
                contact: "",
                gender: "",
                pickupLocation: "",
                dropLocation: "",
                shiftStartTime: "",
                shiftEndTime: ""
            });
        } catch (err: any) {
            console.error('Error saving employee:', err);
            setError(err.message || "Failed to save employee");
        } finally {
            setLoading(false);
        }
    };

    const handleEditEmployee = (employee: EmployeeData) => {
        setNewEmployee({ ...employee });
        setIsEditMode(true);
        setEditId(employee.id);
        setActiveTab('employees');
    };

    const handleDeleteEmployee = async (id: string) => {
        if (confirm('Are you sure you want to delete this employee?')) {
            setLoading(true);
            setError(null);

            try {
                // Delete the employee record
                await authAxios().delete(`/employees/${id}`);

                // Optionally delete the user record as well (depends on your backend implementation)
                await authAxios().delete(`/users/${id}`);

                // Refresh the employee list
                fetchEmployees();
                showSuccess("Employee deleted successfully");
            } catch (err: any) {
                console.error('Error deleting employee:', err);
                setError(err.response?.data?.message || "Failed to delete employee");
            } finally {
                setLoading(false);
            }
        }
    };

    // Driver handlers
    const handleDriverInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        // Handle numeric fields
        if (name === 'drivesCount' || name === 'capacity') {
            setNewDriver({ ...newDriver, [name]: parseInt(value) || 0 });
        } else {
            setNewDriver({ ...newDriver, [name]: value });
        }
    };

    const handleAddDriver = async () => {
        setLoading(true);
        setError(null);

        try {
            if (isEditMode && editId) {
                // Update existing driver
                // First, update or create user
                const userData = {
                    name: newDriver.name,
                    email: newDriver.email,
                    contact: newDriver.contact,
                    gender: newDriver.gender
                };

                // Only include password if it's provided (for updates)
                if (newDriver.password) {
                    Object.assign(userData, { password: newDriver.password });
                }

                // Update user data
                await authAxios().put(`/users/${editId}`, userData);

                // Update driver-specific data
                const driverData = {
                    vehicleLicensePlate: newDriver.vehicleLicensePlate,
                    drivesCount: newDriver.drivesCount,
                    capacity: newDriver.capacity
                };

                await authAxios().put(`/drivers/${editId}`, driverData);

                showSuccess("Driver updated successfully");
            } else {
                // Create new user first
                const userResponse = await authAxios().post('/users', {
                    name: newDriver.name,
                    email: newDriver.email,
                    password: newDriver.password,
                    contact: newDriver.contact,
                    gender: newDriver.gender,
                    role: UserRole.DRIVER
                });

                const userId = userResponse.data.userId;

                // Then create driver record
                await authAxios().post('/drivers', {
                    userId: userId,
                    vehicleLicensePlate: newDriver.vehicleLicensePlate,
                    drivesCount: newDriver.drivesCount,
                    capacity: newDriver.capacity
                });

                showSuccess("Driver added successfully");
            }

            // Refresh the driver list
            fetchDrivers();

            // Reset form and state
            setIsEditMode(false);
            setEditId(null);
            setNewDriver({
                id: "",
                name: "",
                email: "",
                password: "",
                contact: "",
                gender: "",
                vehicleLicensePlate: "",
                drivesCount: 0,
                capacity: 4
            });
        } catch (err: any) {
            console.error('Error saving driver:', err);
            setError(err.response?.data?.message || "Failed to save driver");
        } finally {
            setLoading(false);
        }
    };

    const handleEditDriver = (driver: DriverData) => {
        setNewDriver({ ...driver });
        setIsEditMode(true);
        setEditId(driver.id);
        setActiveTab('drivers');
    };

    const handleDeleteDriver = async (id: string) => {
        if (confirm('Are you sure you want to delete this driver?')) {
            setLoading(true);
            setError(null);

            try {
                // Delete the driver record
                await authAxios().delete(`/drivers/${id}`);

                // Optionally delete the user record as well (depends on your backend implementation)
                await authAxios().delete(`/users/${id}`);

                // Refresh the driver list
                fetchDrivers();
                showSuccess("Driver deleted successfully");
            } catch (err: any) {
                console.error('Error deleting driver:', err);
                setError(err.response?.data?.message || "Failed to delete driver");
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className={`flex flex-col min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} transition-colors duration-300`}>
            <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

            <header className="bg-blue-600 text-white py-6 shadow-md mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold">User Management</h1>
                    <p className="mt-2 text-green-100">Manage employees and drivers in your transportation system</p>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 w-full">
                {/* Status messages */}
                {loading && (
                    <div className="mb-4 p-4 bg-blue-100 text-blue-700 rounded-lg shadow flex items-center">
                        <div className="animate-spin mr-3">
                            <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                        <span className="font-medium">Processing your request...</span>
                    </div>
                )}

                {error && (
                    <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg shadow flex items-center">
                        <AlertCircle className="mr-3" />
                        <span className="font-medium">{error}</span>
                    </div>
                )}

                {successMessage && (
                    <div className="mb-4 p-4 bg-green-100 text-green-700 rounded-lg shadow flex items-center">
                        <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path>
                        </svg>
                        <span className="font-medium">{successMessage}</span>
                    </div>
                )}

                {/* Tabs for switching between employees and drivers */}
                <div className="flex mb-6 border-b">
                    <button
                        className={`flex items-center mr-8 py-3 px-1 border-b-2 font-medium ${activeTab === 'employees'
                            ? `border-blue-500 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`
                            : `border-transparent ${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`} transition-colors duration-200`}
                        onClick={() => setActiveTab('employees')}
                    >
                        <Users className="mr-2" size={20} />
                        <span className="text-base">Employees</span>
                    </button>
                    <button
                        className={`flex items-center py-3 px-1 border-b-2 font-medium ${activeTab === 'drivers'
                            ? `border-blue-500 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`
                            : `border-transparent ${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`} transition-colors duration-200`}
                        onClick={() => setActiveTab('drivers')}
                    >
                        <Car className="mr-2" size={20} />
                        <span className="text-base">Drivers</span>
                    </button>
                </div>

                {/* Employee Management */}
                {activeTab === 'employees' && (
                    <div>
                        <div className={`mb-8 p-6 rounded-lg shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                            <h2 className="text-xl font-bold mb-4 flex items-center">
                                {isEditMode ? (
                                    <><Edit size={18} className="mr-2 text-blue-500" /> Edit Employee</>
                                ) : (
                                    <><Users size={18} className="mr-2 text-blue-500" /> Add New Employee</>
                                )}
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={newEmployee.name}
                                        onChange={handleEmployeeInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={newEmployee.email}
                                        onChange={handleEmployeeInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={newEmployee.password}
                                        onChange={handleEmployeeInputChange}
                                        placeholder={isEditMode ? "Leave empty to keep current password" : ""}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required={!isEditMode}
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Contact Number
                                    </label>
                                    <input
                                        type="tel"
                                        name="contact"
                                        value={newEmployee.contact || ''}
                                        onChange={handleEmployeeInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Gender
                                    </label>
                                    <select
                                        name="gender"
                                        value={newEmployee.gender || ''}
                                        onChange={handleEmployeeInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="M">Male</option>
                                        <option value="F">Female</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Pickup Location
                                    </label>
                                    <input
                                        type="text"
                                        name="pickupLocation"
                                        value={newEmployee.pickupLocation}
                                        onChange={handleEmployeeInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Drop Location
                                    </label>
                                    <input
                                        type="text"
                                        name="dropLocation"
                                        value={newEmployee.dropLocation}
                                        onChange={handleEmployeeInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Shift Start Time
                                    </label>
                                    <input
                                        type="time"
                                        name="shiftStartTime"
                                        value={newEmployee.shiftStartTime}
                                        onChange={handleEmployeeInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Shift End Time
                                    </label>
                                    <input
                                        type="time"
                                        name="shiftEndTime"
                                        value={newEmployee.shiftEndTime}
                                        onChange={handleEmployeeInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end">
                                {isEditMode && (
                                    <button
                                        onClick={() => {
                                            setIsEditMode(false);
                                            setEditId(null);
                                            setNewEmployee({
                                                id: "",
                                                name: "",
                                                email: "",
                                                password: "",
                                                contact: "",
                                                gender: "",
                                                pickupLocation: "",
                                                dropLocation: "",
                                                shiftStartTime: "",
                                                shiftEndTime: ""
                                            });
                                        }}
                                        className={`mr-3 px-4 py-2 border rounded-md transition-colors duration-200 ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600'
                                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100'}`}
                                    >
                                        Cancel
                                    </button>
                                )}
                                <button
                                    onClick={handleAddEmployee}
                                    className={`px-5 py-2 rounded-md transition-colors duration-200 ${isDarkMode
                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                        : 'bg-blue-600 text-white hover:bg-blue-700'} flex items-center`}
                                >
                                    {isEditMode ? (
                                        <>
                                            <Edit size={16} className="mr-2" />
                                            Update Employee
                                        </>
                                    ) : (
                                        <>
                                            <Users size={16} className="mr-2" />
                                            Add Employee
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className={`rounded-lg overflow-hidden shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className={isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}>
                                    <tr>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Name</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Email</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Contact</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Shift</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Pickup</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Dropoff</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody className={`${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} divide-y`}>
                                    {employees.length > 0 ? (
                                        employees.map((employee) => (
                                            <tr key={employee.id}>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{employee.name}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{employee.email}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{employee.contact || 'N/A'}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                                                    {employee.shiftStartTime} - {employee.shiftEndTime}
                                                </td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{employee.pickupLocation}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{employee.dropLocation}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <button
                                                        onClick={() => handleEditEmployee(employee)}
                                                        className={`text-blue-500 hover:text-blue-700 mr-3`}
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteEmployee(employee.id)}
                                                        className={`text-red-500 hover:text-red-700`}
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className={`px-6 py-4 text-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                No employees found. Add an employee above.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Driver Management */}
                {activeTab === 'drivers' && (
                    <div>
                        <div className={`mb-8 p-6 rounded-lg shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                            <h2 className="text-xl font-bold mb-4 flex items-center">
                                {isEditMode ? (
                                    <><Edit size={18} className="mr-2 text-blue-500" /> Edit Driver</>
                                ) : (
                                    <><Car size={18} className="mr-2 text-blue-500" /> Add New Driver</>
                                )}
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={newDriver.name}
                                        onChange={handleDriverInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={newDriver.email}
                                        onChange={handleDriverInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={newDriver.password}
                                        onChange={handleDriverInputChange}
                                        placeholder={isEditMode ? "Leave empty to keep current password" : ""}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required={!isEditMode}
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Contact Number
                                    </label>
                                    <input
                                        type="tel"
                                        name="contact"
                                        value={newDriver.contact || ''}
                                        onChange={handleDriverInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Gender
                                    </label>
                                    <select
                                        name="gender"
                                        value={newDriver.gender || ''}
                                        onChange={handleDriverInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="M">Male</option>
                                        <option value="F">Female</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Vehicle License Plate
                                    </label>
                                    <input
                                        type="text"
                                        name="vehicleLicensePlate"
                                        value={newDriver.vehicleLicensePlate}
                                        onChange={handleDriverInputChange}
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Vehicle Capacity
                                    </label>
                                    <input
                                        type="number"
                                        name="capacity"
                                        value={newDriver.capacity}
                                        onChange={handleDriverInputChange}
                                        min="1"
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                                        Drives Count
                                    </label>
                                    <input
                                        type="number"
                                        name="drivesCount"
                                        value={newDriver.drivesCount}
                                        onChange={handleDriverInputChange}
                                        min="0"
                                        className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500'
                                            : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-500'
                                            }`}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end">
                                {isEditMode && (
                                    <button
                                        onClick={() => {
                                            setIsEditMode(false);
                                            setEditId(null);
                                            setNewDriver({
                                                id: "",
                                                name: "",
                                                email: "",
                                                password: "",
                                                contact: "",
                                                gender: "",
                                                vehicleLicensePlate: "",
                                                drivesCount: 0,
                                                capacity: 4
                                            });
                                        }}
                                        className={`mr-3 px-4 py-2 border rounded-md transition-colors duration-200 ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600'
                                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100'}`}
                                    >
                                        Cancel
                                    </button>
                                )}
                                <button
                                    onClick={handleAddDriver}
                                    className={`px-5 py-2 rounded-md transition-colors duration-200 ${isDarkMode
                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                        : 'bg-blue-600 text-white hover:bg-blue-700'} flex items-center`}
                                >
                                    {isEditMode ? (
                                        <>
                                            <Edit size={16} className="mr-2" />
                                            Update Driver
                                        </>
                                    ) : (
                                        <>
                                            <Car size={16} className="mr-2" />
                                            Add Driver
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className={`rounded-lg overflow-hidden shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className={isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}>
                                    <tr>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Name</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Email</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Contact</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>License Plate</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Capacity</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Drives</th>
                                        <th scope="col" className={`px-6 py-3 text-left text-xs font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-500'} uppercase tracking-wider`}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody className={`${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} divide-y`}>
                                    {drivers.length > 0 ? (
                                        drivers.map((driver) => (
                                            <tr key={driver.id}>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{driver.name}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{driver.email}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{driver.contact || 'N/A'}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{driver.vehicleLicensePlate}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{driver.capacity} passengers</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{driver.drivesCount}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <button
                                                        onClick={() => handleEditDriver(driver)}
                                                        className={`text-blue-500 hover:text-blue-700 mr-3`}
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteDriver(driver.id)}
                                                        className={`text-red-500 hover:text-red-700`}
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className={`px-6 py-4 text-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                No drivers found. Add a driver above.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageEmployees;
