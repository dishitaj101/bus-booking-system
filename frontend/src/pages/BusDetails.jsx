import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function BusDetails({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [bus, setBus] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchBus();
  }, [id]);

  const fetchBus = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/buses/${id}`);
      setBus(res.data);
    } catch (err) {
      console.error(err);
      setMessage('Failed to load bus');
    }
  };

  const toggleSeat = (seat) => {
    if (selectedSeats.includes(seat)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seat));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleBooking = async () => {
    if (selectedSeats.length === 0) {
      setMessage('Please select seats');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/api/bookings',
        { busId: id, seats: selectedSeats },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage('✅ Booking successful!');
      setTimeout(() => navigate('/my-tickets'), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Booking failed');
    }
  };

  if (!bus) {
    return <div style={styles.loading}>Loading bus...</div>;
  }

  const totalPrice = selectedSeats.length * bus.price;

  return (
    <div style={styles.container}>
      {/* NAVBAR */}
      <div style={styles.navbar}>
        <button onClick={() => navigate('/buses')} style={styles.backBtn}>
          ← Back
        </button>
        <h2>{bus.name}</h2>
      </div>

      {/* INFO CARD */}
      <div style={styles.card}>
        <h3>{bus.route.from} → {bus.route.to}</h3>
        <p>🕒 Departure: {bus.departureTime}</p>
        <p>💰 Price per seat: ₹{bus.price}</p>
      </div>

      {/* MESSAGE */}
      {message && (
        <div style={message.includes('successful') ? styles.success : styles.error}>
          {message}
        </div>
      )}

      {/* SEATS */}
      <h3 style={styles.sectionTitle}>Select Seats</h3>
      <div style={styles.seatGrid}>
        {Array.from({ length: bus.totalSeats }, (_, i) => i + 1).map(seat => {
          const available = bus.availableSeats.includes(seat);
          const selected = selectedSeats.includes(seat);

          return (
            <button
              key={seat}
              disabled={!available}
              onClick={() => available && toggleSeat(seat)}
              style={{
                ...styles.seat,
                backgroundColor: selected
                  ? '#3b82f6'
                  : available
                  ? '#22c55e'
                  : '#ef4444',
                cursor: available ? 'pointer' : 'not-allowed'
              }}
            >
              {seat}
            </button>
          );
        })}
      </div>

      {/* LEGEND */}
      <div style={styles.legend}>
        <span><b style={{ color: '#22c55e' }}>■</b> Available</span>
        <span><b style={{ color: '#3b82f6' }}>■</b> Selected</span>
        <span><b style={{ color: '#ef4444' }}>■</b> Booked</span>
      </div>

      {/* SUMMARY */}
      {selectedSeats.length > 0 && (
        <div style={styles.summary}>
          <p>Seats: {selectedSeats.join(', ')}</p>
          <p>Total: ₹{totalPrice}</p>
          <button onClick={handleBooking} style={styles.bookBtn}>
            Confirm Booking
          </button>
        </div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0f172a',
    color: '#e5e7eb',
    paddingBottom: '40px'
  },
  navbar: {
    backgroundColor: '#020617',
    padding: '15px 25px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    borderBottom: '1px solid #1e293b'
  },
  backBtn: {
    backgroundColor: '#1e293b',
    color: '#e5e7eb',
    border: 'none',
    padding: '8px 14px',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  card: {
    backgroundColor: '#020617',
    margin: '25px auto',
    maxWidth: '800px',
    padding: '20px',
    borderRadius: '10px',
    border: '1px solid #1e293b'
  },
  sectionTitle: {
    textAlign: 'center',
    marginTop: '20px'
  },
  seatGrid: {
    maxWidth: '800px',
    margin: '20px auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(8, 1fr)',
    gap: '10px'
  },
  seat: {
    padding: '14px',
    border: 'none',
    borderRadius: '6px',
    color: 'white',
    fontWeight: 'bold'
  },
  legend: {
    display: 'flex',
    justifyContent: 'center',
    gap: '20px',
    marginTop: '15px'
  },
  summary: {
    maxWidth: '800px',
    margin: '30px auto',
    backgroundColor: '#020617',
    padding: '20px',
    borderRadius: '10px',
    border: '1px solid #1e293b'
  },
  bookBtn: {
    marginTop: '10px',
    width: '100%',
    padding: '12px',
    backgroundColor: '#22c55e',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    cursor: 'pointer'
  },
  success: {
    maxWidth: '800px',
    margin: '20px auto',
    backgroundColor: '#064e3b',
    padding: '12px',
    borderRadius: '6px',
    textAlign: 'center'
  },
  error: {
    maxWidth: '800px',
    margin: '20px auto',
    backgroundColor: '#7f1d1d',
    padding: '12px',
    borderRadius: '6px',
    textAlign: 'center'
  },
  loading: {
    color: 'white',
    textAlign: 'center',
    padding: '50px',
    fontSize: '20px'
  }
};

export default BusDetails;
