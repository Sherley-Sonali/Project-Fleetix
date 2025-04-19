'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import { Clock, MapPin, Navigation, AlertCircle, Truck, Search, User, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import axios from 'axios';
import { useRouter } from 'next/navigation';

// Dynamically import Leaflet with ssr: false to avoid window is not defined error
const LeafletMap = dynamic(
  () => import('@/components/LeafletMap'),
  { ssr: false }
);

// Define types
type Employee = {
  userId: string;
  pickupLocation: string;
  dropLocation: string;
  shiftStartTime: Date;
  shiftEndTime: Date;
  user: {
    name: string;
    email: string;
  };
};

type AssignedRoute = {
  routeId: string;
  source: string;
  destination: string;
  startTime: Date;
  endTime: Date;
  date: Date;
  totalDistance: number;
  estimatedTime: number;
};

type RouteInfo = {
  totalDuration: number;
  totalDistance: number;
  route: {
    pickup: string;
    dropoff: string;
    duration: number;
    distance: number;
    coordinates: any;
    startTime?: string;
    endTime?: string;
  };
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

// Main component
const EmployeeRoutes: React.FC = () => {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [assignedRoutes, setAssignedRoutes] = useState<AssignedRoute[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Map state properties
  const [pickupPoint, setPickupPoint] = useState<MapPoint | null>(null);
  const [dropoffPoint, setDropoffPoint] = useState<MapPoint | null>(null);
  const [routeGeometry, setRouteGeometry] = useState<RouteGeometry | null>(null);

  const routeColor = '#10B981'; // Green color for route

  // Initialize theme
  useEffect(() => {
    // Theme handling
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else if (savedTheme === 'light') {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDarkMode(prefersDarkMode);
      localStorage.setItem('theme', prefersDarkMode ? 'dark' : 'light');
      if (prefersDarkMode) {
        document.documentElement.classList.add('dark');
      }
    }

    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
      // Redirect to login if not authenticated
      router.push('/authentication/login');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      setCurrentUser(user);

      // Check if user role is admin
      if (user.role !== 'ADMIN' && user.role !== 'admin') {
        setError('Access denied. Only admins can access this page.');
        return;
      }

      // Fetch employees if user is admin
      fetchAllEmployees();
    } catch (err) {
      console.error('Error parsing user data:', err);
      router.push('/authentication/login');
    }
  }, [router]);

  // Fetch routes when employee is selected
  useEffect(() => {
    if (selectedEmployee) {
      fetchAssignedRoutes(selectedEmployee.userId);
    } else {
      setAssignedRoutes([]);
      setSelectedRoute('');
      setRouteInfo(null);

      // Clear map data
      setPickupPoint(null);
      setDropoffPoint(null);
      setRouteGeometry(null);
    }
  }, [selectedEmployee]);

  // Toggle theme function
  const toggleTheme = () => {
    const newDarkModeValue = !isDarkMode;
    setIsDarkMode(newDarkModeValue);
    localStorage.setItem('theme', newDarkModeValue ? 'dark' : 'light');
    if (newDarkModeValue) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Format time for display
  const formatTime = (dateStr: string | Date) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      return "N/A";
    }
  };

  // Format date for display
  const formatDate = (dateStr: string | Date) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString();
    } catch (error) {
      return "N/A";
    }
  };

  // Fetch all employees (for admin view)
  const fetchAllEmployees = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/employees`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setEmployees(response.data);
    } catch (err: any) {
      console.error('Error fetching employees:', err);
      setError(err.message || 'Failed to fetch employees');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch routes assigned to a specific employee
  const fetchAssignedRoutes = async (employeeId: string) => {
    try {
      setIsLoading(true);
      setAssignedRoutes([]);
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/employees/${employeeId}/routes`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setAssignedRoutes(response.data);
    } catch (err: any) {
      console.error('Error fetching assigned routes:', err);
      setError(err.message || 'Failed to fetch assigned routes');
      setAssignedRoutes([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Geocode an address using Nominatim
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

  // Handle employee selection
  const handleEmployeeSelect = (employee: Employee) => {
    setSelectedEmployee(employee);
    setSelectedRoute('');
    setRouteInfo(null);

    // Clear map data
    setPickupPoint(null);
    setDropoffPoint(null);
    setRouteGeometry(null);
  };

  // Calculate route for selected employee and route
  const calculateRoute = async () => {
    if (!selectedRoute || !selectedEmployee) {
      setError('Please select an employee and a route');
      return;
    }

    setIsLoading(true);
    setError('');
    setRouteInfo(null);

    try {
      // Clear previous map data
      setPickupPoint(null);
      setDropoffPoint(null);
      setRouteGeometry(null);

      // Find the selected route
      const route = assignedRoutes.find(route => route.routeId === selectedRoute);

      if (!route) {
        throw new Error('Selected route not found');
      }

      // Geocode pickup (employee location) and dropoff (destination) locations
      const pickupGeocode = await geocodeAddress(selectedEmployee.pickupLocation);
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

      const routeDetails = routeData.routes[0];
      const duration = routeDetails.duration / 60; // Convert to minutes
      const distance = routeDetails.distance / 1000; // Convert to kilometers

      // Set map data for the component to render
      setPickupPoint(pickupGeocode);
      setDropoffPoint(dropoffGeocode);
      setRouteGeometry(routeDetails.geometry);

      // Set route info
      setRouteInfo({
        totalDuration: parseFloat(duration.toFixed(1)),
        totalDistance: parseFloat(distance.toFixed(2)),
        route: {
          pickup: pickupGeocode.display_name,
          dropoff: dropoffGeocode.display_name,
          duration: parseFloat(duration.toFixed(1)),
          distance: parseFloat(distance.toFixed(2)),
          coordinates: {
            pickup: pickupGeocode,
            dropoff: dropoffGeocode
          },
          startTime: formatTime(route.startTime),
          endTime: formatTime(route.endTime)
        }
      });
    } catch (error: any) {
      console.error('Error calculating route:', error);
      setError(error.message || 'Error calculating route. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter employees based on search query
  const filteredEmployees = employees.filter(employee => {
    if (!searchQuery) return true;

    const searchLower = searchQuery.toLowerCase();
    return (
      employee.user.name.toLowerCase().includes(searchLower) ||
      employee.user.email.toLowerCase().includes(searchLower) ||
      employee.pickupLocation.toLowerCase().includes(searchLower) ||
      employee.dropLocation.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className={`flex flex-col min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} transition-colors duration-300`}>
      {/* Navbar */}
      <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

      <div className="mx-auto px-2 sm:px-4 py-12 pt-28 min-h-screen">
        {/* Header section*/}
        <div className="w-full mx-auto mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center mb-4">
                <Link href="/admin" className={`inline-flex items-center mr-3 ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors duration-200`}>
                  <ChevronLeft size={20} className="mr-1" />
                  <span>Back to Dashboard</span>
                </Link>
              </div>
              <h1 className={`text-4xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                <span className="text-green-500">Route</span> Reports
              </h1>
              <p className={`mt-2 text-xl ${isDarkMode ? 'text-gray-300' : 'text-gray-500'} transition-colors duration-300`}>
                View and visualize employee travel routes and logistics data
              </p>
            </div>
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className={`mb-6 p-4 ${isDarkMode ? 'bg-red-900 text-red-200' : 'bg-red-100 text-red-700'} rounded-lg shadow-md flex items-center transition-colors duration-300`}>
            <AlertCircle className="mr-3" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
          {/* Employee List Column */}
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg transition-colors duration-300 col-span-2`}>
            <h2 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              <User className="inline-block mr-2 text-green-500" />
              Employee List
            </h2>

            {/* Search Bar */}
            <div className="mb-6">
              <div className={`flex items-center border rounded-md ${isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}>
                <Search size={18} className={`mx-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search employees..."
                  className={`flex-grow p-2 rounded-md outline-none ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400' : 'bg-white text-gray-900 placeholder-gray-500'}`}
                />
              </div>
            </div>

            {/* Employee Table */}
            {isLoading && !employees.length ? (
              <div className={`flex justify-center py-10 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                <div className="animate-spin mr-3">
                  <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
                <span>Loading employees...</span>
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className={`text-center py-10 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {searchQuery ? 'No employees match your search' : 'No employees found'}
              </div>
            ) : (
              <div className="overflow-y-auto custom-scrollbar max-h-[500px]"
                style={{
                  scrollbarWidth: 'thin',
                  scrollbarColor: isDarkMode ? '#4B5563 #1F2937' : '#D1D5DB #F3F4F6'
                }}>
                <table className="w-full border-separate border-spacing-y-1">
                  <thead className="sticky top-0 z-10">
                    <tr className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                      <th className={`pb-2 text-left font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Name</th>
                      <th className={`pb-2 text-left font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Location</th>
                      <th className="pb-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((employee) => (
                      <tr
                        key={employee.userId}
                        onClick={() => handleEmployeeSelect(employee)}
                        className={`cursor-pointer rounded-lg transition-all duration-200 ${selectedEmployee?.userId === employee.userId
                            ? isDarkMode ? 'bg-gray-700 ring-1 ring-green-500' : 'bg-green-50 ring-1 ring-green-500'
                            : isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                          }`}
                      >
                        <td className={`py-3 px-3 rounded-l-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          <div className="font-medium">{employee.user.name}</div>
                          <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {employee.user.email}
                          </div>
                        </td>
                        <td className={`py-3 px-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                          <div className="text-sm line-clamp-1" title={employee.pickupLocation}>
                            {employee.pickupLocation}
                          </div>
                        </td>
                        <td className="py-3 pr-3 text-right rounded-r-lg">
                          <button
                            className={`p-1.5 rounded-full transition-colors ${selectedEmployee?.userId === employee.userId
                                ? 'bg-green-500 text-white'
                                : isDarkMode ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                              }`}
                          >
                            <Navigation size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Route Details Column */}
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg transition-colors duration-300 col-span-5`}>
            {!selectedEmployee ? (
              <div className={`text-center py-16 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                <Truck size={48} className="mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-medium mb-2">Select an employee to view routes</h3>
                <p>Route information and maps will appear here</p>
              </div>
            ) : (
              <>
                {/* Employee info header */}
                <div className={`mb-6 pb-6 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {selectedEmployee.user.name}
                  </h2>
                  <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    {selectedEmployee.user.email}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className="flex items-center">
                        <MapPin className="text-green-500 mr-2" size={18} />
                        <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>Pickup Location</span>
                      </div>
                      <p className={`mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm`}>
                        {selectedEmployee.pickupLocation}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className="flex items-center">
                        <MapPin className="text-blue-500 mr-2" size={18} />
                        <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>Drop Location</span>
                      </div>
                      <p className={`mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm`}>
                        {selectedEmployee.dropLocation}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className="flex items-center">
                        <Clock className="text-green-500 mr-2" size={18} />
                        <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>Shift Start</span>
                      </div>
                      <p className={`mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm`}>
                        {formatTime(selectedEmployee.shiftStartTime)}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className="flex items-center">
                        <Clock className="text-red-500 mr-2" size={18} />
                        <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>Shift End</span>
                      </div>
                      <p className={`mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm`}>
                        {formatTime(selectedEmployee.shiftEndTime)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Route selection */}
                <div className="mb-6">
                  <label className={`block font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
                    <Truck className="inline-block mr-2 text-blue-500" size={20} />
                    Select Route to Visualize
                  </label>

                  {isLoading ? (
                    <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} text-center`}>
                      <div className="flex justify-center items-center">
                        <div className="animate-spin mr-3">
                          <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        </div>
                        <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading routes...</p>
                      </div>
                    </div>
                  ) : assignedRoutes.length === 0 ? (
                    <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} text-center`}>
                      <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>No routes assigned to this employee.</p>
                    </div>
                  ) : (
                    <>
                      <select
                        value={selectedRoute}
                        onChange={(e) => setSelectedRoute(e.target.value)}
                        className={`w-full p-3 border ${isDarkMode ? 'border-gray-700 bg-gray-700 text-white' : 'border-gray-300 bg-white text-gray-900'} rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-300`}
                      >
                        <option value="">-- Select a route --</option>
                        {assignedRoutes.map((route) => (
                          <option key={route.routeId} value={route.routeId}>
                            {formatDate(route.date)} - {route.source} to {route.destination}
                          </option>
                        ))}
                      </select>

                      <div className="mt-4">
                        <button
                          onClick={calculateRoute}
                          disabled={isLoading || !selectedRoute}
                          className={`w-full px-6 py-3 ${isDarkMode ? 'bg-green-500 hover:bg-green-400' : 'bg-green-500 hover:bg-green-600'} text-white rounded-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 flex items-center justify-center ${(!selectedRoute || isLoading) ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {isLoading ? (
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                          ) : null}
                          {isLoading ? 'Calculating...' : 'Visualize Route'}
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {error && (
                  <div className="mb-6 p-3 bg-red-100 border border-red-200 text-red-700 rounded-md flex items-start gap-2">
                    <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Route info */}
                {routeInfo && (
                  <div className={`mb-6 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4 shadow-md`}>
                    <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      <Navigation className="inline-block mr-2 text-green-500" />
                      Route Summary
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className={`p-3 rounded-lg shadow-sm ${isDarkMode ? 'bg-gray-600' : 'bg-white'}`}>
                        <div className="flex items-center">
                          <Clock className="text-green-500 mr-2" size={16} />
                          <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>Duration</span>
                        </div>
                        <p className={`text-xl font-bold mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {routeInfo.totalDuration} min
                        </p>
                      </div>
                      <div className={`p-3 rounded-lg shadow-sm ${isDarkMode ? 'bg-gray-600' : 'bg-white'}`}>
                        <div className="flex items-center">
                          <MapPin className="text-green-500 mr-2" size={16} />
                          <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>Distance</span>
                        </div>
                        <p className={`text-xl font-bold mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {routeInfo.totalDistance} km
                        </p>
                      </div>
                    </div>

                    <div className={`p-3 rounded-lg shadow-sm ${isDarkMode ? 'bg-gray-600' : 'bg-white'}`}>
                      <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Route Endpoints</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="bg-blue-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-xs flex-shrink-0">P</div>
                          <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} line-clamp-1`}
                            title={routeInfo.route.pickup}>
                            {routeInfo.route.pickup}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="bg-green-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-xs flex-shrink-0">D</div>
                          <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} line-clamp-1`}
                            title={routeInfo.route.dropoff}>
                            {routeInfo.route.dropoff}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Map */}
                <div className="w-full rounded-xl overflow-hidden border dark:border-gray-700 h-[400px]">
                  <LeafletMap
                    pickup={pickupPoint}
                    dropoff={dropoffPoint}
                    routeGeometry={routeGeometry}
                    routeColor={routeColor}
                  />
                </div>

                {/* Map legend */}
                <div className={`mt-4 p-3 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg flex items-center justify-center gap-6`}>
                  <div className="flex items-center gap-2">
                    <div className="bg-blue-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-xs">P</div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Pickup</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="bg-green-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-xs">D</div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Dropoff</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="bg-green-500 w-5 h-1.5 rounded"></div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Route</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <Footer isDarkMode={isDarkMode} />
    </div>
  );
};

export default EmployeeRoutes;
