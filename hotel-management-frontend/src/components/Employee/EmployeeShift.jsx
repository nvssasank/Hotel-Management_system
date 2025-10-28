import React, { useState, useEffect } from 'react';

const EmployeeShiftManagement = () => {
    // State management
    const [shifts, setShifts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        shift_start: '',
        shift_end: '',
        shift_type: '',
        staff: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [currentShiftId, setCurrentShiftId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [staffList, setStaffList] = useState([]); // For staff dropdown

    // Fetch staff for dropdown
    const fetchStaff = async () => {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/staff/');
            if (!response.ok) {
                throw new Error('Failed to fetch staff');
            }
            const data = await response.json();
            setStaffList(data);
        } catch (err) {
            setError('Error fetching staff: ' + err.message);
            console.error(err);
        }
    };

    // Fetch shifts from API
    const fetchShifts = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/api/employee-shifts/');
            if (!response.ok) {
                throw new Error(`Failed to fetch shifts: ${response.status}`);
            }
            const data = await response.json();
            setShifts(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching shifts:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Load shifts and staff on component mount
    useEffect(() => {
        fetchShifts();
        fetchStaff();
    }, []);

    // Handle form input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const url = isEditing
                ? `http://127.0.0.1:8000/api/employee-shifts/${currentShiftId}/`
                : 'http://127.0.0.1:8000/api/employee-shifts/';

            const method = isEditing ? 'PUT' : 'POST';

            const payload = {
                ...formData,
                staff: parseInt(formData.staff), // Ensure staff is sent as an ID
                shift_start: formData.shift_start ? new Date(formData.shift_start).toISOString() : '',
                shift_end: formData.shift_end ? new Date(formData.shift_end).toISOString() : ''
            };

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(`Failed to ${isEditing ? 'update' : 'create'} shift`);
            }

            // Reset form and fetch updated list
            setFormData({ shift_start: '', shift_end: '', shift_type: '', staff: '' });
            setShowAddForm(false);
            setIsEditing(false);
            setCurrentShiftId(null);
            fetchShifts();
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Edit shift
    const handleEdit = (shift) => {
        setFormData({
            shift_start: shift.shift_start ? new Date(shift.shift_start).toISOString().slice(0, 16) : '',
            shift_end: shift.shift_end ? new Date(shift.shift_end).toISOString().slice(0, 16) : '',
            shift_type: shift.shift_type,
            staff: shift.staff?.staff_id || shift.staff // Handle both cases
        });
        setCurrentShiftId(shift.shift_id);
        setIsEditing(true);
        setShowAddForm(true);
    };

    // Delete shift
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this shift?')) {
            try {
                const response = await fetch(`http://127.0.0.1:8000/api/employee-shifts/${id}/`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete shift');
                }

                fetchShifts();
            } catch (err) {
                setError(err.message);
                console.error(err);
            }
        }
    };

    // Filter shifts based on search term
    const filteredShifts = shifts.filter(shift =>
        shift.shift_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        new Date(shift.shift_start).toLocaleString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        new Date(shift.shift_end).toLocaleString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        shift.staff?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 bg-white mx-auto">
            <div className="max-w-7xl mx-auto">
                {/* Heading */}
                <h1 className="text-3xl font-bold mb-8 text-gray-800">Employee Shift Management</h1>

                {/* Error message */}
                {error && (
                    <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
                        {error}
                    </div>
                )}

                {/* Search and Add section */}
                <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
                    <div className="relative w-full md:w-1/2">
                        <input
                            type="text"
                            placeholder="Search shifts by type, time, or staff name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <button
                        onClick={() => {
                            setFormData({ shift_start: '', shift_end: '', shift_type: '', staff: '' });
                            setIsEditing(false);
                            setShowAddForm(!showAddForm);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
                    >
                        {showAddForm ? 'Cancel' : 'Add New Shift'}
                    </button>
                </div>

                {/* Add/Edit form */}
                {showAddForm && (
                    <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Shift' : 'Add New Shift'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-700 mb-1">Shift Start</label>
                                    <input
                                        type="datetime-local"
                                        name="shift_start"
                                        value={formData.shift_start}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Shift End</label>
                                    <input
                                        type="datetime-local"
                                        name="shift_end"
                                        value={formData.shift_end}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Shift Type</label>
                                    <input
                                        type="text"
                                        name="shift_type"
                                        value={formData.shift_type}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Staff</label>
                                    <select
                                        name="staff"
                                        value={formData.staff}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="">Select a staff member</option>
                                        {staffList.map(staff => (
                                            <option key={staff.staff_id} value={staff.staff_id}>
                                                {staff.name} - {staff.role}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end">
                                <button
                                    type="submit"
                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md shadow"
                                >
                                    {isEditing ? 'Update Shift' : 'Add Shift'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Shifts Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {isLoading ? (
                        <div className="p-8 text-center">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
                            <p>Loading shifts...</p>
                        </div>
                    ) : filteredShifts.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Shift Start
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Shift End
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Shift Type
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Staff
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredShifts.map((shift) => (
                                        <tr key={shift.shift_id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {new Date(shift.shift_start).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">
                                                    {new Date(shift.shift_end).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">{shift.shift_type}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">{typeof shift.staff === 'object'
                                                    ? shift.staff?.name
                                                    : staffList.find(s => s.staff_id === shift.staff)?.name || 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleEdit(shift)}
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(shift.shift_id)}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-8 text-center text-gray-500">
                            No shifts found. {searchTerm && 'Try adjusting your search.'}
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
};

export default EmployeeShiftManagement;