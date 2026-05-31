import React, { useState, useEffect } from 'react';
import { customerAPI } from '../services/api';

function CustomerForm() {
  const [formData, setFormData] = useState({
    customerNumber: '', firstName: '', lastName: '', telephone: '', address: ''
  });
  const [customers, setCustomers] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const res = await customerAPI.getAll();
      setCustomers(res.data);
    } catch (err) {
      console.error('Load customers error:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setMessage({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customerNumber || !formData.firstName || !formData.lastName || !formData.telephone || !formData.address) {
      setMessage({ type: 'error', text: 'Please fill in all fields' });
      return;
    }
    setLoading(true);
    try {
      await customerAPI.create(formData);
      setMessage({ type: 'success', text: 'Customer added successfully!' });
      setFormData({ customerNumber: '', firstName: '', lastName: '', telephone: '', address: '' });
      loadCustomers();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add customer' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Customer</h2>

        {message.text && (
          <div className={`px-4 py-3 rounded mb-4 text-sm ${
            message.type === 'success' ? 'bg-green-100 text-green-700 border border-green-400' : 'bg-red-100 text-red-700 border border-red-400'
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Customer Number</label>
            <input type="text" name="customerNumber" value={formData.customerNumber} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., C001" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">First Name</label>
            <input type="text" name="firstName" value={formData.firstName} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter first name" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Last Name</label>
            <input type="text" name="lastName" value={formData.lastName} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter last name" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Telephone</label>
            <input type="text" name="telephone" value={formData.telephone} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., +250 78X XXX XXX" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-gray-700 text-sm font-bold mb-2">Address</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter address" />
          </div>
          <div className="md:col-span-3">
            <button type="submit" disabled={loading}
              className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer List</h2>
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Customer No.</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">First Name</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Last Name</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Telephone</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Address</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-gray-500">No customers found</td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.customerNumber} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{c.customerNumber}</td>
                    <td className="px-4 py-3 text-sm">{c.firstName}</td>
                    <td className="px-4 py-3 text-sm">{c.lastName}</td>
                    <td className="px-4 py-3 text-sm">{c.telephone}</td>
                    <td className="px-4 py-3 text-sm">{c.address}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default CustomerForm;
