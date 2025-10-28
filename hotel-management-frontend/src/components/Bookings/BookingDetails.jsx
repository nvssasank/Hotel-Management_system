import React, { useState, useEffect } from 'react';

const BookingDetails = () => {
  // State management
  const [bookingDetails, setBookingDetails] = useState([]);
  const [bookingList, setBookingList] = useState([]); // List of bookings for dropdown
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    booking_detail_id: '',
    booking: '',
    number_of_nights: '',
    price: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentDetailId, setCurrentDetailId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch booking details
  const fetchBookingDetails = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/booking-details/');
      if (!response.ok) throw new Error('Failed to fetch booking details');
      const data = await response.json();
      setBookingDetails(data);
      setError(null);
    } catch (err) {
      setError('Error fetching booking details: ' + err.message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch bookings for dropdown
  const fetchBookings = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/bookings/');
      if (!response.ok) throw new Error('Failed to fetch bookings');
      const data = await response.json();
      setBookingList(data);
    } catch (err) {
      setError('Error fetching bookings: ' + err.message);
      console.error(err);
    }
  };

  // Calculate number of nights based on booking dates
  const calculateNights = (checkInDate, checkOutDate) => {
    if (!checkInDate || !checkOutDate) return '';
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const diffTime = Math.abs(checkOut - checkIn);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays.toString();
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'booking') {
      const selectedBooking = bookingList.find(b => b.booking_id === parseInt(value));
      const nights = selectedBooking ? calculateNights(selectedBooking.check_in_date, selectedBooking.check_out_date) : '';
      setFormData(prev => ({
        ...prev,
        [name]: value,
        number_of_nights: nights,
        price: '' // Reset price to allow manual input
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isEditing
        ? `http://127.0.0.1:8000/api/booking-details/${currentDetailId}/`
        : 'http://127.0.0.1:8000/api/booking-details/';
      const method = isEditing ? 'PUT' : 'POST';
      const payload = {
        ...formData,
        booking: parseInt(formData.booking),
        number_of_nights: parseFloat(formData.number_of_nights),
        price: parseFloat(formData.price)
      };
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Failed to ${isEditing ? 'update' : 'create'} booking detail`);
      setFormData({ booking_detail_id: '', booking: '', number_of_nights: '', price: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentDetailId(null);
      fetchBookingDetails();
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit booking detail
  const handleEdit = (detail) => {
    const selectedBooking = bookingList.find(b => b.booking_id === detail.booking);
    const nights = selectedBooking ? calculateNights(selectedBooking.check_in_date, selectedBooking.check_out_date) : detail.number_of_nights;
    setFormData({
      booking_detail_id: detail.booking_detail_id,
      booking: detail.booking,
      number_of_nights: nights,
      price: detail.price
    });
    setCurrentDetailId(detail.booking_detail_id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete booking detail
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this booking detail?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/booking-details/${id}/`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete booking detail');
        fetchBookingDetails();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchBookingDetails();
    fetchBookings();
  }, []);

  return (
    <div className="p-6 bg-white mx-auto min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Booking Details Management</h1>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
            {error}
          </div>
        )}

        {/* Add Button */}
        <div className="mb-6">
          <button
            onClick={() => {
              setFormData({ booking_detail_id: '', booking: '', number_of_nights: '', price: '' });
              setShowAddForm(!showAddForm);
              setIsEditing(false);
              setError(null);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Booking Detail'}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Booking Detail' : 'Add New Booking Detail'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Booking</label>
                  <select
                    name="booking"
                    value={formData.booking}
                    onChange={handleInputChange}
                    required
                    disabled={isEditing} // Prevent changing booking when editing
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select a booking</option>
                    {bookingList.map(booking => (
                      <option key={booking.booking_id} value={booking.booking_id}>
                        Booking {booking.booking_id} - {booking.check_in_date} to {booking.check_out_date}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Number of Nights</label>
                  <input
                    type="number"
                    name="number_of_nights"
                    value={formData.number_of_nights}
                    onChange={handleInputChange}
                    required
                    readOnly={isEditing} // Prevent changing calculated nights when editing
                    className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Price ($)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={!formData.booking || !formData.number_of_nights || !formData.price}
                  className={`px-4 py-2 rounded-md shadow transition duration-200 ${
                    !formData.booking || !formData.number_of_nights || !formData.price
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {isEditing ? 'Update Booking Detail' : 'Add Booking Detail'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Booking Details Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading booking details...</p>
            </div>
          ) : bookingDetails.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Booking ID
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Number of Nights
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price ($)
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {bookingDetails.map((detail) => (
                    <tr key={detail.booking_detail_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{detail.booking}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{detail.number_of_nights}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{detail.price.toFixed(2)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(detail)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(detail.booking_detail_id)}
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
              No booking details found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;