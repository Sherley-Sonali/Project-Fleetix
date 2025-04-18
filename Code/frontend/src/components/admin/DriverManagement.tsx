import { useState, useEffect } from 'react';
import { Car, Edit, Trash2, AlertCircle } from 'lucide-react';
import axios from 'axios';

// Define interfaces for driver data
interface DriverData {
    id: string;
    name: string;
    email: string;
    password: string;
    contact?: string;
    gender?: string;
    vehicleLicensePlate: string;
    drivesCount: number;
    capacity: number;
}

// Define props for the component
interface DriverManagementProps {
    isDarkMode: boolean;
    API_URL: string;
    authAxios: () => any;
    showSuccess: (message: string) => void;
}

const DriverManagement: React.FC<DriverManagementProps> = ({ isDarkMode, API_URL, authAxios, showSuccess }) => {
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [drivers, setDrivers] = useState<DriverData[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Driver state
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

    // Call fetchDrivers when component mounts
    useEffect(() => {
        fetchDrivers();
    }, []);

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
                console.error("Error response data:", err.response.data);
                console.error("Error response status:", err.response.status);
                setError(`Failed to fetch drivers: ${err.response.status} ${err.response?.data?.message || ''}`);
            } else if (err.request) {
                console.error("Error request:", err.request);
                setError("Failed to fetch drivers: No response received from server. Check your network connection or server status.");
            } else {
                console.error("Error message:", err.message);
                setError(`Failed to fetch drivers: ${err.message}`);
            }
        } finally {
            setLoading(false);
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
                    role: "driver" // Use UserRole.DRIVER in actual implementation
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
        <div className="pt-20">
            {error && (
                <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg shadow flex items-center">
                    <AlertCircle className="mr-3" />
                    <span className="font-medium">{error}</span>
                </div>
            )}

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
    );
};

export default DriverManagement;