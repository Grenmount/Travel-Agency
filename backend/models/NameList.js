import mongoose from 'mongoose';

const nameListSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Domestic', 'International'],
    required: true
  },
  enquiryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Enquiry',
    required: true
  },
  // Common fields
  name: {
    type: String,
    required: true,
    trim: true
  },
  sex: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true
  },
  age: {
    type: Number,
    required: true,
    min: 0
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true
  },
  place: {
    type: String,
    required: true,
    trim: true
  },
  // Domestic-specific field
  dateOfBirth: {
    type: Date,
    required: function() {
      return this.type === 'Domestic';
    }
  },
  // International-specific field
  remarks: {
    type: String,
    trim: true,
    default: ''
  },
  bookingDate: {
    type: Date,
    default: Date.now
  },
  bookedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

export default mongoose.model('NameList', nameListSchema);

