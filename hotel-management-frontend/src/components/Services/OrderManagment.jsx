import React, { useState, useEffect } from 'react';

const OrderManagement1 = () => {
    // State management
    const [orders, setOrders] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        order_date: new Date().toISOString().split('T')[0],
        total_amount: 0,
        guest: '',
        restaurant: '',
        items: [] // For order details
    });
    const [isEditing, setIsEditing] = useState(false);
    const [currentOrderId, setCurrentOrderId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Additional states for related data
    const [guests, setGuests] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [selectedRestaurant, setSelectedRestaurant] = useState('');
    const [showOrderDetails, setShowOrderDetails] = useState(false);
    const [currentOrderDetails, setCurrentOrderDetails] = useState(null);

    // Fetch orders from API
    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/api/orders/');
            if (!response.ok) {
                throw new Error('Failed to fetch orders');
            }
            const data = await response.json();
            setOrders(data);
            setError(null);
        } catch (err) {
            setError('Error fetching orders: ' + err.message);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch guests, restaurants, and menu items
    const fetchRelatedData = async () => {
        try {
            // Fetch guests
            const guestsResponse = await fetch('http://127.0.0.1:8000/api/guests/');
            if (!guestsResponse.ok) throw new Error('Failed to fetch guests');
            const guestsData = await guestsResponse.json();
            console.log("Fetched guests:", guestsData);
            setGuests(guestsData);

            // Fetch restaurants
            const restaurantsResponse = await fetch('http://127.0.0.1:8000/api/restaurants/');
            if (!restaurantsResponse.ok) throw new Error('Failed to fetch restaurants');
            const restaurantsData = await restaurantsResponse.json();
            console.log("Fetched restaurants:", restaurantsData);
            setRestaurants(restaurantsData);
        } catch (err) {
            setError('Error fetching related data: ' + err.message);
            console.error(err);
        }
    };

    const fetchMenuItemsByRestaurant = async (restaurantId) => {
        if (!restaurantId) {
            setMenuItems([]);
            return;
        }

        console.log("Fetching menu items for restaurant:", restaurantId); // Add this for debugging

        try {
            const response = await fetch(`http://127.0.0.1:8000/api/menu-items/by_restaurant/?restaurant_id=${restaurantId}`);
            if (!response.ok) throw new Error('Failed to fetch menu items');
            const data = await response.json();
            console.log("Retrieved menu items:", data); // Add this for debugging
            setMenuItems(data);
        } catch (err) {
            setError('Error fetching menu items: ' + err.message);
            console.error(err);
        }
    };

    // Fetch order details

    const fetchOrderDetails = async (orderId) => {
        try {
            // First, ensure related data is loaded
            await fetchRelatedData();

            const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/details/`);
            if (!response.ok) throw new Error('Failed to fetch order details');
            const data = await response.json();

            console.log("Order details received:", data); // Debug log

            const orderDetailsResponse = await fetch(`http://127.0.0.1:8000/api/order-details/?order=${orderId}`);
            if (!orderDetailsResponse.ok) throw new Error('Failed to fetch order items');
            const orderDetailsData = await orderDetailsResponse.json();

            // Update the data with the items we fetched
            data.items = orderDetailsData;

            // If data.guest is an object (from serializer), use its name directly
            let guestName = "Unknown Guest";
            if (data.guest && typeof data.guest === 'object' && data.guest.name) {
                guestName = data.guest.name;
            }
            // If it's just an ID, look it up in our guests array
            else if (data.guest) {
                const guestInfo = guests.find(g =>
                    String(g.guest_id) === String(data.guest) ||
                    String(g.id) === String(data.guest)
                );

                if (guestInfo) {
                    guestName = guestInfo.name;
                }
            }

            // Similarly for restaurant
            let restaurantName = "Unknown Restaurant";
            if (data.restaurant && typeof data.restaurant === 'object' && data.restaurant.name) {
                restaurantName = data.restaurant.name;
            }
            else if (data.restaurant) {
                const restaurantInfo = restaurants.find(r =>
                    String(r.restaurant_id) === String(data.restaurant) ||
                    String(r.id) === String(data.restaurant)
                );

                if (restaurantInfo) {
                    restaurantName = restaurantInfo.name;
                }
            }

            // Add the names to the data object
            data.guest_name = guestName;
            data.restaurant_name = restaurantName;

            setCurrentOrderDetails(data);
            setShowOrderDetails(true);
        } catch (err) {
            setError('Error fetching order details: ' + err.message);
            console.error(err);
        }
    };

    // Load orders and related data on component mount
    useEffect(() => {
        fetchOrders();
        fetchRelatedData();
    }, []);

    // Update menu items when restaurant changes
    useEffect(() => {
        if (selectedRestaurant) {
            console.log("Restaurant ID changed, fetching menu items for:", selectedRestaurant);
            fetchMenuItemsByRestaurant(selectedRestaurant);
        }
    }, [selectedRestaurant]);

    // Handle form input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });

        // Update selected restaurant to fetch menu items
        if (name === 'restaurant') {
            console.log("Restaurant selected:", value); // Add this for debugging
            setSelectedRestaurant(value);
        }
    };

    // Handle order item changes
    const handleItemChange = (index, field, value) => {
        const updatedItems = [...formData.items];

        // For menu_item, ensure we're using the right type (string or number)
        if (field === 'menu_item') {
            updatedItems[index] = {
                ...updatedItems[index],
                [field]: value
            };

            // Find the selected menu item
            const menuItem = menuItems.find(item =>
                // Convert both to strings for comparison to avoid type issues
                String(item.menu_item_id) === String(value)
            );

            console.log("Selected menu item:", menuItem); // Add this for debugging

            if (menuItem) {
                const quantity = updatedItems[index].quantity || 1;
                updatedItems[index].price = menuItem.price * quantity;
            }
        } else {
            // For other fields like quantity
            updatedItems[index] = {
                ...updatedItems[index],
                [field]: value
            };

            if (field === 'quantity') {
                const menuItemId = updatedItems[index].menu_item;
                const menuItem = menuItems.find(item =>
                    String(item.menu_item_id) === String(menuItemId)
                );

                if (menuItem) {
                    updatedItems[index].price = menuItem.price * value;
                }
            }
        }

        setFormData({
            ...formData,
            items: updatedItems
        });

        // Recalculate total amount
        const totalAmount = updatedItems.reduce((sum, item) => sum + (item.price || 0), 0);
        setFormData(prev => ({
            ...prev,
            total_amount: totalAmount
        }));
    };

    // Add new item to order
    const addOrderItem = () => {
        setFormData({
            ...formData,
            items: [
                ...formData.items,
                { menu_item: '', quantity: 1, price: 0 }
            ]
        });
    };

    // Remove item from order
    const removeOrderItem = (index) => {
        const updatedItems = formData.items.filter((_, i) => i !== index);

        setFormData({
            ...formData,
            items: updatedItems
        });

        // Recalculate total amount
        const totalAmount = updatedItems.reduce((sum, item) => sum + item.price, 0);
        setFormData(prev => ({
            ...prev,
            total_amount: totalAmount
        }));
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // First create or update the order
            const orderUrl = isEditing
                ? `http://127.0.0.1:8000/api/orders/${currentOrderId}/`
                : 'http://127.0.0.1:8000/api/orders/';

            const orderMethod = isEditing ? 'PUT' : 'POST';

            const orderData = {
                order_date: formData.order_date,
                total_amount: formData.total_amount,
                guest: formData.guest,
                restaurant: formData.restaurant
            };

            const orderResponse = await fetch(orderUrl, {
                method: orderMethod,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData),
            });

            if (!orderResponse.ok) {
                throw new Error(`Failed to ${isEditing ? 'update' : 'create'} order`);
            }

            const savedOrder = await orderResponse.json();
            const orderId = savedOrder.order_id || currentOrderId;

            // Now handle order details
            if (isEditing) {
                // For editing, get existing order details and determine what to update/create/delete
                const existingDetailsResponse = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/details/`);
                const existingDetails = await existingDetailsResponse.json();
                const existingItems = existingDetails.items || [];

                // Delete items that are no longer in the form
                for (const existingItem of existingItems) {
                    const stillExists = formData.items.some(item =>
                        item.order_detail_id === existingItem.order_detail_id
                    );

                    if (!stillExists) {
                        await fetch(`http://127.0.0.1:8000/api/order-details/${existingItem.order_detail_id}/`, {
                            method: 'DELETE'
                        });
                    }
                }
            }

            // Create or update each order detail
            for (const item of formData.items) {
                const detailUrl = item.order_detail_id
                    ? `http://127.0.0.1:8000/api/order-details/${item.order_detail_id}/`
                    : 'http://127.0.0.1:8000/api/order-details/';

                const detailMethod = item.order_detail_id ? 'PUT' : 'POST';

                const detailData = {
                    quantity: item.quantity,
                    price: item.price,
                    order: orderId,
                    menu_item: item.menu_item
                };

                const detailResponse = await fetch(detailUrl, {
                    method: detailMethod,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(detailData),
                });

                if (!detailResponse.ok) {
                    throw new Error('Failed to save order detail');
                }
            }

            // Reset form and fetch updated list
            setFormData({
                order_date: new Date().toISOString().split('T')[0],
                total_amount: 0,
                guest: '',
                restaurant: '',
                items: []
            });
            setShowAddForm(false);
            setIsEditing(false);
            setCurrentOrderId(null);
            setSelectedRestaurant('');
            fetchOrders();
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Edit order
    const handleEdit = async (orderId) => {
        try {
            // Fetch order details
            const orderResponse = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/`);
            if (!orderResponse.ok) throw new Error('Failed to fetch order');
            const order = await orderResponse.json();

            // Fetch order details
            const detailsResponse = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/details/`);
            if (!detailsResponse.ok) throw new Error('Failed to fetch order details');
            const details = await detailsResponse.json();

            // Update restaurant to load menu items
            setSelectedRestaurant(order.restaurant);

            // Prepare form data
            setFormData({
                order_date: order.order_date,
                total_amount: order.total_amount,
                guest: order.guest,
                restaurant: order.restaurant,
                items: details.items || []
            });

            setCurrentOrderId(orderId);
            setIsEditing(true);
            setShowAddForm(true);
        } catch (err) {
            setError(err.message);
            console.error(err);
        }
    };

    // Delete order
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this order?')) {
            try {
                const response = await fetch(`http://127.0.0.1:8000/api/orders/${id}/`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete order');
                }

                fetchOrders();
            } catch (err) {
                setError(err.message);
                console.error(err);
            }
        }
    };

    // View order details
    const handleViewDetails = (orderId) => {
        fetchOrderDetails(orderId);
    };

    // Filter orders based on search term
    const filteredOrders = orders.filter(order => {
        if (!searchTerm.trim()) return true; // Show all when no search term

        const searchLower = searchTerm.toLowerCase();

        // Get guest and restaurant names, whether they're directly on the order or need to be looked up
        const guestName = (order.guest_name ||
            (order.guest && guests.find(g => g.guest_id === order.guest)?.name) ||
            "").toLowerCase();

        const restaurantName = (order.restaurant_name ||
            (order.restaurant && restaurants.find(r => r.restaurant_id === order.restaurant)?.name) ||
            "").toLowerCase();

        // Check each field
        return (
            (order.order_id?.toString() || "").includes(searchLower) ||
            guestName.includes(searchLower) ||
            restaurantName.includes(searchLower) ||
            (order.order_date || "").toLowerCase().includes(searchLower)
        );
    });

    // Format date for display
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    return (
        <div className="p-6 bg-white mx-auto">
            <div className="max-w-7xl mx-auto">
                {/* Heading */}
                <h1 className="text-3xl font-bold mb-8 text-gray-800">Order Management</h1>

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
                            placeholder="Search orders by ID, guest, restaurant..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <button
                        onClick={() => {
                            setFormData({
                                order_date: new Date().toISOString().split('T')[0],
                                total_amount: 0,
                                guest: '',
                                restaurant: '',
                                items: []
                            });
                            setIsEditing(false);
                            setShowAddForm(!showAddForm);
                            setShowOrderDetails(false);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
                    >
                        {showAddForm ? 'Cancel' : 'Add New Order'}
                    </button>
                </div>
                {/* Order Details View */}
                {showOrderDetails && currentOrderDetails && (
                    <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold">Order Details #{currentOrderDetails.order_id}</h2>
                            <button
                                onClick={() => setShowOrderDetails(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                Close
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <p className="text-gray-600">Guest: <span className="font-medium text-gray-800">{currentOrderDetails.guest_name || "Unknown Guest"}</span></p>
                                <p className="text-gray-600">Restaurant: <span className="font-medium text-gray-800">{currentOrderDetails.restaurant_name ||
                                    restaurants.find(r => r.restaurant_id === currentOrderDetails.restaurant)?.name ||
                                    "Unknown Restaurant"}</span></p>
                            </div>
                            <div>
                                <p className="text-gray-600">Date: <span className="font-medium text-gray-800">{formatDate(currentOrderDetails.order_date)}</span></p>
                                <p className="text-gray-600">Total Amount: <span className="font-medium text-gray-800">${currentOrderDetails.total_amount.toFixed(2)}</span></p>
                            </div>
                        </div>

                        <h3 className="font-medium text-lg mb-2">Items</h3>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <tfoot>
                                    <tr className="bg-gray-50">
                                        <td colSpan="3" className="px-6 py-3 text-right font-medium">Total:</td>
                                        <td className="px-6 py-3 font-medium">${currentOrderDetails.total_amount.toFixed(2)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                )}

                {/* Add/Edit form */}
                {showAddForm && (
                    <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Order' : 'Add New Order'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                <div>
                                    <label className="block text-gray-700 mb-1">Order Date</label>
                                    <input
                                        type="date"
                                        name="order_date"
                                        value={formData.order_date}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Total Amount</label>
                                    <input
                                        type="number"
                                        name="total_amount"
                                        value={formData.total_amount}
                                        onChange={handleInputChange}
                                        disabled
                                        className="w-full p-2 border border-gray-300 rounded-md bg-gray-100"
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
                                        {guests.map(guest => (
                                            <option key={guest.guest_id} value={guest.guest_id}>
                                                {guest.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1">Restaurant</label>
                                    <select
                                        name="restaurant"
                                        value={formData.restaurant}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="">Select a restaurant</option>
                                        {restaurants.map(restaurant => (
                                            <option key={restaurant.restaurant_id} value={restaurant.restaurant_id}>
                                                {restaurant.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="mb-4">
                                <div className="flex justify-between items-center mb-2">
                                    <h3 className="font-medium text-lg">Order Items</h3>
                                    <button
                                        type="button"
                                        onClick={addOrderItem}
                                        disabled={!formData.restaurant}
                                        className={`px-3 py-1 text-sm rounded-md ${formData.restaurant
                                            ? 'bg-green-600 hover:bg-green-700 text-white'
                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            }`}
                                    >
                                        Add Item
                                    </button>
                                </div>

                                {!formData.restaurant && (
                                    <p className="text-sm text-amber-600 mb-2">Select a restaurant to add menu items</p>
                                )}

                                {formData.items.length === 0 ? (
                                    <p className="text-gray-500 py-4 text-center italic">No items added to this order yet</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Menu Item
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Quantity
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Price
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {formData.items.map((item, index) => (
                                                    <tr key={index}>
                                                        <td className="px-6 py-4 whitespace-nowrap">

                                                            <select
                                                                value={item.menu_item}
                                                                onChange={(e) => handleItemChange(index, 'menu_item', e.target.value)}
                                                                required
                                                                className="w-full p-1 border border-gray-300 rounded-md"
                                                            >
                                                                <option value="">Select a menu item</option>
                                                                {menuItems.length > 0 ? (
                                                                    menuItems.map(menuItem => (
                                                                        <option
                                                                            key={menuItem.menu_item_id}
                                                                            value={menuItem.menu_item_id}
                                                                        >
                                                                            {menuItem.item_name} - ${menuItem.price}
                                                                        </option>
                                                                    ))
                                                                ) : (
                                                                    <option disabled>No menu items available</option>
                                                                )}
                                                            </select>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <input
                                                                type="number"
                                                                min="1"
                                                                value={item.quantity}
                                                                onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value, 10))}
                                                                required
                                                                className="w-20 p-1 border border-gray-300 rounded-md"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            ${item.price.toFixed(2)}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <button
                                                                type="button"
                                                                onClick={() => removeOrderItem(index)}
                                                                className="text-red-600 hover:text-red-900"
                                                            >
                                                                Remove
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot>
                                                <tr className="bg-gray-50">
                                                    <td colSpan="2" className="px-6 py-3 text-right font-medium">Total:</td>
                                                    <td colSpan="2" className="px-6 py-3 font-medium">${formData.total_amount.toFixed(2)}</td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                )}
                            </div>

                            <div className="mt-6 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={formData.items.length === 0}
                                    className={`px-4 py-2 rounded-md shadow ${formData.items.length > 0
                                        ? 'bg-green-600 hover:bg-green-700 text-white'
                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        }`}
                                >
                                    {isEditing ? 'Update Order' : 'Add Order'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Orders Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {isLoading ? (
                        <div className="p-8 text-center">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
                            <p>Loading orders...</p>
                        </div>
                    ) : filteredOrders.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Order ID
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Date
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Guest
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Restaurant
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Total
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredOrders.map((order) => (
                                        <tr key={order.order_id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">#{order.order_id}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">{formatDate(order.order_date)}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {order.guest_name ||
                                                        guests.find(g => g.guest_id === order.guest)?.name ||
                                                        "Unknown Guest"}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {order.restaurant_name ||
                                                        restaurants.find(r => r.restaurant_id === order.restaurant)?.name ||
                                                        "Unknown Restaurant"}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">${order.total_amount.toFixed(2)}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleViewDetails(order.order_id)}
                                                        className="text-blue-600 hover:text-blue-900"
                                                    >
                                                        View Details
                                                    </button>
                                                    <button
                                                        onClick={() => handleEdit(order.order_id)}
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(order.order_id)}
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
                            No orders found. {searchTerm && 'Try adjusting your search.'}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrderManagement1;