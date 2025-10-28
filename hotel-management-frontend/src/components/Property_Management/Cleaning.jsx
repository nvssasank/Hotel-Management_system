import React, { useState, useEffect } from 'react';

const CleaningScheduleManagement = () => {
  // State management
  const [schedules, setSchedules] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    cleaning_status: '',
    last_cleaned_date: '',
    staff: '',
    room: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentScheduleId, setCurrentScheduleId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [roomList, setRoomList] = useState([]);

  // Cleaning status choices
  const cleaningStatusChoices = [
    { value: 'pending', label: 'Pending' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'verified', label: 'Verified' }
  ];

  // Fetch staff for dropdown
  const fetchStaff = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/staff/');
      if (!response.ok) throw new Error('Failed to fetch staff');
      const data = await response.json();
      setStaffList(data);
    } catch (err) {
      setError('Error fetching staff: ' + err.message);
      console.error(err);
    }
  };

  // Fetch rooms for dropdown
  const fetchRooms = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/rooms/');
      if (!response.ok) throw new Error('Failed to fetch rooms');
      const data = await response.json();
      setRoomList(data);
    } catch (err) {
      setError('Error fetching rooms: ' + err.message);
      console.error(err);
    }
  };

  // Fetch schedules from API
  const fetchSchedules = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/cleaning-schedules/');
      if (!response.ok) throw new Error(`Failed to fetch schedules: ${response.status}`);
      const data = await response.json();
      // Enrich data if staff or room is just an ID
      const enrichedSchedules = await Promise.all(data.map(async (schedule) => {
        let updatedSchedule = { ...schedule };
        if (schedule.staff && typeof schedule.staff === 'number') {
          const staffResponse = await fetch(`http://127.0.0.1:8000/api/staff/${schedule.staff}/`);
          if (staffResponse.ok) updatedSchedule.staff = await staffResponse.json();
        }
        if (schedule.room && typeof schedule.room === 'number') {
          const roomResponse = await fetch(`http://127.0.0.1:8000/api/rooms/${schedule.room}/`);
          if (roomResponse.ok) updatedSchedule.room = await roomResponse.json();
        }
        return updatedSchedule;
      }));
      setSchedules(enrichedSchedules);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching schedules:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Load schedules, staff, and rooms on component mount
  useEffect(() => {
    fetchSchedules();
    fetchStaff();
    fetchRooms();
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
        ? `http://127.0.0.1:8000/api/cleaning-schedules/${currentScheduleId}/`
        : 'http://127.0.0.1:8000/api/cleaning-schedules/';

      const method = isEditing ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        staff: parseInt(formData.staff),
        room: parseInt(formData.room),
        last_cleaned_date: formData.last_cleaned_date || null
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`Failed to ${isEditing ? 'update' : 'create'} schedule`);

      setFormData({ cleaning_status: '', last_cleaned_date: '', staff: '', room: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentScheduleId(null);
      fetchSchedules();
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit schedule
  const handleEdit = (schedule) => {
    setFormData({
      cleaning_status: schedule.cleaning_status,
      last_cleaned_date: schedule.last_cleaned_date ? schedule.last_cleaned_date.split('T')[0] : '',
      staff: schedule.staff?.staff_id || schedule.staff,
      room: schedule.room?.room_id || schedule.room
    });
    setCurrentScheduleId(schedule.housekeeping_id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete schedule
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this cleaning schedule?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/cleaning-schedules/${id}/`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete schedule');
        fetchSchedules();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Filter schedules based on search term
  const filteredSchedules = schedules.filter(schedule =>
    schedule.cleaning_status.toLowerCase().includes(searchTerm.toLowerCase()) ||
    new Date(schedule.last_cleaned_date).toLocaleDateString().toLowerCase().includes(searchTerm.toLowerCase()) ||
    schedule.staff?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    schedule.room?.room_id?.toString().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-white mx-auto">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Cleaning Schedule Management</h1>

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
              placeholder="Search schedules by status, date, staff, or room..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => {
              setFormData({ cleaning_status: '', last_cleaned_date: '', staff: '', room: '' });
              setIsEditing(false);
              setShowAddForm(!showAddForm);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Schedule'}
          </button>
        </div>

        {/* Add/Edit form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Schedule' : 'Add New Schedule'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Cleaning Status</label>
                  <select
                    name="cleaning_status"
                    value={formData.cleaning_status}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select status</option>
                    {cleaningStatusChoices.map(choice => (
                      <option key={choice.value} value={choice.value}>{choice.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Last Cleaned Date</label>
                  <input
                    type="date"
                    name="last_cleaned_date"
                    value={formData.last_cleaned_date}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Staff</label>
                  <select
                    name="staff"
                    value={formData.staff}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select a staff member</option>
                    {staffList.map(staff => (
                      <option key={staff.staff_id} value={staff.staff_id}>
                        {staff.name} - {staff.role}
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
                    <option value="">Select a room</option>
                    {roomList.map(room => (
                      <option key={room.room_id} value={room.room_id}>
                        Room {room.room_id} - {room.room_type}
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
                  {isEditing ? 'Update Schedule' : 'Add Schedule'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Schedules Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading schedules...</p>
            </div>
          ) : filteredSchedules.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cleaning Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Cleaned Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Staff
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Room
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredSchedules.map((schedule) => (
                    <tr key={schedule.housekeeping_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{schedule.cleaning_status}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(schedule.last_cleaned_date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{schedule.staff?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{schedule.room?.room_id || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(schedule)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(schedule.housekeeping_id)}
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
              No schedules found. {searchTerm && 'Try adjusting your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CleaningScheduleManagement;