import React, { useState, useEffect } from 'react';

const ReceptionManagement = () => {
    // State management
    const [receptions, setReceptions] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        shift_time: '',
        desk_number: '',
        staff: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [currentReceptionId, setCurrentReceptionId] = useState(null);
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
    // Inside ReceptionManagement component
    const fetchReceptions = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/api/reception/');
            if (!response.ok) {
                throw new Error(`Failed to fetch receptions: ${response.status}`);
            }
            const data = await response.json();
            // Enrich data if staff is just an ID
            const enrichedReceptions = await Promise.all(data.map(async (reception) => {
                if (reception.staff && typeof reception.staff === 'number') {
                    const detailResponse = await fetch(`http://127.0.0.1:8000/api/staff/${reception.staff}/`);
                    if (!detailResponse.ok) throw new Error('Failed to fetch staff details');
                    const staffDetail = await detailResponse.json();
                    return { ...reception, staff: staffDetail };
                }
                return reception;
            }));
            setReceptions(enrichedReceptions);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching receptions:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Load receptions and staff on component mount
    useEffect(() => {
        fetchReceptions();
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
                ? `http://127.0.0.1:8000/api/reception/${currentReceptionId}/`
                : 'http://127.0.0.1:8000/api/reception/';

            const method = isEditing ? 'PUT' : 'POST';

            // Convert shift_time to ISO string for Django DateTimeField
            const payload = {
                ...formData,
                desk_number: parseInt(formData.desk_number), // Ensure integer
                staff: parseInt(formData.staff), // Ensure staff is sent as an ID
                shift_time: formData.shift_time ? new Date(formData.shift_time).toISOString() : ''
            };

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(`Failed to ${isEditing ? 'update' : 'create'} reception shift`);
            }

            // Reset form and fetch updated list
            setFormData({ shift_time: '', desk_number: '', staff: '' });
            setShowAddForm(false);
            setIsEditing(false);
            setCurrentReceptionId(null);
            fetchReceptions();
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Edit reception
    const handleEdit = (reception) => {
        setFormData({
            shift_time: reception.shift_time ? new Date(reception.shift_time).toISOString().slice(0, 16) : '', // Format for datetime-local input
            desk_number: reception.desk_number,
            staff: reception.staff?.staff_id || reception.staff // Handle both cases
        });
        setCurrentReceptionId(reception.reception_id);
        setIsEditing(true);
        setShowAddForm(true);
    };

    // Delete reception
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this reception shift?')) {
            try {
                const response = await fetch(`http://127.0.0.1:8000/api/reception/${id}/`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete reception shift');
                }

                fetchReceptions();
            } catch (err) {
                setError(err.message);
                console.error(err);
            }
        }
    };

    // Filter receptions based on search term
    const filteredReceptions = receptions.filter(reception =>
        reception.shift_time.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        reception.desk_number.toString().includes(searchTerm.toLowerCase()) ||
        reception.staff?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 bg-white mx-auto">
            <div className="max-w-7xl mx-auto">
                {/* Heading */}
                <h1 className="text-3xl font-bold mb-8 text-gray-800">Reception Management</h1>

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
                            placeholder="Search receptions by shift time, desk number, or staff name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <button
                        onClick={() => {
                            setFormData({ shift_time: '', desk_number: '', staff: '' });
                            setIsEditing(false);
                            setShowAddForm(!showAddForm);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
                    >
                        {showAddForm ? 'Cancel' : 'Add New Reception Shift'}
                    </button>
                </div>

                {/* Add/Edit form */}
                {showAddForm && (
                    <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Reception Shift' : 'Add New Reception Shift'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-700 mb-1">Shift Time</label>
                                    <input
                                        type="datetime-local"
                                        name="shift_time"
                                        value={formData.shift_time}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Desk Number</label>
                                    <input
                                        type="number"
                                        name="desk_number"
                                        value={formData.desk_number}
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
                                    {isEditing ? 'Update Reception Shift' : 'Add Reception Shift'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Receptions Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {isLoading ? (
                        <div className="p-8 text-center">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
                            <p>Loading reception shifts...</p>
                        </div>
                    ) : filteredReceptions.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Shift Time
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Desk Number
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
                                    {filteredReceptions.map((reception) => (
                                        <tr key={reception.reception_id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {new Date(reception.shift_time).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">{reception.desk_number}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">{reception.staff?.name || 'N/A'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleEdit(reception)}
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(reception.reception_id)}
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
                            No reception shifts found. {searchTerm && 'Try adjusting your search.'}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReceptionManagement;