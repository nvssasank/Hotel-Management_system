import React, { useState, useEffect } from 'react';

const RoomManagement = () => {
    // State management
    const [rooms, setRooms] = useState([]);
    const [hotels, setHotels] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        room_type: 'ac',
        room_number: '',
        price: '',
        status: 'available',
        capacity: '',
        hotel: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [currentRoomId, setCurrentRoomId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterType, setFilterType] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [bookings, setBookings] = useState([]);

    // Add this function
    const fetchBookings = async () => {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/bookings/');
            if (!response.ok) {
                throw new Error('Failed to fetch bookings');
            }
            const data = await response.json();
            setBookings(data);
        } catch (err) {
            console.error('Error fetching bookings:', err);
        }
    };
    // Fetch rooms and hotels from API
    const fetchRooms = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/api/rooms/');
            if (!response.ok) {
                throw new Error('Failed to fetch rooms');
            }
            const data = await response.json();
            setRooms(data);
            setError(null);
        } catch (err) {
            setError('Error fetching rooms: ' + err.message);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchHotels = async () => {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/hotels/');
            if (!response.ok) {
                throw new Error('Failed to fetch hotels');
            }
            const data = await response.json();
            setHotels(data);
        } catch (err) {
            console.error('Error fetching hotels:', err);
        }
    };

    // Load data on component mount
    useEffect(() => {
        fetchRooms();
        fetchHotels();
        fetchBookings();
    }, []);
    // Add this function to check for active bookings
    const hasActiveBookings = (roomId) => {
        const today = new Date();
        return bookings.some(booking =>
            booking.room === roomId &&
            new Date(booking.checkout_date) >= today
        );
    };

    // Handle form input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: name === 'hotel' || name === 'room_number' || name === 'capacity' ? parseInt(value) : value,
            [name]: name === 'price' ? parseFloat(value) : (
                name === 'hotel' || name === 'room_number' || name === 'capacity' ? parseInt(value) : value
            )
        });
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const url = isEditing
                ? `http://127.0.0.1:8000/api/rooms/${currentRoomId}/`
                : 'http://127.0.0.1:8000/api/rooms/';

            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error(`Failed to ${isEditing ? 'update' : 'create'} room`);
            }

            // Reset form and fetch updated list
            setFormData({
                room_type: 'ac',
                room_number: '',
                price: '',
                status: 'available',
                capacity: '',
                hotel: ''
            });
            setShowAddForm(false);
            setIsEditing(false);
            setCurrentRoomId(null);
            fetchRooms();
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Edit room
    const handleEdit = async (roomId) => {
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/rooms/${roomId}/details/`);
            if (!response.ok) {
                throw new Error('Failed to fetch room details');
            }

            const data = await response.json();

            setFormData({
                room_type: data.room_type,
                room_number: data.room_number,
                price: data.price,
                status: data.status,
                capacity: data.capacity,
                hotel: data.hotel.id
            });

            setCurrentRoomId(roomId);
            setIsEditing(true);
            setShowAddForm(true);
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Delete room
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this room?')) {
            try {
                const response = await fetch(`http://127.0.0.1:8000/api/rooms/${id}/`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete room');
                }

                fetchRooms();
            } catch (err) {
                setError(err.message);
                console.error(err);
            }
        }
    };

    // Update this function
    const handleStatusChange = async (id, newStatus) => {
        try {
            // Don't allow changing to 'available' if there are active bookings
            if (newStatus === 'available' && hasActiveBookings(id)) {
                setError('Cannot change status to available: room has active bookings');
                return;
            }

            const response = await fetch(`http://127.0.0.1:8000/api/rooms/${id}/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: newStatus }),
            });

            if (!response.ok) {
                throw new Error('Failed to update room status');
            }

            fetchRooms();
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Filter and sort rooms
    // Updated search filtering function
    const filteredRooms = rooms
        .filter(room => {
            const searchMatch = searchTerm === '' ||
                (room.room_type && room.room_type.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (room.room_number && room.room_number.toString().includes(searchTerm)) ||
                (room.room_id && room.room_id.toString().includes(searchTerm)) ||
                // Check if hotel is an object or just an ID
                (typeof room.hotel === 'object' && room.hotel.name &&
                    room.hotel.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                // If we have hotels array and room.hotel is an ID
                (typeof room.hotel === 'number' &&
                    hotels.some(h => h.hotel_id === room.hotel &&
                        h.name.toLowerCase().includes(searchTerm.toLowerCase())));

            const typeMatch = filterType ? room.room_type === filterType : true;
            const statusMatch = filterStatus ? room.status === filterStatus : true;

            return searchMatch && typeMatch && statusMatch;
        })
        .sort((a, b) => a.room_number - b.room_number);

    // Get hotel name by ID
    const getHotelName = (hotelId) => {
        const hotel = hotels.find(h => h.hotel_id === hotelId);
        return hotel ? hotel.name : 'Unknown Hotel';
    };

    return (
        <div className="p-6 bg-white mx-auto">
            <div className="max-w-7xl mx-auto">
                {/* Heading */}
                <h1 className="text-3xl font-bold mb-8 text-gray-800">Room Management</h1>

                {/* Error message */}
                {error && (
                    <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
                        {error}
                    </div>
                )}

                {/* Search, Filter and Add section */}
                <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
                    <div className="flex flex-col md:flex-row gap-4 w-full md:w-2/3">
                        <div className="relative w-full">
                            <input
                                type="text"
                                placeholder="Search by room type, number, or hotel..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        >
                            <option value="">All Types</option>
                            <option value="ac">AC</option>
                            <option value="non-ac">Non-AC</option>
                        </select>
                    </div>
                    <button
                        onClick={() => {
                            setFormData({
                                room_type: 'ac',
                                room_number: '',
                                price: '',
                                status: 'available',
                                capacity: '',
                                hotel: ''
                            });
                            setIsEditing(false);
                            setShowAddForm(!showAddForm);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
                    >
                        {showAddForm ? 'Cancel' : 'Add New Room'}
                    </button>
                </div>

                {/* Add/Edit form */}
                {showAddForm && (
                    <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Room' : 'Add New Room'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-700 mb-1">Hotel</label>
                                    <select
                                        name="hotel"
                                        value={formData.hotel}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="">Select Hotel</option>
                                        {hotels.map(hotel => (
                                            <option key={hotel.hotel_id} value={hotel.hotel_id}>
                                                {hotel.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Room Type</label>
                                    <select
                                        name="room_type"
                                        value={formData.room_type}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="ac">AC</option>
                                        <option value="non-ac">Non-AC</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Room Number</label>
                                    <input
                                        type="number"
                                        name="room_number"
                                        value={formData.room_number}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Price per Night</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        required
                                        min="0"
                                        step="0.01"
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Status</label>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="available">Available</option>
                                        <option value="occupied">Occupied</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Capacity</label>
                                    <input
                                        type="number"
                                        name="capacity"
                                        value={formData.capacity}
                                        onChange={handleInputChange}
                                        required
                                        min="1"
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>
                            <div className="mt-4">
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
                                >
                                    {isEditing ? 'Update Room' : 'Add Room'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Rooms table */}
                {isLoading ? (
                    <div className="flex justify-center my-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                ) : filteredRooms.length === 0 ? (
                    <div className="bg-white p-8 rounded-lg shadow text-center">
                        <p className="text-gray-500">No rooms found.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hotel</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room No.</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredRooms.map(room => (
                                    <tr key={room.room_id}>
                                        <td className="px-6 py-4 whitespace-nowrap">{room.room_id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {typeof room.hotel === 'object' ? room.hotel.name : getHotelName(room.hotel)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">{room.room_number}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{room.room_type}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{room.capacity}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{room.price}</td>

                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <button
                                                onClick={() => handleEdit(room.room_id)}
                                                className="text-blue-600 hover:underline"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(room.room_id)}
                                                className="text-red-600 hover:underline ml-2"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RoomManagement;

