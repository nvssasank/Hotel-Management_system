import React, { useState, useEffect } from 'react';

const PaymentManagement = () => {
  // State management
  const [payments, setPayments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    payment_date: '',
    payment_method: '',
    status: 'pending',
    booking: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentPaymentId, setCurrentPaymentId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookingList, setBookingList] = useState([]);
  const [bookingDetailsMap, setBookingDetailsMap] = useState({}); // Cache booking details
  const [successMessage, setSuccessMessage] = useState(null);

  // Payment status choices
  const paymentStatusChoices = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' }
  ];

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

  // Fetch payments from API
  const fetchPayments = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/payments/');
      if (!response.ok) throw new Error(`Failed to fetch payments: ${response.status}`);
      const data = await response.json();
      // Enrich data if booking is just an ID
      const enrichedPayments = await Promise.all(data.map(async (payment) => {
        if (payment.booking && typeof payment.booking === 'number') {
          try {
            const bookingResponse = await fetch(`http://127.0.0.1:8000/api/bookings/${payment.booking}/`);
            if (bookingResponse.ok) {
              payment.booking = await bookingResponse.json();
            } else if (bookingResponse.status === 404) {
              // If booking is not found (was deleted), store only the ID
              payment.bookingId = payment.booking;
              payment.booking = { booking_id: `${payment.booking} (Deleted)` };
            }
          } catch (err) {
            console.error(`Error fetching booking ${payment.booking}:`, err);
            payment.bookingId = payment.booking;
            payment.booking = { booking_id: `${payment.booking} (Error)` };
          }
        }
        return payment;
      }));
      setPayments(enrichedPayments);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching payments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch booking details to get the price
  const fetchBookingDetails = async (bookingId) => {
    if (!bookingId) {
      setFormData(prev => ({ ...prev, amount: '' }));
      return;
    }

    // Check if we already have the booking details in the map
    if (bookingDetailsMap[bookingId]) {
      setFormData(prev => ({ ...prev, amount: bookingDetailsMap[bookingId].price.toString() }));
      return;
    }

    try {
      // Use the details endpoint instead
      const response = await fetch(`http://127.0.0.1:8000/api/bookings/${bookingId}/details/`);
      if (!response.ok) {
        // Fallback to regular booking endpoint if details endpoint fails
        const bookingResponse = await fetch(`http://127.0.0.1:8000/api/bookings/${bookingId}/`);
        if (!bookingResponse.ok) throw new Error('Failed to fetch booking details');
        const bookingData = await bookingResponse.json();
        
        if (bookingData.details && bookingData.details.price) {
          const price = bookingData.details.price;
          setBookingDetailsMap(prev => ({
            ...prev,
            [bookingId]: { price }
          }));
          setFormData(prev => ({ ...prev, amount: price.toString() }));
        } else {
          // Direct fetch for booking details as a fallback
          const detailsResponse = await fetch(`http://127.0.0.1:8000/api/booking-details/?booking=${bookingId}`);
          if (detailsResponse.ok) {
            const detailsData = await detailsResponse.json();
            if (detailsData.length > 0 && detailsData[0].price) {
              const price = detailsData[0].price;
              setBookingDetailsMap(prev => ({
                ...prev,
                [bookingId]: { price }
              }));
              setFormData(prev => ({ ...prev, amount: price.toString() }));
              return;
            }
          }
          setError('No booking details found for the selected booking.');
          setFormData(prev => ({ ...prev, amount: '' }));
        }
      } else {
        // Process response from details endpoint
        const detailData = await response.json();
        if (detailData.details && detailData.details.price) {
          const price = detailData.details.price;
          setBookingDetailsMap(prev => ({
            ...prev,
            [bookingId]: { price }
          }));
          setFormData(prev => ({ ...prev, amount: price.toString() }));
        } else {
          setError('No pricing information found for the selected booking.');
          setFormData(prev => ({ ...prev, amount: '' }));
        }
      }
    } catch (err) {
      setError('Error fetching booking details: ' + err.message);
      console.error(err);
      setFormData(prev => ({ ...prev, amount: '' }));
    }
  };

  // Load payments and bookings on component mount
  useEffect(() => {
    fetchPayments();
    fetchBookings();
  }, []);

  // Clear success message after 5 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'booking') {
      setFormData(prev => ({ ...prev, [name]: value }));
      fetchBookingDetails(value); // Fetch booking details when booking changes
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Handle payment status changes, including special logic for "completed" status
  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    setFormData(prev => ({ ...prev, status: newStatus }));
    
    // Show confirmation dialog if status is being changed to "completed"
    if (newStatus === 'completed' && !isEditing) {
      if (window.confirm('Setting status to "Completed" will delete the booking after payment is processed. Continue?')) {
        setFormData(prev => ({ ...prev, status: newStatus }));
      } else {
        setFormData(prev => ({ ...prev, status: 'pending' }));
        e.target.value = 'pending'; // Reset the select element value
      }
    } else if (newStatus === 'completed' && isEditing) {
      if (window.confirm('Setting status to "Completed" will delete the booking after payment is processed. Continue?')) {
        setFormData(prev => ({ ...prev, status: newStatus }));
      } else {
        // Keep the previous status
        setFormData(prev => ({ ...prev, status: prev.status }));
        e.target.value = formData.status; // Reset the select element value
      }
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isEditing
        ? `http://127.0.0.1:8000/api/payments/${currentPaymentId}/`
        : 'http://127.0.0.1:8000/api/payments/';
      const method = isEditing ? 'PUT' : 'POST';
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount),
        booking: parseInt(formData.booking),
        payment_date: formData.payment_date || null
      };
      
      // Send the payment request
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) throw new Error(`Failed to ${isEditing ? 'update' : 'create'} payment`);
      
      const paymentData = await response.json();
      
      // If payment status is "completed", delete the booking
      if (payload.status === 'completed') {
        try {
          const deleteResponse = await fetch(`http://127.0.0.1:8000/api/bookings/${payload.booking}/`, {
            method: 'DELETE',
          });
          
          if (!deleteResponse.ok) {
            // If booking deletion fails, show warning but continue
            console.warn(`Warning: Payment was processed but booking #${payload.booking} could not be deleted.`);
            setSuccessMessage(`Payment ${isEditing ? 'updated' : 'created'} successfully, but booking could not be deleted.`);
          } else {
            setSuccessMessage(`Payment ${isEditing ? 'updated' : 'created'} successfully and booking #${payload.booking} was deleted.`);
          }
        } catch (deleteErr) {
          console.error('Error deleting booking:', deleteErr);
          setSuccessMessage(`Payment ${isEditing ? 'updated' : 'created'} successfully, but there was an error deleting the booking.`);
        }
      } else {
        setSuccessMessage(`Payment ${isEditing ? 'updated' : 'created'} successfully.`);
      }
      
      // Reset form and refresh data
      setFormData({ amount: '', payment_date: '', payment_method: '', status: 'pending', booking: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentPaymentId(null);
      fetchPayments();
      fetchBookings(); // Refresh bookings list after potential deletion
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit payment
  const handleEdit = (payment) => {
    setFormData({
      amount: payment.amount,
      payment_date: payment.payment_date ? payment.payment_date.split('T')[0] : '',
      payment_method: payment.payment_method,
      status: payment.status,
      booking: payment.booking?.booking_id || payment.booking
    });
    setCurrentPaymentId(payment.payment_id);
    setIsEditing(true);
    setShowAddForm(true);
    // Ensure amount is set correctly for the booking
    fetchBookingDetails(payment.booking?.booking_id || payment.booking);
  };

  // Delete payment
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this payment?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/payments/${id}/`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete payment');
        setSuccessMessage('Payment deleted successfully.');
        fetchPayments();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Process refund for a payment
  const handleRefund = async (paymentId) => {
    if (window.confirm('Are you sure you want to process a refund for this payment?')) {
      try {
        const payment = payments.find(p => p.payment_id === paymentId);
        if (payment.status !== 'completed') {
          setError('Refund can only be processed for completed payments.');
          return;
        }
        const response = await fetch(`http://127.0.0.1:8000/api/payments/${paymentId}/`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payment, status: 'refunded' }),
        });
        if (!response.ok) throw new Error('Failed to process refund');
        setSuccessMessage('Refund processed successfully.');
        fetchPayments();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Filter payments based on search term and status
  const filteredPayments = payments.filter(payment => {
    const matchesSearch = (
      payment.amount.toString().includes(searchTerm.toLowerCase()) ||
      new Date(payment.payment_date).toLocaleDateString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.payment_method.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (payment.booking?.booking_id?.toString() || '').includes(searchTerm.toLowerCase())
    );
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate total amount of filtered payments
  const totalAmount = filteredPayments.reduce((sum, payment) => sum + payment.amount, 0).toFixed(2);

  return (
    <div className="p-6 bg-white mx-auto">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Payment Management</h1>

        {/* Success message */}
        {successMessage && (
          <div className="mb-4 p-4 bg-green-100 text-green-700 rounded-md">
            {successMessage}
            <button 
              onClick={() => setSuccessMessage(null)} 
              className="ml-2 text-green-700 hover:text-green-900"
            >
              ×
            </button>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
            {error}
            <button 
              onClick={() => setError(null)} 
              className="ml-2 text-red-700 hover:text-red-900"
            >
              ×
            </button>
          </div>
        )}

        {/* Search, Filter, and Add section */}
        <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
          <div className="relative w-full md:w-1/3">
            <input
              type="text"
              placeholder="Search payments by amount, date, method, status, or booking ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="relative w-full md:w-1/3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {paymentStatusChoices.map(choice => (
                <option key={choice.value} value={choice.value}>
                  {choice.label}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => {
              setFormData({ amount: '', payment_date: '', payment_method: '', status: 'pending', booking: '' });
              setShowAddForm(!showAddForm);
              setIsEditing(false);
              setError(null);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Payment'}
          </button>
        </div>

        {/* Add/Edit form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">
              {isEditing ? 'Edit Payment' : 'Add New Payment'}
            </h2>
            {isEditing && formData.status === 'completed' && (
              <div className="mb-4 p-2 bg-yellow-100 text-yellow-800 rounded-md text-sm">
                Note: This payment is marked as completed. The associated booking may have already been deleted.
              </div>
            )}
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
                  <label className="block text-gray-700 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    readOnly
                    className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Payment Date</label>
                  <input
                    type="date"
                    name="payment_date"
                    value={formData.payment_date}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Payment Method</label>
                  <input
                    type="text"
                    name="payment_method"
                    value={formData.payment_method}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleStatusChange} // Use special handler for status changes
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    {paymentStatusChoices.filter(choice => choice.value !== 'all').map(choice => (
                      <option key={choice.value} value={choice.value}>
                        {choice.label}
                      </option>
                    ))}
                  </select>
                  {formData.status === 'completed' && (
                    <p className="mt-1 text-sm text-red-600">
                      Note: Booking will be deleted when payment is marked as completed
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={!formData.amount} // Disable submit if amount is not set
                  className={`px-4 py-2 rounded-md shadow transition duration-200 ${
                    !formData.amount
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {isEditing ? 'Update Payment' : 'Add Payment'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Total Amount Summary */}
        <div className="mb-6 p-4 bg-gray-100 rounded-md">
          <p className="text-lg font-medium text-gray-700">
            Total Amount of Filtered Payments: $<span className="font-bold">{totalAmount}</span>
          </p>
        </div>

        {/* Payments Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading payments...</p>
            </div>
          ) : filteredPayments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount ($)
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payment Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payment Method
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Booking ID
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPayments.map((payment) => (
                    <tr key={payment.payment_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{payment.amount.toFixed(2)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(payment.payment_date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{payment.payment_method}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm capitalize px-2 py-1 rounded-md inline-block ${
                          payment.status === 'completed' ? 'bg-green-100 text-green-800' :
                          payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                          payment.status === 'refunded' ? 'bg-purple-100 text-purple-800' :
                          'text-gray-500'
                        }`}>
                          {payment.status}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {(payment.booking?.booking_id || 'N/A')}
                          {payment.status === 'completed' && !(payment.booking?.booking_id?.toString().includes('Deleted')) && (
                            <span className="ml-1 text-xs bg-gray-200 px-1 py-0.5 rounded">Booking will be deleted</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(payment)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(payment.payment_id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                          {payment.status === 'completed' && (
                            <button
                              onClick={() => handleRefund(payment.payment_id)}
                              className="text-yellow-600 hover:text-yellow-900"
                            >
                              Process Refund
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              No payments found. {searchTerm && 'Try adjusting your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentManagement;