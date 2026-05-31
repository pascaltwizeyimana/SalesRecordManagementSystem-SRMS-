import React from 'react';
import { NavLink } from 'react-router-dom';

function Navbar({ onLogout }) {
  const username = localStorage.getItem('username');

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition duration-200 ${
      isActive
        ? 'bg-white text-blue-600'
        : 'text-white hover:bg-blue-500 hover:bg-opacity-50'
    }`;

  return (
    <nav className="bg-blue-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <span className="text-white font-bold text-lg">SRMS</span>
          </div>

          <div className="flex space-x-2">
            <NavLink to="/customers" className={linkClass}>Customers</NavLink>
            <NavLink to="/products" className={linkClass}>Products</NavLink>
            <NavLink to="/sales" className={linkClass}>Sales</NavLink>
            <NavLink to="/reports" className={linkClass}>Reports</NavLink>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-white text-sm">{username}</span>
            <button
              onClick={onLogout}
              className="bg-red-500 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-red-600 transition duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
