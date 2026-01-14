const express = require('express');
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Create booking
router.post('/', protect, async (req, res) => {
  try {
    const { busId, seats } = req.body;

    // Get bus
    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    // Check seat availability
    const unavailableSeats = seats.filter(seat => !bus.availableSeats.includes(seat));
    if (unavailableSeats.length > 0) {
      return res.status(400).json({ 
        message: 'Some seats are not available',
        unavailableSeats 
      });
    }

    // Calculate total amount
    const totalAmount = seats.length * bus.price;

    // Create booking
    const booking = await Booking.create({
      userId: req.user._id,
      busId,
      seats,
      totalAmount
    });

    // Update bus available seats
    bus.availableSeats = bus.availableSeats.filter(seat => !seats.includes(seat));
    await bus.save();

    await booking.populate('busId', 'name route departureTime');
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user bookings
router.get('/my-tickets', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ 
      userId: req.user._id,
      status: 'confirmed'
    }).populate('busId', 'name route departureTime price');
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Cancel booking
router.delete('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check ownership
    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Update booking status
    booking.status = 'cancelled';
    await booking.save();

    // Release seats back to bus
    const bus = await Bus.findById(booking.busId);
    bus.availableSeats.push(...booking.seats);
    bus.availableSeats.sort((a, b) => a - b);
    await bus.save();

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;