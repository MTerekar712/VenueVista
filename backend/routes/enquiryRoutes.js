const express = require('express');
const router = express.Router();
const { createEnquiry } = require('../controllers/enquiryController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.post('/', optionalAuth, createEnquiry);

module.exports = router;
