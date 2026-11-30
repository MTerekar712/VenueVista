const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const venueRoutes = require('./routes/venueRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const aiPlannerRoutes = require('./routes/aiPlannerRoutes');
const authRoutes = require('./routes/authRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const queryRoutes = require('./routes/queryRoutes');
const adminRoutes = require('./routes/adminRoutes');

dotenv.config();

const app = express();
app.set('trust proxy', 1);

const allowedOrigins = [
  process.env.CLIENT_URL?.replace(/\/+$/, ''),
  'http://localhost:5173',
  'http://localhost:3000',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (
      allowedOrigins.includes(normalizedOrigin) ||
      /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(normalizedOrigin)
    ) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'VenueVista API is running',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/venues', venueRoutes);
app.use('/venues', venueRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/enquiries', enquiryRoutes);
app.use('/api/ai', aiPlannerRoutes);
app.use('/ai', aiPlannerRoutes);
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/api/queries', queryRoutes);
app.use('/queries', queryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/admin', adminRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

module.exports = app;
