const express = require('express');
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Get all sales/bookings
router.get('/sales', protect, admin, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'name email')
      .populate('busId', 'name route')
      .sort({ bookingDate: -1 });
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reset bus (clear all bookings)
router.post('/reset-bus/:id', protect, admin, async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);
    
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    // Cancel all bookings for this bus
    await Booking.updateMany(
      { busId: bus._id, status: 'confirmed' },
      { status: 'cancelled' }
    );

    // Reset available seats
    bus.availableSeats = Array.from({ length: bus.totalSeats }, (_, i) => i + 1);
    await bus.save();

    res.json({ message: 'Bus reset successfully', bus });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get bus-specific sales
router.get('/bus-sales/:id', protect, admin, async (req, res) => {
  try {
    const bookings = await Booking.find({ 
      busId: req.params.id,
      status: 'confirmed'
    })
    .populate('userId', 'name email')
    .sort({ bookingDate: -1 });
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;