# VenueVista – Event Venue Discovery & Booking Platform

VenueVista is a full-stack event venue discovery, AI-assisted event planning, and booking enquiry platform built with **React, Vite, Tailwind CSS, Node.js, Express, and MongoDB**. It helps users discover and compare venues for weddings, corporate events, birthday parties, engagements, conferences, and private celebrations across Mumbai, Navi Mumbai, and Thane, while providing administrators with a role-protected management dashboard and real-time analytics.

> **Note:** Venue listings, pricing estimates, testimonials, and contact details seeded via `npm run seed` are sample demonstration data.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [Screenshots](#screenshots)
4. [Technology Stack](#technology-stack)
5. [Project Architecture](#project-architecture)
6. [Folder Structure](#folder-structure)
7. [Installation and Setup Instructions](#installation-and-setup-instructions)
8. [Environment Variables](#environment-variables)
9. [API Documentation](#api-documentation)
10. [Database](#database)
11. [Authentication and Security](#authentication-and-security)
12. [AI Features](#ai-features)
13. [Deployment](#deployment)

---

## Project Overview

Finding and comparing event venues often involves fragmented listings, unclear pricing, and disconnected enquiry workflows. VenueVista centralizes this experience into a single web platform:

- **End Users** can search and filter venues by occasion, location, venue type, guest capacity, and budget; locate nearby venues using browser geolocation; view live/cached Google ratings; save favorite venues; plan their event with an AI Event Planner; and submit booking enquiries or general support queries.
- **Authenticated Users** can sign up via email/password or Google OAuth 2.0, manage their profile, view submitted booking enquiries, and save or delete AI-generated event plans.
- **Administrators** get a dedicated, server-protected `/admin` workspace to manage venues, track and update booking enquiries, respond to customer queries, manage user accounts, monitor traffic analytics, and audit admin actions.

---

## Key Features

- **Venue Discovery & Geolocation**: Browse featured and all active venues, or use browser geolocation (`useUserLocation`) to find nearby venues sorted by distance (Haversine calculation).
- **Combinable Filtering & URL Sync**: Filter by keyword search, location/city, event type, venue type (`Banquet Hall`, `Resort`, `Lawn/Farmhouse`, `Hotel`, `Rooftop`, `Convention Centre`), guest capacity (`minCapacity`, `maxCapacity`), maximum budget, and sort order (`featured`, `price_asc`, `price_desc`, `rating`, `capacity_desc`).
- **Venue Details & Google Ratings**: Image gallery with lightbox modal, amenities, indoor/outdoor space type, parking availability, sample pricing breakdown, related venues, and live Google Places rating lookup (cached in MongoDB for 24 hours).
- **Booking Enquiries & Customer Queries**:
  - Pre-filled venue booking enquiry form on venue pages and on the `/contact` page (persisted in MongoDB with `pending`, `contacted`, `confirmed`, `rejected`, `cancelled` states).
  - General query/support form on `/contact` (`POST /api/queries`) stored in `CustomerQuery`.
- **AI Event Planner (`/ai-planner`)**: Powered by Google Gemini (`@google/generative-ai`) with deterministic venue scoring, budget allocation breakdown, event checklist generation, plan refinement, and region validation scoped to **Mumbai, Navi Mumbai, and Thane**.
- **Secure Admin Dashboard (`/admin`)**:
  - **Overview**: Real-time KPI cards and charts (enquiries over time, status distribution, venue categories, website traffic trends).
  - **Venue Management**: Full CRUD (create, edit, view, activate/deactivate, delete), search, filter, sort, and pagination.
  - **Booking Enquiries**: Search, filter, status updates, admin notes, delete, and CSV export.
  - **Customer Queries**: View incoming support queries, auto-mark as read, update status (`new`, `read`, `in_progress`, `resolved`), and save admin notes.
  - **User Management**: Search/filter users by role or active status, view user enquiry history, and enable/disable accounts (with self-disable prevention).
  - **Analytics & Audit Logs**: Privacy-conscious website traffic analytics (`/admin` Analytics tab and `/admin/analytics`) plus an immutable `AdminActivityLog` feed.
- **Authentication & Personalization**: Email/password and Google OAuth 2.0 login, HTTP-only JWT cookies, saved venues wishlist (synced with user account when logged in, `localStorage` fallback for guests), and Light/Dark theme toggle.
- **Responsive UI & Animations**: Mobile-first Tailwind CSS layout, opaque mobile navigation drawer, GSAP ScrollTrigger animations, Framer Motion route transitions (`MotionPrimitives`), and lazy-loaded routes via `React.lazy` and `Suspense`.

---

## Screenshots

> Screenshot image files are not included in this repository yet. To add screenshots:
> 1. Create a `docs/screenshots/` directory at the project root.
> 2. Save your captured PNG/JPG screenshots using the filenames below (or update the paths).
> 3. Commit the `docs/screenshots/` folder to GitHub so they render automatically below.

| View | Preview Path |
| :--- | :--- |
| **Homepage & Hero Search** | `![Homepage](docs/screenshots/homepage.png)` |
| **Explore Venues & Filters** | `![Explore Venues](docs/screenshots/explore-venues.png)` |
| **Venue Details & Enquiry Form** | `![Venue Details](docs/screenshots/venue-details.png)` |
| **AI Event Planner** | `![AI Event Planner](docs/screenshots/ai-planner.png)` |
| **Admin Dashboard** | `![Admin Dashboard](docs/screenshots/admin-dashboard.png)` |

---

## Technology Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, React Router DOM 6, Tailwind CSS 3, Axios, Lucide React, Sonner, GSAP, Framer Motion |
| **Backend** | Node.js, Express 4, Mongoose 8, Morgan, CORS, Cookie-Parser, dotenv, Express Rate Limit |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Google Auth Library (`google-auth-library`) |
| **AI & External APIs** | Google Gemini API (`@google/generative-ai`), Google Places API (New v1) |
| **Deployment** | Vercel (Frontend SPA), Render (Backend API), MongoDB Atlas (Cloud Database) |

---

## Project Architecture

VenueVista follows a decoupled **Client–Server (MERN)** architecture:

- The **React + Vite SPA** (`client/`) communicates with the REST API over Axios (`withCredentials: true`) using environment-configured `VITE_API_URL`.
- The **Express API** (`backend/`) enforces CORS allowlisting, rate limiting, JWT cookie/header authentication, and role-based access control before interacting with **MongoDB Atlas** via Mongoose models.
- External integrations (**Google Gemini API**, **Google OAuth 2.0**, and **Google Places API**) are isolated inside backend controllers/services so API keys remain strictly server-side.

```mermaid
flowchart LR
    User["User / Admin Browser"] -->|"HTTPS / SPA"| Client["React + Vite Client (Vercel)"]
    Client -->|"REST API + JWT Cookie (Axios)"| API["Express.js API Server (Render)"]
    API -->|"Mongoose ODM"| DB[("MongoDB Atlas")]
    API -->|"Event Planning Prompts"| Gemini["Google Gemini API"]
    API -->|"Rating & Review Lookup"| Places["Google Places API"]
    API -->|"ID Token Verification"| GoogleOAuth["Google OAuth 2.0"]
```

---

## Folder Structure

```text
VenueVista/
├── backend/
│   ├── config/
│   │   └── db.js                        # MongoDB connection setup
│   ├── controllers/
│   │   ├── adminController.js           # Admin stats, charts, CRUD, user & query management
│   │   ├── aiPlannerController.js       # AI Event Planner endpoints
│   │   ├── analyticsController.js       # Event tracking, public & admin analytics
│   │   ├── authController.js            # Register, login, Google OAuth, profile, saved venues/plans
│   │   ├── enquiryController.js         # Booking enquiry submission
│   │   ├── queryController.js           # Customer support query submission
│   │   └── venueController.js           # Public venue listing, search, details, Google ratings
│   ├── middleware/
│   │   ├── authMiddleware.js            # protect, optionalAuth, requireAdmin
│   │   └── errorHandler.js              # Centralized Express error handler
│   ├── models/
│   │   ├── AdminActivityLog.js          # Audit log of admin actions
│   │   ├── AnalyticsEvent.js            # Visit, pageview, venue_view, enquiry events
│   │   ├── CustomerQuery.js             # General customer queries
│   │   ├── Enquiry.js                   # Venue booking enquiries
│   │   ├── User.js                      # Users, roles, saved venues, saved AI plans
│   │   └── Venue.js                     # Venue listings, coordinates, ratings, status
│   ├── routes/
│   │   ├── adminRoutes.js               # Protected /api/admin/* routes
│   │   ├── aiPlannerRoutes.js           # Rate-limited /api/ai/* routes
│   │   ├── analyticsRoutes.js           # /api/analytics/* routes
│   │   ├── authRoutes.js                # /api/auth/* routes
│   │   ├── enquiryRoutes.js             # /api/enquiries/* routes
│   │   ├── queryRoutes.js               # /api/queries/* routes
│   │   └── venueRoutes.js               # /api/venues/* routes
│   ├── scripts/
│   │   └── createAdmin.js               # CLI script to create/promote an admin account
│   ├── seed/
│   │   └── seedData.js                  # Sample venue seed script
│   ├── services/
│   │   ├── aiService.js                 # Gemini API wrapper + fallback logic
│   │   ├── budgetService.js             # Event budget breakdown calculator
│   │   ├── checklistService.js          # Event planning checklist generator
│   │   ├── googlePlacesService.js       # Google Places rating lookup & caching
│   │   └── venueRecommendationService.js# Deterministic venue scoring (0–100)
│   ├── utils/
│   │   ├── mumbaiRegions.js             # Mumbai / Navi Mumbai / Thane region validation
│   │   └── validation.js                # Enquiry validation helpers
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/                   # AdminLayout, AdminOverview, AdminVenues, AdminEnquiries,
│   │   │   │                            # AdminQueries, AdminUsers, AdminAnalyticsPanel, AdminSettings, ConfirmModal
│   │   │   ├── ai/                      # AI Event Planner UI components
│   │   │   ├── auth/                    # Authentication & Google Sign-In components
│   │   │   ├── Categories.jsx, CategoryCard.jsx, CTASection.jsx, EnquiryForm.jsx,
│   │   │   │   FilterPanel.jsx, Footer.jsx, GoogleRatingBadge.jsx, Hero.jsx, HowItWorks.jsx,
│   │   │   │   ImageGallery.jsx, LoadingSkeleton.jsx, MotionPrimitives.jsx, Navbar.jsx,
│   │   │   │   ProtectedRoute.jsx, ScrollToTop.jsx, Testimonials.jsx, VenueCard.jsx,
│   │   │   │   VenueGrid.jsx, WebsiteStatsSection.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── FavoritesContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── data/
│   │   │   └── categories.js
│   │   ├── hooks/
│   │   │   ├── useUserLocation.js       # Browser geolocation hook
│   │   │   └── useVenues.js             # Venue fetching & filter state hook
│   │   ├── pages/
│   │   │   ├── About.jsx
│   │   │   ├── AdminAnalytics.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AiPlanner.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── Explore.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── NotFound.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── VenueDetails.jsx
│   │   ├── services/
│   │   │   ├── adminService.js
│   │   │   ├── aiService.js
│   │   │   ├── analyticsService.js
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── enquiryService.js
│   │   │   └── venueService.js
│   │   ├── utils/
│   │   │   ├── gsapAnimations.js
│   │   │   └── validation.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
└── README.md
```

---

## Installation and Setup Instructions

### Prerequisites

- **Node.js** `v18+` (includes `npm` and `node --watch`)
- **MongoDB Atlas** account (or local MongoDB instance)
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/MTerekar712/VenueVista.git
cd VenueVista
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your local/development values (see [Environment Variables](#environment-variables)).

Seed the database with sample venues:

```bash
npm run seed
```

*(Optional)* Create your first administrator account using environment variables:

```bash
npm run create-admin
```

Start the backend development server:

```bash
npm run dev
```

The backend API will run at `http://localhost:5000`.

### 3. Frontend Setup

Open a new terminal from the project root:

```bash
cd client
npm install
cp .env.example .env
```

Set `VITE_API_URL=http://localhost:5000/api` in `client/.env`, then start the Vite dev server:

```bash
npm run dev
```

### 4. Access Locally

- **Frontend Application**: `http://localhost:5173`
- **Backend Health Check**: `http://localhost:5000/api/health`
- **Admin Dashboard**: `http://localhost:5173/admin` *(requires an account with `role: "admin"`)*

---

## Environment Variables

> **Security Warning:** Never commit `.env` files or real credentials (API keys, MongoDB URIs, JWT secrets, or admin passwords) to GitHub. Both `backend/.gitignore` and `client/.gitignore` exclude `.env` files.

### Backend (`backend/.env`)

| Variable | Required | Description | Example Placeholder |
| :--- | :--- | :--- | :--- |
| `PORT` | No | Express server port (defaults to `5000`) | `5000` |
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string | `mongodb+srv://<user>:<password>@cluster.mongodb.net/venuevista` |
| `CLIENT_URL` | **Yes** | Allowed frontend origin for CORS | `http://localhost:5173` |
| `JWT_SECRET` | **Yes** (Prod) | Secret key for signing JWT auth cookies | `your_super_secret_jwt_key_here` |
| `GEMINI_API_KEY` | No | Google Gemini API key for AI Event Planner (falls back gracefully if omitted) | `your_gemini_api_key_here` |
| `GOOGLE_CLIENT_ID` | No | Google OAuth 2.0 Client ID for verifying Google Sign-In tokens | `your_google_client_id` |
| `GOOGLE_PLACES_API_KEY` | No | Google Places API (New v1) key for live venue ratings | `your_google_places_api_key` |
| `ANALYTICS_SALT` | No | Salt used for SHA-256 visitor IP hashing | `your_random_analytics_salt` |
| `ADMIN_EMAIL` | Script only | Used by `npm run create-admin` to create/promote an admin user | `admin@example.com` |
| `ADMIN_PASSWORD` | Script only | Password (min 8 chars) used by `npm run create-admin` | `ChangeMeStrongPass123` |

### Frontend (`client/.env`)

| Variable | Required | Description | Example Placeholder |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | **Yes** | Base URL of the backend API | `http://localhost:5000/api` |
| `VITE_GOOGLE_CLIENT_ID` | No | Google OAuth 2.0 Client ID for Google Sign-In button | `your_google_client_id` |

---

## API Documentation

All API routes are mounted under `/api/*` (and mirrored at root paths such as `/venues` and `/enquiries` for compatibility).

### Health & Public Venue Endpoints

| Method | Endpoint | Auth | Purpose | Query / Request Details |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health check | Returns server status and timestamp |
| `GET` | `/api/venues` | Public | List active venues | Query: `search`, `location`, `eventType`, `venueType`, `minCapacity`, `maxCapacity`, `maxBudget`, `sort`, `userLat`, `userLng`, `radiusKm` |
| `GET` | `/api/venues/featured` | Public | Get featured venues | Returns up to 6 featured/top-rated active venues |
| `GET` | `/api/venues/:id` | Public | Get venue by ID | Returns full venue details |
| `GET` | `/api/venues/slug/:slug` | Public | Get venue by slug | Returns full venue details |
| `GET` | `/api/venues/:id/google-rating` | Public | Get Google rating | Fetches & caches rating/review count from Google Places API |

### Enquiries & Customer Queries

| Method | Endpoint | Auth | Purpose | Request Body |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/enquiries` | Optional | Submit booking enquiry | `{ customerName, email, phone, venueId, eventType, eventDate, guestCount, budget?, message? }` |
| `POST` | `/api/queries` | Optional | Submit general query (rate-limited) | `{ name, email, phone?, subject, message }` |

### Authentication & User Profile (`/api/auth`)

| Method | Endpoint | Auth | Purpose | Request Body |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a standard `user` account | `{ name, email, password, phone? }` |
| `POST` | `/api/auth/login` | Public | Login with email & password | `{ email, password }` |
| `POST` | `/api/auth/google` | Public | Sign in / register via Google OAuth | `{ credential }` |
| `POST` | `/api/auth/logout` | Public | Clear `vv_token` auth cookie | — |
| `GET` | `/api/auth/me` | User | Get authenticated user profile & saved venues/plans | — |
| `PUT` | `/api/auth/profile` | User | Update user name/phone | `{ name, phone }` |
| `POST` | `/api/auth/link-google` | User | Link Google account to local user | `{ credential }` |
| `POST` | `/api/auth/set-password` | User | Set password for Google-only user | `{ password }` |
| `POST` | `/api/auth/saved-venues/:venueId` | User | Toggle venue in saved list | — |
| `GET` | `/api/auth/enquiries` | User | List authenticated user's enquiries | — |
| `POST` | `/api/auth/ai-plans` | User | Save an AI Event Planner result | `{ title, requirements, recommendedVenues, budgetPlan, checklist }` |
| `DELETE` | `/api/auth/ai-plans/:planId` | User | Delete a saved AI plan | — |

### AI Event Planner (`/api/ai`) — *Rate-limited: 20 req / 15 min*

| Method | Endpoint | Auth | Purpose | Request Body |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/ai/plan-event` | Public | Full pipeline: extract requirements, recommend venues, build budget & checklist | `{ userInput, structuredFields? }` |
| `POST` | `/api/ai/extract-requirements` | Public | Parse natural language into structured criteria | `{ userInput, structuredFields? }` |
| `POST` | `/api/ai/recommend-venues` | Public | Score and rank matching MongoDB venues | `{ requirements }` |
| `POST` | `/api/ai/generate-budget` | Public | Generate itemized budget breakdown | `{ requirements, selectedVenue? }` |
| `POST` | `/api/ai/generate-checklist` | Public | Generate timeline-based event checklist | `{ requirements }` |
| `POST` | `/api/ai/refine-plan` | Public | Refine an existing event plan with follow-up prompt | `{ currentRequirements, refinementInput }` |

### Analytics (`/api/analytics`)

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/analytics/track` | Public | Record `visit`, `pageview`, `venue_view`, or `enquiry` event (rate-limited) |
| `GET` | `/api/analytics/public` | Public | Aggregated non-sensitive site stats for homepage |
| `GET` | `/api/analytics/admin` | Admin | Detailed traffic charts, popular venues, and popular pages |

### Admin Management (`/api/admin`) — *Requires `protect` + `requireAdmin`*

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard/stats` | Aggregated counts for venues, enquiries, queries, users, and visits |
| `GET` | `/api/admin/dashboard/charts` | Time-series enquiries, status distribution, venue categories, and traffic trends |
| `GET` | `/api/admin/activity` | Paginated `AdminActivityLog` entries |
| `GET` / `POST` | `/api/admin/venues` | List all venues (with search/filter/sort/pagination) or create a new venue |
| `GET` / `PUT` / `DELETE` | `/api/admin/venues/:id` | View, update, or delete a venue |
| `PATCH` | `/api/admin/venues/:id/status` | Toggle venue `active` / `inactive` status |
| `GET` / `GET :id` | `/api/admin/enquiries` | List or inspect booking enquiries |
| `PATCH` | `/api/admin/enquiries/:id/status` | Update enquiry status (`pending`, `contacted`, `confirmed`, `rejected`, `cancelled`) |
| `PATCH` | `/api/admin/enquiries/:id/notes` | Save internal `adminNotes` on an enquiry |
| `DELETE` | `/api/admin/enquiries/:id` | Delete a booking enquiry |
| `GET` / `GET :id` | `/api/admin/queries` | List or inspect customer support queries |
| `PATCH` | `/api/admin/queries/:id/status` | Update query status (`new`, `read`, `in_progress`, `resolved`) |
| `PATCH` | `/api/admin/queries/:id/notes` | Save `adminNotes` on a query |
| `DELETE` | `/api/admin/queries/:id` | Delete a customer query |
| `GET` / `GET :id` | `/api/admin/users` | List users or view user details + their enquiries |
| `PATCH` | `/api/admin/users/:id/status` | Enable/disable a user account (self-disable blocked) |

---

## Database

VenueVista uses **MongoDB Atlas** with **Mongoose** schemas:

- **`Venue`** (`backend/models/Venue.js`): `name`, `slug` (unique), `location`, `city`, `address`, `latitude`, `longitude`, `description`, `images[]`, `eventTypes[]`, `venueType`, `capacityMin`, `capacityMax`, `startingPrice`, `priceDescription`, `amenities[]`, `parkingAvailable`, `spaceType` (`Indoor`/`Outdoor`/`Both`), `contactPhone`, `contactEmail`, `rating`, `googlePlaceId`, `googleRating`, `googleReviewCount`, `googleMapsUri`, `featured`, `status` (`active`/`inactive`), with a text index on `name`, `location`, `city`, and `description`.
- **`User`** (`backend/models/User.js`): `name`, `email` (unique), `phone`, `passwordHash` (`select: false`), `googleId` (unique sparse), `authProvider` (`local`/`google`/`both`), `authProviders[]`, `profilePicture`, `role` (`user`/`admin`, default `user`), `isActive` (default `true`), `savedVenues[]` (ref `Venue`), and `savedAiPlans[]`.
- **`Enquiry`** (`backend/models/Enquiry.js`): `userId` (ref `User`, optional), `customerName`, `email`, `phone`, `venueId` (ref `Venue`), `venueName`, `eventType`, `eventDate`, `guestCount`, `budget`, `message`, `status` (`pending`/`contacted`/`confirmed`/`rejected`/`cancelled`), `adminNotes`, `updatedAt`, `createdAt`.
- **`CustomerQuery`** (`backend/models/CustomerQuery.js`): `userId`, `name`, `email`, `phone`, `subject`, `message`, `status` (`new`/`read`/`in_progress`/`resolved`), `adminNotes`, and timestamps.
- **`AnalyticsEvent`** (`backend/models/AnalyticsEvent.js`): `type` (`visit`/`pageview`/`venue_view`/`enquiry`), `path`, `venueId`, `venueName`, `visitorHash` (SHA-256), `sessionId`, `dateKey`, `monthKey`.
- **`AdminActivityLog`** (`backend/models/AdminActivityLog.js`): `adminId`, `adminName`, `adminEmail`, `actionType`, `entityType`, `relatedId`, `description`, `createdAt`.

---

## Authentication and Security

- **JWT Session Management**: Authentication issues signed JWTs stored in HTTP-only cookies (`vv_token`) and also supports `Authorization: Bearer <token>` headers.
- **Password Hashing**: Passwords are hashed with `bcryptjs` (`select: false` on `passwordHash` so hashes are never returned in queries).
- **Google OAuth 2.0**: Verified server-side via `google-auth-library`. Signing in with Google never auto-grants admin privileges.
- **Role-Based Access Control (RBAC)**:
  - `protect` middleware validates the JWT, fetches the user, and rejects disabled accounts (`isActive === false`) with HTTP `403`.
  - `requireAdmin` middleware verifies `req.user.role === 'admin'` on every `/api/admin/*` and `/api/analytics/admin` endpoint, returning `401`/`403` otherwise.
  - Public registration (`/api/auth/register`) and profile updates (`/api/auth/profile`) ignore any client-supplied `role` field to prevent privilege escalation.
- **Admin Provisioning**: No public admin signup endpoint exists. The initial admin is created or promoted via `backend/scripts/createAdmin.js` (`npm run create-admin`).
- **Rate Limiting & CORS**: `express-rate-limit` protects auth, AI planner, customer query, and analytics tracking endpoints. CORS restricts origins to `CLIENT_URL`, localhost dev ports, and configured Vercel preview/production domains.

---

## AI Features

The **AI Event Planner** (`/ai-planner`) combines LLM natural-language understanding with deterministic backend matching:

1. **Requirement Extraction (`aiService.js`)**: Uses Google Gemini (`gemini-2.5-flash` via `@google/generative-ai`) to parse free-form event descriptions into structured JSON (`eventType`, `location`, `eventDate`, `guestCount`, `budget`, `venueType`, `amenities`, `additionalPreferences`). If `GEMINI_API_KEY` is not configured or unavailable, a structured fallback parser handles the request cleanly.
2. **Region Scoping (`mumbaiRegions.js`)**: AI Event Planner location queries are validated and scoped to **Mumbai, Navi Mumbai, and Thane** so recommendations stay aligned with the platform's venue inventory.
3. **Deterministic Venue Scoring (`venueRecommendationService.js`)**: Candidate venues from MongoDB are scored on a **0–100 scale** across budget compatibility (30 pts), guest capacity fit (25 pts), location match (20 pts), event type compatibility (15 pts), and amenities/venue type match, returning transparent `matchingCriteria` and `missingPreferences` reasons.
4. **Budget & Checklist Generation (`budgetService.js`, `checklistService.js`)**: Produces an itemized INR budget allocation and a phased preparation checklist that users can refine interactively or save to their profile.

---

## Deployment

### Backend on Render

1. Create a **Web Service** on [Render](https://render.com/) with **Root Directory** set to `backend`.
2. **Build Command**: `npm install`
3. **Start Command**: `npm start`
4. Configure all required environment variables (`MONGODB_URI`, `CLIENT_URL`, `JWT_SECRET`, and optional `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_PLACES_API_KEY`, `ANALYTICS_SALT`).

### Frontend on Vercel

1. Import the repository on [Vercel](https://vercel.com/) with **Root Directory** set to `client`.
2. **Framework Preset**: Vite (`npm run build`, output directory `dist`).
3. Set `VITE_API_URL` to your deployed Render backend URL (e.g., `https://your-backend.onrender.com/api`) and optionally `VITE_GOOGLE_CLIENT_ID`.
4. `client/vercel.json` is pre-configured with SPA rewrites (`/(.*) -> /index.html`) for client-side React Router navigation.
