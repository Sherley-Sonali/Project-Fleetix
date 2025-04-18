import { useState, useEffect } from 'react';
import { UserCircle, Users, Edit, Trash2, Clock, MapPin, AlertCircle } from 'lucide-react';
import axios from 'axios';

// Define interfaces for employee data
interface EmployeeData {
    id: string;
    name: string;
    email: string;
    password: string;
    contact?: string;
    gender?: string;
    pickupLocation: string;
    dropLocation: string;
    shiftStartTime: string;
    shiftEndTime: string;
}

// Define props for the component
interface EmployeeManagementProps {
    isDarkMode: boolean;
    API_URL: string;
    authAxios: () => any;
    showSuccess: (message: string) => void;
}

const EmployeeManagement: React.FC<EmployeeManagementProps> = ({ isDarkMode, API_URL, authAxios, showSuccess }) => {
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [employees, setEmployees] = useState<EmployeeData[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Employee state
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

    // Call fetchEmployees when component mounts
    useEffect(() => {
        fetchEmployees();
    }, []);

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
                console.error("Error response data:", err.response.data);
                console.error("Error response status:", err.response.status);
                setError(`Failed to fetch employees: ${err.response.status} ${err.response?.data?.message || ''}`);
            } else if (err.request) {
                console.error("Error request:", err.request);
                setError("Failed to fetch employees: No response received from server");
            } else {
                console.error("Error message:", err.message);
                setError(`Failed to fetch employees: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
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
                        role: "employee" // Use UserRole.EMPLOYEE in actual implementation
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
                            role: "employee" // Use UserRole.EMPLOYEE in actual implementation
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

    return (
        <div>
            {error && (
                <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg shadow flex items-center">
                    <AlertCircle className="mr-3" />
                    <span className="font-medium">{error}</span>
                </div>
            )}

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
    );
};

export default EmployeeManagement;