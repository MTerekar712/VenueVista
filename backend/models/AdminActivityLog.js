const mongoose = require('mongoose');

const adminActivityLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    adminName: {
      type: String,
      required: true,
      trim: true,
    },
    adminEmail: {
      type: String,
      required: true,
      trim: true,
    },
    actionType: {
      type: String,
      required: true,
      enum: [
        'VENUE_CREATED',
        'VENUE_UPDATED',
        'VENUE_DELETED',
        'VENUE_STATUS_CHANGED',
        'ENQUIRY_STATUS_UPDATED',
        'ENQUIRY_NOTES_UPDATED',
        'ENQUIRY_DELETED',
        'QUERY_STATUS_UPDATED',
        'QUERY_NOTES_UPDATED',
        'QUERY_DELETED',
        'USER_STATUS_CHANGED',
      ],
    },
    entityType: {
      type: String,
      required: true,
      enum: ['venue', 'enquiry', 'query', 'user'],
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

adminActivityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AdminActivityLog', adminActivityLogSchema);
