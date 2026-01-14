import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function BusList({ user, setUser }) {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchBuses();
  }, []);

  const fetchBuses = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/buses');
      setBuses(res.data);
    } catch (err) {
      console.error('Failed to fetch buses', err);
      alert('Failed to load buses');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  if (loading) {
    return <p style={{ textAlign: 'center', marginTop: 40 }}>Loading buses...</p>;
  }

  return (
    <div style={styles.container}>
      {/* NAVBAR */}
      <div style={styles.navbar}>
        <h2>🚌 Available Buses</h2>
        <div>
          {user?.role === 'admin' && (
            <button
              onClick={() => navigate('/admin')}
              style={styles.adminBtn}
            >
              Admin Dashboard
            </button>
          )}
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </div>

      {/* BUS LIST */}
      {buses.length === 0 ? (
        <p style={{ textAlign: 'center' }}>No buses available</p>
      ) : (
        <div style={styles.grid}>
          {buses.map((bus) => (
            <div key={bus._id} style={styles.card}>
              <h3>{bus.name}</h3>
              <p>
                <strong>Route:</strong> {bus.route.from} → {bus.route.to}
              </p>
              <p>
                <strong>Departure:</strong> {bus.departureTime}
              </p>
              <p>
                <strong>Price:</strong> ₹{bus.price}
              </p>
              <p>
                <strong>Seats Available:</strong>{' '}
                {bus.availableSeats.length}/{bus.totalSeats}
              </p>

              <button
                onClick={() => navigate(`/bus/${bus._id}`)}
                style={styles.bookBtn}
              >
                Book Seats
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f4f6f8'
  },
  navbar: {
    backgroundColor: '#0d6efd',
    color: 'white',
    padding: '15px 25px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  adminBtn: {
    marginRight: '10px',
    padding: '8px 14px',
    backgroundColor: '#ffc107',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  logoutBtn: {
    padding: '8px 14px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  grid: {
    padding: '30px',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '20px'
  },
  card: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  bookBtn: {
    marginTop: '10px',
    width: '100%',
    padding: '10px',
    backgroundColor: '#198754',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};

export default BusList;