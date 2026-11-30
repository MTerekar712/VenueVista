const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'venuevista_dev_fallback_secret_change_in_prod';
}

function extractToken(req) {
  if (req.cookies && req.cookies.vv_token) {
    return req.cookies.vv_token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return null;
}

/**
 * Require a valid JWT session. Attaches req.user (without passwordHash).
 */
async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).populate('savedVenues', 'name slug city location images startingPrice capacityMin capacityMax venueType rating');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Session is no longer valid. Please sign in again.',
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been disabled. Please contact support.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please sign in again.',
    });
  }
}

/**
 * Attach req.user if a valid JWT cookie/header is present; otherwise continue as guest.
 */
async function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) return next();

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select('_id name email role isActive');
    if (user && user.isActive !== false) {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired token for optional auth
  }
  next();
}

/**
 * Require authenticated user to have the 'admin' role.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required.',
    });
  }
  next();
}

module.exports = { protect, optionalAuth, requireAdmin, getJwtSecret };
