import React from 'react';
import { Users, Edit, Trash2, MapPin, Clock } from 'lucide-react';

// Define interfaces for our props and data models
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

interface EmployeePanelProps {
    isDarkMode: boolean;
    isEditMode: boolean;
    employees: EmployeeData[];
    newEmployee: EmployeeData;
    handleEmployeeInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    handleAddEmployee: () => void;
    handleEditEmployee: (employee: EmployeeData) => void;
    handleDeleteEmployee: (id: string) => void;
    handleCancelEdit: () => void;
    openLocationModal: (type: 'pickup' | 'dropoff') => void;
}

const EmployeePanel: React.FC<EmployeePanelProps> = ({
    isDarkMode,
    isEditMode,
    employees,
    newEmployee,
    handleEmployeeInputChange,
    handleAddEmployee,
    handleEditEmployee,
    handleDeleteEmployee,
    handleCancelEdit,
    openLocationModal
}) => {
    return (
        <>
            {/* Add/Edit Employee Form */}
            <div className={`mb-8 p-6 rounded-xl shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} transition-colors duration-300`}>
                <h2 className="text-xl font-bold mb-6 flex items-center">
                    {isEditMode ? (
                        <><Edit size={20} className="mr-3 text-green-500" /> Edit Employee</>
                    ) : (
                        <><Users size={20} className="mr-3 text-green-500" /> Add New Employee</>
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
                                ? 'bg-gray-700 border-gray-600 text-white focus:ring-green-500 focus:border-green-500'
                                : 'bg-white border-gray-300 focus:ring-green-400 focus:border-green-500'
                                } transition-colors duration-200`}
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
                                ? 'bg-gray-700 border-gray-600 text-white focus:ring-green-500 focus:border-green-500'
                                : 'bg-white border-gray-300 focus:ring-green-400 focus:border-green-500'
                                } transition-colors duration-200`}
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
                                ? 'bg-gray-700 border-gray-600 text-white focus:ring-green-500 focus:border-green-500'
                                : 'bg-white border-gray-300 focus:ring-green-400 focus:border-green-500'
                                } transition-colors duration-200`}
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
                                ? 'bg-gray-700 border-gray-600 text-white focus:ring-green-500 focus:border-green-500'
                                : 'bg-white border-gray-300 focus:ring-green-400 focus:border-green-500'
                                } transition-colors duration-200`}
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
                                ? 'bg-gray-700 border-gray-600 text-white focus:ring-green-500 focus:border-green-500'
                                : 'bg-white border-gray-300 focus:ring-green-400 focus:border-green-500'
                                } transition-colors duration-200`}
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
                        <div className="flex">
                            <input
                                type="text"
                                name="pickupLocation"
                                value={newEmployee.pickupLocation}
                                onChange={handleEmployeeInputChange}
                                readOnly={true} // Make input read-only to prevent direct editing
                                className={`w-full p-2 border rounded-l-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                    ? 'bg-gray-700 border-gray-600 text-white focus:ring-green-500 focus:border-green-500'
                                    : 'bg-white border-gray-300 focus:ring-green-400 focus:border-green-500'
                                    } transition-colors duration-200 cursor-pointer`} // Add cursor-pointer to indicate it's clickable
                                onClick={() => openLocationModal('pickup')} // Open modal when clicking on the input
                                required
                            />
                            <button
                                type="button"
                                onClick={() => openLocationModal('pickup')}
                                className={`flex items-center justify-center p-2 border-l-0 border rounded-r-md ${
                                    isDarkMode 
                                        ? 'bg-gray-600 border-gray-600 text-gray-200 hover:bg-gray-500' 
                                        : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
                                } transition-colors duration-200`}
                                title="Find location"
                            >
                                <MapPin size={18} className="text-green-500" />
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                            Drop Location
                        </label>
                        <div className="flex">
                            <input
                                type="text"
                                name="dropLocation"
                                value={newEmployee.dropLocation}
                                onChange={handleEmployeeInputChange}
                                readOnly={true} // Make input read-only to prevent direct editing
                                className={`w-full p-2 border rounded-l-md focus:ring-2 focus:ring-opacity-50 focus:outline-none ${isDarkMode
                                    ? 'bg-gray-700 border-gray-600 text-white focus:ring-green-500 focus:border-green-500'
                                    : 'bg-white border-gray-300 focus:ring-green-400 focus:border-green-500'
                                    } transition-colors duration-200 cursor-pointer`} // Add cursor-pointer to indicate it's clickable
                                onClick={() => openLocationModal('dropoff')} // Open modal when clicking on the input
                                required
                            />
                            <button
                                type="button"
                                onClick={() => openLocationModal('dropoff')}
                                className={`flex items-center justify-center p-2 border-l-0 border rounded-r-md ${
                                    isDarkMode 
                                        ? 'bg-gray-600 border-gray-600 text-gray-200 hover:bg-gray-500' 
                                        : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
                                } transition-colors duration-200`}
                                title="Find location"
                            >
                                <MapPin size={18} className="text-green-500" />
                            </button>
                        </div>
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
                                ? 'bg-gray-700 border-gray-600 text-white focus:ring-green-500 focus:border-green-500'
                                : 'bg-white border-gray-300 focus:ring-green-400 focus:border-green-500'
                                } transition-colors duration-200`}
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
                                ? 'bg-gray-700 border-gray-600 text-white focus:ring-green-500 focus:border-green-500'
                                : 'bg-white border-gray-300 focus:ring-green-400 focus:border-green-500'
                                } transition-colors duration-200`}
                            required
                        />
                    </div>
                </div>
                <div className="flex justify-end">
                    {isEditMode && (
                        <button
                            onClick={handleCancelEdit}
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
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-green-600 text-white hover:bg-green-700'} flex items-center shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300`}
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

            {/* Employee List */}
            <div className={`rounded-xl overflow-hidden shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'} transition-colors duration-300 w-full`}>
                <div className="overflow-x-auto">
                    <table className="w-full divide-y divide-gray-200 dark:divide-gray-700 table-fixed">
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
                                    <tr key={employee.id} className={`${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors duration-150`}>
                                        <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{employee.name}</td>
                                        <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{employee.email}</td>
                                        <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{employee.contact || 'N/A'}</td>
                                        <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                                            <div className="flex items-center">
                                                <Clock size={14} className="mr-1 text-gray-400" />
                                                {employee.shiftStartTime} - {employee.shiftEndTime}
                                            </div>
                                        </td>
                                        <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                                            <div className="flex items-center">
                                                <MapPin size={14} className="mr-1 text-red-400" />
                                                {employee.pickupLocation}
                                            </div>
                                        </td>
                                        <td className={`px-6 py-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                                            <div className="flex items-center">
                                                <MapPin size={14} className="mr-1 text-green-400" />
                                                {employee.dropLocation}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="flex items-center space-x-3">
                                                <button
                                                    onClick={() => handleEditEmployee(employee)}
                                                    className={`text-blue-500 hover:text-blue-700 transition-colors duration-200`}
                                                    title="Edit"
                                                >
                                                    <Edit size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteEmployee(employee.id)}
                                                    className={`text-red-500 hover:text-red-700 transition-colors duration-200`}
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className={`px-6 py-4 text-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                        <div className="flex flex-col items-center py-6">
                                            <Users size={40} className={`${isDarkMode ? 'text-gray-600' : 'text-gray-400'} mb-2`} />
                                            <p>No employees found. Add an employee above.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

export default EmployeePanel;