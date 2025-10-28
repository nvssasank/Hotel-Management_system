import React, { useState, useEffect } from 'react';

const GuestServiceManagement = () => {
  // State management
  const [guestServices, setGuestServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    date_availed: '',
    charge: '',
    guest: '',
    service: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentGuestServiceId, setCurrentGuestServiceId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [guestList, setGuestList] = useState([]);
  const [serviceList, setServiceList] = useState([]);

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

  // Fetch services for dropdown
  const fetchServices = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/services/');
      if (!response.ok) throw new Error('Failed to fetch services');
      const data = await response.json();
      setServiceList(data);
    } catch (err) {
      setError('Error fetching services: ' + err.message);
      console.error(err);
    }
  };

  // Fetch guest services from API
  const fetchGuestServices = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/guest-services/');
      if (!response.ok) throw new Error(`Failed to fetch guest services: ${response.status}`);
      const data = await response.json();
      // Enrich data if guest or service is just an ID
      const enrichedServices = await Promise.all(data.map(async (service) => {
        let updatedService = { ...service };
        if (service.guest && typeof service.guest === 'number') {
          const guestResponse = await fetch(`http://127.0.0.1:8000/api/guests/${service.guest}/`);
          if (guestResponse.ok) updatedService.guest = await guestResponse.json();
        }
        if (service.service && typeof service.service === 'number') {
          const serviceResponse = await fetch(`http://127.0.0.1:8000/api/services/${service.service}/`);
          if (serviceResponse.ok) updatedService.service = await serviceResponse.json();
        }
        return updatedService;
      }));
      setGuestServices(enrichedServices);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching guest services:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Load guest services, guests, and services on component mount
  useEffect(() => {
    fetchGuestServices();
    fetchGuests();
    fetchServices();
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
        ? `http://127.0.0.1:8000/api/guest-services/${currentGuestServiceId}/`
        : 'http://127.0.0.1:8000/api/guest-services/';
      const method = isEditing ? 'PUT' : 'POST';
      const payload = {
        ...formData,
        charge: parseFloat(formData.charge),
        guest: parseInt(formData.guest),
        service: parseInt(formData.service),
        date_availed: formData.date_availed || null
      };
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Failed to ${isEditing ? 'update' : 'create'} guest service`);
      setFormData({ date_availed: '', charge: '', guest: '', service: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentGuestServiceId(null);
      fetchGuestServices();
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit guest service
  const handleEdit = (service) => {
    setFormData({
      date_availed: service.date_availed ? service.date_availed.split('T')[0] : '',
      charge: service.charge,
      guest: service.guest?.guest_id || service.guest,
      service: service.service?.service_id || service.service
    });
    setCurrentGuestServiceId(service.guest_service_id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete guest service
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this guest service?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/guest-services/${id}/`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete guest service');
        fetchGuestServices();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Filter guest services based on search term
  const filteredGuestServices = guestServices.filter(service =>
    new Date(service.date_availed).toLocaleDateString().toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.charge.toString().includes(searchTerm.toLowerCase()) ||
    service.guest?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.service?.service_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-white mx-auto">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Guest Service Management</h1>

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
              placeholder="Search guest services by date, charge, guest, or service..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => {
              setFormData({ date_availed: '', charge: '', guest: '', service: '' });
              setIsEditing(false);
              setShowAddForm(!showAddForm);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Guest Service'}
          </button>
        </div>

        {/* Add/Edit form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Guest Service' : 'Add New Guest Service'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Date Availed</label>
                  <input
                    type="date"
                    name="date_availed"
                    value={formData.date_availed}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Charge ($)</label>
                  <input
                    type="number"
                    name="charge"
                    value={formData.charge}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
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
                  <label className="block text-gray-700 mb-1">Service</label>
                  <select
                    name="service"
                    value={formData.service}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select a service</option>
                    {serviceList.map(service => (
                      <option key={service.service_id} value={service.service_id}>
                        {service.service_name} (${service.price.toFixed(2)})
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
                  {isEditing ? 'Update Guest Service' : 'Add Guest Service'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Guest Services Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading guest services...</p>
            </div>
          ) : filteredGuestServices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date Availed
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Charge ($)
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Guest
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Service
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredGuestServices.map((service) => (
                    <tr key={service.guest_service_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(service.date_availed).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{service.charge.toFixed(2)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{service.guest?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{service.service?.service_name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(service)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(service.guest_service_id)}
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
              No guest services found. {searchTerm && 'Try adjusting your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuestServiceManagement;