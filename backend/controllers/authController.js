const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const Venue = require('../models/Venue');
const Enquiry = require('../models/Enquiry');
const { getJwtSecret } = require('../middleware/authMiddleware');

const TOKEN_COOKIE_NAME = 'vv_token';
const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: TOKEN_MAX_AGE_MS,
  };
}

function signToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: '7d' });
}

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    profilePicture: user.profilePicture || '',
    role: user.role,
    isActive: user.isActive !== false,
    authProvider: user.authProvider,
    authProviders: user.authProviders || [],
    hasPassword: Boolean(user.passwordHash || (user.authProviders && user.authProviders.includes('local'))),
    savedVenues: user.savedVenues || [],
    savedAiPlans: user.savedAiPlans || [],
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function sendAuthResponse(res, user, statusCode = 200, message = 'Authenticated successfully') {
  const token = signToken(user._id);
  res.cookie(TOKEN_COOKIE_NAME, token, getCookieOptions());
  return res.status(statusCode).json({
    success: true,
    message,
    data: {
      user: sanitizeUser(user),
    },
  });
}

async function verifyGoogleIdToken(credential) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    const err = new Error('Google authentication is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  const client = new OAuth2Client(clientId);
  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: clientId,
  });

  const payload = ticket.getPayload();
  if (!payload) {
    const err = new Error('Invalid Google token payload.');
    err.statusCode = 401;
    throw err;
  }

  const validIssuers = ['accounts.google.com', 'https://accounts.google.com'];
  if (!validIssuers.includes(payload.iss)) {
    const err = new Error('Invalid Google token issuer.');
    err.statusCode = 401;
    throw err;
  }

  if (payload.aud !== clientId) {
    const err = new Error('Google token audience mismatch.');
    err.statusCode = 401;
    throw err;
  }

  if (!payload.exp || payload.exp * 1000 <= Date.now()) {
    const err = new Error('Google token has expired. Please try again.');
    err.statusCode = 401;
    throw err;
  }

  if (!payload.email_verified || !payload.email || !payload.sub) {
    const err = new Error('Google account email must be verified.');
    err.statusCode = 401;
    throw err;
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase().trim(),
    name: (payload.name || payload.email.split('@')[0]).trim(),
    picture: payload.picture || '',
  };
}

/**
 * POST /api/auth/register
 */
async function register(req, res) {
  try {
    const { name, email, password, phone = '' } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }
    if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      const msg =
        existing.authProvider === 'google' && !existing.authProviders.includes('local')
          ? 'An account with this email already exists via Google. Please continue with Google.'
          : 'An account with this email already exists. Please sign in.';
      return res.status(409).json({ success: false, message: msg });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: typeof phone === 'string' ? phone.trim() : '',
      passwordHash,
      authProvider: 'local',
      authProviders: ['local'],
    });

    return sendAuthResponse(res, user, 201, 'Account created successfully');
  } catch (err) {
    console.error('[authController] register error:', err.message);
    return res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail })
      .select('+passwordHash')
      .populate('savedVenues', 'name slug city location images startingPrice capacityMin capacityMax venueType rating');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been disabled. Please contact support.',
      });
    }

    if (!user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: 'This account uses Google Sign-In. Please click "Continue with Google".',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    return sendAuthResponse(res, user, 200, 'Signed in successfully');
  } catch (err) {
    console.error('[authController] login error:', err.message);
    return res.status(500).json({ success: false, message: 'Sign in failed. Please try again.' });
  }
}

/**
 * POST /api/auth/google
 */
async function googleAuth(req, res) {
  try {
    const { credential } = req.body;
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ success: false, message: 'Google credential token is required.' });
    }

    const verified = await verifyGoogleIdToken(credential);

    // 1. Find by verified Google subject ID first
    let user = await User.findOne({ googleId: verified.googleId }).populate(
      'savedVenues',
      'name slug city location images startingPrice capacityMin capacityMax venueType rating'
    );

    if (user) {
      if (user.isActive === false) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been disabled. Please contact support.',
        });
      }
      if (!user.profilePicture && verified.picture) {
        user.profilePicture = verified.picture;
        await user.save();
      }
      return sendAuthResponse(res, user, 200, 'Signed in with Google');
    }

    // 2. Check if an account already exists with the same email
    const existingByEmail = await User.findOne({ email: verified.email });
    if (existingByEmail) {
      // Safe account linking: do not blindly merge an unlinked email/password account.
      return res.status(409).json({
        success: false,
        code: 'ACCOUNT_EXISTS_LINK_REQUIRED',
        message:
          'An account with this email already exists. Please sign in with your email and password first, then link your Google account in Profile.',
      });
    }

    // 3. Create new Google user
    user = await User.create({
      name: verified.name,
      email: verified.email,
      googleId: verified.googleId,
      authProvider: 'google',
      authProviders: ['google'],
      profilePicture: verified.picture,
    });

    return sendAuthResponse(res, user, 201, 'Account created with Google');
  } catch (err) {
    console.error('[authController] googleAuth error:', err.message);
    const status = err.statusCode || 401;
    const message =
      status === 503
        ? err.message
        : err.statusCode
          ? err.message
          : 'Google authentication failed. Please try again.';
    return res.status(status).json({ success: false, message });
  }
}

/**
 * POST /api/auth/link-google (Protected)
 * Allows an authenticated email/password user to securely link their Google account.
 */
async function linkGoogleAccount(req, res) {
  try {
    const { credential } = req.body;
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ success: false, message: 'Google credential token is required.' });
    }

    const verified = await verifyGoogleIdToken(credential);

    if (verified.email !== req.user.email.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: `Please select the Google account matching your email (${req.user.email}).`,
      });
    }

    const googleInUse = await User.findOne({ googleId: verified.googleId });
    if (googleInUse && googleInUse._id.toString() !== req.user._id.toString()) {
      return res.status(409).json({
        success: false,
        message: 'This Google account is already linked to another VenueVista account.',
      });
    }

    const user = await User.findById(req.user._id).populate(
      'savedVenues',
      'name slug city location images startingPrice capacityMin capacityMax venueType rating'
    );
    user.googleId = verified.googleId;
    if (!user.profilePicture && verified.picture) {
      user.profilePicture = verified.picture;
    }
    const providers = new Set(user.authProviders || ['local']);
    providers.add('google');
    user.authProviders = Array.from(providers);
    user.authProvider = user.authProviders.length > 1 ? 'both' : 'google';
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Google account linked successfully.',
      data: { user: sanitizeUser(user) },
    });
  } catch (err) {
    console.error('[authController] linkGoogleAccount error:', err.message);
    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message || 'Could not link Google account.',
    });
  }
}

/**
 * POST /api/auth/set-password (Protected)
 * Allows a Google-only user to add a password to their account.
 */
async function setPassword(req, res) {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    user.passwordHash = await bcrypt.hash(password, 12);
    const providers = new Set(user.authProviders || []);
    providers.add('local');
    user.authProviders = Array.from(providers);
    user.authProvider = user.authProviders.includes('google') ? 'both' : 'local';
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password saved. You can now also sign in with email and password.',
      data: { user: sanitizeUser(user) },
    });
  } catch (err) {
    console.error('[authController] setPassword error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to set password.' });
  }
}

/**
 * GET /api/auth/me (Protected)
 */
async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: sanitizeUser(req.user),
    },
  });
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res) {
  const opts = getCookieOptions();
  res.clearCookie(TOKEN_COOKIE_NAME, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: opts.path,
  });
  return res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
}

/**
 * PUT /api/auth/profile (Protected)
 */
async function updateProfile(req, res) {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user._id).populate(
      'savedVenues',
      'name slug city location images startingPrice capacityMin capacityMax venueType rating'
    );

    if (typeof name === 'string' && name.trim()) {
      user.name = name.trim().slice(0, 100);
    }
    if (typeof phone === 'string') {
      user.phone = phone.trim().slice(0, 30);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated.',
      data: { user: sanitizeUser(user) },
    });
  } catch (err) {
    console.error('[authController] updateProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
}

/**
 * POST /api/auth/saved-venues/:venueId (Protected)
 */
async function toggleSavedVenue(req, res) {
  try {
    const { venueId } = req.params;
    const venue = await Venue.findById(venueId);
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }

    const user = await User.findById(req.user._id);
    const exists = user.savedVenues.some((id) => id.toString() === venueId);

    if (exists) {
      user.savedVenues = user.savedVenues.filter((id) => id.toString() !== venueId);
    } else {
      user.savedVenues.push(venueId);
    }

    await user.save();
    await user.populate(
      'savedVenues',
      'name slug city location images startingPrice capacityMin capacityMax venueType rating'
    );

    return res.status(200).json({
      success: true,
      saved: !exists,
      data: { user: sanitizeUser(user) },
    });
  } catch (err) {
    console.error('[authController] toggleSavedVenue error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to update saved venues.' });
  }
}

/**
 * GET /api/auth/enquiries (Protected)
 */
async function getMyEnquiries(req, res) {
  try {
    const enquiries = await Enquiry.find({
      $or: [{ userId: req.user._id }, { email: req.user.email.toLowerCase() }],
    })
      .populate('venueId', 'name city location images startingPrice')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: enquiries,
    });
  } catch (err) {
    console.error('[authController] getMyEnquiries error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch enquiries.' });
  }
}

/**
 * POST /api/auth/ai-plans (Protected)
 */
async function saveAiPlan(req, res) {
  try {
    const { title, requirements, recommendedVenues, budgetPlan, checklist } = req.body;
    const user = await User.findById(req.user._id).populate(
      'savedVenues',
      'name slug city location images startingPrice capacityMin capacityMax venueType rating'
    );

    const planTitle =
      title ||
      `${(requirements?.eventType || 'Event').replace(/^\w/, (c) => c.toUpperCase())}${
        requirements?.location ? ` in ${requirements.location}` : ''
      }`;

    user.savedAiPlans.unshift({
      title: planTitle,
      requirements: requirements || {},
      recommendedVenues: (recommendedVenues || []).slice(0, 6),
      budgetPlan: budgetPlan || null,
      checklist: checklist || [],
    });

    // Keep up to 20 saved plans
    if (user.savedAiPlans.length > 20) {
      user.savedAiPlans = user.savedAiPlans.slice(0, 20);
    }

    await user.save();

    return res.status(201).json({
      success: true,
      message: 'AI event plan saved to your profile.',
      data: { user: sanitizeUser(user) },
    });
  } catch (err) {
    console.error('[authController] saveAiPlan error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to save AI event plan.' });
  }
}

/**
 * DELETE /api/auth/ai-plans/:planId (Protected)
 */
async function deleteAiPlan(req, res) {
  try {
    const { planId } = req.params;
    const user = await User.findById(req.user._id).populate(
      'savedVenues',
      'name slug city location images startingPrice capacityMin capacityMax venueType rating'
    );

    user.savedAiPlans = user.savedAiPlans.filter((p) => p._id.toString() !== planId);
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Saved plan removed.',
      data: { user: sanitizeUser(user) },
    });
  } catch (err) {
    console.error('[authController] deleteAiPlan error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to remove saved plan.' });
  }
}

module.exports = {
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
};
