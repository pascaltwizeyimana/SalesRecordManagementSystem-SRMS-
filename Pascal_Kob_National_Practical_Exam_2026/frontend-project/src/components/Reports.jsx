import React, { useState } from 'react';
import { reportAPI } from '../services/api';

const periods = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' }
];

const reportTypes = [
  { value: 'sales', label: 'Sales Report', icon: '💰' },
  { value: 'customers', label: 'Customer Report', icon: '👥' },
  { value: 'products', label: 'Product Report', icon: '📦' }
];

function Reports() {
  const [selectedReport, setSelectedReport] = useState('sales');
  const [selectedPeriod, setSelectedPeriod] = useState('daily');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateReport = async () => {
    setLoading(true);
    setError('');
    setReportData(null);
    try {
      let res;
      switch (selectedReport) {
        case 'sales':
          res = await reportAPI.sales(selectedPeriod);
          break;
        case 'customers':
          res = await reportAPI.customers(selectedPeriod);
          break;
        case 'products':
          res = await reportAPI.products(selectedPeriod);
          break;
        default:
          return;
      }
      setReportData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const renderSalesReport = () => {
    if (!reportData) return null;
    return (
      <div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-600 font-medium">Total Revenue</p>
            <p className="text-2xl font-bold text-blue-800">{Number(reportData.totalRevenue || 0).toLocaleString()} RWF</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-600 font-medium">Total Transactions</p>
            <p className="text-2xl font-bold text-green-800">{reportData.totalTransactions || 0}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-purple-600 font-medium">Period</p>
            <p className="text-lg font-bold text-purple-800 capitalize">{selectedPeriod}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Invoice No.</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Payment Method</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Amount</th>
              </tr>
            </thead>
            <tbody>
              {(reportData.sales || []).length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-gray-500">No sales found for this period</td>
                </tr>
              ) : (
                reportData.sales.map((s) => (
                  <tr key={s.invoiceNumber || s._id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{s.invoiceNumber}</td>
                    <td className="px-4 py-3 text-sm">{new Date(s.salesDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm">{s.customerNumber}</td>
                    <td className="px-4 py-3 text-sm">{s.paymentMethod}</td>
                    <td className="px-4 py-3 text-sm">{Number(s.totalAmountPaid).toLocaleString()} RWF</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderCustomerReport = () => {
    if (!reportData) return null;
    return (
      <div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-indigo-50 p-4 rounded-lg">
            <p className="text-sm text-indigo-600 font-medium">Active Customers</p>
            <p className="text-2xl font-bold text-indigo-800">{reportData.totalCustomers || 0}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-600 font-medium">Period</p>
            <p className="text-lg font-bold text-green-800 capitalize">{selectedPeriod}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Customer No.</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Name</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Telephone</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Transactions</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Total Spent</th>
              </tr>
            </thead>
            <tbody>
              {(reportData.customers || []).length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-gray-500">No customer activity found for this period</td>
                </tr>
              ) : (
                reportData.customers.map((c) => (
                  <tr key={c.customerNumber} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{c.customerNumber}</td>
                    <td className="px-4 py-3 text-sm">{c.firstName} {c.lastName}</td>
                    <td className="px-4 py-3 text-sm">{c.telephone}</td>
                    <td className="px-4 py-3 text-sm">{c.totalTransactions}</td>
                    <td className="px-4 py-3 text-sm">{Number(c.totalSpent).toLocaleString()} RWF</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderProductReport = () => {
    if (!reportData) return null;
    return (
      <div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-orange-600 font-medium">Products Sold</p>
            <p className="text-2xl font-bold text-orange-800">{reportData.totalProducts || 0}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-600 font-medium">Period</p>
            <p className="text-lg font-bold text-green-800 capitalize">{selectedPeriod}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Product Code</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Product Name</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Quantity Sold</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Revenue</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Transactions</th>
              </tr>
            </thead>
            <tbody>
              {(reportData.products || []).length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-gray-500">No product sales found for this period</td>
                </tr>
              ) : (
                reportData.products.map((p) => (
                  <tr key={p.productCode} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{p.productCode}</td>
                    <td className="px-4 py-3 text-sm">{p.productName}</td>
                    <td className="px-4 py-3 text-sm">{p.totalQuantity}</td>
                    <td className="px-4 py-3 text-sm">{Number(p.totalRevenue).toLocaleString()} RWF</td>
                    <td className="px-4 py-3 text-sm">{p.transactionCount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderReport = () => {
    switch (selectedReport) {
      case 'sales': return renderSalesReport();
      case 'customers': return renderCustomerReport();
      case 'products': return renderProductReport();
      default: return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Sales Reports</h2>

      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-gray-700 text-sm font-bold mb-2">Report Type</label>
            <div className="grid grid-cols-3 gap-2">
              {reportTypes.map(rt => (
                <button key={rt.value}
                  onClick={() => setSelectedReport(rt.value)}
                  className={`p-3 rounded-lg border-2 text-center transition duration-200 ${
                    selectedReport === rt.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }`}>
                  <div className="text-xl mb-1">{rt.icon}</div>
                  <div className="text-xs font-medium">{rt.label}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="w-full md:w-48">
            <label className="block text-gray-700 text-sm font-bold mb-2">Period</label>
            <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
              {periods.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <button onClick={generateReport} disabled={loading}
              className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50">
              {loading ? 'Generating...' : 'Generate Report'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {reportData && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800 capitalize">
              {selectedPeriod} {selectedReport} report
            </h3>
            <span className="text-sm text-gray-500">
              {new Date(reportData.startDate).toLocaleDateString()} - {new Date(reportData.endDate).toLocaleDateString()}
            </span>
          </div>
          {renderReport()}
        </div>
      )}

      {!reportData && !loading && (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-400 text-lg">Select a report type and period, then click "Generate Report"</p>
        </div>
      )}
    </div>
  );
}

export default Reports;
