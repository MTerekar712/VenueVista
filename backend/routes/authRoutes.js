const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  register,
  login,
  googleAuth,
  linkGoogleAccount,
  setPassword,
  getMe,
  logout,
  updateProfile,
  toggleSavedVenue,
  getMyEnquiries,
  saveAiPlan,
  deleteAiPlan,
} = require('../controllers/authController');

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/google', authRateLimiter, googleAuth);
router.post('/logout', logout);

router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/link-google', protect, authRateLimiter, linkGoogleAccount);
router.post('/set-password', protect, authRateLimiter, setPassword);
router.post('/saved-venues/:venueId', protect, toggleSavedVenue);
router.get('/enquiries', protect, getMyEnquiries);
router.post('/ai-plans', protect, saveAiPlan);
router.delete('/ai-plans/:planId', protect, deleteAiPlan);

module.exports = router;
