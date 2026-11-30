const express = require('express');
const { protect, requireAdmin } = require('../middleware/authMiddleware');
const {
  getDashboardStats,
  getDashboardCharts,
  getActivityLogs,
  getAdminVenues,
  getAdminVenueById,
  createAdminVenue,
  updateAdminVenue,
  toggleVenueStatus,
  deleteAdminVenue,
  getAdminEnquiries,
  getAdminEnquiryById,
  updateEnquiryStatus,
  updateEnquiryNotes,
  deleteAdminEnquiry,
  getAdminQueries,
  getAdminQueryById,
  updateQueryStatus,
  updateQueryNotes,
  deleteAdminQuery,
  getAdminUsers,
  getAdminUserById,
  toggleUserStatus,
} = require('../controllers/adminController');

const router = express.Router();

// Enforce authentication + admin role on EVERY route in this router
router.use(protect, requireAdmin);

// Dashboard Overview & Activity
router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/charts', getDashboardCharts);
router.get('/activity', getActivityLogs);

// Venue Management
router.get('/venues', getAdminVenues);
router.get('/venues/:id', getAdminVenueById);
router.post('/venues', createAdminVenue);
router.put('/venues/:id', updateAdminVenue);
router.patch('/venues/:id/status', toggleVenueStatus);
router.delete('/venues/:id', deleteAdminVenue);

// Booking Enquiry Management
router.get('/enquiries', getAdminEnquiries);
router.get('/enquiries/:id', getAdminEnquiryById);
router.patch('/enquiries/:id/status', updateEnquiryStatus);
router.patch('/enquiries/:id/notes', updateEnquiryNotes);
router.delete('/enquiries/:id', deleteAdminEnquiry);

// Customer Query Management
router.get('/queries', getAdminQueries);
router.get('/queries/:id', getAdminQueryById);
router.patch('/queries/:id/status', updateQueryStatus);
router.patch('/queries/:id/notes', updateQueryNotes);
router.delete('/queries/:id', deleteAdminQuery);

// User Management
router.get('/users', getAdminUsers);
router.get('/users/:id', getAdminUserById);
router.patch('/users/:id/status', toggleUserStatus);

module.exports = router;
