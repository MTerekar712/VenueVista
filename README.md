# VenueVista — Event Venue Discovery & Enquiry Platform

VenueVista is a full-stack event venue discovery and enquiry web application built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB. It enables users to explore curated venues, filter by occasion, location, guest capacity, and budget, save favorites, and submit booking enquiries.

> **Disclaimer:** All venue listings, pricing estimates, testimonials, and contact details in this project are fictional demo data created for demonstration purposes.

---

## Features

- **Editorial Hospitality Design**: Built with Playfair Display & Inter typography, warm ivory/forest green/muted gold palette, and responsive mobile-first layouts.
- **Interactive Hero Search**: Search by location, event type, date, and guest count directly from the homepage.
- **Category Browsing**: Quick-filter by Weddings, Corporate Events, Birthday Parties, Engagements, Private Celebrations, and Conferences.
- **Combinable Filters & Sorting**: Filter by keyword search, location, event type, venue type, guest capacity range, maximum budget, and saved favorites with URL query parameter synchronization.
- **Favorites Persistence**: Save/remove favorite venues persisted in `localStorage`.
- **Dynamic Venue Details**: Interactive image gallery with lightbox modal, amenities breakdown, sample pricing estimates, related venues, and pre-filled enquiry form.
- **Enquiry Submission & Validation**: Client-side and server-side validation with MongoDB persistence and toast notifications.
- **Loading, Error & Empty States**: Skeleton loaders, clear error messages, and empty-state guidance.

---

## Screenshots

- *Homepage & Hero Search* — (Add screenshot here)
- *Explore Venues & Filters* — (Add screenshot here)
- *Venue Details & Gallery* — (Add screenshot here)
- *Booking Enquiry Form* — (Add screenshot here)

---

## Tech Stack

- **Frontend**: React 18, Vite, React Router DOM, Tailwind CSS, Lucide React, Axios, Sonner
- **Backend**: Node.js, Express.js, Mongoose, Morgan, CORS, dotenv
- **Database**: MongoDB Atlas
- **Deployment**: Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

---

## Folder Structure

```
VenueVista/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── enquiryController.js
│   │   └── venueController.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── Enquiry.js
│   │   └── Venue.js
│   ├── routes/
│   │   ├── enquiryRoutes.js
│   │   └── venueRoutes.js
│   ├── seed/
│   │   └── seedData.js
│   ├── utils/
│   │   └── validation.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Categories.jsx
│   │   │   ├── CategoryCard.jsx
│   │   │   ├── CTASection.jsx
│   │   │   ├── EnquiryForm.jsx
│   │   │   ├── FilterPanel.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── HowItWorks.jsx
│   │   │   ├── ImageGallery.jsx
│   │   │   ├── LoadingSkeleton.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ScrollToTop.jsx
│   │   │   ├── Testimonials.jsx
│   │   │   ├── VenueCard.jsx
│   │   │   └── VenueGrid.jsx
│   │   ├── context/
│   │   │   └── FavoritesContext.jsx
│   │   ├── data/
│   │   │   └── categories.js
│   │   ├── hooks/
│   │   │   └── useVenues.js
│   │   ├── pages/
│   │   │   ├── About.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── Explore.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── NotFound.jsx
│   │   │   └── VenueDetails.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── enquiryService.js
│   │   │   └── venueService.js
│   │   ├── utils/
│   │   │   └── validation.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
└── README.md
```

---

## Setup & Installation

### 1. MongoDB Atlas Setup
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and allow network access (e.g. `0.0.0.0/0` for development/Render).
3. Copy your connection string (`mongodb+srv://<username>:<password>@...`).

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` with your values:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
CLIENT_URL=http://localhost:5173
```

Seed the database with 15 sample venues:
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
```
Verify `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend dev server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/venues` | List venues with optional filters (`search`, `location`, `eventType`, `venueType`, `minCapacity`, `maxCapacity`, `maxBudget`, `sort`) |
| `GET` | `/api/venues/featured` | Get up to 6 featured venues |
| `GET` | `/api/venues/:id` | Get single venue details by ID |
| `GET` | `/api/venues/slug/:slug` | Get single venue details by slug |
| `POST` | `/api/enquiries` | Submit and validate a new booking enquiry |

---

## Deployment

### Backend (Render)
1. Push the repository to GitHub.
2. Create a new **Web Service** on Render pointing to the `backend` root directory.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables: `MONGODB_URI`, `CLIENT_URL` (your Vercel URL), and `NODE_ENV=production`.

### Frontend (Vercel)
1. Import the repository on Vercel and set the root directory to `client`.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. Add environment variable: `VITE_API_URL=https://your-render-backend.onrender.com/api`.
4. `client/vercel.json` is pre-configured for React Router SPA rewrites.

---

## AI Usage Disclosure

AI coding assistants were used to help scaffold components, backend boilerplate, sample venue seed data, and documentation during development. All code was reviewed, structured, and verified locally.

## References

- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Express.js](https://expressjs.com/)
- [Mongoose](https://mongoosejs.com/)
- [Unsplash Photography](https://unsplash.com/)


---

## Analytics & Google Places Integration

### Backend Environment Variables (`backend/.env`)

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_super_secret_jwt_key_here
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_PLACES_API_KEY=your_google_places_api_key
ANALYTICS_SALT=your_random_analytics_salt
```

- **`GOOGLE_PLACES_API_KEY`** *(optional)*: Enables live Google Places API (New v1) rating & review count lookup for venues, cached in MongoDB for 24 hours. If omitted, venues cleanly display `"Rating not available"` when no cached rating exists.
- **`ANALYTICS_SALT`** *(optional)*: Salt used for privacy-conscious SHA-256 visitor hashing in website analytics.

### Admin Analytics Dashboard

- Public homepage statistics (`GET /api/analytics/public`) expose only aggregated, non-sensitive counts (visits, unique visitors, registered users, venues, enquiries).
- Detailed analytics (`GET /api/analytics/admin`) and the `/admin/analytics` UI route require an authenticated user with `role: "admin"`.
