# Imagify

### Turn ideas into AI-generated artwork.

A full-stack, credit-based AI image generation application built with the MERN stack, featuring a private gallery, authenticated REST APIs, and a sandbox payment workflow.

[**Live Demo**](https://refreshing-learning-production-3b86c6a8.up.railway.app) · [**API Health**](https://imagify-production-03e90a7e.up.railway.app) · [**GitHub Repository**](https://github.com/fareennaz/Imagify)

![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-26-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-303030?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-13AA52?style=flat-square&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Workers_AI-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![Railway](https://img.shields.io/badge/Hosted_on-Railway-13111C?style=flat-square&logo=railway&logoColor=white)

![Public demo](https://img.shields.io/badge/Status-Public_demo-6366F1?style=flat-square)
![Tests](https://img.shields.io/badge/Usage_%26_security_tests-25%2F25_passed-15803D?style=flat-square)
![Payments](https://img.shields.io/badge/Payments-Sandbox_only-D97706?style=flat-square)

**Developed by Fareen Naz** · Software Engineering · CUST, Islamabad

---

## Overview

Imagify transforms natural-language prompts into images using Cloudflare Workers AI and FLUX.1 Schnell. A responsive React frontend connects to an Express REST API and MongoDB Atlas, allowing users to create an account, generate artwork using credits, and manage their own image history.

The project demonstrates full-stack application architecture, integration with an external AI service, concurrency-aware credit management, secure API design, and cloud deployment. It is a learning and portfolio project, not a commercial payment service.

## Features

| Feature | Description |
| --- | --- |
| Text-to-image generation | Generate artwork from natural-language prompts using Cloudflare Workers AI. |
| User authentication | Register and sign in using bcrypt-hashed passwords and expiring JWTs. |
| Credit system | Receive five credits on registration; successful generations cost one credit. |
| Atomic credit handling | Reserve credits using conditional database updates and attempt refunds when generation fails. |
| Personal gallery | View saved artwork, original prompts, and generation dates. |
| Image management | Download and delete owned images; deletion does not refund credits. |
| Sandbox checkout | Create payment orders and verify test payments server-side using Safepay. |
| Public usage controls | Persist shared daily registration and generation limits in MongoDB. |
| Responsive interface | Indigo-themed design, interactive components, and Motion animations. |
| API safeguards | Helmet, CORS, rate limiting, input validation, request-size limits, and consistent error handling. |

## Live Demo

| Service | Link |
| --- | --- |
| Frontend | [Open Imagify](https://refreshing-learning-production-3b86c6a8.up.railway.app) |
| Backend | [API health check](https://imagify-production-03e90a7e.up.railway.app) |

1. Create an account or sign in.
2. Enter a descriptive prompt and generate an image.
3. Download your result or view it in My Gallery.

> The public demo is subject to shared daily usage limits and hosting availability. Checkout is intentionally disabled in production. Live registration and initial credit allocation were verified on December 26, 2026; additional live workflow checks remain pending.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Motion, React Router, Context API |
| Backend | Node.js 26, Express 5, REST APIs |
| Database | MongoDB Atlas, Mongoose |
| AI integration | Cloudflare Workers AI — FLUX.1 Schnell |
| Authentication | JWT, bcrypt |
| Payments | Safepay sandbox |
| Security | Helmet, Express Rate Limit, CORS |
| Deployment | Railway static website and Node.js service |
| Version control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    U["User browser"] --> F["React / Vite frontend — Railway CDN"]
    F -->|"HTTPS REST + JWT"| B["Express API — Railway"]
    B --> A["Authentication and credit services"]
    B --> G["Image generation and gallery services"]
    B --> L["Public usage protection"]
    A --> DB[("MongoDB Atlas")]
    G --> AI["Cloudflare Workers AI"]
    G --> DB
    L --> DB
    B -.->|"Development only"| P["Safepay sandbox"]
    P -.->|"Server-side verification"| B
```

Provider credentials remain on the backend. Gallery endpoints require authentication and enforce image ownership. Image data is retrieved through authorized requests rather than placing JWTs in image URLs.

### Image Generation Workflow

```mermaid
flowchart LR
    A["Validate prompt and authenticate"] --> B["Reserve one credit"]
    B --> C["Check production usage limit"]
    C --> D["Generate via Workers AI"]
    D --> E["Attempt gallery save"]
    E --> F["Return image and balance"]
    C -->|"Blocked"| R["Attempt credit refund"]
    D -->|"Provider failure"| R
```

## Getting Started

### Prerequisites

- Git, Node.js and npm (developed with Node.js 26.15.1 and npm 11.21.3).
- MongoDB Atlas database and database user.
- Cloudflare Workers AI account and an appropriately scoped API token.
- Safepay sandbox credentials only if testing local payments.

### 1. Clone the repository

```bash
git clone https://github.com/fareennaz/Imagify.git
cd Imagify
```

### 2. Install dependencies

```bash
cd server
npm ci
cd ../client
npm ci
cd ..
```

### 3. Configure environment variables

Use the existing `server/.env.example` and `client/.env.example` templates to create private `.env` files. Do not overwrite an existing configuration or commit real credentials.

**Backend — `server/.env`**

```env
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=
JWT_SECRET=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
SAFEPAY_ENVIRONMENT=sandbox
SAFEPAY_PUBLIC_KEY=
SAFEPAY_SECRET_KEY=
```

Fill the empty values with your own credentials. Generate a strong random JWT secret and configure MongoDB Atlas network access for the backend machine. Use separate credentials and a dedicated database or cluster for tests.

**Frontend — `client/.env`**

```env
VITE_BACKEND_URL=http://localhost:4000
```

Never expose database credentials, JWT secrets, or API tokens through frontend environment variables.

### 4. Sample artwork

If the homepage sample assets are missing after cloning, supply original or appropriately licensed PNG images at:

- `client/src/assets/sample_img_1.png`
- `client/src/assets/sample_img_2.png`

### 5. Run locally

Open two terminals from the repository root.

**Terminal 1 — Backend**

```bash
cd server
npm start
```

**Terminal 2 — Frontend**

```bash
cd client
npm run dev
```

| Service | Local URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend health check | http://localhost:4000 |
| Personal gallery | http://localhost:5173/gallery |

### 6. Production frontend build

```bash
cd client
npm run build
```

The generated static files are written to `client/dist`.

## API Reference

Local base URL: `http://localhost:4000`

Protected endpoints require the following HTTP header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/` | No | Backend and database health check |
| POST | `/api/user/register` | No | Create an account |
| POST | `/api/user/login` | No | Authenticate a user |
| GET | `/api/user/credits` | Yes | Retrieve credit balance |
| POST | `/api/image/generate` | Yes | Generate an image and attempt to save it |
| GET | `/api/image/history` | Yes | List personal image metadata |
| GET | `/api/image/history/:imageId` | Yes | Retrieve an owned image |
| DELETE | `/api/image/history/:imageId` | Yes | Delete an owned image |
| POST | `/api/payment/create-order` | Yes | Create a sandbox checkout order (local only) |
| POST | `/api/payment/verify` | Yes | Verify a sandbox payment (local only) |

An image generation request accepts a JSON body containing a `prompt` string of up to 2,048 characters. Sandbox order creation accepts a `planId` (`basic`, `advanced`, or `business`). Verification accepts an `orderId`, which the server checks against the provider, account ownership, payment state, amount, and currency.

## Credits & Sandbox Payments

| Package | Credits | Sandbox price (USD) |
| --- | ---: | ---: |
| Basic | 100 | $10 |
| Advanced | 500 | $50 |
| Business | 5,000 | $250 |

New accounts start with five free credits. Atomic database operations help prevent duplicate payment crediting. Sandbox payments are available for local testing only; **no real payments are accepted**. Use only documented Safepay test cards. The current in-memory authentication session requires signing in again after an external checkout redirect.

## Personal Gallery

- Automatically attempts to save generated images with their prompts and timestamps.
- Supports up to 20 saved images per account, with a 4 MiB maximum per image.
- Displays six images per page.
- Restricts listing, retrieval and deletion to the image owner.
- Returns the generated image for immediate download even when gallery storage is full or saving fails.
- Does not recover artwork generated before the history feature was introduced.

## Security & Resource Protection

- Password hashing with bcrypt and JWT authentication with a one-hour expiration.
- Protected routes with authorization and ownership checks.
- Environment-specific CORS, Helmet headers and request body limits.
- Authentication and API rate limiting.
- Atomic credit reservation with attempted refunds on blocked or failed generation.
- Persistent, shared production limits of 10 registration attempts and 20 generation attempts per UTC day.
- Sandbox payment endpoints disabled in production.
- Generic error responses and server-side handling of sensitive credentials.

These safeguards reduce common risks but do not constitute an independent security audit or a guarantee of production readiness.

## Project Structure

```text
Imagify/
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- components/
|   |   |   |-- Navbar.jsx
|   |   |   `-- Login.jsx
|   |   |-- context/AppContext.jsx
|   |   |-- pages/
|   |   |   |-- Home.jsx
|   |   |   |-- Result.jsx
|   |   |   |-- BuyCredit.jsx
|   |   |   `-- MyGallery.jsx
|   |   |-- services/api.js
|   |   `-- App.jsx
|   `-- .env.example
|-- server/
|   |-- config/mongodb.js
|   |-- controllers/
|   |-- middleware/userAuth.js
|   |-- models/
|   |-- routes/
|   |-- services/
|   |   |-- imageService.js
|   |   |-- imageHistoryService.js
|   |   |-- paymentService.js
|   |   |-- paymentVerificationService.js
|   |   `-- publicUsageService.js
|   |-- tests/
|   |   |-- imageCredit.test.js
|   |   |-- gallery.test.js
|   |   |-- paymentVerification.test.js
|   |   |-- publicUsage.test.js
|   |   `-- securityRegression.test.js
|   |-- .env.example
|   `-- server.js
`-- README.md
```

## Testing & Quality Assurance

| Test milestone | Reported result |
| --- | ---: |
| Backend payment verification | 12/12 |
| Frontend payment flows | 12/12 |
| Backend gallery tests | 12/12 |
| Frontend gallery and animation regression | 20/20 |
| Public usage protection | 10/10 |
| Final production-mode security regression | 15/15 |

The two latest automated suites passed **25/25 checks** on December 26, 2026, covering public quota persistence, concurrency, refunds, authentication, CORS, security headers, malformed requests and disabled production checkout.

Run tests individually from `server` using a **dedicated test database** and local configuration. Never point these scripts at a live production database or API.

```bash
node tests/imageCredit.test.js
node tests/gallery.test.js
node tests/paymentVerification.test.js
node tests/publicUsage.test.js
node tests/securityRegression.test.js
```

Some functional suites require the local backend to be running. The security regression suite starts a temporary backend. The gallery test consumes real AI provider quota; the payment suite requires a manual sandbox checkout. Allow rate-limit windows to reset when needed.

The frontend also provides a lint command:

```bash
cd client
npm run lint
```

These are reported development results, not a continuous-integration certification.

## Deployment

Both application layers are deployed from the `main` branch of the same GitHub repository as separate Railway services.

| Configuration | Frontend | Backend |
| --- | --- | --- |
| Service | Vite static website | Node.js application |
| Root directory | `/client` | `/server` |
| Build | `npm run build` | `npm run build --if-present` |
| Output | `dist` | Express REST API |
| Runtime | Railway CDN | `npm start` (currently preceded by an outbound-IP diagnostic) |
| Environment | `VITE_BACKEND_URL` | Server-only credentials and `CLIENT_URL` |

The backend uses Railway's assigned port and permits the deployed frontend origin. MongoDB Atlas network access must include the backend's permitted outbound IP.

### Deployment Verification

- [x] Deploy frontend and backend to Railway.
- [x] Generate public HTTPS URLs.
- [x] Verify backend health and MongoDB connection.
- [x] Confirm CORS permits the deployed frontend.
- [x] Verify live registration and initial five-credit allocation.
- [ ] Verify live logout and login.
- [ ] Verify live generation, credit deduction, gallery and download.
- [ ] Complete the deployment credential-rotation review.
- [ ] Review production proxy/rate-limiting configuration and monitoring.

## Limitations & Future Enhancements

- Railway's outbound IP can change between deployments, interrupting access to MongoDB Atlas until the network allowlist is updated.
- Shared daily limits and provider quotas intentionally restrict public-demo usage.
- Authentication is held in memory; refreshing or returning from external checkout requires signing in again.
- Real-money checkout is outside the current scope. Production payments require merchant activation, authenticated webhooks, reconciliation, and refund handling.
- Future improvements include email verification, abuse prevention and content moderation, automated CI, operational monitoring, and stable database connectivity.

## Learning Resources & Acknowledgments

- [GreatStack — Full Stack Text to Image Generator AI SaaS tutorial](https://www.youtube.com/watch?v=DSGFZb8KiO8), the original learning reference.
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)
- [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)
- [Safepay sandbox documentation](https://safepay.helpscoutdocs.com/article/56-is-my-sandbox-account-different-from-my-production-account)
- [Railway documentation](https://docs.railway.com/)

This implementation adapts the learning tutorial with an alternative AI provider, Safepay sandbox integration, atomic credit handling, a private image gallery, persistent public usage limits, and structured tests. Third-party assets remain subject to their respective permissions.

## Author

**Fareen Naz**  
Software Engineering — Capital University of Science & Technology (CUST), Islamabad, Pakistan

[![GitHub](https://img.shields.io/badge/GitHub-fareennaz-181717?style=flat-square&logo=github)](https://github.com/fareennaz)

---

**Imagify** · Built as a full-stack software engineering learning project.
