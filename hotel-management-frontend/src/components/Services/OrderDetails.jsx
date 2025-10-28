import React, { useState, useEffect } from 'react';

const OrderDetailsManagement = () => {
  // State management
  const [orderDetails, setOrderDetails] = useState([]);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    quantity: 1,
    price: 0,
    order: '',
    menu_item: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentOrderDetailId, setCurrentOrderDetailId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch order details from API
  const fetchOrderDetails = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/order-details/');
      if (!response.ok) {
        throw new Error('Failed to fetch order details');
      }
      const data = await response.json();
      setOrderDetails(data);
      setError(null);
    } catch (err) {
      setError('Error fetching order details: ' + err.message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch orders for dropdown
  const fetchOrders = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/orders/');
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  // Fetch menu items for dropdown
  const fetchMenuItems = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/menu-items/');
      if (!response.ok) {
        throw new Error('Failed to fetch menu items');
      }
      const data = await response.json();
      setMenuItems(data);
    } catch (err) {
      console.error('Error fetching menu items:', err);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchOrderDetails();
    fetchOrders();
    fetchMenuItems();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // If changing menu item, auto-update price if possible
    if (name === 'menu_item' && value) {
      const selectedItem = menuItems.find(item => item.menu_item_id.toString() === value);
      if (selectedItem) {
        setFormData({
          ...formData,
          [name]: value,
          price: selectedItem.price
        });
        return;
      }
    }
    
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
        ? `http://127.0.0.1:8000/api/order-details/${currentOrderDetailId}/` 
        : 'http://127.0.0.1:8000/api/order-details/';
      
      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${isEditing ? 'update' : 'create'} order detail`);
      }

      // Reset form and fetch updated list
      setFormData({ quantity: 1, price: 0, order: '', menu_item: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentOrderDetailId(null);
      fetchOrderDetails();
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit order detail
  const handleEdit = (detail) => {
    setFormData({
      quantity: detail.quantity,
      price: detail.price,
      order: detail.order,
      menu_item: detail.menu_item
    });
    setCurrentOrderDetailId(detail.order_detail_id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete order detail
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this order item?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/order-details/${id}/`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete order item');
        }

        fetchOrderDetails();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Calculate total price for an item
  const calculateTotal = (quantity, price) => {
    return (price).toFixed(2);
  };

  // Filter order details based on search term
  const filteredOrderDetails = orderDetails.filter(detail => {
    const orderIdMatch = detail.order.toString().includes(searchTerm);
    
    // Get menu item name if available
    const menuItemName = menuItems.find(item => item.menu_item_id === detail.menu_item)?.item_name || '';
    const menuItemMatch = menuItemName.toLowerCase().includes(searchTerm.toLowerCase());
    
    return orderIdMatch || menuItemMatch;
  });

  // Get menu item name by ID
  const getMenuItemName = (menuItemId) => {
    const menuItem = menuItems.find(item => item.menu_item_id === menuItemId);
    return menuItem ? menuItem.item_name : 'Unknown Item';
  };

  return (
    <div className="p-6 bg-white mx-auto">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Order Details Management</h1>
        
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
              placeholder="Search by order ID or menu item..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => {
              setFormData({ quantity: 1, price: 0, order: '', menu_item: '' });
              setIsEditing(false);
              setShowAddForm(!showAddForm);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Order Item'}
          </button>
        </div>
        
        {/* Add/Edit form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Order Item' : 'Add New Order Item'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Order</label>
                  <select
                    name="order"
                    value={formData.order}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Order</option>
                    {orders.map(order => (
                      <option key={order.order_id} value={order.order_id}>
                        Order #{order.order_id} - {new Date(order.order_date).toLocaleDateString()}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Menu Item</label>
                  <select
                    name="menu_item"
                    value={formData.menu_item}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Menu Item</option>
                    {menuItems.map(item => (
                      <option key={item.menu_item_id} value={item.menu_item_id}>
                        {item.item_name} - ${item.price.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    min="1"
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Unit Price</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
              {formData.quantity && formData.price ? (
                <div className="mt-4 p-3 bg-gray-50 rounded-md">
                  <p className="text-right font-medium">
                    Total: ${calculateTotal(formData.quantity, formData.price)}
                  </p>
                </div>
              ) : null}
              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md shadow"
                >
                  {isEditing ? 'Update Order Item' : 'Add Order Item'}
                </button>
              </div>
            </form>
          </div>
        )}
        
        {/* Order Details Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading order details...</p>
            </div>
          ) : filteredOrderDetails.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order ID
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Menu Item
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Unit Price
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Price
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredOrderDetails.map((detail) => (
                    <tr key={detail.order_detail_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">#{detail.order}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{getMenuItemName(detail.menu_item)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{detail.quantity}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">${(detail.price / detail.quantity).toFixed(2)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          ${calculateTotal(detail.quantity, detail.price)}
                        </div>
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
                            onClick={() => handleDelete(detail.order_detail_id)} 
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
              No order details found. {searchTerm && 'Try adjusting your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsManagement;