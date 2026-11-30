const crypto = require('crypto');
const mongoose = require('mongoose');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const User = require('../models/User');
const Venue = require('../models/Venue');
const Enquiry = require('../models/Enquiry');

const ALLOWED_TYPES = new Set(['visit', 'pageview', 'venue_view']);

function getDateKeys(date = new Date()) {
  const iso = date.toISOString();
  return {
    dateKey: iso.slice(0, 10), // YYYY-MM-DD
    monthKey: iso.slice(0, 7), // YYYY-MM
  };
}

function buildPrivacyHash(visitorId, req) {
  const salt = process.env.ANALYTICS_SALT || 'venuevista_privacy_salt_v1';
  const raw = visitorId
    ? `vid:${String(visitorId).slice(0, 80)}`
    : `anon:${req.ip || 'unknown'}:${(req.headers['user-agent'] || '').slice(0, 80)}`;
  return crypto.createHash('sha256').update(`${salt}:${raw}`).digest('hex').slice(0, 32);
}

function normalizePath(rawPath) {
  if (typeof rawPath !== 'string' || !rawPath.trim()) return '/';
  const cleaned = rawPath.split('?')[0].trim().slice(0, 200);
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

/**
 * POST /api/analytics/track
 * Lightweight, privacy-conscious event tracking with deduplication.
 */
async function trackEvent(req, res) {
  try {
    const { type = 'pageview', path = '/', sessionId, visitorId, venueId, venueName } = req.body || {};

    if (!ALLOWED_TYPES.has(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid analytics event type.',
      });
    }

    if (!sessionId || typeof sessionId !== 'string' || sessionId.trim().length < 6) {
      return res.status(400).json({
        success: false,
        message: 'A valid anonymous sessionId is required.',
      });
    }

    const cleanSessionId = sessionId.trim().slice(0, 100);
    const cleanPath = normalizePath(path);
    const visitorHash = buildPrivacyHash(visitorId, req);
    const { dateKey, monthKey } = getDateKeys();

    // Deduplicate rapid duplicate pageviews (30s) or repeat visits in same session (30m)
    const dedupWindowMs = type === 'visit' ? 30 * 60 * 1000 : 30 * 1000;
    const cutoff = new Date(Date.now() - dedupWindowMs);

    const recentQuery = {
      sessionId: cleanSessionId,
      type,
      createdAt: { $gte: cutoff },
    };
    if (type !== 'visit') {
      recentQuery.path = cleanPath;
    }

    const existing = await AnalyticsEvent.findOne(recentQuery).select('_id').lean();
    if (existing) {
      return res.status(200).json({
        success: true,
        deduplicated: true,
      });
    }

    let validVenueId = null;
    if (venueId && mongoose.Types.ObjectId.isValid(venueId)) {
      validVenueId = venueId;
    }

    await AnalyticsEvent.create({
      type,
      path: cleanPath,
      venueId: validVenueId,
      venueName: typeof venueName === 'string' ? venueName.trim().slice(0, 160) : null,
      visitorHash,
      sessionId: cleanSessionId,
      dateKey,
      monthKey,
    });

    return res.status(201).json({
      success: true,
      deduplicated: false,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to record analytics event.',
    });
  }
}

/**
 * GET /api/analytics/public
 * Aggregated, non-sensitive public statistics for the homepage.
 * Always returns genuine database counts (0 if empty).
 */
async function getPublicStats(req, res) {
  try {
    const [totalVisits, uniqueVisitorHashes, registeredUsers, totalVenues, totalEnquiries] =
      await Promise.all([
        AnalyticsEvent.countDocuments({ type: 'visit' }),
        AnalyticsEvent.distinct('visitorHash'),
        User.countDocuments(),
        Venue.countDocuments(),
        Enquiry.countDocuments(),
      ]);

    return res.status(200).json({
      success: true,
      data: {
        totalVisits,
        uniqueVisitors: uniqueVisitorHashes.length,
        registeredUsers,
        totalVenues,
        totalEnquiries,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to load website statistics.',
    });
  }
}

/**
 * GET /api/analytics/admin
 * Protected admin-only detailed analytics dashboard data.
 */
async function getAdminAnalytics(req, res) {
  try {
    const { dateKey: todayKey, monthKey: currentMonthKey } = getDateKeys();

    // Last 14 days range
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    const startDateKey = fourteenDaysAgo.toISOString().slice(0, 10);

    // Last 6 months range
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    const startMonthKey = sixMonthsAgo.toISOString().slice(0, 7);

    const [
      totalVisits,
      totalPageViews,
      uniqueVisitorHashes,
      todayVisits,
      monthVisits,
      registeredUsers,
      totalVenues,
      totalEnquiries,
      dailyAgg,
      monthlyAgg,
      popularPages,
      popularVenues,
    ] = await Promise.all([
      AnalyticsEvent.countDocuments({ type: 'visit' }),
      AnalyticsEvent.countDocuments({ type: 'pageview' }),
      AnalyticsEvent.distinct('visitorHash'),
      AnalyticsEvent.countDocuments({ type: 'visit', dateKey: todayKey }),
      AnalyticsEvent.countDocuments({ type: 'visit', monthKey: currentMonthKey }),
      User.countDocuments(),
      Venue.countDocuments(),
      Enquiry.countDocuments(),
      AnalyticsEvent.aggregate([
        { $match: { dateKey: { $gte: startDateKey }, type: { $in: ['visit', 'pageview'] } } },
        {
          $group: {
            _id: '$dateKey',
            visits: { $sum: { $cond: [{ $eq: ['$type', 'visit'] }, 1, 0] } },
            pageviews: { $sum: { $cond: [{ $eq: ['$type', 'pageview'] }, 1, 0] } },
            visitors: { $addToSet: '$visitorHash' },
          },
        },
        {
          $project: {
            _id: 0,
            date: '$_id',
            visits: 1,
            pageviews: 1,
            uniqueVisitors: { $size: '$visitors' },
          },
        },
        { $sort: { date: 1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { monthKey: { $gte: startMonthKey }, type: { $in: ['visit', 'pageview'] } } },
        {
          $group: {
            _id: '$monthKey',
            visits: { $sum: { $cond: [{ $eq: ['$type', 'visit'] }, 1, 0] } },
            pageviews: { $sum: { $cond: [{ $eq: ['$type', 'pageview'] }, 1, 0] } },
            visitors: { $addToSet: '$visitorHash' },
          },
        },
        {
          $project: {
            _id: 0,
            month: '$_id',
            visits: 1,
            pageviews: 1,
            uniqueVisitors: { $size: '$visitors' },
          },
        },
        { $sort: { month: 1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { type: 'pageview' } },
        { $group: { _id: '$path', views: { $sum: 1 } } },
        { $project: { _id: 0, path: '$_id', views: 1 } },
        { $sort: { views: -1 } },
        { $limit: 8 },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { type: 'venue_view', venueId: { $ne: null } } },
        {
          $group: {
            _id: '$venueId',
            views: { $sum: 1 },
            venueName: { $first: '$venueName' },
          },
        },
        { $sort: { views: -1 } },
        { $limit: 8 },
        {
          $lookup: {
            from: 'venues',
            localField: '_id',
            foreignField: '_id',
            as: 'venue',
          },
        },
        {
          $project: {
            _id: 0,
            venueId: '$_id',
            views: 1,
            name: { $ifNull: [{ $arrayElemAt: ['$venue.name', 0] }, '$venueName'] },
            location: { $arrayElemAt: ['$venue.location', 0] },
            city: { $arrayElemAt: ['$venue.city', 0] },
          },
        },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalVisits,
          uniqueVisitors: uniqueVisitorHashes.length,
          totalPageViews,
          todayVisits,
          monthVisits,
          registeredUsers,
          totalVenues,
          totalEnquiries,
        },
        dailyTraffic: dailyAgg,
        monthlyTraffic: monthlyAgg,
        popularPages,
        popularVenues,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to load admin analytics.',
    });
  }
}

module.exports = {
  trackEvent,
  getPublicStats,
  getAdminAnalytics,
};
