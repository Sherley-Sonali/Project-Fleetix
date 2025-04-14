"use client";

import Navbar from '@/components/Navbar';
import { useState, useEffect } from 'react';

const ManageEmployees: React.FC = () => {
    const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
    const [newEmployee, setNewEmployee] = useState({
        name: "",
        email: "",
        role: "",
        shiftStartTime: "",
        shiftEndTime: "",
        pickupLocation: "",
        dropLocation: ""
    });
    const [employees, setEmployees] = useState<Array<{ id: number; name: string; email: string; role: string; shiftStartTime: string; shiftEndTime: string; pickupLocation: string; dropLocation: string }>>([]);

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

    // Define the handleInputChange function to fix the ReferenceError
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewEmployee({ ...newEmployee, [name]: value });
    };

    // Define the handleAddEmployee function to fix the ReferenceError
    const handleAddEmployee = () => {
        setEmployees([...employees, { id: employees.length + 1, ...newEmployee }]);
        setNewEmployee({
            name: "",
            email: "",
            role: "",
            shiftStartTime: "",
            shiftEndTime: "",
            pickupLocation: "",
            dropLocation: ""
        });
    };

    return (
        <div className={`flex flex-col min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} transition-colors duration-300`}>
            <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

            <div className="p-8">
                <h1 className="text-3xl font-bold mb-6">Manage Employees</h1>

                <div className="mb-6">
                    <h2 className="text-xl font-bold mb-4">Add New Employee</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <input
                            type="text"
                            name="name"
                            placeholder="Name"
                            value={newEmployee.name}
                            onChange={handleInputChange}
                            className="p-2 border rounded"
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={newEmployee.email}
                            onChange={handleInputChange}
                            className="p-2 border rounded"
                        />
                        <input
                            type="text"
                            name="role"
                            placeholder="Role"
                            value={newEmployee.role}
                            onChange={handleInputChange}
                            className="p-2 border rounded"
                        />
                        <input
                            type="text"
                            name="shiftStartTime"
                            placeholder="Shift Start Time"
                            value={newEmployee.shiftStartTime}
                            onChange={handleInputChange}
                            className="p-2 border rounded"
                        />
                        <input
                            type="text"
                            name="shiftEndTime"
                            placeholder="Shift End Time"
                            value={newEmployee.shiftEndTime}
                            onChange={handleInputChange}
                            className="p-2 border rounded"
                        />
                        <input
                            type="text"
                            name="pickupLocation"
                            placeholder="Pickup Location"
                            value={newEmployee.pickupLocation}
                            onChange={handleInputChange}
                            className="p-2 border rounded"
                        />
                        <input
                            type="text"
                            name="dropLocation"
                            placeholder="Drop Location"
                            value={newEmployee.dropLocation}
                            onChange={handleInputChange}
                            className="p-2 border rounded"
                        />
                    </div>
                    <button
                        onClick={handleAddEmployee}
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Add Employee
                    </button>
                </div>

                <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
                    <thead className="bg-gray-200">
                        <tr>
                            <th className="text-left px-6 py-3 text-gray-600 font-medium">Name</th>
                            <th className="text-left px-6 py-3 text-gray-600 font-medium">Email</th>
                            <th className="text-left px-6 py-3 text-gray-600 font-medium">Role</th>
                            <th className="text-left px-6 py-3 text-gray-600 font-medium">Shift Start</th>
                            <th className="text-left px-6 py-3 text-gray-600 font-medium">Shift End</th>
                            <th className="text-left px-6 py-3 text-gray-600 font-medium">Pickup Location</th>
                            <th className="text-left px-6 py-3 text-gray-600 font-medium">Drop Location</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.map((employee) => (
                            <tr key={employee.id} className="border-b">
                                <td className="px-6 py-4 text-gray-700">{employee.name}</td>
                                <td className="px-6 py-4 text-gray-700">{employee.email}</td>
                                <td className="px-6 py-4 text-gray-700">{employee.role}</td>
                                <td className="px-6 py-4 text-gray-700">{employee.shiftStartTime}</td>
                                <td className="px-6 py-4 text-gray-700">{employee.shiftEndTime}</td>
                                <td className="px-6 py-4 text-gray-700">{employee.pickupLocation}</td>
                                <td className="px-6 py-4 text-gray-700">{employee.dropLocation}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageEmployees;
