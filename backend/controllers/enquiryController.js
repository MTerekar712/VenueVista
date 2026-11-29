const Enquiry = require('../models/Enquiry');
const Venue = require('../models/Venue');
const { validateEnquiry } = require('../utils/validation');

const createEnquiry = async (req, res, next) => {
  try {
    const { isValid, errors } = validateEnquiry(req.body);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    const venue = await Venue.findById(req.body.venueId);
    if (!venue) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: ['The selected venue does not exist'],
      });
    }

    const eventDate = new Date(req.body.eventDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (eventDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: ['Event date cannot be in the past'],
      });
    }

    if (Number(req.body.guestCount) < 1) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: ['Guest count must be at least 1'],
      });
    }

    const enquiryData = {
      userId: req.user?._id || null,
      customerName: req.body.customerName,
      email: req.body.email,
      phone: req.body.phone,
      venueId: req.body.venueId,
      venueName: venue.name,
      eventType: req.body.eventType,
      eventDate: req.body.eventDate,
      guestCount: req.body.guestCount,
      budget: req.body.budget || '',
      message: req.body.message || '',
    };

    const enquiry = await Enquiry.create(enquiryData);

    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully! We will get back to you soon.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEnquiry,
};
