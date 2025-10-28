import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  // State management
  const [stats, setStats] = useState({
    bookings: 0,
    orders: 0,
    guests: 0,
    staff: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from APIs
  const fetchStats = async () => {
    setIsLoading(true);
    try {
      // Fetch bookings
      const bookingsResponse = await fetch('http://127.0.0.1:8000/api/bookings/');
      if (!bookingsResponse.ok) throw new Error('Failed to fetch bookings');
      const bookingsData = await bookingsResponse.json();
      const bookingsCount = Array.isArray(bookingsData) ? bookingsData.length : bookingsData.count || bookingsData.length;

      // Fetch orders
      const ordersResponse = await fetch('http://127.0.0.1:8000/api/orders/');
      if (!ordersResponse.ok) throw new Error('Failed to fetch orders');
      const ordersData = await ordersResponse.json();
      const ordersCount = Array.isArray(ordersData) ? ordersData.length : ordersData.count || ordersData.length;

      // Fetch guests
      const guestsResponse = await fetch('http://127.0.0.1:8000/api/guests/');
      if (!guestsResponse.ok) throw new Error('Failed to fetch guests');
      const guestsData = await guestsResponse.json();
      const guestsCount = Array.isArray(guestsData) ? guestsData.length : guestsData.count || guestsData.length;

      // Fetch staff
      const staffResponse = await fetch('http://127.0.0.1:8000/api/staff/');
      if (!staffResponse.ok) throw new Error('Failed to fetch staff');
      const staffData = await staffResponse.json();
      const staffCount = Array.isArray(staffData) ? staffData.length : staffData.count || staffData.length;

      setStats({
        bookings: bookingsCount,
        orders: ordersCount,
        guests: guestsCount,
        staff: staffCount
      });
      setError(null);
    } catch (err) {
      setError('Error fetching dashboard statistics: ' + err.message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="p-6 bg-white mx-auto min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Dashboard - {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</h1>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
            {error}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Bookings Card */}
          <div className="bg-blue-100 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-blue-800 mb-2">Total Bookings</h2>
            {isLoading ? (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-300 border-t-blue-600"></div>
              </div>
            ) : (
              <p className="text-3xl font-bold text-blue-700">{stats.bookings}</p>
            )}
          </div>

          {/* Orders Card */}
          <div className="bg-green-100 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-green-800 mb-2">Total Orders</h2>
            {isLoading ? (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-green-300 border-t-green-600"></div>
              </div>
            ) : (
              <p className="text-3xl font-bold text-green-700">{stats.orders}</p>
            )}
          </div>

          {/* Guests Card */}
          <div className="bg-yellow-100 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-yellow-800 mb-2">Total Guests</h2>
            {isLoading ? (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-yellow-300 border-t-yellow-600"></div>
              </div>
            ) : (
              <p className="text-3xl font-bold text-yellow-700">{stats.guests}</p>
            )}
          </div>

          {/* Staff Card */}
          <div className="bg-purple-100 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-purple-800 mb-2">Total Staff</h2>
            {isLoading ? (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-purple-300 border-t-purple-600"></div>
              </div>
            ) : (
              <p className="text-3xl font-bold text-purple-700">{stats.staff}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;