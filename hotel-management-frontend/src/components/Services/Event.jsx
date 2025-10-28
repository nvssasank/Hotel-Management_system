import React, { useState, useEffect } from 'react';

const EventManagement = () => {
  // State management
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    event_name: '',
    event_date: '',
    location: '',
    capacity: '',
    hotel: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentEventId, setCurrentEventId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hotelList, setHotelList] = useState([]);

  // Fetch hotels for dropdown
  const fetchHotels = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/hotels/');
      if (!response.ok) throw new Error('Failed to fetch hotels');
      const data = await response.json();
      setHotelList(data);
    } catch (err) {
      setError('Error fetching hotels: ' + err.message);
      console.error(err);
    }
  };

  // Fetch events from API
  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/events/');
      if (!response.ok) throw new Error(`Failed to fetch events: ${response.status}`);
      const data = await response.json();
      // Enrich data if hotel is just an ID
      const enrichedEvents = await Promise.all(data.map(async (event) => {
        if (event.hotel && typeof event.hotel === 'number') {
          const hotelResponse = await fetch(`http://127.0.0.1:8000/api/hotels/${event.hotel}/`);
          if (!hotelResponse.ok) throw new Error('Failed to fetch hotel details');
          const hotelDetail = await hotelResponse.json();
          return { ...event, hotel: hotelDetail };
        }
        return event;
      }));
      setEvents(enrichedEvents);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching events:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Load events and hotels on component mount
  useEffect(() => {
    fetchEvents();
    fetchHotels();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isEditing
        ? `http://127.0.0.1:8000/api/events/${currentEventId}/`
        : 'http://127.0.0.1:8000/api/events/';

      const method = isEditing ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        capacity: parseInt(formData.capacity),
        hotel: parseInt(formData.hotel),
        event_date: formData.event_date || null
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`Failed to ${isEditing ? 'update' : 'create'} event`);

      setFormData({ event_name: '', event_date: '', location: '', capacity: '', hotel: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentEventId(null);
      fetchEvents();
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit event
  const handleEdit = (event) => {
    setFormData({
      event_name: event.event_name,
      event_date: event.event_date ? event.event_date.split('T')[0] : '',
      location: event.location,
      capacity: event.capacity,
      hotel: event.hotel?.hotel_id || event.hotel
    });
    setCurrentEventId(event.event_id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete event
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/events/${id}/`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete event');
        fetchEvents();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Filter events based on search term
  const filteredEvents = events.filter(event =>
    event.event_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    new Date(event.event_date).toLocaleDateString().toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.capacity.toString().includes(searchTerm.toLowerCase()) ||
    event.hotel?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-white mx-auto">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Event Management</h1>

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
              placeholder="Search events by name, date, location, capacity, or hotel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => {
              setFormData({ event_name: '', event_date: '', location: '', capacity: '', hotel: '' });
              setIsEditing(false);
              setShowAddForm(!showAddForm);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Event'}
          </button>
        </div>

        {/* Add/Edit form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Event' : 'Add New Event'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Event Name</label>
                  <input
                    type="text"
                    name="event_name"
                    value={formData.event_name}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Event Date</label>
                  <input
                    type="date"
                    name="event_date"
                    value={formData.event_date}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Capacity</label>
                  <input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Hotel</label>
                  <select
                    name="hotel"
                    value={formData.hotel}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select a hotel</option>
                    {hotelList.map(hotel => (
                      <option key={hotel.hotel_id} value={hotel.hotel_id}>
                        {hotel.name}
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
                  {isEditing ? 'Update Event' : 'Add Event'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Events Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading events...</p>
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Event Name
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Event Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Capacity
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Hotel
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredEvents.map((event) => (
                    <tr key={event.event_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{event.event_name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(event.event_date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{event.location}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{event.capacity}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{event.hotel?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(event)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(event.event_id)}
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
              No events found. {searchTerm && 'Try adjusting your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventManagement;