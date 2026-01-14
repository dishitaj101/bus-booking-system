const express = require('express');
const Bus = require('../models/Bus');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Get all buses
router.get('/', async (req, res) => {
  try {
    const buses = await Bus.find();
    res.json(buses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single bus with seat details
router.get('/:id', async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }
    res.json(bus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create bus (Admin only)
router.post('/', protect, admin, async (req, res) => {
  try {
    const { name, route, totalSeats, price, departureTime } = req.body;

    const bus = await Bus.create({
      name,
      route,
      totalSeats,
      price,
      departureTime
    });

    res.status(201).json(bus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;