import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function AdminDashboard({ user, setUser }) {
  const [buses, setBuses] = useState([]);
  const [sales, setSales] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    from: '',
    to: '',
    price: '',
    totalSeats: 40,
    departureTime: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchBuses();
    fetchSales();
  }, []);

  const fetchBuses = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/buses');
      setBuses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSales = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(
        'http://localhost:5000/api/admin/sales',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSales(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateBus = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/api/buses',
        {
          name: formData.name,
          from: formData.from,
          to: formData.to,
          price: Number(formData.price),
          totalSeats: Number(formData.totalSeats),
          departureTime: formData.departureTime
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('Bus created');
      setShowCreateForm(false);
      setFormData({
        name: '',
        from: '',
        to: '',
        price: '',
        totalSeats: 40,
        departureTime: ''
      });
      fetchBuses();
    } catch {
      alert('Failed to create bus');
    }
  };

  const handleResetBus = async (id) => {
    if (!confirm('Reset this bus?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/admin/reset-bus/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchBuses();
      fetchSales();
    } catch {
      alert('Failed to reset bus');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h1>Admin Dashboard</h1>
        <button onClick={handleLogout} style={styles.logout}>Logout</button>
      </div>

      <div style={styles.content}>
        {/* BUSES */}
        <div style={styles.section}>
          <div style={styles.header}>
            <h2>Buses</h2>
            <button onClick={() => setShowCreateForm(!showCreateForm)} style={styles.primary}>
              {showCreateForm ? 'Cancel' : '+ Create Bus'}
            </button>
          </div>

          {showCreateForm && (
            <form onSubmit={handleCreateBus} style={styles.form}>
              {['name','from','to','departureTime','price','totalSeats'].map((field) => (
                <input
                  key={field}
                  placeholder={field}
                  value={formData[field]}
                  onChange={(e) =>
                    setFormData({ ...formData, [field]: e.target.value })
                  }
                  required
                />
              ))}
              <button style={styles.primary}>Create</button>
            </form>
          )}

          <div style={styles.grid}>
            {buses.map((bus) => (
              <div key={bus._id} style={styles.card}>
                <h3>{bus.name}</h3>
                <p>{bus.from} → {bus.to}</p>
                <p>₹{bus.price}</p>
                <p>Seats: {bus.availableSeats.length}/{bus.totalSeats}</p>
                <button style={styles.warn} onClick={() => handleResetBus(bus._id)}>
                  Reset
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* SALES */}
        <div style={styles.section}>
          <h2>All Sales</h2>
          {sales.length === 0 ? (
            <p>No sales yet</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Route</th>
                  <th>Seats</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s._id}>
                    <td>{s.userId.email}</td>
                    <td>{s.busId.from} → {s.busId.to}</td>
                    <td>{s.seats.join(', ')}</td>
                    <td>₹{s.totalAmount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#f9fafb', color: '#ff0000' },
  navbar: {
    background: '#2563eb',
    color: '#eadddd',
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'space-between'
  },
  logout: { background: '#ef4444', color: '#fff', border: 0, padding: '8px 14px' },
  content: { maxWidth: 1200, margin: 'auto', padding: 24 },
  section: { background: '#fff', padding: 20, borderRadius: 8, marginBottom: 24 },
  header: { display: 'flex', justifyContent: 'space-between', marginBottom: 16 },
  primary: { background: '#2563eb', color: '#fff', border: 0, padding: 10 },
  warn: { background: '#f59e0b', border: 0, padding: 8, width: '100%' },
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: 16 },
  card: { border: '1px solid #e5e7eb', padding: 16, borderRadius: 8 },
  table: { width: '100%', borderCollapse: 'collapse' }
};


export default AdminDashboard;
