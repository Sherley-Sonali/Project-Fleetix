'use client';

import React, { useState, useEffect, useRef } from 'react';
import { User, Mail, Phone, MapPin, Clock, Settings, Shield, Edit, Save, X, Briefcase, Car, Calendar, UserCog, Navigation, Search, LogOut } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useRouter } from 'next/navigation';
import axios from 'axios';
// Add these imports at the top
import { Truck, AlertCircle } from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamically import LeafletMap to avoid SSR issues
const LeafletMap = dynamic(
  () => import('@/components/LeafletMap'), 
  { ssr: false }
);

// Define types
type UserType = 'admin' | 'employee' | 'driver';

// Add these types near your other type definitions
type EmployeeRoute = {
    routeId: string;
    source: string;
    destination: string;
    startTime: Date;
    endTime: Date;
    date: Date;
    totalDistance: number;
    estimatedTime: number;
  };
  
  type MapPoint = {
    lat: number;
    lon: number;
    display_name: string;
  };
  
  type RouteGeometry = {
    type: string;
    coordinates: [number, number][];
  };

// Define backend user role enum to match backend
enum UserRole {
    ADMIN = "admin",
    EMPLOYEE = "employee",
    DRIVER = "driver"
}

// Location suggestion interface
interface LocationSuggestion {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

// User data interfaces
interface CommonUserFields {
    id: string;
    name: string;
    email: string;
    password: string;
    gender?: 'M' | 'F';
    contact?: string;
    profileImage?: string;
    joinDate?: string;
    role?: UserRole;
}

interface AdminData extends CommonUserFields {
    userType: 'admin';
    adminRank: string;
}

interface EmployeeData extends CommonUserFields {
    userType: 'employee';
    pickupLocation: string;
    dropLocation: string;
    shiftStartTime: string;
    shiftEndTime: string;
}

interface DriverData extends CommonUserFields {
    userType: 'driver';
    vehicleLicensePlate: string;
    drivesCount: number;
    capacity: number;
}



type UserData = AdminData | EmployeeData | DriverData;

export default function ProfilePage() {
    const router = useRouter();
    const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [userData, setUserData] = useState<UserData | null>(null);
    const [formData, setFormData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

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

// Add these state variables near your other state declarations
const [showRoutes, setShowRoutes] = useState<boolean>(false);
const [employeeRoutes, setEmployeeRoutes] = useState<EmployeeRoute[]>([]);
const [selectedRoute, setSelectedRoute] = useState<string>('');
const [routeLoading, setRouteLoading] = useState<boolean>(false);
const [routeError, setRouteError] = useState<string>('');
const [pickupPoint, setPickupPoint] = useState<MapPoint | null>(null);
const [dropoffPoint, setDropoffPoint] = useState<MapPoint | null>(null);
const [routeGeometry, setRouteGeometry] = useState<RouteGeometry | null>(null);
const routeColor = '#10B981'; // Green color for route
const [driverRoutes, setDriverRoutes] = useState<EmployeeRoute[]>([]);

    // API base URL from environment variable
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

    // const fetchDriverRoutes = async (driverId: string) => {
    //     try {
    //       setRouteLoading(true);
    //       setRouteError('');
    //       const response = await authAxios().get(`/drivers/${driverId}/routes`);
    //       setDriverRoutes(response.data);
    //     } catch (error: any) {
    //       console.error('Error fetching driver routes:', error);
    //       setRouteError(error.message || 'Failed to fetch driver routes');
    //     } finally {
    //       setRouteLoading(false);
    //     }
    //   };
      const fetchDriverRoutes = async (driverId: string) => {
        try {
            setRouteLoading(true);
            setRouteError('');
            const response = await authAxios().get(`/drivers/${driverId}/routes`);
            
            // Transform the routes with proper date handling
            const routesWithDates = response.data.map(route => ({
                ...route,
                // Convert string dates to Date objects with fallbacks
                startTime: route.startTime ? new Date(route.startTime) : new Date(),
                endTime: route.endTime ? new Date(route.endTime) : new Date(),
                date: route.date ? new Date(route.date) : new Date(),
                // Add fallback values if needed
                totalDistance: route.totalDistance || 0,
                estimatedTime: route.estimatedTime || 0
            }));
            
            console.log('Processed routes:', routesWithDates);
            setDriverRoutes(routesWithDates);
        } catch (error: any) {
            console.error('Error fetching driver routes:', error);
            setRouteError(error.message || 'Failed to fetch driver routes');
        } finally {
            setRouteLoading(false);
        }
    };

// Add these functions inside your ProfilePage component
// const fetchEmployeeRoutes = async (userId: string) => {
//     try {
//       setRouteLoading(true);
//       setRouteError('');
//       const response = await authAxios().get(`/employees/${userId}/routes`);
//       setEmployeeRoutes(response.data);
//     } catch (error: any) {
//       console.error('Error fetching employee routes:', error);
//       setRouteError(error.message || 'Failed to fetch routes');
//     } finally {
//       setRouteLoading(false);
//     }
//   };
  const fetchEmployeeRoutes = async (userId: string) => {
    try {
        setRouteLoading(true);
        setRouteError('');
        const response = await authAxios().get(`/employees/${userId}/routes`);
        
        // Transform the routes with proper date handling
        const routesWithDates = response.data.map(route => ({
            ...route,
            // Convert string dates to Date objects with fallbacks
            startTime: route.startTime ? new Date(route.startTime) : new Date(),
            endTime: route.endTime ? new Date(route.endTime) : new Date(),
            date: route.date ? new Date(route.date) : new Date(),
            // Add fallback values if needed
            totalDistance: route.totalDistance || 0,
            estimatedTime: route.estimatedTime || 0
        }));
        
        console.log('Processed employee routes:', routesWithDates);
        setEmployeeRoutes(routesWithDates);
    } catch (error: any) {
        console.error('Error fetching employee routes:', error);
        setRouteError(error.message || 'Failed to fetch routes');
    } finally {
        setRouteLoading(false);
    }
};
  const geocodeAddress = async (address: string) => {
    const encodedAddress = encodeURIComponent(address);
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&limit=1`;
  
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'RoutingDemo/1.0',
        'Accept-Language': 'en',
      },
    });
  
    const data = await response.json();
    if (!data || data.length === 0) {
      throw new Error(`Could not geocode address: ${address}`);
    }
  
    return {
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon),
      display_name: data[0].display_name,
    };
  };
  
  const calculateRoute = async () => {
    if (!selectedRoute || !userData) {
      setRouteError('Please select a route');
      return;
    }
  
    try {
      setRouteLoading(true);
      setRouteError('');
      
      // Clear previous map data
      setPickupPoint(null);
      setDropoffPoint(null);
      setRouteGeometry(null);
  
      // Find the selected route
      // Find the selected route in the appropriate array based on user type
      const routes = userData.userType === 'employee' ? employeeRoutes : driverRoutes;
      const route = routes.find(r => r.routeId === selectedRoute);
      
      if (!route) {
        throw new Error('Selected route not found');
      }
  
      // Geocode pickup and dropoff locations
      const pickupGeocode = await geocodeAddress(route.source);
      const dropoffGeocode = await geocodeAddress(route.destination);
  
      // Get route from OSRM
      const profile = 'driving';
      const coordinates = `${pickupGeocode.lon},${pickupGeocode.lat};${dropoffGeocode.lon},${dropoffGeocode.lat}`;
      const osrmRouteUrl = `https://router.project-osrm.org/route/v1/${profile}/${coordinates}?overview=full&geometries=geojson`;
      
      const routeResponse = await fetch(osrmRouteUrl);
      const routeData = await routeResponse.json();
  
      if (routeData.code !== 'Ok' || !routeData.routes || routeData.routes.length === 0) {
        throw new Error('Could not calculate route');
      }
  
      // Set map data
      setPickupPoint(pickupGeocode);
      setDropoffPoint(dropoffGeocode);
      setRouteGeometry(routeData.routes[0].geometry);
  
    } catch (error: any) {
      console.error('Error calculating route:', error);
      setRouteError(error.message || 'Error calculating route');
    } finally {
      setRouteLoading(false);
    }
  };
  
  const toggleRoutesView = () => {
    setShowRoutes(!showRoutes);
    if (!showRoutes && userData) {
        if (userData.userType === 'employee' && employeeRoutes.length === 0) {
            fetchEmployeeRoutes(userData.id);
        } else if (userData.userType === 'driver' && driverRoutes.length === 0) {
            fetchDriverRoutes(userData.id);
        }
    }
};

// Add this component inside your ProfilePage component
const renderRouteVisualization = () => {
    if (!showRoutes || (userData?.userType !== 'employee' && userData?.userType !== 'driver')) return null;
    const routes = userData.userType === 'employee' ? employeeRoutes : driverRoutes;
    return (
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-md transition-colors duration-300`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
              <Navigation className="inline-block mr-2 text-green-500" />
              {userData.userType === 'employee' ? 'My Routes' : 'Assigned Routes'}
            </h3>
            <button
              onClick={toggleRoutesView}
              className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              <X size={20} />
            </button>
          </div>
    
          {routeLoading && !routes.length ? (
            <div className="flex justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
            </div>
          ) : routes.length === 0 ? (
            <p className={`text-center py-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              No routes found
            </p>
          ) : (
            <>
              <div className="mb-6">
                <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
                  Select Route to Visualize
                </label>
                <select
                  value={selectedRoute}
                  onChange={(e) => setSelectedRoute(e.target.value)}
                  className={`w-full p-3 border ${isDarkMode ? 'border-gray-700 bg-gray-700 text-white' : 'border-gray-300 bg-white text-gray-900'} rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-300`}
                >
                  <option value="">-- Select a route --</option>
                  {routes.map((route) => (
                    <option key={route.routeId} value={route.routeId}>
                      {new Date(route.date).toLocaleDateString()} - {route.source} to {route.destination}
                    </option>
                  ))}
                </select>
    
                <button
                  onClick={calculateRoute}
                  disabled={routeLoading || !selectedRoute}
                  className={`mt-4 w-full px-4 py-2 ${isDarkMode ? 'bg-green-600 hover:bg-green-500' : 'bg-green-500 hover:bg-green-600'} text-white rounded-md transition-all duration-300 ${(!selectedRoute || routeLoading) ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {routeLoading ? 'Calculating...' : 'Visualize Route'}
                </button>
              </div>
  
            {routeError && (
              <div className="mb-6 p-3 bg-red-100 border border-red-200 text-red-700 rounded-md flex items-start gap-2">
                <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                <span>{routeError}</span>
              </div>
            )}
  
            {/* Map visualization */}
<div className="w-full rounded-xl overflow-hidden border dark:border-gray-700" style={{ height: '400px' }}>
  <LeafletMap
    pickup={pickupPoint}
    dropoff={dropoffPoint}
    routeGeometry={routeGeometry}
    routeColor={routeColor}
  />
</div>
  
            {/* Route details */}
            {pickupPoint && dropoffPoint && (
              <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <h4 className={`font-semibold mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Route Details
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="bg-blue-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-xs">P</div>
                    <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      {pickupPoint.display_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="bg-green-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-xs">D</div>
                    <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      {dropoffPoint.display_name}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

    // Get token from local storage
    const getToken = () => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('token');
        }
        return null;
    };

    // Get the current user ID from token or localStorage
    const getCurrentUserId = (): string | null => {
        if (typeof window !== 'undefined') {
            const user = localStorage.getItem('user');
            if (user) {
                try {
                    const userData = JSON.parse(user);
                    return userData.id;
                } catch (e) {
                    console.error('Error parsing user data from localStorage', e);
                }
            }
        }
        return null;
    };

    // Get the current user role from localStorage
    const getCurrentUserRole = (): UserRole | null => {
        if (typeof window !== 'undefined') {
            const user = localStorage.getItem('user');
            if (user) {
                try {
                    const userData = JSON.parse(user);
                    return userData.role;
                } catch (e) {
                    console.error('Error parsing user data from localStorage', e);
                }
            }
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

        // Test server connectivity first
        testServerConnectivity().then(() => {
            // Only fetch user data if server is responsive
            fetchUserData();
        });
    }, []);

    // Test the server connectivity
    const testServerConnectivity = async () => {
        try {
            console.log("Testing server connectivity at:", API_URL);
            // Try simple endpoints to check if server is responding
            await axios.get(`${API_URL}/`, { timeout: 3000 });
            console.log("Server is responding to basic requests");
            return true;
        } catch (err) {
            console.error("Server connectivity test failed:", err);
            setError("Cannot connect to server. Please check your network and server status.");
            return false;
        }
    };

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

    // Show success message with auto-dismiss
    const showSuccess = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => {
            setSuccessMessage(null);
        }, 5000); // Hide after 5 seconds
    };

    // Fetch user data from backend
    const fetchUserData = async () => {
        setLoading(true);
        setError(null);

        try {
            const userId = getCurrentUserId();
            const userRole = getCurrentUserRole();

            if (!userId) {
                router.push('/authentication/login');
            }

            // Log API URL and routes we're attempting to access
            console.log("API URL:", API_URL);
            console.log("Attempting to fetch user data for ID:", userId);
            console.log("User role:", userRole);

            // Try different endpoint patterns
            let userInfo;
            try {
                // First attempt with /users/:id
                console.log("Attempting to fetch from /users/:id");
                const userResponse = await authAxios().get(`/users/${userId}`);
                userInfo = userResponse.data;
                console.log("Success with /users/:id");
            } catch (primaryError) {
                console.error("Error with /users/:id:", primaryError);

                // Fallback to /auth/users/:id
                console.log("Falling back to /auth/users/:id");
                try {
                    const authUserResponse = await authAxios().get(`/auth/users/${userId}`);
                    userInfo = authUserResponse.data;
                    console.log("Success with /auth/users/:id");
                } catch (fallbackError) {
                    console.error("Error with /auth/users/:id:", fallbackError);
                    // If both fail, throw the primary error
                    throw primaryError;
                }
            }

            console.log("User data fetched:", userInfo);

            // Format data based on user role
            let profileData: UserData;

            if (userRole === UserRole.ADMIN) {
                // Fetch admin-specific data if needed
                profileData = {
                    id: userInfo.id,
                    name: userInfo.name,
                    email: userInfo.email,
                    gender: userInfo.gender,
                    contact: userInfo.contact,
                    password: "",
                    role: userInfo.role,
                    userType: 'admin',
                    adminRank: "System Administrator", // Default value
                    profileImage: "https://randomuser.me/api/portraits/men/32.jpg", // Default avatar
                    joinDate: new Date(userInfo.createdAt || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
                } as AdminData;
            }
            else if (userRole === UserRole.EMPLOYEE) {
                // Fetch employee-specific data
                let employeeInfo;
                try {
                    const employeeResponse = await authAxios().get(`/employees/${userId}`);
                    employeeInfo = employeeResponse.data;
                    console.log("Employee data fetched:", employeeInfo);
                } catch (empError) {
                    console.error("Error fetching employee data:", empError);
                    employeeInfo = {}; // Default to empty object if fetch fails
                }

                profileData = {
                    id: userInfo.id,
                    name: userInfo.name,
                    email: userInfo.email,
                    gender: userInfo.gender,
                    contact: userInfo.contact,
                    password: "",
                    role: userInfo.role,
                    userType: 'employee',
                    profileImage: "https://randomuser.me/api/portraits/men/32.jpg", // Default avatar
                    joinDate: new Date(userInfo.createdAt || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }),
                    // Employee specific fields
                    pickupLocation: employeeInfo?.pickupLocation || "",
                    dropLocation: employeeInfo?.dropLocation || "",
                    shiftStartTime: employeeInfo?.shiftStartTime ?
                        new Date(employeeInfo.shiftStartTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) :
                        "",
                    shiftEndTime: employeeInfo?.shiftEndTime ?
                        new Date(employeeInfo.shiftEndTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) :
                        ""
                } as EmployeeData;
            }
            else if (userRole === UserRole.DRIVER) {
                // Fetch driver-specific data
                let driverInfo;
                try {
                    const driverResponse = await authAxios().get(`/drivers/${userId}`);
                    driverInfo = driverResponse.data;
                    console.log("Driver data fetched:", driverInfo);
                } catch (driverError) {
                    console.error("Error fetching driver data:", driverError);
                    driverInfo = {}; // Default to empty object if fetch fails
                }

                profileData = {
                    id: userInfo.id,
                    name: userInfo.name,
                    email: userInfo.email,
                    gender: userInfo.gender,
                    contact: userInfo.contact,
                    password: "",
                    role: userInfo.role,
                    userType: 'driver',
                    profileImage: "https://randomuser.me/api/portraits/lego/5.jpg", // Default avatar
                    joinDate: new Date(userInfo.createdAt || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }),
                    // Driver specific fields
                    vehicleLicensePlate: driverInfo?.vehicleLicensePlate || "",
                    drivesCount: driverInfo?.drivesCount || 0,
                    capacity: driverInfo?.capacity || 4
                } as DriverData;
            }
            else {
                throw new Error("Unknown user role");
            }

            setUserData(profileData);
            setFormData(profileData);

        } catch (err: any) {
            console.error('Error fetching user data:', err);
            // Detailed error logging
            if (err.response) {
                // The request was made and the server responded with a status code
                console.error("Error response data:", err.response.data);
                console.error("Error response status:", err.response.status);
                console.error("Error response headers:", err.response.headers);
                setError(`Failed to fetch user data: ${err.response.status} ${err.response?.data?.message || ''}`);
            } else if (err.request) {
                // The request was made but no response was received
                console.error("Error request:", err.request);
                setError("Failed to fetch user data: No response received from server. Check network connection or server status.");
            } else {
                // Something happened in setting up the request
                console.error("Error message:", err.message);
                setError(`Failed to fetch user data: ${err.message}`);
            }

            // // Log available API routes if possible
            // try {
            //     const routesResponse = await axios.get(`${API_URL}/api-routes`);
            //     console.log("Available API routes:", routesResponse.data);
            // } catch (routesError) {
            //     console.error("Could not fetch API routes:", routesError);
            // }
        } finally {
            setLoading(false);
        }
    };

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
            handleSaveChanges();
        } else {
            // If entering edit mode, initialize form data with current user data
            setFormData({ ...userData });
        }
        setEditMode(!editMode);
    };

    const handleSaveChanges = async () => {
        if (!formData || !userData) return;

        setLoading(true);
        setError(null);

        try {
            const userId = formData.id;

            // Update basic user info
            const userUpdateData = {
                name: formData.name,
                email: formData.email,
                contact: formData.contact,
                gender: formData.gender
            };

            await authAxios().put(`/users/${userId}`, userUpdateData);

            // Update role-specific data
            if (formData.userType === 'employee' && userData.userType === 'employee') {
                // Format the time values properly for the database
                const shiftStartTime = (formData as EmployeeData).shiftStartTime || null;
                const shiftEndTime = (formData as EmployeeData).shiftEndTime || null;

                // Convert time string to ISO format date if exists
                let formattedStartTime = null;
                let formattedEndTime = null;

                if (shiftStartTime && shiftStartTime.trim() !== '') {
                    // Create a date object and set the time
                    const [hours, minutes] = shiftStartTime.split(':').map(Number);
                    const date = new Date();
                    date.setHours(hours, minutes, 0, 0);
                    formattedStartTime = date.toISOString();
                }

                if (shiftEndTime && shiftEndTime.trim() !== '') {
                    // Create a date object and set the time
                    const [hours, minutes] = shiftEndTime.split(':').map(Number);
                    const date = new Date();
                    date.setHours(hours, minutes, 0, 0);
                    formattedEndTime = date.toISOString();
                }

                const employeeData = {
                    userId: userId,
                    pickupLocation: (formData as EmployeeData).pickupLocation,
                    dropLocation: (formData as EmployeeData).dropLocation,
                    shiftStartTime: formattedStartTime,
                    shiftEndTime: formattedEndTime
                };

                console.log("Employee data to send:", employeeData);

                try {
                    const response = await authAxios().put(`/employees/${userId}`, employeeData);
                    console.log("Successfully updated employee record");
                } catch (updateError: any) {
                    if (updateError.response?.status === 404) {
                        console.log("Employee doesn't exist, creating new record");
                        await authAxios().post('/employees', employeeData);
                    } else {
                        console.error("Error updating employee:", updateError);
                        throw new Error(`Failed to update employee: ${updateError.response?.data?.message || updateError.message}`);
                    }
                }
            }
            else if (formData.userType === 'driver' && userData.userType === 'driver') {
                const driverData = {
                    vehicleLicensePlate: (formData as DriverData).vehicleLicensePlate,
                    capacity: (formData as DriverData).capacity
                };

                try {
                    // First check if driver record exists
                    const checkResponse = await authAxios().get(`/drivers/${userId}`);

                    if (checkResponse.data) {
                        // If driver exists, update it
                        await authAxios().put(`/drivers/${userId}`, driverData);
                    } else {
                        throw new Error("Driver record not found");
                    }
                } catch (driverError: any) {
                    // If 404, driver doesn't exist yet, so create it
                    if (driverError.response && driverError.response.status === 404) {
                        console.log("Creating new driver record");
                        try {
                            await authAxios().post('/drivers', {
                                ...driverData,
                                userId: userId
                            });
                        } catch (createError: any) {
                            console.error("Error creating driver:", createError);
                            throw new Error(`Failed to create driver record: ${createError.response?.data?.message || createError.message}`);
                        }
                    } else {
                        // Some other error occurred
                        console.error("Error updating driver:", driverError);
                        throw new Error(`Failed to update driver record: ${driverError.response?.data?.message || driverError.message}`);
                    }
                }
            }

            // Update local state
            setUserData({ ...formData });
            showSuccess("Profile updated successfully");
            setEditMode(false);

        } catch (err: any) {
            console.error('Error updating profile:', err);
            if (err.response) {
                setError(`Failed to update profile: ${err.response.status} ${err.response?.data?.message || ''}`);
            } else if (err.request) {
                setError("Failed to update profile: No response received from server");
            } else {
                setError(`Failed to update profile: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        if (!formData) return;

        const { name, value, type } = e.target as HTMLInputElement;

        if (name.includes('.')) {
            // Handle nested objects
            const [parent, child] = name.split('.');
            setFormData(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    [parent]: {
                        ...(prev as any)[parent],
                        [child]: value
                    }
                };
            });
        } else {
            // Handle top-level fields
            setFormData(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    [name]: type === 'number' ? Number(value) : value
                };
            });
        }
    };

    const cancelEdit = () => {
        setEditMode(false);
        setFormData(userData);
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
        if (!formData) return;

        if (selectedLocation && formData.userType === 'employee') {
            const lat = parseFloat(selectedLocation.lat);
            const lon = parseFloat(selectedLocation.lon);
            const coordString = `(${lat.toFixed(4)}, ${lon.toFixed(4)})`; // Format: (40.7128, -74.0060)

            if (locationType === 'pickup') {
                setFormData(prev => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        pickupLocation: coordString
                    } as EmployeeData;
                });
            } else {
                setFormData(prev => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        dropLocation: coordString
                    } as EmployeeData;
                });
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

    if (loading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-500 mx-auto mb-4"></div>
                    <p className="text-xl">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
                <div className="text-center max-w-md p-6 rounded-lg shadow-lg bg-red-50 dark:bg-red-900">
                    <div className="text-red-600 dark:text-red-200 text-5xl mb-4">⚠️</div>
                    <h2 className="text-2xl font-bold text-red-700 dark:text-red-300 mb-2">Error Loading Profile</h2>
                    <p className="text-red-600 dark:text-red-200 mb-4">{error}</p>
                    <button
                        onClick={() => router.push('/')}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                    >
                        Return to Home
                    </button>
                </div>
            </div>
        );
    }

    if (!userData) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
                <div className="text-center max-w-md p-6 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold mb-2">No Profile Data</h2>
                    <p className="mb-4">We couldn't find your profile information. Please log in again.</p>
                    <button
                        onClick={() => router.push('/login')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                        Login
                    </button>
                </div>
            </div>
        );
    }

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
                                        value={(formData as AdminData)?.adminRank || ''}
                                        onChange={handleInputChange}
                                        className={`w-full p-2 text-sm rounded border ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white'
                                            : 'bg-white border-gray-300 text-gray-900'
                                            } transition-colors duration-300`}
                                    />
                                ) : (
                                    <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        {(userData as AdminData).adminRank}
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
                                {editMode && formData ? (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={(formData as EmployeeData).pickupLocation || ''}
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
                                        {(userData as EmployeeData).pickupLocation || 'Not set'}
                                    </p>
                                )}
                            </div>

                            <div>
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Preferred Dropoff Location</p>
                                {editMode && formData ? (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={(formData as EmployeeData).dropLocation || ''}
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
                                        {(userData as EmployeeData).dropLocation || 'Not set'}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Shift Start</p>
                                    {editMode && formData ? (
                                        <input
                                            type="time"
                                            name="shiftStartTime"
                                            value={(formData as EmployeeData).shiftStartTime || ''}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {(userData as EmployeeData).shiftStartTime || 'Not set'}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Shift End</p>
                                    {editMode && formData ? (
                                        <input
                                            type="time"
                                            name="shiftEndTime"
                                            value={(formData as EmployeeData).shiftEndTime || ''}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {(userData as EmployeeData).shiftEndTime || 'Not set'}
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
                                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Vehicle License Plate</p>
                                {editMode && formData ? (
                                    <input
                                        type="text"
                                        name="vehicleLicensePlate"
                                        value={(formData as DriverData).vehicleLicensePlate || ''}
                                        onChange={handleInputChange}
                                        className={`w-full p-2 text-sm rounded border ${isDarkMode
                                            ? 'bg-gray-700 border-gray-600 text-white'
                                            : 'bg-white border-gray-300 text-gray-900'
                                            } transition-colors duration-300`}
                                    />
                                ) : (
                                    <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        {(userData as DriverData).vehicleLicensePlate || 'Not set'}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Vehicle Capacity</p>
                                    {editMode && formData ? (
                                        <input
                                            type="number"
                                            name="capacity"
                                            value={(formData as DriverData).capacity || 0}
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
                                            {(userData as DriverData).capacity || 0} passengers
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Completed Drives</p>
                                    <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                        {(userData as DriverData).drivesCount || 0}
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
                        <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"></path>
                        </svg>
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

                {/* Hero section */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
                    <div className="text-center">
                        <h1 className={`mt-8 text-6xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'} sm:text-5xl lg:text-7xl transition-colors duration-300`}>
                            Hey! <span className="text-green-500">{userData.name.split(' ')[0]}</span>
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
                                    src={userData.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=0D8ABC&color=fff`}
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
                                Member since {userData.joinDate || 'N/A'}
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
                                    {editMode && formData ? (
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
                                    {editMode && formData ? (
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
                                    {editMode && formData ? (
                                        <input
                                            type="tel"
                                            name="contact"
                                            value={formData.contact || ''}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 mt-1 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        />
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {userData.contact || 'Not set'}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-start">
                                <User className={`flex-shrink-0 mr-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>Gender</p>
                                    {editMode && formData ? (
                                        <select
                                            name="gender"
                                            value={formData.gender || ''}
                                            onChange={handleInputChange}
                                            className={`w-full p-2 mt-1 text-sm rounded border ${isDarkMode
                                                ? 'bg-gray-700 border-gray-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                } transition-colors duration-300`}
                                        >
                                            <option value="">Select Gender</option>
                                            <option value="M">Male</option>
                                            <option value="F">Female</option>
                                        </select>
                                    ) : (
                                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                                            {userData.gender === 'M' ? 'Male' : userData.gender === 'F' ? 'Female' : 'Not set'}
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
    
    {(userData?.userType === 'employee' || userData?.userType === 'driver') && (
        <button
            onClick={toggleRoutesView}
            className={`px-4 py-2 flex items-center ${isDarkMode ? 'bg-blue-600 hover:bg-blue-500' : 'bg-blue-500 hover:bg-blue-600'} text-white rounded-md transition-colors duration-300`}
        >
            <Navigation size={16} className="mr-2" />
            {showRoutes ? 'Hide Routes' : 'My Routes'}
        </button>
    )}
    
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

{renderRouteVisualization()}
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
