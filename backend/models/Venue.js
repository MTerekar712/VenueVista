const mongoose = require('mongoose');

const venueSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Venue name is required'],
    trim: true,
  },
  slug: {
    type: String,
    required: [true, 'Slug is required'],
    unique: true,
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    default: 'Mumbai',
  },
  address: {
    type: String,
    trim: true,
    default: '',
  },
  latitude: {
    type: Number,
    min: [-90, 'Latitude must be between -90 and 90'],
    max: [90, 'Latitude must be between -90 and 90'],
    default: null,
  },
  longitude: {
    type: Number,
    min: [-180, 'Longitude must be between -180 and 180'],
    max: [180, 'Longitude must be between -180 and 180'],
    default: null,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  images: {
    type: [String],
    default: [],
  },
  eventTypes: {
    type: [String],
    default: [],
  },
  venueType: {
    type: String,
    required: [true, 'Venue type is required'],
    enum: {
      values: ['Banquet Hall', 'Resort', 'Lawn/Farmhouse', 'Hotel', 'Rooftop', 'Convention Centre'],
      message: '{VALUE} is not a valid venue type',
    },
  },
  capacityMin: {
    type: Number,
    required: [true, 'Minimum capacity is required'],
  },
  capacityMax: {
    type: Number,
    required: [true, 'Maximum capacity is required'],
  },
  startingPrice: {
    type: Number,
    required: [true, 'Starting price is required'],
  },
  priceDescription: {
    type: String,
    trim: true,
    default: '',
  },
  amenities: {
    type: [String],
    default: [],
  },
  parkingAvailable: {
    type: Boolean,
    default: true,
  },
  spaceType: {
    type: String,
    enum: ['Indoor', 'Outdoor', 'Both'],
    default: 'Both',
  },
  contactPhone: {
    type: String,
    trim: true,
    default: '',
  },
  contactEmail: {
    type: String,
    trim: true,
    default: '',
  },
  rating: {
    type: Number,
    min: [0, 'Rating cannot be less than 0'],
    max: [5, 'Rating cannot be more than 5'],
  },
  googlePlaceId: {
    type: String,
    trim: true,
    default: null,
  },
  googleRating: {
    type: Number,
    min: [0, 'Google rating cannot be less than 0'],
    max: [5, 'Google rating cannot be more than 5'],
    default: null,
  },
  googleReviewCount: {
    type: Number,
    min: [0, 'Google review count cannot be negative'],
    default: null,
  },
  googleMapsUri: {
    type: String,
    trim: true,
    default: null,
  },
  googleRatingUpdatedAt: {
    type: Date,
    default: null,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

venueSchema.index({ name: 'text', location: 'text', city: 'text', description: 'text' });

module.exports = mongoose.model('Venue', venueSchema);
