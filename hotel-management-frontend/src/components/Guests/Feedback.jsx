import React, { useState, useEffect } from 'react';

const FeedbackManagement = () => {
  // State management
  const [feedbacks, setFeedbacks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    rating: '',
    comments: '',
    feedback_date: '',
    guest: '',
    hotel: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentFeedbackId, setCurrentFeedbackId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [guestList, setGuestList] = useState([]);
  const [hotelList, setHotelList] = useState([]);

  // Fetch guests for dropdown
  const fetchGuests = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/guests/');
      if (!response.ok) throw new Error('Failed to fetch guests');
      const data = await response.json();
      setGuestList(data);
    } catch (err) {
      setError('Error fetching guests: ' + err.message);
      console.error(err);
    }
  };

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

  // Fetch feedback from API
  const fetchFeedbacks = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/feedback/');
      if (!response.ok) throw new Error(`Failed to fetch feedback: ${response.status}`);
      const data = await response.json();
      // Enrich data if guest or hotel is just an ID
      const enrichedFeedbacks = await Promise.all(data.map(async (feedback) => {
        let updatedFeedback = { ...feedback };
        if (feedback.guest && typeof feedback.guest === 'number') {
          const guestResponse = await fetch(`http://127.0.0.1:8000/api/guests/${feedback.guest}/`);
          if (guestResponse.ok) updatedFeedback.guest = await guestResponse.json();
        }
        if (feedback.hotel && typeof feedback.hotel === 'number') {
          const hotelResponse = await fetch(`http://127.0.0.1:8000/api/hotels/${feedback.hotel}/`);
          if (hotelResponse.ok) updatedFeedback.hotel = await hotelResponse.json();
        }
        return updatedFeedback;
      }));
      setFeedbacks(enrichedFeedbacks);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching feedback:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Load feedback, guests, and hotels on component mount
  useEffect(() => {
    fetchFeedbacks();
    fetchGuests();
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
        ? `http://127.0.0.1:8000/api/feedback/${currentFeedbackId}/`
        : 'http://127.0.0.1:8000/api/feedback/';
      const method = isEditing ? 'PUT' : 'POST';
      const payload = {
        ...formData,
        rating: parseInt(formData.rating),
        guest: parseInt(formData.guest),
        hotel: parseInt(formData.hotel),
        feedback_date: formData.feedback_date || null
      };
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Failed to ${isEditing ? 'update' : 'create'} feedback`);
      setFormData({ rating: '', comments: '', feedback_date: '', guest: '', hotel: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentFeedbackId(null);
      fetchFeedbacks();
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit feedback
  const handleEdit = (feedback) => {
    setFormData({
      rating: feedback.rating,
      comments: feedback.comments,
      feedback_date: feedback.feedback_date ? feedback.feedback_date.split('T')[0] : '',
      guest: feedback.guest?.guest_id || feedback.guest,
      hotel: feedback.hotel?.hotel_id || feedback.hotel
    });
    setCurrentFeedbackId(feedback.feedback_id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete feedback
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this feedback?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/feedback/${id}/`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete feedback');
        fetchFeedbacks();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Filter feedback based on search term
  const filteredFeedbacks = feedbacks.filter(feedback =>
    feedback.rating.toString().includes(searchTerm.toLowerCase()) ||
    feedback.comments.toLowerCase().includes(searchTerm.toLowerCase()) ||
    new Date(feedback.feedback_date).toLocaleDateString().toLowerCase().includes(searchTerm.toLowerCase()) ||
    feedback.guest?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    feedback.hotel?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-white mx-auto">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Feedback Management</h1>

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
              placeholder="Search feedback by rating, comments, date, guest, or hotel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => {
              setFormData({ rating: '', comments: '', feedback_date: '', guest: '', hotel: '' });
              setIsEditing(false);
              setShowAddForm(!showAddForm);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Feedback'}
          </button>
        </div>

        {/* Add/Edit form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Feedback' : 'Add New Feedback'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Rating (1-5)</label>
                  <input
                    type="number"
                    name="rating"
                    value={formData.rating}
                    onChange={handleInputChange}
                    required
                    min="1"
                    max="5"
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Feedback Date</label>
                  <input
                    type="date"
                    name="feedback_date"
                    value={formData.feedback_date}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-gray-700 mb-1">Comments</label>
                  <textarea
                    name="comments"
                    value={formData.comments}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Guest</label>
                  <select
                    name="guest"
                    value={formData.guest}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select a guest</option>
                    {guestList.map(guest => (
                      <option key={guest.guest_id} value={guest.guest_id}>
                        {guest.name}
                      </option>
                    ))}
                  </select>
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
                  {isEditing ? 'Update Feedback' : 'Add Feedback'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Feedback Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading feedback...</p>
            </div>
          ) : filteredFeedbacks.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rating
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Comments
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Feedback Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Guest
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
                  {filteredFeedbacks.map((feedback) => (
                    <tr key={feedback.feedback_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{feedback.rating}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{feedback.comments}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(feedback.feedback_date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{feedback.guest?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{feedback.hotel?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(feedback)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(feedback.feedback_id)}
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
              No feedback found. {searchTerm && 'Try adjusting your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackManagement;