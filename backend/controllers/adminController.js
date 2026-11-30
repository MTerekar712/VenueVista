const mongoose = require('mongoose');
const Venue = require('../models/Venue');
const Enquiry = require('../models/Enquiry');
const User = require('../models/User');
const CustomerQuery = require('../models/CustomerQuery');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const AdminActivityLog = require('../models/AdminActivityLog');

const VALID_VENUE_TYPES = ['Banquet Hall', 'Resort', 'Lawn/Farmhouse', 'Hotel', 'Rooftop', 'Convention Centre'];
const VALID_SPACE_TYPES = ['Indoor', 'Outdoor', 'Both'];
const VALID_ENQUIRY_STATUSES = ['pending', 'contacted', 'confirmed', 'rejected', 'cancelled'];
const VALID_QUERY_STATUSES = ['new', 'read', 'in_progress', 'resolved'];

function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function generateUniqueSlug(name, excludeId = null) {
  const base = slugify(name) || `venue-${Date.now()}`;
  let candidate = base;
  let counter = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Venue.findOne(query).select('_id').lean();
    if (!exists) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

function isValidImageUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateVenuePayload(body) {
  const errors = [];
  const name = String(body.name || '').trim();
  const description = String(body.description || '').trim();
  const location = String(body.location || '').trim();
  const city = String(body.city || '').trim();
  const venueType = String(body.venueType || '').trim();

  if (!name) errors.push('Venue name is required.');
  if (!description) errors.push('Description is required.');
  if (!location) errors.push('Location is required.');
  if (!city) errors.push('City/area is required.');
  if (!VALID_VENUE_TYPES.includes(venueType)) {
    errors.push(`Venue type must be one of: ${VALID_VENUE_TYPES.join(', ')}.`);
  }

  const capacityMin = Number(body.capacityMin);
  const capacityMax = Number(body.capacityMax);
  const startingPrice = Number(body.startingPrice);

  if (!Number.isFinite(capacityMin) || capacityMin < 1) {
    errors.push('Minimum guest capacity must be at least 1.');
  }
  if (!Number.isFinite(capacityMax) || capacityMax < 1) {
    errors.push('Maximum guest capacity must be at least 1.');
  }
  if (Number.isFinite(capacityMin) && Number.isFinite(capacityMax) && capacityMax < capacityMin) {
    errors.push('Maximum guest capacity cannot be less than minimum capacity.');
  }
  if (!Number.isFinite(startingPrice) || startingPrice < 0) {
    errors.push('Starting price must be a valid non-negative number.');
  }

  let latitude = null;
  let longitude = null;
  if (body.latitude !== undefined && body.latitude !== '' && body.latitude !== null) {
    latitude = Number(body.latitude);
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      errors.push('Latitude must be between -90 and 90.');
    }
  }
  if (body.longitude !== undefined && body.longitude !== '' && body.longitude !== null) {
    longitude = Number(body.longitude);
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      errors.push('Longitude must be between -180 and 180.');
    }
  }

  let rating;
  if (body.rating !== undefined && body.rating !== '' && body.rating !== null) {
    rating = Number(body.rating);
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      errors.push('Rating must be between 0 and 5.');
    }
  }

  const images = Array.isArray(body.images)
    ? body.images.map((u) => String(u).trim()).filter(Boolean)
    : [];
  const invalidImages = images.filter((u) => !isValidImageUrl(u));
  if (invalidImages.length > 0) {
    errors.push('All image URLs must be valid http:// or https:// links.');
  }

  const spaceType = body.spaceType && VALID_SPACE_TYPES.includes(body.spaceType) ? body.spaceType : 'Both';
  const status = body.status === 'inactive' ? 'inactive' : 'active';

  const eventTypes = Array.isArray(body.eventTypes)
    ? body.eventTypes.map((t) => String(t).trim()).filter(Boolean)
    : [];
  const amenities = Array.isArray(body.amenities)
    ? body.amenities.map((a) => String(a).trim()).filter(Boolean)
    : [];

  return {
    errors,
    data: {
      name,
      description,
      location,
      city,
      address: String(body.address || '').trim(),
      latitude,
      longitude,
      venueType,
      eventTypes,
      capacityMin,
      capacityMax,
      startingPrice,
      priceDescription: String(body.priceDescription || '').trim(),
      amenities,
      parkingAvailable: Boolean(body.parkingAvailable),
      spaceType,
      images,
      contactPhone: String(body.contactPhone || '').trim(),
      contactEmail: String(body.contactEmail || '').trim(),
      googlePlaceId: body.googlePlaceId ? String(body.googlePlaceId).trim() : null,
      ...(rating !== undefined ? { rating } : {}),
      featured: Boolean(body.featured),
      status,
    },
  };
}

async function logAdminActivity(req, actionType, entityType, relatedId, description) {
  try {
    await AdminActivityLog.create({
      adminId: req.user._id,
      adminName: req.user.name,
      adminEmail: req.user.email,
      actionType,
      entityType,
      relatedId: relatedId || null,
      description: String(description).slice(0, 500),
    });
  } catch (err) {
    console.error('[adminActivity] log failed:', err.message);
  }
}

/* ===========================
   DASHBOARD OVERVIEW & CHARTS
   =========================== */

async function getDashboardStats(req, res) {
  try {
    const [
      totalVenues,
      inactiveVenues,
      totalEnquiries,
      pendingEnquiries,
      contactedEnquiries,
      confirmedEnquiries,
      rejectedEnquiries,
      cancelledEnquiries,
      totalUsers,
      disabledUsers,
      totalQueries,
      unreadQueries,
      totalVisits,
      uniqueVisitorHashes,
    ] = await Promise.all([
      Venue.countDocuments(),
      Venue.countDocuments({ status: 'inactive' }),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'pending' }),
      Enquiry.countDocuments({ status: 'contacted' }),
      Enquiry.countDocuments({ status: 'confirmed' }),
      Enquiry.countDocuments({ status: 'rejected' }),
      Enquiry.countDocuments({ status: 'cancelled' }),
      User.countDocuments(),
      User.countDocuments({ isActive: false }),
      CustomerQuery.countDocuments(),
      CustomerQuery.countDocuments({ status: 'new' }),
      AnalyticsEvent.countDocuments({ type: 'visit' }),
      AnalyticsEvent.distinct('visitorHash'),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalVenues,
        activeVenues: totalVenues - inactiveVenues,
        inactiveVenues,
        totalEnquiries,
        pendingEnquiries,
        contactedEnquiries,
        confirmedEnquiries,
        rejectedEnquiries,
        cancelledEnquiries,
        totalUsers,
        activeUsers: totalUsers - disabledUsers,
        disabledUsers,
        totalQueries,
        unreadQueries,
        totalVisits,
        uniqueVisitors: uniqueVisitorHashes.length,
      },
    });
  } catch (err) {
    console.error('[adminController] getDashboardStats error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to load dashboard statistics.' });
  }
}

async function getDashboardCharts(req, res) {
  try {
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);
    const startDateKey = fourteenDaysAgo.toISOString().slice(0, 10);

    const [
      enquiriesOverTime,
      venuesByEventCategory,
      venuesByType,
      enquiryStatusDistribution,
      trafficTrends,
    ] = await Promise.all([
      Enquiry.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $project: { _id: 0, date: '$_id', count: 1 } },
        { $sort: { date: 1 } },
      ]),
      Venue.aggregate([
        { $unwind: '$eventTypes' },
        { $group: { _id: '$eventTypes', count: { $sum: 1 } } },
        { $project: { _id: 0, category: '$_id', count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Venue.aggregate([
        { $group: { _id: '$venueType', count: { $sum: 1 } } },
        { $project: { _id: 0, type: '$_id', count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Enquiry.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { _id: 0, status: '$_id', count: 1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { dateKey: { $gte: startDateKey }, type: { $in: ['visit', 'pageview'] } } },
        {
          $group: {
            _id: '$dateKey',
            visits: { $sum: { $cond: [{ $eq: ['$type', 'visit'] }, 1, 0] } },
            pageviews: { $sum: { $cond: [{ $eq: ['$type', 'pageview'] }, 1, 0] } },
          },
        },
        { $project: { _id: 0, date: '$_id', visits: 1, pageviews: 1 } },
        { $sort: { date: 1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        enquiriesOverTime,
        venuesByEventCategory,
        venuesByType,
        enquiryStatusDistribution,
        trafficTrends,
      },
    });
  } catch (err) {
    console.error('[adminController] getDashboardCharts error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to load dashboard charts.' });
  }
}

async function getActivityLogs(req, res) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const [logs, total] = await Promise.all([
      AdminActivityLog.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      AdminActivityLog.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      data: logs,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    console.error('[adminController] getActivityLogs error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to load activity logs.' });
  }
}

/* ===========================
   VENUE MANAGEMENT
   =========================== */

async function getAdminVenues(req, res) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};

    if (req.query.search) {
      const regex = new RegExp(String(req.query.search).trim(), 'i');
      filter.$or = [{ name: regex }, { location: regex }, { city: regex }, { venueType: regex }];
    }
    if (req.query.venueType) filter.venueType = req.query.venueType;
    if (req.query.status === 'active') filter.status = { $ne: 'inactive' };
    if (req.query.status === 'inactive') filter.status = 'inactive';

    let sort = { createdAt: -1 };
    if (req.query.sort === 'price_asc') sort = { startingPrice: 1 };
    else if (req.query.sort === 'price_desc') sort = { startingPrice: -1 };
    else if (req.query.sort === 'name_asc') sort = { name: 1 };
    else if (req.query.sort === 'rating_desc') sort = { rating: -1 };

    const [venues, total] = await Promise.all([
      Venue.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Venue.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: venues,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    console.error('[adminController] getAdminVenues error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch venues.' });
  }
}

async function getAdminVenueById(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid venue ID.' });
    }
    const venue = await Venue.findById(req.params.id).lean();
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }
    return res.status(200).json({ success: true, data: venue });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch venue.' });
  }
}

async function createAdminVenue(req, res) {
  try {
    const { errors, data } = validateVenuePayload(req.body || {});
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const slug = await generateUniqueSlug(data.name);
    const venue = await Venue.create({ ...data, slug });

    await logAdminActivity(
      req,
      'VENUE_CREATED',
      'venue',
      venue._id,
      `Created venue "${venue.name}" (${venue.location}, ${venue.city})`
    );

    return res.status(201).json({
      success: true,
      message: 'Venue created successfully.',
      data: venue,
    });
  } catch (err) {
    console.error('[adminController] createAdminVenue error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to create venue.' });
  }
}

async function updateAdminVenue(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid venue ID.' });
    }
    const existing = await Venue.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }

    const { errors, data } = validateVenuePayload(req.body || {});
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    if (data.name !== existing.name) {
      data.slug = await generateUniqueSlug(data.name, existing._id);
    }

    Object.assign(existing, data);
    await existing.save();

    await logAdminActivity(
      req,
      'VENUE_UPDATED',
      'venue',
      existing._id,
      `Updated venue "${existing.name}"`
    );

    return res.status(200).json({
      success: true,
      message: 'Venue updated successfully.',
      data: existing,
    });
  } catch (err) {
    console.error('[adminController] updateAdminVenue error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to update venue.' });
  }
}

async function toggleVenueStatus(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid venue ID.' });
    }
    const venue = await Venue.findById(req.params.id);
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }

    const nextStatus = req.body?.status
      ? (req.body.status === 'inactive' ? 'inactive' : 'active')
      : (venue.status === 'inactive' ? 'active' : 'inactive');

    venue.status = nextStatus;
    await venue.save();

    await logAdminActivity(
      req,
      'VENUE_STATUS_CHANGED',
      'venue',
      venue._id,
      `Marked venue "${venue.name}" as ${nextStatus}`
    );

    return res.status(200).json({
      success: true,
      message: `Venue marked as ${nextStatus}.`,
      data: venue,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update venue status.' });
  }
}

async function deleteAdminVenue(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid venue ID.' });
    }
    const venue = await Venue.findByIdAndDelete(req.params.id);
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }

    await logAdminActivity(
      req,
      'VENUE_DELETED',
      'venue',
      venue._id,
      `Deleted venue "${venue.name}"`
    );

    return res.status(200).json({
      success: true,
      message: 'Venue deleted successfully.',
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete venue.' });
  }
}

/* ===========================
   BOOKING ENQUIRY MANAGEMENT
   =========================== */

async function getAdminEnquiries(req, res) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};

    if (req.query.search) {
      const regex = new RegExp(String(req.query.search).trim(), 'i');
      filter.$or = [
        { customerName: regex },
        { email: regex },
        { phone: regex },
        { venueName: regex },
        { eventType: regex },
      ];
    }
    if (req.query.status && VALID_ENQUIRY_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.eventType) {
      filter.eventType = new RegExp(`^${String(req.query.eventType).trim()}$`, 'i');
    }
    if (req.query.venueId && mongoose.Types.ObjectId.isValid(req.query.venueId)) {
      filter.venueId = req.query.venueId;
    }
    if (req.query.dateFrom || req.query.dateTo) {
      filter.eventDate = {};
      if (req.query.dateFrom) filter.eventDate.$gte = new Date(req.query.dateFrom);
      if (req.query.dateTo) {
        const end = new Date(req.query.dateTo);
        end.setHours(23, 59, 59, 999);
        filter.eventDate.$lte = end;
      }
    }

    let sort = { createdAt: -1 };
    if (req.query.sort === 'oldest') sort = { createdAt: 1 };
    else if (req.query.sort === 'event_date_asc') sort = { eventDate: 1 };
    else if (req.query.sort === 'guests_desc') sort = { guestCount: -1 };

    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter)
        .populate('venueId', 'name location city startingPrice venueType')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: enquiries,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    console.error('[adminController] getAdminEnquiries error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch enquiries.' });
  }
}

async function getAdminEnquiryById(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid enquiry ID.' });
    }
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('venueId', 'name location city startingPrice venueType capacityMin capacityMax images')
      .lean();
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }
    return res.status(200).json({ success: true, data: enquiry });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch enquiry details.' });
  }
}

async function updateEnquiryStatus(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid enquiry ID.' });
    }
    const status = String(req.body?.status || '').toLowerCase().trim();
    if (!VALID_ENQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_ENQUIRY_STATUSES.join(', ')}.`,
      });
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { $set: { status, updatedAt: new Date() } },
      { new: true }
    ).populate('venueId', 'name location city startingPrice venueType');

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    await logAdminActivity(
      req,
      'ENQUIRY_STATUS_UPDATED',
      'enquiry',
      enquiry._id,
      `Updated enquiry from ${enquiry.customerName} (${enquiry.venueName || 'Venue'}) to "${status}"`
    );

    return res.status(200).json({
      success: true,
      message: `Enquiry status updated to ${status}.`,
      data: enquiry,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update enquiry status.' });
  }
}

async function updateEnquiryNotes(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid enquiry ID.' });
    }
    const adminNotes = String(req.body?.adminNotes ?? '').trim().slice(0, 2000);

    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { $set: { adminNotes, updatedAt: new Date() } },
      { new: true }
    ).populate('venueId', 'name location city startingPrice venueType');

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    await logAdminActivity(
      req,
      'ENQUIRY_NOTES_UPDATED',
      'enquiry',
      enquiry._id,
      `Updated internal notes on enquiry from ${enquiry.customerName}`
    );

    return res.status(200).json({
      success: true,
      message: 'Internal notes saved.',
      data: enquiry,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to save internal notes.' });
  }
}

async function deleteAdminEnquiry(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid enquiry ID.' });
    }
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    await logAdminActivity(
      req,
      'ENQUIRY_DELETED',
      'enquiry',
      enquiry._id,
      `Deleted enquiry from ${enquiry.customerName} (${enquiry.email})`
    );

    return res.status(200).json({ success: true, message: 'Enquiry deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete enquiry.' });
  }
}

/* ===========================
   CUSTOMER QUERY MANAGEMENT
   =========================== */

async function getAdminQueries(req, res) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};

    if (req.query.search) {
      const regex = new RegExp(String(req.query.search).trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { subject: regex }, { message: regex }];
    }
    if (req.query.status && VALID_QUERY_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    let sort = { createdAt: -1 };
    if (req.query.sort === 'oldest') sort = { createdAt: 1 };

    const [queries, total] = await Promise.all([
      CustomerQuery.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      CustomerQuery.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: queries,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    console.error('[adminController] getAdminQueries error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch customer queries.' });
  }
}

async function getAdminQueryById(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid query ID.' });
    }
    const query = await CustomerQuery.findById(req.params.id).lean();
    if (!query) {
      return res.status(404).json({ success: false, message: 'Customer query not found.' });
    }
    return res.status(200).json({ success: true, data: query });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch query details.' });
  }
}

async function updateQueryStatus(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid query ID.' });
    }
    const status = String(req.body?.status || '').toLowerCase().trim();
    if (!VALID_QUERY_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_QUERY_STATUSES.join(', ')}.`,
      });
    }

    const query = await CustomerQuery.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!query) {
      return res.status(404).json({ success: false, message: 'Customer query not found.' });
    }

    await logAdminActivity(
      req,
      'QUERY_STATUS_UPDATED',
      'query',
      query._id,
      `Marked customer query from ${query.name} as "${status}"`
    );

    return res.status(200).json({
      success: true,
      message: `Query status updated to ${status}.`,
      data: query,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update query status.' });
  }
}

async function updateQueryNotes(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid query ID.' });
    }
    const adminNotes = String(req.body?.adminNotes ?? '').trim().slice(0, 2000);

    const query = await CustomerQuery.findByIdAndUpdate(
      req.params.id,
      { $set: { adminNotes } },
      { new: true }
    );
    if (!query) {
      return res.status(404).json({ success: false, message: 'Customer query not found.' });
    }

    await logAdminActivity(
      req,
      'QUERY_NOTES_UPDATED',
      'query',
      query._id,
      `Updated internal notes on query from ${query.name}`
    );

    return res.status(200).json({
      success: true,
      message: 'Internal notes saved.',
      data: query,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to save internal notes.' });
  }
}

async function deleteAdminQuery(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid query ID.' });
    }
    const query = await CustomerQuery.findByIdAndDelete(req.params.id);
    if (!query) {
      return res.status(404).json({ success: false, message: 'Customer query not found.' });
    }

    await logAdminActivity(
      req,
      'QUERY_DELETED',
      'query',
      query._id,
      `Deleted customer query from ${query.name} (${query.email})`
    );

    return res.status(200).json({ success: true, message: 'Customer query deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete customer query.' });
  }
}

/* ===========================
   USER MANAGEMENT
   =========================== */

async function getAdminUsers(req, res) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};

    if (req.query.search) {
      const regex = new RegExp(String(req.query.search).trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }
    if (req.query.role === 'user' || req.query.role === 'admin') {
      filter.role = req.query.role;
    }
    if (req.query.status === 'active') filter.isActive = { $ne: false };
    if (req.query.status === 'disabled') filter.isActive = false;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-passwordHash -savedAiPlans')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    // Count enquiries per user (by userId or email)
    const userIds = users.map((u) => u._id);
    const userEmails = users.map((u) => u.email.toLowerCase());
    const enquiries = await Enquiry.find({
      $or: [{ userId: { $in: userIds } }, { email: { $in: userEmails } }],
    })
      .select('userId email')
      .lean();

    const enquiryCountByUserId = new Map();
    users.forEach((u) => {
      const idStr = u._id.toString();
      const emailLower = u.email.toLowerCase();
      const count = enquiries.filter(
        (e) => (e.userId && e.userId.toString() === idStr) || e.email.toLowerCase() === emailLower
      ).length;
      enquiryCountByUserId.set(idStr, count);
    });

    const enriched = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      profilePicture: u.profilePicture || '',
      role: u.role,
      isActive: u.isActive !== false,
      authProvider: u.authProvider,
      savedVenuesCount: Array.isArray(u.savedVenues) ? u.savedVenues.length : 0,
      enquiriesCount: enquiryCountByUserId.get(u._id.toString()) || 0,
      createdAt: u.createdAt,
    }));

    return res.status(200).json({
      success: true,
      data: enriched,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    console.error('[adminController] getAdminUsers error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
}

async function getAdminUserById(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID.' });
    }
    const user = await User.findById(req.params.id)
      .select('-passwordHash')
      .populate('savedVenues', 'name city location startingPrice')
      .lean();

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const enquiries = await Enquiry.find({
      $or: [{ userId: user._id }, { email: user.email.toLowerCase() }],
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          profilePicture: user.profilePicture || '',
          role: user.role,
          isActive: user.isActive !== false,
          authProvider: user.authProvider,
          savedVenues: user.savedVenues || [],
          savedAiPlansCount: Array.isArray(user.savedAiPlans) ? user.savedAiPlans.length : 0,
          createdAt: user.createdAt,
        },
        enquiries,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch user details.' });
  }
}

async function toggleUserStatus(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID.' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot disable your own active admin account.',
      });
    }

    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const nextActive = typeof req.body?.isActive === 'boolean'
      ? req.body.isActive
      : user.isActive === false;

    user.isActive = nextActive;
    await user.save();

    await logAdminActivity(
      req,
      'USER_STATUS_CHANGED',
      'user',
      user._id,
      `${nextActive ? 'Enabled' : 'Disabled'} user account "${user.email}"`
    );

    return res.status(200).json({
      success: true,
      message: `User account ${nextActive ? 'enabled' : 'disabled'}.`,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update user status.' });
  }
}

module.exports = {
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
};
