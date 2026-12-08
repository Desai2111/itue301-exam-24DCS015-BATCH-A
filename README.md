# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301: Advanced Web Development Frameworks (Set A)  
**Tech Stack:** React (Vite) · Express.js · MongoDB with Mongoose · JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `events`

---

## Project Structure

```text
.
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/
│   │   └── charge.js
│   ├── app.js
│   ├── package.json
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api.js
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── AgentPanel.jsx
            ├── BookParcelPage.jsx
            ├── LoginPage.jsx
            └── MyParcelsPage.jsx
```

---

## Setup & Running in VS Code

### 1. MongoDB Setup
1. Use a local MongoDB instance (`mongodb://127.0.0.1:27017/swiftparcel`) or create a free cluster on **MongoDB Atlas** and copy your connection string.
2. Open `backend/.env` (created from `backend/.env.example`) and set:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_long_random_secret
   PORT=5000
   ```
3. Seed the database with 4 hubs (including 1 non-operational hub) and a delivery agent account:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   - Seeded agent credentials: `agent@swiftparcel.com` / `Agent@123` (inserted directly into MongoDB with `role: 'agent'`, since `/api/v1/auth/register` always forces `role: 'customer'`).

### 2. Run the Backend
In a VS Code terminal:
```bash
cd backend
npm start
# or: node server.js
```
The API will listen on `http://localhost:5000`.

### 3. Run the Frontend
In a second VS Code terminal:
```bash
cd frontend
npm install
npm run dev
```
Ensure `frontend/.env` has:
```env
VITE_API_URL=http://localhost:5000/api/v1
```
Open `http://localhost:5173` in your browser.

---

## Task 2: Lazy Loading Bundle Size Comparison

Measured via `npm run build` (`vite build`) in `/frontend`:

| Build Mode | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (static import) | `182.86 kB` (gzip: `58.67 kB`) | None (bundled into main chunk) |
| After lazy loading (`React.lazy` + `Suspense`) | `181.85 kB` (gzip: `58.86 kB`) | `AgentPanel-QylFMDOw.js` (`2.47 kB`, gzip: `1.03 kB`) |

---

## Task 3: Richardson Maturity Model Analysis

**Level Reached:** **Level 2 (HTTP Verbs & Status Codes)**  
The SwiftParcel API organizes endpoints around distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include hypermedia controls (HATEOAS links) in responses, so it does not reach Level 3.

---

## Task 5(b): `GET /api/v1/hubs` Cache Response-Time Evidence

Run `GET http://localhost:5000/api/v1/hubs` in Postman (first call after server start or `PATCH /api/v1/hubs/:id` returns `X-Cache: MISS`; subsequent calls within 60s return `X-Cache: HIT`) and record your observed times below:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | _record from Postman_ | _record from Postman_ |
| 2 | _record from Postman_ | _record from Postman_ |
| 3 | _record from Postman_ | _record from Postman_ |
| **Average** | _avg MISS ms_ | _avg HIT ms_ |

**Interpretation:** Cache hits (`X-Cache: HIT`) are significantly faster than cache misses (`X-Cache: MISS`) because `node-cache` serves the serialized hub list directly from Node.js process memory without a network round-trip or query execution against MongoDB.

---

## Task 5(d): Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 Express instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because each instance holds isolated local memory. With `node-cache`, each instance maintains its own stale copy of `hubs:all`, so invalidating the cache via `PATCH /api/v1/hubs/:id` on Instance 1 leaves Instances 2 and 3 serving outdated hub statuses until their 60-second TTL expires; similarly, an in-process `EventEmitter` only notifies listeners inside the single instance that handled `POST /api/v1/parcels`, risking lost background jobs if that process restarts or scales down. To keep the API tier truly **stateless**, replace `node-cache` with a shared external cache such as **Redis**, and replace the local `EventEmitter` with a durable message broker / job queue such as **RabbitMQ**, **BullMQ (Redis)**, or **AWS SQS** so any worker instance can process `parcel-booked` events reliably.

---

## Report Screenshot Checklist (`[RollNo]_SetA_Report.pdf`)

1. `MyParcelsPage` showing `ParcelCard` components with status badges and the status filter dropdown.
2. Postman showing `POST /api/v1/parcels` returning `201`.
3. Postman showing a `400` or `409` error response from Task 4 (e.g. duplicate email `409` or `ValidationError` / invalid status move `400`).
4. Vite build output showing the separate `AgentPanel` chunk (`npm run build`) and Browser DevTools Network tab under **Slow 3G** showing the chunk downloading only when `/agent` is opened.
5. Postman response headers showing `X-Cache: MISS` followed by `X-Cache: HIT` on `GET /api/v1/hubs`.
6. Backend console log showing `[POST] /api/v1/parcels 201 ... ms` logged before `[NOTIFY] done`.
7. MongoDB Compass / Atlas showing a saved `Parcel` document.
