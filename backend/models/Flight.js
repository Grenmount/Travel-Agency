import mongoose from 'mongoose';

const flightSchema = new mongoose.Schema({
  flightName: {
    type: String,
    required: true,
    trim: true
  },
  departure: {
    type: String,
    required: true,
    trim: true
  },
  arrival: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: Date,
    required: true
  },
  seats: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Delayed', 'Cancelled', 'Completed'],
    default: 'Scheduled'
  }
}, {
  timestamps: true
});

export default mongoose.model('Flight', flightSchema);

