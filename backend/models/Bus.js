const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  route: {
    from: { type: String, required: true },
    to: { type: String, required: true }
  },
  totalSeats: {
    type: Number,
    required: true,
    default: 40
  },
  price: {
    type: Number,
    required: true
  },
  departureTime: {
    type: String,
    required: true
  },
  availableSeats: [{
    type: Number
  }]
}, { timestamps: true });

// Initialize available seats when bus is created
busSchema.pre('save', function(next) {
  if (this.isNew) {
    this.availableSeats = Array.from({ length: this.totalSeats }, (_, i) => i + 1);
  }
  next();
});

module.exports = mongoose.model('Bus', busSchema);