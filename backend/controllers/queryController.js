const CustomerQuery = require('../models/CustomerQuery');

/**
 * POST /api/queries
 * Public endpoint for submitting a general customer query / contact message.
 */
async function createCustomerQuery(req, res) {
  try {
    const { name, email, phone = '', subject, message } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }
    if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(String(email).trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }
    if (!subject || !String(subject).trim()) {
      return res.status(400).json({ success: false, message: 'Subject is required.' });
    }
    if (!message || String(message).trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Please provide a message (at least 5 characters).' });
    }

    const query = await CustomerQuery.create({
      userId: req.user?._id || null,
      name: String(name).trim().slice(0, 100),
      email: String(email).toLowerCase().trim(),
      phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : '',
      subject: String(subject).trim().slice(0, 200),
      message: String(message).trim().slice(0, 3000),
      status: 'new',
    });

    return res.status(201).json({
      success: true,
      message: 'Your message has been received. Our team will respond shortly.',
      data: query,
    });
  } catch (err) {
    console.error('[queryController] createCustomerQuery error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit your message. Please try again.',
    });
  }
}

module.exports = { createCustomerQuery };
