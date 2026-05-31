import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './components/Login';
import Navbar from './components/Navbar';
import CustomerForm from './components/CustomerForm';
import ProductForm from './components/ProductForm';
import SalesForm from './components/SalesForm';
import Reports from './components/Reports';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    navigate('/customers');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setIsAuthenticated(false);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {isAuthenticated && <Navbar onLogout={handleLogout} />}
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/customers" /> : <Login onLogin={handleLogin} />} />
        <Route path="/customers" element={isAuthenticated ? <CustomerForm /> : <Navigate to="/login" />} />
        <Route path="/products" element={isAuthenticated ? <ProductForm /> : <Navigate to="/login" />} />
        <Route path="/sales" element={isAuthenticated ? <SalesForm /> : <Navigate to="/login" />} />
        <Route path="/reports" element={isAuthenticated ? <Reports /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to={isAuthenticated ? "/customers" : "/login"} />} />
      </Routes>
    </div>
  );
}

export default App;
