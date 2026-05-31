import React, { useState, useEffect } from 'react';
import { saleAPI, customerAPI, productAPI } from '../services/api';

function SalesForm() {
  const [formData, setFormData] = useState({
    invoiceNumber: '', salesDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash', totalAmountPaid: '', customerNumber: ''
  });
  const [items, setItems] = useState([{ productCode: '', productName: '', quantity: 1, unitPrice: 0 }]);
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [showForm, setShowForm] = useState(true);

  useEffect(() => {
    loadSales();
    loadCustomers();
    loadProducts();
  }, []);

  const loadSales = async () => {
    try {
      const res = await saleAPI.getAll();
      setSales(res.data);
    } catch (err) {
      console.error('Load sales error:', err);
    }
  };

  const loadCustomers = async () => {
    try {
      const res = await customerAPI.getAll();
      setCustomers(res.data);
    } catch (err) {
      console.error('Load customers error:', err);
    }
  };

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

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;

    if (field === 'productCode') {
      const product = products.find(p => p.productCode === value);
      if (product) {
        newItems[index].productName = product.productName;
        newItems[index].unitPrice = product.unitPrice;
      }
    }

    const subtotal = (Number(newItems[index].quantity) || 0) * (Number(newItems[index].unitPrice) || 0);
    const total = newItems.reduce((sum, item) => {
      return sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
    }, 0);

    setItems(newItems);
    setFormData(prev => ({ ...prev, totalAmountPaid: total }));
  };

  const addItem = () => {
    setItems([...items, { productCode: '', productName: '', quantity: 1, unitPrice: 0 }]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return;
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
    const total = newItems.reduce((sum, item) => {
      return sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
    }, 0);
    setFormData(prev => ({ ...prev, totalAmountPaid: total }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.invoiceNumber || !formData.customerNumber) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }
    setLoading(true);
    try {
      const saleData = {
        ...formData,
        totalAmountPaid: Number(formData.totalAmountPaid),
        items: items.map(item => ({
          ...item,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          subtotal: Number(item.quantity) * Number(item.unitPrice)
        }))
      };

      if (editingInvoice) {
        await saleAPI.update(editingInvoice, saleData);
        setMessage({ type: 'success', text: 'Sale updated successfully!' });
      } else {
        await saleAPI.create(saleData);
        setMessage({ type: 'success', text: 'Sale recorded successfully!' });
      }

      resetForm();
      loadSales();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to save sale' });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      invoiceNumber: '', salesDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'Cash', totalAmountPaid: '', customerNumber: ''
    });
    setItems([{ productCode: '', productName: '', quantity: 1, unitPrice: 0 }]);
    setEditingInvoice(null);
  };

  const handleEdit = (sale) => {
    setFormData({
      invoiceNumber: sale.invoiceNumber,
      salesDate: new Date(sale.salesDate).toISOString().split('T')[0],
      paymentMethod: sale.paymentMethod,
      totalAmountPaid: sale.totalAmountPaid,
      customerNumber: sale.customerNumber
    });
    setItems(sale.items.map(item => ({
      productCode: item.productCode,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice
    })));
    setEditingInvoice(sale.invoiceNumber);
    setShowForm(true);
    setMessage({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (invoiceNumber) => {
    if (!window.confirm('Are you sure you want to delete this sale?')) return;
    try {
      await saleAPI.delete(invoiceNumber);
      setMessage({ type: 'success', text: 'Sale deleted successfully!' });
      loadSales();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to delete sale' });
    }
  };

  const getCustomerName = (customerNumber) => {
    const customer = customers.find(c => c.customerNumber === customerNumber);
    return customer ? `${customer.firstName} ${customer.lastName}` : customerNumber;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {editingInvoice ? 'Edit Sale' : 'Record New Sale'}
          </h2>
          <button onClick={() => { setShowForm(!showForm); resetForm(); }}
            className="text-blue-600 hover:underline text-sm">
            {showForm ? 'Hide Form' : 'Show Form'}
          </button>
        </div>

        {message.text && (
          <div className={`px-4 py-3 rounded mb-4 text-sm ${
            message.type === 'success'
              ? 'bg-green-100 text-green-700 border border-green-400'
              : 'bg-red-100 text-red-700 border border-red-400'
          }`}>
            {message.text}
          </div>
        )}

        {showForm && (
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">Invoice Number *</label>
                <input type="text" name="invoiceNumber" value={formData.invoiceNumber} onChange={handleChange}
                  disabled={!!editingInvoice}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  placeholder="e.g., INV001" />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">Sales Date</label>
                <input type="date" name="salesDate" value={formData.salesDate} onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">Payment Method</label>
                <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Mobile Money">Mobile Money</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">Customer *</label>
                <select name="customerNumber" value={formData.customerNumber} onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select Customer</option>
                  {customers.map(c => (
                    <option key={c.customerNumber} value={c.customerNumber}>
                      {c.customerNumber} - {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-gray-700 text-sm font-bold">Sale Items</label>
                <button type="button" onClick={addItem}
                  className="bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600">
                  + Add Item
                </button>
              </div>
              {items.map((item, index) => (
                <div key={index} className="flex gap-2 mb-2 items-end">
                  <div className="flex-1">
                    <select value={item.productCode} onChange={(e) => handleItemChange(index, 'productCode', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">Select Product</option>
                      {products.map(p => (
                        <option key={p.productCode} value={p.productCode}>
                          {p.productCode} - {p.productName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <input type="number" value={item.quantity} min="1"
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Qty" />
                  </div>
                  <div className="w-32">
                    <input type="number" value={item.unitPrice} min="0" step="0.01"
                      onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Price" />
                  </div>
                  <div className="w-24 text-sm py-2 text-gray-600">
                    = {(Number(item.quantity) * Number(item.unitPrice)).toLocaleString()} RWF
                  </div>
                  {items.length > 1 && (
                    <button type="button" onClick={() => removeItem(index)}
                      className="bg-red-500 text-white px-2 py-2 rounded text-xs hover:bg-red-600">
                      X
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center">
              <div className="text-lg font-bold text-gray-800">
                Total: {Number(formData.totalAmountPaid || 0).toLocaleString()} RWF
              </div>
              <div className="space-x-2">
                {editingInvoice && (
                  <button type="button" onClick={resetForm}
                    className="bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition duration-200">
                    Cancel
                  </button>
                )}
                <button type="submit" disabled={loading}
                  className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50">
                  {loading ? 'Saving...' : editingInvoice ? 'Update Sale' : 'Record Sale'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Sales Records</h2>
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Invoice No.</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Payment Method</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Total Amount</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Items</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-6 text-center text-gray-500">No sales records found</td>
                </tr>
              ) : (
                sales.map((s) => (
                  <tr key={s.invoiceNumber} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{s.invoiceNumber}</td>
                    <td className="px-4 py-3 text-sm">{new Date(s.salesDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm">{getCustomerName(s.customerNumber)}</td>
                    <td className="px-4 py-3 text-sm">{s.paymentMethod}</td>
                    <td className="px-4 py-3 text-sm font-medium">{Number(s.totalAmountPaid).toLocaleString()} RWF</td>
                    <td className="px-4 py-3 text-sm">{s.items?.length || 0} item(s)</td>
                    <td className="px-4 py-3 text-sm space-x-2">
                      <button onClick={() => handleEdit(s)}
                        className="bg-yellow-500 text-white px-2 py-1 rounded text-xs hover:bg-yellow-600">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(s.invoiceNumber)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600">
                        Delete
                      </button>
                    </td>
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

export default SalesForm;
