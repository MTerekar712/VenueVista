const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Please provide a valid email address'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
  },
  venueId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Venue',
    required: [true, 'Venue ID is required'],
  },
  venueName: {
    type: String,
  },
  eventType: {
    type: String,
    required: [true, 'Event type is required'],
  },
  eventDate: {
    type: Date,
    required: [true, 'Event date is required'],
  },
  guestCount: {
    type: Number,
    required: [true, 'Guest count is required'],
    min: [1, 'Guest count must be at least 1'],
  },
  budget: {
    type: String,
  },
  message: {
    type: String,
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'contacted', 'confirmed', 'rejected', 'cancelled'],
      message: '{VALUE} is not a valid status',
    },
    default: 'pending',
  },
  adminNotes: {
    type: String,
    trim: true,
    default: '',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Enquiry', enquirySchema);
