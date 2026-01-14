import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

import Login from './pages/Login';
import Signup from './pages/Signup';
import BusList from './pages/BusList';
import BusDetails from './pages/BusDetails';
import MyTickets from './pages/MyTickets';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const [user, setUser] = useState(null);

  // ---------- LOAD USER FROM LOCAL STORAGE ----------
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // ---------- PROTECTED ROUTE ----------
  const ProtectedRoute = ({ children, adminOnly = false }) => {
    const token = localStorage.getItem('token');

    if (!token) {
      return <Navigate to="/login" />;
    }

    if (adminOnly && user?.role !== 'admin') {
      return <Navigate to="/buses" />;
    }

    return children;
  };

  return (
    <Router>
      <Routes>
        {/* AUTH */}
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/signup" element={<Signup setUser={setUser} />} />

        {/* USER ROUTES */}
        <Route
          path="/buses"
          element={
            <ProtectedRoute>
              <BusList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/bus/:id"
          element={
            <ProtectedRoute>
              <BusDetails user={user} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-tickets"
          element={
            <ProtectedRoute>
              <MyTickets user={user} setUser={setUser} />
            </ProtectedRoute>
          }
        />

        {/* ADMIN ROUTE */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard user={user} setUser={setUser} />
            </ProtectedRoute>
          }
        />

        {/* DEFAULT */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
