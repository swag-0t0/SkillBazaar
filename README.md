<div align="center">

<img src="images/image1.png" alt="SkillBazaar Banner" width="720" />

<h2>SkillBazaar</h2>
<p>A full‑stack marketplace for digital services (gigs), built with React (Vite) and Node.js/Express, backed by MongoDB, and containerized with Docker.</p>

</div>

---

## Table of Contents

- **Overview**
- **Features**
- **Tech Stack**
- **Architecture**
- **Getting Started (No Docker)**
- **Getting Started (Docker Compose)**
- **Environment Variables**
- **Scripts**
- **Project Structure**
- **Screenshots**
- **License**

---

## Overview

SkillBazaar is a two‑service monorepo:

- `client`: React + Vite frontend for browsing gigs, placing orders, messaging, and managing profiles.
- `api`: Node.js/Express REST API with MongoDB, JWT auth, Google OAuth support, Socket.io for realtime messaging, and SSLCOMMERZ payment integration.

Docker Compose is provided for a one‑command local setup.

## Features

- **Authentication**: Email/password with JWT; Google OAuth (via `@react-oauth/google` / `google-auth-library`).
- **Gigs & Marketplace**: Browse categories, search, view gig details, create/manage gigs.
- **Orders & Payments**: Order flow with SSLCOMMERZ gateway and PDF receipt generation.
- **Messaging**: Conversations and realtime updates using Socket.io.
- **Reviews & Favorites**: Leave reviews, manage favorites.
- **Profile Management**: Update profile, upload assets (e.g., Cloudinary support via Vite envs).

## Tech Stack

- **Frontend**: React 18, Vite, React Router, React Query, MUI, Sass
- **Backend**: Node.js, Express, Mongoose, JWT, Socket.io, PDFKit
- **Payments**: SSLCOMMERZ
- **Database**: MongoDB
- **Containerization**: Docker, Docker Compose

## Architecture

```
root
├─ client (Vite React app)
│  ├─ src/components, src/pages, reducers, utils
│  └─ served on :5173 (dev)
└─ api (Express API)
   ├─ controllers, models, routes, middleware, utils
   └─ served on :8800
```

Inter‑service communication is browser→API over HTTP. Realtime features use Socket.io. Auth is via JWT cookies. Payments use SSLCOMMERZ.

## Getting Started (No Docker)

Prerequisites:

- Node.js 18+
- Yarn or npm
- A MongoDB connection string

1) Install dependencies

```bash
cd api && yarn && cd ..
cd client && yarn && cd ..
```

2) Configure environment

- Create `api/.env`:

```env
NODE_ENV=development
MONGO=mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority
JWT_KEY=replace-with-strong-secret
SSLCOMMERZ_STORE_ID=your_store_id
SSLCOMMERZ_STORE_PASSWORD=your_store_password
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:8800
```

- Create `client/.env` (Vite uses VITE_ prefix):

```env
VITE_UPLOAD_LINK=https://api.cloudinary.com/v1_1/<cloud_name>/image/upload
VITE_PDF_UPLOAD_LINK=https://api.cloudinary.com/v1_1/<cloud_name>/raw/upload
VITE_CLOUDINARY_CLOUD_NAME=<cloud_name>
VITE_CLOUDINARY_UPLOAD_PRESET=<upload_preset>
VITE_GOOGLE_CLIENT_ID=<your_google_oauth_client_id>
```

3) Run services

```bash
# terminal A
cd api
yarn dev

# terminal B
cd client
yarn dev
```

Visit `http://localhost:5173`.

## Getting Started (Docker Compose)

1) Create a root `.env` file (used by `docker-compose.yml`):

```env
# Backend
MONGO=mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority
JWT_KEY=replace-with-strong-secret
SSLCOMMERZ_STORE_ID=your_store_id
SSLCOMMERZ_STORE_PASSWORD=your_store_password

# Frontend (Vite)
VITE_UPLOAD_LINK=https://api.cloudinary.com/v1_1/<cloud_name>/image/upload
VITE_PDF_UPLOAD_LINK=https://api.cloudinary.com/v1_1/<cloud_name>/raw/upload
VITE_CLOUDINARY_CLOUD_NAME=<cloud_name>
VITE_CLOUDINARY_UPLOAD_PRESET=<upload_preset>
VITE_GOOGLE_CLIENT_ID=<your_google_oauth_client_id>
```

2) Start

```bash
docker compose up --build
```

- Client: `http://localhost:5173`
- API: `http://localhost:8800`

To stop: `docker compose down`

## Environment Variables

The Compose file (`docker-compose.yml`) wires these variables:

- **Client**:
  - `VITE_UPLOAD_LINK`
  - `VITE_PDF_UPLOAD_LINK`
  - `VITE_CLOUDINARY_CLOUD_NAME`
  - `VITE_CLOUDINARY_UPLOAD_PRESET`
  - `VITE_GOOGLE_CLIENT_ID`
- **API**:
  - `MONGO`
  - `JWT_KEY`
  - `SSLCOMMERZ_STORE_ID`
  - `SSLCOMMERZ_STORE_PASSWORD`
  - `CLIENT_URL` (defaults to `http://localhost:5173` in Compose)
  - `SERVER_URL` (defaults to `http://localhost:8800` in Compose)

## Scripts

Frontend (`client/package.json`):

- `yarn dev` — Vite dev server
- `yarn build` — Production build
- `yarn preview` — Preview built assets

Backend (`api/package.json`):

- `yarn dev` — Start with nodemon
- `yarn start` — Start with Node

## Project Structure

```
SkillBazaar/
├─ api/
│  ├─ controllers/    # auth, user, gig, order, payment, etc.
│  ├─ middleware/     # JWT auth
│  ├─ models/         # Mongoose schemas
│  ├─ routes/         # Express routes per resource
│  ├─ utils/          # errors, upload, receipt generation
│  └─ server.js
├─ client/
│  ├─ public/
│  ├─ src/
│  │  ├─ components/  # UI building blocks
│  │  ├─ pages/       # route pages (home, gigs, gig, orders, etc.)
│  │  ├─ reducers/    # Redux slices/reducers
│  │  └─ utils/       # API helpers, upload, auth utils
│  └─ vite.config.js
├─ images/            # repo screenshots/assets
├─ docker-compose.yml
└─ README.md
```

## Screenshots
<h4>Login & signup</h4>
<p>
  <img src="images/image16.png" alt="LoginPage" width="45%" />
  <img src="images/image113.png" alt="LoginPage" width="45%" />
</p>
<h4>Homepage and Gig Details</h4>
<p>
  <img src="images/image2.png" alt="Homepage" width="45%" />
  <img src="images/image3.png" alt="Homepage" width="45%" />
  <img src="images/image20.png" alt="Homepage" width="45%" />
  <img src="images/image7.png" alt="Gig Details" width="45%" />
  <img src="images/image8.png" alt="Gig Details" width="45%" />
  <img src="images/image9.png" alt="Gig Details" width="45%" />
  <img src="images/image13.png" alt="Gig Details" width="45%" />
</p>
<h4>Ordering process</h4>
<p>
  <img src="images/image10.png" alt="Orders" width="45%" />
  <img src="images/image14.png" alt="Orders" width="45%" />
  <img src="images/image25.png" alt="Orders" width="45%" />
  <img src="images/image26.png" alt="Orders" width="45%" />
  <img src="images/image27.png" alt="Orders" width="45%" />
  <img src="images/image28.png" alt="Orders" width="45%" />
  <img src="images/images29.png" alt="Orders" width="45%" />
  <img src="images/images30.png" alt="Orders" width="45%" />
</p>
<h4>Profile</h4>
<p>
  <img src="images/images4.png" alt="Profile" width="45%" />
  <img src="images/images5.png" alt="Profile" width="45%" />
  <img src="images/images6.png" alt="Profile" width="45%" />
  <img src="images/images38.png" alt="Profile" width="45%" />
  <img src="images/images39.png" alt="Profile" width="45%" />
  <img src="images/images40.png" alt="Profile" width="45%" />
</p>
<h4>Messaging</h4>
<p>
  <img src="images/images34.png" alt="Messaging" width="45%" />
</p>
<h4>Responsive UI</h4>
<p>
  <img src="images/images18.png" alt="Responsiveness" width="45%" />
</p>


> More visuals are available in the `images/` directory.




