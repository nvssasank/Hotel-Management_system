import React, { useState, useEffect } from 'react';

const RestaurantManagement = () => {
  // State management
  const [restaurants, setRestaurants] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    cuisine_type: '',
    opening_hours: '',
    hotel: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentRestaurantId, setCurrentRestaurantId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hotels, setHotels] = useState([]);

  // Fetch restaurants from API
  const fetchRestaurants = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/restaurants/');
      if (!response.ok) {
        throw new Error('Failed to fetch restaurants');
      }
      const data = await response.json();
      setRestaurants(data);
      setError(null);
    } catch (err) {
      setError('Error fetching restaurants: ' + err.message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch hotels for dropdown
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

  // Load restaurants and hotels on component mount
  useEffect(() => {
    fetchRestaurants();
    fetchHotels();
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
        ? `http://127.0.0.1:8000/api/restaurants/${currentRestaurantId}/` 
        : 'http://127.0.0.1:8000/api/restaurants/';
      
      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${isEditing ? 'update' : 'create'} restaurant`);
      }

      // Reset form and fetch updated list
      setFormData({ name: '', cuisine_type: '', opening_hours: '', hotel: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentRestaurantId(null);
      fetchRestaurants();
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit restaurant
  const handleEdit = (restaurant) => {
    setFormData({
      name: restaurant.name,
      cuisine_type: restaurant.cuisine_type,
      opening_hours: restaurant.opening_hours,
      hotel: restaurant.hotel
    });
    setCurrentRestaurantId(restaurant.restaurant_id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete restaurant
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this restaurant?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/restaurants/${id}/`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete restaurant');
        }

        fetchRestaurants();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Filter restaurants based on search term
  const filteredRestaurants = restaurants.filter(restaurant => 
    restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (restaurant.cuisine_type && restaurant.cuisine_type.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Get hotel name by ID
  const getHotelName = (hotelId) => {
    const hotel = hotels.find(h => h.hotel_id === hotelId);
    return hotel ? hotel.name : 'Unknown Hotel';
  };

  return (
    <div className="p-6 bg-white mx-auto">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Restaurant Management</h1>
        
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
              placeholder="Search restaurants by name or cuisine type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => {
              setFormData({ name: '', cuisine_type: '', opening_hours: '', hotel: '' });
              setIsEditing(false);
              setShowAddForm(!showAddForm);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Restaurant'}
          </button>
        </div>
        
        {/* Add/Edit form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Restaurant' : 'Add New Restaurant'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Restaurant Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Cuisine Type</label>
                  <input
                    type="text"
                    name="cuisine_type"
                    value={formData.cuisine_type}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Opening Hours</label>
                  <input
                    type="text"
                    name="opening_hours"
                    value={formData.opening_hours}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="e.g. 9:00 AM - 10:00 PM"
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
                    <option value="">Select Hotel</option>
                    {hotels.map(hotel => (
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
                  {isEditing ? 'Update Restaurant' : 'Add Restaurant'}
                </button>
              </div>
            </form>
          </div>
        )}
        
        {/* Restaurants Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading restaurants...</p>
            </div>
          ) : filteredRestaurants.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Restaurant Name
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cuisine Type
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Opening Hours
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
                  {filteredRestaurants.map((restaurant) => (
                    <tr key={restaurant.restaurant_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{restaurant.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{restaurant.cuisine_type}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{restaurant.opening_hours}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{getHotelName(restaurant.hotel)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => handleEdit(restaurant)} 
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(restaurant.restaurant_id)} 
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
              No restaurants found. {searchTerm && 'Try adjusting your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantManagement;