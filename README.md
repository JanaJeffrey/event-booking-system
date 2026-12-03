# Evently — Event Booking & Management System

**Discover events. Book experiences. Manage everything in one place.**

Evently is a modern, full-stack event booking and management platform designed to connect event organizers with attendees. It provides a streamlined experience for discovering events, booking tickets, managing events, and overseeing platform activities through dedicated dashboards.

## Features

### For Attendees
- Browse and discover available events.
- View event details and ticket information.
- Book event tickets.
- Manage personal bookings.
- Access a personalized dashboard.
- Manage account settings.

### For Organizers
- Apply to become an event organizer.
- Create and manage events.
- Manage ticket availability and event information.
- Monitor bookings and event performance.
- Access an organizer dashboard.

### For Administrators
- Manage platform users.
- Review and approve organizer applications.
- Oversee events and platform activities.
- Access administrative dashboard insights.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- Zod
- Helmet
- Express Rate Limit

### Infrastructure and Services
- MongoDB Atlas — Database hosting
- Cloudinary — Image and media management
- Vercel — Frontend deployment
- Render — Backend deployment

## Project Structure

```text
event-booking-system/
├── backend/
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- A MongoDB database

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd event-booking-system
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory and configure the required environment variables.

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
FRONTEND_URL=http://localhost:5173
JWT_ACCESS_SECRET=your_access_secret
```

Add any other environment variables required by the application, including Cloudinary credentials and additional authentication secrets.

Start the backend development server:

```bash
npm run dev
```

The backend API will be available at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env.local` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Compile TypeScript |
| `npm start` | Start production server |
| `npm run typecheck` | Check TypeScript types |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production frontend |
| `npm run preview` | Preview production build |

## Security

Evently incorporates security-focused backend practices, including:

- Password hashing.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Role-based access control.
- CORS origin restrictions.
- Security headers through Helmet.
- Request rate limiting.
- Input validation with Zod.

## Deployment

The planned production deployment architecture is:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Media storage:** Cloudinary

Production environment variables should be configured through the respective hosting platforms. Never commit `.env` files, credentials, private keys, or authentication secrets to version control.

## Project Status

Evently is undergoing production deployment preparation.

---

**Evently** — A better way to discover, organize, and experience events.
