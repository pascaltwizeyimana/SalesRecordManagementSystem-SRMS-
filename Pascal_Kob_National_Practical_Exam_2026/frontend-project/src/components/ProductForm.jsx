import React, { useState, useEffect } from 'react';
import { productAPI } from '../services/api';

function ProductForm() {
  const [formData, setFormData] = useState({
    productCode: '', productName: '', quantitySold: '', unitPrice: ''
  });
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await productAPI.getAll();
      setProducts(res.data);
    } catch (err) {
      console.error('Load products error:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setMessage({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.productCode || !formData.productName || !formData.quantitySold || !formData.unitPrice) {
      setMessage({ type: 'error', text: 'Please fill in all fields' });
      return;
    }
    if (isNaN(formData.quantitySold) || Number(formData.quantitySold) < 0) {
      setMessage({ type: 'error', text: 'Quantity must be a valid number' });
      return;
    }
    if (isNaN(formData.unitPrice) || Number(formData.unitPrice) < 0) {
      setMessage({ type: 'error', text: 'Unit price must be a valid number' });
      return;
    }
    setLoading(true);
    try {
      await productAPI.create({
        ...formData,
        quantitySold: Number(formData.quantitySold),
        unitPrice: Number(formData.unitPrice)
      });
      setMessage({ type: 'success', text: 'Product added successfully!' });
      setFormData({ productCode: '', productName: '', quantitySold: '', unitPrice: '' });
      loadProducts();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add product' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Product</h2>

        {message.text && (
          <div className={`px-4 py-3 rounded mb-4 text-sm ${
            message.type === 'success' ? 'bg-green-100 text-green-700 border border-green-400' : 'bg-red-100 text-red-700 border border-red-400'
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Product Code</label>
            <input type="text" name="productCode" value={formData.productCode} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., P001" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Product Name</label>
            <input type="text" name="productName" value={formData.productName} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter product name" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Quantity Sold</label>
            <input type="number" name="quantitySold" value={formData.quantitySold} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0" min="0" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Unit Price (RWF)</label>
            <input type="number" name="unitPrice" value={formData.unitPrice} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00" min="0" step="0.01" />
          </div>
          <div className="md:col-span-3">
            <button type="submit" disabled={loading}
              className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Product List</h2>
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Product Code</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Product Name</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Quantity Sold</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Unit Price</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-4 py-6 text-center text-gray-500">No products found</td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.productCode} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{p.productCode}</td>
                    <td className="px-4 py-3 text-sm">{p.productName}</td>
                    <td className="px-4 py-3 text-sm">{p.quantitySold}</td>
                    <td className="px-4 py-3 text-sm">{Number(p.unitPrice).toLocaleString()} RWF</td>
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

export default ProductForm;
