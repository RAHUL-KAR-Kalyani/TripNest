# 🌍 TripNest | Tour Booking Platform

> A full-stack MERN application for discovering destinations, managing tour packages, and handling bookings through role-based workflows.

**Project status:** Core travel, booking, offer, confirmation-email, and PDF receipt workflows are implemented. Payment gateway integration, automated backend tests, and production verification are planned.

## 🧭 Overview

TripNest connects travelers with destinations and tour packages, while giving authorized staff tools to manage inventory, offers, visitors, and bookings.

### ✨ Key capabilities

- 🗺️ Explore destinations, tour packages, tour types, and itineraries
- 🎟️ Create bookings and apply eligible flat or percentage-based offers
- 📄 Generate and download PDF booking receipts
- ✉️ Send booking-confirmation emails with Nodemailer
- 🛠️ Manage travel resources and booking statuses with staff roles
- 🔐 Authenticate with JWT cookies, hashed passwords, and server-side validation
- 🖼️ Store publicly accessible image URLs in MongoDB

### 👥 Roles

| Role | Access |
|---|---|
| 🙋 Visitor | Browse public content, manage a profile, and access personal bookings |
| 🧑‍💼 Employee | Manage resources and bookings permitted by assigned access |
| 🛡️ Admin | Access administrative workflows and staff functionality |

Authorization is enforced on the backend. Public registration should create visitor accounts only; privileged roles must be assigned through an authorized workflow.

## 🧰 Technology

| Area | Stack |
|---|---|
| 🎨 Frontend | React, Vite, React Router, Redux Toolkit, Axios, Tailwind CSS, DaisyUI |
| 🧾 UI & forms | React Hook Form, Zod, Chart.js, Recharts, jsPDF, Lucide React, Sonner |
| ⚙️ Backend | Node.js, Express, MongoDB, Mongoose |
| 🔒 Security | JWT, bcrypt, Zod, Helmet, CORS, Express Rate Limit |
| ✉️ Services | Nodemailer, Morgan |

## 🏗️ Project structure

```text
Tripnest/
├── client/                         # React + Vite frontend
│   ├── public/                     # Public static assets
│   └── src/
│       ├── admin/                  # Administrative management pages
│       ├── components/             # Feature-based reusable UI components
│       │   ├── bookings/
│       │   ├── destination/
│       │   ├── itinerary/
│       │   ├── package/
│       │   ├── tourtype/
│       │   └── extra/
│       ├── hooks/                  # Reusable data-fetching hooks
│       ├── pages/                  # Route-level public and dashboard pages
│       ├── redux/                  # Redux Toolkit store and feature slices
│       ├── routes/                 # Application, guest, and protected routes
│       ├── utils/                  # Frontend utility functions
│       ├── App.jsx                 # Root application component
│       ├── MainLayout.jsx          # Shared application layout
│       └── main.jsx                # React application entry point
├── server/                         # Node.js + Express backend
│   ├── config/                     # MongoDB and environment configuration
│   ├── controllers/                # HTTP request handling
│   ├── middleware/                 # Authentication, authorization, and validation
│   ├── models/                     # Mongoose schemas and models
│   ├── routes/                     # API route definitions
│   ├── services/                  # Business and data-access logic
│   ├── utils/                      # Email and other shared utilities
│   ├── validations/                # Zod request schemas
│   ├── app.js                      # Express application setup
│   └── server.js                   # HTTP server entry point
├── package.json                    # Root scripts and shared dependencies
└── README.md                       # Project documentation
```

The backend keeps HTTP handling, validation, business logic, and persistence separated across controllers, services, middleware, and Mongoose models. The frontend organizes UI by feature and maintains route-level pages, shared components, custom hooks, and Redux state separately.

## 🚀 Getting started

### Prerequisites

- 🟢 Node.js (supported LTS) and npm
- 🍃 MongoDB (local or hosted)
- 📦 Git

### Install

```bash
git clone <YOUR_REPOSITORY_URL>
cd "root_folder_name"
npm install
npm install --prefix client
npm install --prefix server
```

### Configure environment

Create `server/.env`:

```env
PORT=8000
FRONTEND_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
SECRET_KEY=your_long_random_jwt_secret
NODE_ENV=development
```

Create `client/.env` and set each value to its corresponding backend endpoint:

```env
VITE_USER_ENDPOINT=your_backend_user_endpoint
VITE_DESTINATION_ENDPOINT=your_backend_destination_endpoint
VITE_PACKAGE_ENDPOINT=your_backend_package_endpoint
VITE_ITINERARY_ENDPOINT=your_backend_itinerary_endpoint
VITE_TOUR_TYPE_ENDPOINT=your_backend_tour_type_endpoint
VITE_BOOKING_ENDPOINT=your_backend_booking_endpoint
VITE_DASHBOARD_ENDPOINT=your_backend_dashboard_endpoint
VITE_OFFER_ENDPOINT=your_backend_offers_endpoint
```

Keep secrets out of source control. For separate deployed client and server domains, set `FRONTEND_URL` to the client origin.

### Run

```bash
npm run dev
```

Or start each application separately:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

- 🖥️ Frontend: `http://localhost:5173`
- 🔌 Backend: `http://localhost:8000`

The backend root provides an API status message. Consult the configured health route for database status.

## 🔌 API overview

| Base path | Purpose |
|---|---|
| `/user` | Registration, authentication, profile, password, and visitor workflows |
| `/destination` | Destination listing and management |
| `/package` | Package listing and management |
| `/itinerary` | Itinerary listing and management |
| `/tour-type` | Tour-type listing and management |
| `/booking` | Booking creation, personal bookings, cancellation, and status updates |
| `/offer` | Offer discovery, validation, and management |
| `/admindashboard` | Staff dashboard statistics |

Example endpoints: `POST /user/register`, `POST /user/login`, `GET /user/profile`, `GET /destination/get-destinations`, `GET /package/get-packages`, `POST /booking/create-booking`, `GET /booking/my-bookings`, and `GET /offer/available`.

Protected endpoints require authentication; staff operations also require appropriate authorization. Configured request bodies are validated with Zod.

## 🛡️ Security

- Use HTTP-only JWT cookies and backend role authorization.
- Hash passwords with bcrypt and validate requests on the server.
- Apply Helmet headers, configured CORS, request-size limits, and centralized error handling.
- Never trust client-submitted roles, booking prices, discounts, or payment-success claims. Calculate and verify sensitive values server-side.

## 🧪 Quality & roadmap

Automated Jest and Supertest coverage and production workflow verification are planned. The intended test scope includes authentication, authorization, booking rules, offer calculations, CRUD operations, and validation errors.

- [ ] 💳 Integrate Razorpay order creation, checkout, signature verification, failure handling, and verified refunds
- [ ] 🧪 Add automated backend tests
- [ ] 📎 Attach PDF receipts to confirmation emails
- [ ] 🚀 Complete deployment checks and end-to-end verification

## 📜 Useful scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Run frontend and backend concurrently |
| `npm run client` / `npm run server` | Run an application from the root |
| `npm run build --prefix client` | Build the frontend |
| `npm run lint --prefix client` | Lint the frontend |
| `npm run dev --prefix server` | Run the backend with Nodemon |

## 🤝 Contributing

Fork the repository, create a focused branch, test your change, and open a pull request with a clear summary.



---

<p align="center">Built with ❤️ using the MERN stack</p>
