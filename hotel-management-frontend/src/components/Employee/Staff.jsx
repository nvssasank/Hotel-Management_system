import React, { useState, useEffect } from 'react';

const StaffManagement = () => {
  // State management
  const [staff, setStaff] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    salary: '',
    contact: '',
    hotel: '' // Will store hotel_id
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentStaffId, setCurrentStaffId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hotels, setHotels] = useState([]); // For hotel dropdown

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
      setError('Error fetching hotels: ' + err.message);
      console.error(err);
    }
  };

  // Modify your fetchStaff function to avoid the extra API call:
const fetchStaff = async () => {
  setIsLoading(true);
  try {
    const response = await fetch('http://127.0.0.1:8000/api/staff/');
    if (!response.ok) {
      throw new Error('Failed to fetch staff');
    }
    const data = await response.json();
    
    // If hotel is just an ID, fetch the hotel details separately
    const enrichedStaff = await Promise.all(data.map(async (staffMember) => {
      if (staffMember.hotel && typeof staffMember.hotel === 'number') {
        // Fetch hotel details instead of staff details
        try {
          const hotelResponse = await fetch(`http://127.0.0.1:8000/api/hotels/${staffMember.hotel}/`);
          if (hotelResponse.ok) {
            const hotelData = await hotelResponse.json();
            return { ...staffMember, hotel: hotelData };
          }
        } catch (err) {
          console.error(`Could not fetch hotel details for staff ${staffMember.staff_id}`);
        }
      }
      return staffMember;
    }));
    
    setStaff(enrichedStaff);
    setError(null);
  } catch (err) {
    setError('Error fetching staff: ' + err.message);
    console.error(err);
  } finally {
    setIsLoading(false);
  }
};

  // Load staff and hotels on component mount
  useEffect(() => {
    fetchStaff();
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
        ? `http://127.0.0.1:8000/api/staff/${currentStaffId}/`
        : 'http://127.0.0.1:8000/api/staff/';

      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          hotel: parseInt(formData.hotel) // Ensure hotel is sent as an ID
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${isEditing ? 'update' : 'create'} staff`);
      }

      // Reset form and fetch updated list
      setFormData({ name: '', role: '', salary: '', contact: '', hotel: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentStaffId(null);
      fetchStaff();
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit staff
  const handleEdit = (staffMember) => {
    setFormData({
      name: staffMember.name,
      role: staffMember.role,
      salary: staffMember.salary,
      contact: staffMember.contact,
      hotel: staffMember.hotel?.hotel_id || staffMember.hotel // Handle both cases
    });
    setCurrentStaffId(staffMember.staff_id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete staff
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this staff member?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/staff/${id}/`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete staff');
        }

        fetchStaff();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Filter staff based on search term
  const filteredStaff = staff.filter(staffMember =>
    staffMember.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staffMember.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staffMember.contact.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-white mx-auto">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Staff Management</h1>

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
              placeholder="Search staff by name, role, or contact..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => {
              setFormData({ name: '', role: '', salary: '', contact: '', hotel: '' });
              setIsEditing(false);
              setShowAddForm(!showAddForm);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Staff'}
          </button>
        </div>

        {/* Add/Edit form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Staff' : 'Add New Staff'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Name</label>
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
                  <label className="block text-gray-700 mb-1">Role</label>
                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Salary</label>
                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleInputChange}
                    required
                    step="0.01"
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Contact</label>
                  <input
                    type="text"
                    name="contact"
                    value={formData.contact}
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
                  {isEditing ? 'Update Staff' : 'Add Staff'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Staff Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading staff...</p>
            </div>
          ) : filteredStaff.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Salary
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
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
                  {filteredStaff.map((staffMember) => (
                    <tr key={staffMember.staff_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{staffMember.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{staffMember.role}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">${staffMember.salary}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{staffMember.contact}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{staffMember.hotel?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(staffMember)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(staffMember.staff_id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                          <a
                            href={`/staff/${staffMember.staff_id}/details`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View Details
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              No staff found. {searchTerm && 'Try adjusting your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffManagement;