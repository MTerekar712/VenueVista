const mongoose = require('mongoose');

const analyticsEventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['visit', 'pageview', 'venue_view', 'enquiry'],
      index: true,
    },
    path: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
      index: true,
    },
    venueId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Venue',
      default: null,
      index: true,
    },
    venueName: {
      type: String,
      trim: true,
      maxlength: 160,
      default: null,
    },
    visitorHash: {
      type: String,
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    dateKey: {
      type: String,
      required: true,
      index: true,
    },
    monthKey: {
      type: String,
      required: true,
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

analyticsEventSchema.index({ sessionId: 1, type: 1, path: 1, createdAt: -1 });
analyticsEventSchema.index({ dateKey: 1, type: 1 });
analyticsEventSchema.index({ monthKey: 1, type: 1 });

module.exports = mongoose.model('AnalyticsEvent', analyticsEventSchema);
