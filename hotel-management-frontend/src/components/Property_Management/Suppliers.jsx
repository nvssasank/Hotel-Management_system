import React, { useState, useEffect } from 'react';

const SupplierManagement = () => {
  // State management
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    contact_info: '',
    item_supplied: '',
    inventory: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentSupplierId, setCurrentSupplierId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inventoryList, setInventoryList] = useState([]);

  // Fetch inventory items for dropdown
  const fetchInventory = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/inventory/');
      if (!response.ok) throw new Error('Failed to fetch inventory');
      const data = await response.json();
      setInventoryList(data);
    } catch (err) {
      setError('Error fetching inventory: ' + err.message);
      console.error(err);
    }
  };

  // Fetch suppliers from API
  const fetchSuppliers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/suppliers/');
      if (!response.ok) throw new Error(`Failed to fetch suppliers: ${response.status}`);
      const data = await response.json();
      // Enrich data if inventory is just an ID
      const enrichedSuppliers = await Promise.all(data.map(async (supplier) => {
        if (supplier.inventory && typeof supplier.inventory === 'number') {
          const inventoryResponse = await fetch(`http://127.0.0.1:8000/api/inventory/${supplier.inventory}/`);
          if (!inventoryResponse.ok) throw new Error('Failed to fetch inventory details');
          const inventoryDetail = await inventoryResponse.json();
          return { ...supplier, inventory: inventoryDetail };
        }
        return supplier;
      }));
      setSuppliers(enrichedSuppliers);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching suppliers:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Load suppliers and inventory on component mount
  useEffect(() => {
    fetchSuppliers();
    fetchInventory();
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
        ? `http://127.0.0.1:8000/api/suppliers/${currentSupplierId}/`
        : 'http://127.0.0.1:8000/api/suppliers/';

      const method = isEditing ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        inventory: parseInt(formData.inventory)
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`Failed to ${isEditing ? 'update' : 'create'} supplier`);

      setFormData({ name: '', contact_info: '', item_supplied: '', inventory: '' });
      setShowAddForm(false);
      setIsEditing(false);
      setCurrentSupplierId(null);
      fetchSuppliers();
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Edit supplier
  const handleEdit = (supplier) => {
    setFormData({
      name: supplier.name,
      contact_info: supplier.contact_info,
      item_supplied: supplier.item_supplied,
      inventory: supplier.inventory?.inventory_id || supplier.inventory
    });
    setCurrentSupplierId(supplier.supplier_id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete supplier
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/suppliers/${id}/`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete supplier');
        fetchSuppliers();
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  // Filter suppliers based on search term
  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.contact_info.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.item_supplied.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.inventory?.item_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-white mx-auto">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Supplier Management</h1>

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
              placeholder="Search suppliers by name, contact, item, or inventory..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => {
              setFormData({ name: '', contact_info: '', item_supplied: '', inventory: '' });
              setIsEditing(false);
              setShowAddForm(!showAddForm);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow transition duration-200"
          >
            {showAddForm ? 'Cancel' : 'Add New Supplier'}
          </button>
        </div>

        {/* Add/Edit form */}
        {showAddForm && (
          <div className="bg-white p-6 mb-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Supplier' : 'Add New Supplier'}</h2>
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
                  <label className="block text-gray-700 mb-1">Contact Info</label>
                  <input
                    type="text"
                    name="contact_info"
                    value={formData.contact_info}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Item Supplied</label>
                  <input
                    type="text"
                    name="item_supplied"
                    value={formData.item_supplied}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Inventory Item</label>
                  <select
                    name="inventory"
                    value={formData.inventory}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select an inventory item</option>
                    {inventoryList.map(inventory => (
                      <option key={inventory.inventory_id} value={inventory.inventory_id}>
                        {inventory.item_name} ({inventory.quantity_available} available)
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
                  {isEditing ? 'Update Supplier' : 'Add Supplier'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Suppliers Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-2"></div>
              <p>Loading suppliers...</p>
            </div>
          ) : filteredSuppliers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact Info
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Item Supplied
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Inventory Item
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredSuppliers.map((supplier) => (
                    <tr key={supplier.supplier_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{supplier.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{supplier.contact_info}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{supplier.item_supplied}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{supplier.inventory?.item_name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(supplier)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(supplier.supplier_id)}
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
              No suppliers found. {searchTerm && 'Try adjusting your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupplierManagement;