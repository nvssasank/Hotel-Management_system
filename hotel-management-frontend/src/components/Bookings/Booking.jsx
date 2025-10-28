import React, { useState, useEffect } from 'react';

const BookingManagement = () => {
    // State management
    const [bookings, setBookings] = useState([]);
    const [guests, setGuests] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        check_in_date: '',
        check_out_date: '',
        status: 'pending',
        guest: '',
        room: ''
    });
    const [bookingDetails, setBookingDetails] = useState({
        number_of_nights: 0,
        price: 0
    });
    const [isEditing, setIsEditing] = useState(false);
    const [currentBookingId, setCurrentBookingId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterStatus, setFilterStatus] = useState('');

    const fetchBookings = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/api/bookings/');
            if (!response.ok) {
                throw new Error('Failed to fetch bookings');
            }
            const data = await response.json();
    
            // Fetch details for each booking
            const bookingsWithDetails = await Promise.all(data.map(async (booking) => {
                try {
                    const detailsResponse = await fetch(`http://127.0.0.1:8000/api/bookings/${booking.booking_id}/details/`);
                    if (detailsResponse.ok) {
                        const detailsData = await detailsResponse.json();
                        return {
                            ...booking,
                            details: detailsData.details,
                            // Make sure room data is properly structured
                            room: detailsData.room || booking.room
                        };
                    }
                    return booking;
                } catch (error) {
                    console.error(`Error fetching details for booking ${booking.booking_id}:`, error);
                    return booking;
                }
            }));
    
            setBookings(bookingsWithDetails);
            setError(null);
        } catch (err) {
            setError('Error fetching bookings: ' + err.message);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    

    const fetchGuests = async () => {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/guests/');
            if (!response.ok) {
                throw new Error('Failed to fetch guests');
            }
            const data = await response.json();
            setGuests(data);
        } catch (err) {
            console.error('Error fetching guests:', err);
        }
    };


    const fetchRooms = async () => {
        try {
            // First, get all rooms
            const roomsResponse = await fetch('http://127.0.0.1:8000/api/rooms/');
            if (!roomsResponse.ok) {
                throw new Error('Failed to fetch rooms');
            }
            const allRooms = await roomsResponse.json();

            // Get current bookings to check which rooms are occupied
            const bookingsResponse = await fetch('http://127.0.0.1:8000/api/bookings/');
            if (!bookingsResponse.ok) {
                throw new Error('Failed to fetch bookings');
            }
            const allBookings = await bookingsResponse.json();

            const availableRooms = allRooms.filter(room => {
                // If we're editing, allow the currently selected room
                if (isEditing && room.room_id === parseInt(formData.room)) {
                    return true;
                }

                // Check if this room has any confirmed bookings for the date range
                const hasOverlappingBooking = allBookings.some(booking => {
                    // Only consider confirmed or pending bookings
                    if (booking.status !== 'confirmed' && booking.status !== 'pending') {
                        return false;
                    }

                    // Skip the current booking if we're editing
                    if (isEditing && booking.booking_id === currentBookingId) {
                        return false;
                    }

                    // Check if this booking is for the current room
                    const bookingRoomId = booking.room?.room_id || booking.room;
                    if (bookingRoomId !== room.room_id) {
                        return false;
                    }

                    // Check date overlap - if we have selected dates
                    if (formData.check_in_date && formData.check_out_date) {
                        const newCheckIn = new Date(formData.check_in_date);
                        const newCheckOut = new Date(formData.check_out_date);
                        const bookingCheckIn = new Date(booking.check_in_date);
                        const bookingCheckOut = new Date(booking.check_out_date);

                        // Check for date overlap
                        return (
                            (newCheckIn < bookingCheckOut && newCheckOut > bookingCheckIn)
                        );
                    }

                    // If no dates selected yet, just filter out rooms with confirmed bookings
                    return true;
                });

                return !hasOverlappingBooking;
            });

            setRooms(availableRooms);
        } catch (err) {
            console.error('Error fetching rooms:', err);
            setError('Error fetching available rooms: ' + err.message);
        }
    };

    useEffect(() => {
        if (formData.check_in_date && formData.check_out_date) {
            fetchRooms();
        }
    }, [formData.check_in_date, formData.check_out_date]);

    // Load data on component mount
    useEffect(() => {
        fetchBookings();
        fetchGuests();
        fetchRooms();
    }, []);

    // Calculate number of nights and total price when dates or room changes
    useEffect(() => {
        if (formData.check_in_date && formData.check_out_date && formData.room) {
            // Calculate number of nights
            const checkIn = new Date(formData.check_in_date);
            const checkOut = new Date(formData.check_out_date);
            const diffTime = Math.abs(checkOut - checkIn);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            // Find the selected room's price
            const selectedRoom = rooms.find(room => room.room_id === parseInt(formData.room));
            const roomPrice = selectedRoom ? selectedRoom.price : 0;

            // Calculate total price
            const totalPrice = diffDays * roomPrice;

            setBookingDetails({
                number_of_nights: diffDays,
                price: totalPrice
            });
        }
    }, [formData.check_in_date, formData.check_out_date, formData.room, rooms]);

    // Handle form input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: name === 'room' || name === 'guest' ? parseInt(value) : value
        });
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // First create or update the booking
            const bookingUrl = isEditing
                ? `http://127.0.0.1:8000/api/bookings/${currentBookingId}/`
                : 'http://127.0.0.1:8000/api/bookings/';

            const bookingMethod = isEditing ? 'PUT' : 'POST';

            const bookingResponse = await fetch(bookingUrl, {
                method: bookingMethod,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (!bookingResponse.ok) {
                throw new Error(`Failed to ${isEditing ? 'update' : 'create'} booking`);
            }

            const bookingData = await bookingResponse.json();

            // Then create or update booking details
            if (!isEditing) {
                const detailsResponse = await fetch('http://127.0.0.1:8000/api/booking-details/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        booking: bookingData.booking_id,
                        number_of_nights: bookingDetails.number_of_nights,
                        price: bookingDetails.price
                    }),
                });

                if (!detailsResponse.ok) {
                    throw new Error('Failed to create booking details');
                }
            }

            // Reset form and fetch updated list
            setFormData({
                check_in_date: '',
                check_out_date: '',
                status: 'pending',
                guest: '',
                room: ''
            });
            setBookingDetails({
                number_of_nights: 0,
                price: 0
            });
            setShowAddForm(false);
            setIsEditing(false);
            setCurrentBookingId(null);
            fetchBookings();
            fetchRooms(); // Refresh available rooms
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Edit booking
    const handleEdit = async (bookingId) => {
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/bookings/${bookingId}/details/`);
            if (!response.ok) {
                throw new Error('Failed to fetch booking details');
            }

            const data = await response.json();

            setFormData({
                check_in_date: data.check_in_date,
                check_out_date: data.check_out_date,
                status: data.status,
                guest: data.guest.guest_id,
                room: data.room.room_id
            });

            if (data.details) {
                setBookingDetails({
                    number_of_nights: data.details.number_of_nights,
                    price: data.details.price
                });
            }

            setCurrentBookingId(bookingId);
            setIsEditing(true);
            setShowAddForm(true);
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Delete booking
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this booking?')) {
            try {
                const response = await fetch(`http://127.0.0.1:8000/api/bookings/${id}/`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete booking');
                }

                fetchBookings();
                fetchRooms(); // Refresh available rooms
            } catch (err) {
                setError(err.message);
                console.error(err);
            }
        }
    };

    // Modify the handleStatusChange function
    const handleStatusChange = async (id, newStatus) => {
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/bookings/${id}/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: newStatus }),
            });

            if (!response.ok) {
                throw new Error('Failed to update booking status');
            }

            fetchBookings();
            fetchRooms(); // Refresh available rooms after status change
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Format date for display
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    // Get guest name by ID
    const getGuestName = (guestId) => {
        const guest = guests.find(g => g.guest_id === guestId);
        return guest ? guest.name : 'Unknown Guest';
    };

    // Get room information by ID
    const getRoomInfo = (roomId) => {
        // Handle when roomId is actually a room object
        if (roomId && typeof roomId === 'object' && roomId.room_type) {
            return roomId.room_type;
        }
        
        // Handle when roomId is a numeric ID
        const room = rooms.find(r => r.room_id === roomId);
        return room ? room.room_type : 'Unknown Room';
    };
    
    const getRoomNumber = (roomId) => {
        // Handle when roomId is actually a room object
        if (roomId && typeof roomId === 'object' && roomId.room_number) {
            return roomId.room_number;
        }
        
        // Handle when roomId is a numeric ID
        const room = rooms.find(r => r.room_id === roomId);
        return room ? room.room_number : 'Unknown Number';
    };

    const filteredBookings = bookings
        .filter(booking => {
            // Make sure we safely access properties that might be null/undefined
            const guestName = booking.guest?.name ||
                (typeof booking.guest === 'number' ? getGuestName(booking.guest) : '');
            const roomType = booking.room?.room_type ||
                (typeof booking.room === 'number' ? getRoomInfo(booking.room) : '');
            const roomNumber = booking.room?.room_number ||
                (typeof booking.room === 'number' ? getRoomNumber(booking.room) : '');
            const bookingId = booking.booking_id?.toString() || '';

            // Check if any of these values match the search term
            const searchMatch =
                guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                roomType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                roomNumber.toString().includes(searchTerm) ||
                bookingId.includes(searchTerm);

            const statusMatch = filterStatus ? booking.status === filterStatus : true;

            return searchMatch && statusMatch;
        })
        .sort((a, b) => new Date(b.check_in_date) - new Date(a.check_in_date));


    return (
        <div className="p-6 bg-white mx-auto">
            <div className="max-w-7xl mx-auto">
                {/* Heading */}
                <h1 className="text-3xl font-bold mb-8 text-gray-800">Booking Management</h1>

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
                                placeholder="Search by guest name, room type, or booking ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        >
                            <option value="">All Statuses</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="pending">Pending</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                    <button
                        onClick={() => {
                            setFormData({
                                check_in_date: '',
                                check_out_date: '',
                                status: 'pending',
                                guest: '',
                                room: ''
                            });
                            setBookingDetails({
                                number_of_nights: 0,
                                price: 0
                            });
                            setIsEditing(false);
                            setShowAddForm(!showAddForm);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
                    >
                        {showAddForm ? 'Cancel' : 'Add New Booking'}
                    </button>
                </div>

                {/* Add/Edit form */}
                {showAddForm && (
                    <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Booking' : 'Add New Booking'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-700 mb-1">Guest</label>
                                    <select
                                        name="guest"
                                        value={formData.guest}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="">Select Guest</option>
                                        {guests.map(guest => (
                                            <option key={guest.guest_id} value={guest.guest_id}>
                                                {guest.name} - {guest.email}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Room</label>
                                    <select
                                        name="room"
                                        value={formData.room}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="">Select Room</option>
                                        {rooms.map(room => (
                                            <option key={room.room_id} value={room.room_id}>
                                                {room.room_type} - ${room.price}/night - Capacity: {room.capacity} - {room.room_number}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Check-in Date</label>
                                    <input
                                        type="date"
                                        name="check_in_date"
                                        value={formData.check_in_date}
                                        onChange={handleInputChange}
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Check-out Date</label>
                                    <input
                                        type="date"
                                        name="check_out_date"
                                        value={formData.check_out_date}
                                        onChange={handleInputChange}
                                        required
                                        min={formData.check_in_date || new Date().toISOString().split('T')[0]}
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
                                        <option value="pending">Pending</option>
                                        <option value="confirmed">Confirmed</option>
                                        <option value="cancelled">Cancelled</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Number of Nights</label>
                                    <input
                                        type="number"
                                        name="number_of_nights"
                                        value={bookingDetails.number_of_nights}
                                        onChange={handleInputChange}
                                        required
                                        min="1"
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Price</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={bookingDetails.price}
                                        onChange={handleInputChange}
                                        required
                                        min="0"
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
                            >
                                {isEditing ? 'Update Booking' : 'Add Booking'}
                            </button>
                        </form>
                    </div>
                )}
                {/* Booking Table */}

                {/* Bookings table */}
                {isLoading ? (
                    <div className="flex justify-center my-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="bg-white p-8 rounded-lg shadow text-center">
                        <p className="text-gray-500">No bookings found.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room Number</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredBookings.map((booking) => (
                                    <tr key={booking.booking_id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {booking.booking_id}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {booking.guest?.name || getGuestName(booking.guest)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {booking.room?.room_type || getRoomInfo(booking.room)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {booking.room?.room_number || getRoomNumber(booking.room)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            <div>Check-in: {formatDate(booking.check_in_date)}</div>
                                            <div>Check-out: {formatDate(booking.check_out_date)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <select
                                                value={booking.status}
                                                onChange={(e) => handleStatusChange(booking.booking_id, e.target.value)}
                                                className={`px-3 py-1 rounded-full text-sm font-medium 
                                    ${booking.status === 'confirmed' ? 'bg-green-100 text-green-800' : ''}
                                    ${booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                                    ${booking.status === 'cancelled' ? 'bg-red-100 text-red-800' : ''}
                                    ${booking.status === 'completed' ? 'bg-blue-100 text-blue-800' : ''}
                                `}
                                            >
                                                <option value="confirmed">Confirmed</option>
                                                <option value="pending">Pending</option>
                                                <option value="cancelled">Cancelled</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {booking.details ? (
                                                <>
                                                    <div>Nights: {booking.details.number_of_nights}</div>
                                                    <div>Total: ${booking.details.price}</div>
                                                </>
                                            ) : booking.booking_details ? (
                                                <>
                                                    <div>Nights: {booking.booking_details.number_of_nights}</div>
                                                    <div>Total: ${booking.booking_details.price}</div>
                                                </>
                                            ) : (
                                                <span className="text-gray-500">No details</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button
                                                onClick={() => handleEdit(booking.booking_id)}
                                                className="text-blue-600 hover:text-blue-900 mr-3"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(booking.booking_id)}
                                                className="text-red-600 hover:text-red-900"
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

                {/* Pagination */}


            </div>
        </div>
    );
};

export default BookingManagement;
