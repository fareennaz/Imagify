<div align="center">

# Imagify

### Transform imagination into stunning AI-generated images.

A full-stack MERN AI image generation application with authentication, a credit system, a private image gallery, and Safepay sandbox checkout.

![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-26-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-303030?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-13AA52?style=flat-square&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-Local_demo-6366F1?style=flat-square)

**Developed by Fareen Naz** · Software Engineering · CUST, Islamabad

</div>

---

## Overview

Imagify turns natural-language descriptions into AI artwork using Cloudflare Workers AI and FLUX.1 Schnell. It combines a responsive React interface with an Express API and MongoDB Atlas, enabling authenticated users to generate, download and manage their own images.

The project also demonstrates a credit-based SaaS workflow using Safepay's **sandbox** payment environment. It is a learning and portfolio project; live payments and public deployment are not yet enabled.

## Features

| Feature | Description |
| --- | --- |
| AI image generation | Create images from text prompts using Cloudflare FLUX.1 Schnell. |
| Authentication | Register and sign in using hashed passwords and JWT authentication. |
| Credit management | New users receive five credits; each successful generation costs one credit. Failed provider requests attempt to refund the reserved credit. |
| Sandbox payments | Browse credit packages, create a checkout order and verify payment server-side. |
| Duplicate protection | Atomic MongoDB transactions prevent a payment from adding credits more than once. |
| Personal My Gallery | Saved images, original prompts and generation dates are available to their owners. |
| Image management | Download or permanently delete saved images. Deleting an image does not refund its generation credit. |
| Responsive UI | Indigo-themed layouts, interactive cards, hover transformations and Motion animations. |
| Backend safeguards | Helmet, rate limiting, CORS, input validation and request-size limits. |

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Motion, React Router, Context API |
| Backend | Node.js, Express, REST APIs |
| Database | MongoDB Atlas, Mongoose |
| AI provider | Cloudflare Workers AI — FLUX.1 Schnell |
| Authentication | JWT, bcrypt |
| Payment provider | Safepay sandbox |
| Security | Helmet, Express Rate Limit, CORS |
| Version control | Git, GitHub |

## Architecture

```mermaid
flowchart TD
    A[React and Vite frontend] -->|Authenticated REST requests| B[Express API]
    B --> C[MongoDB Atlas]
    B --> D[Cloudflare Workers AI]
    B --> E[Safepay sandbox - local only]
    C --> F[Users, transactions and image history]
```

The frontend communicates with the backend over HTTP. Provider credentials remain on the server. Image history endpoints require authentication and enforce image ownership. The frontend retrieves gallery image data through authorized requests rather than putting JWTs into image URLs.

## Getting Started

### Prerequisites

- Git, Node.js and npm (developed locally with Node.js **26.15.1** and npm **11.21.3**)
- A MongoDB Atlas database and database user
- A Cloudflare Workers AI account and API token
- Safepay sandbox credentials, if testing local payments

### 1. Clone the repository

```bash
git clone https://github.com/fareennaz/Imagify.git
cd Imagify
```

### 2. Install dependencies

Install dependencies in each directory:

```bash
cd server
npm ci
cd ../client
npm ci
cd ..
```

### 3. Configure environment variables

Use `server/.env.example` and `client/.env.example` as templates to create private `.env` files locally. Do not overwrite an existing configuration or commit any real secrets.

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

Fill the empty values with your own credentials. Use a securely generated JWT secret. Set up MongoDB Atlas network access for the machine running the backend.

**Frontend — `client/.env`**

```env
VITE_BACKEND_URL=http://localhost:4000
```

Only the backend URL belongs in the frontend environment. Never place database passwords, JWT secrets or provider keys in `VITE_` variables.

### 4. Prepare sample artwork

The homepage's sample-image components expect the files `client/src/assets/sample_img_1.png` and `client/src/assets/sample_img_2.png`. If a fresh clone does not contain them, supply two original or properly licensed PNG images with these filenames before building. The gallery feature stores newly generated images separately.

### 5. Start the application

Open two terminals from the project root.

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

### 6. Build the frontend

```bash
cd client
npm run build
```

The optimized frontend build is written to `client/dist`.

## API Reference

Base URL: `http://localhost:4000`

Protected endpoints require the following HTTP header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/` | No | Backend and database health check |
| POST | `/api/user/register` | No | Create an account |
| POST | `/api/user/login` | No | Authenticate a user |
| GET | `/api/user/credits` | Yes | Retrieve current credit balance |
| POST | `/api/image/generate` | Yes | Generate an image and attempt to save it |
| GET | `/api/image/history` | Yes | List personal image metadata |
| GET | `/api/image/history/:imageId` | Yes | Retrieve an owned image as binary data |
| DELETE | `/api/image/history/:imageId` | Yes | Delete an owned image |
| POST | `/api/payment/create-order` | Yes | Create a local sandbox checkout order |
| POST | `/api/payment/verify` | Yes | Verify a local sandbox payment |

Image generation accepts a JSON object with a `prompt` string of up to 2,048 characters. Payment order creation accepts a `planId` of `basic`, `advanced` or `business`. Payment verification accepts an `orderId`; the backend retrieves the corresponding payment from Safepay and verifies ownership, payment state, amount and currency.

## Credit Packages (Sandbox)

| Package | Credits | Test price (USD) |
| --- | ---: | ---: |
| Basic | 100 | $10 |
| Advanced | 500 | $50 |
| Business | 5,000 | $250 |

**No real payments are accepted.** Use only Safepay's documented sandbox test cards. Sandbox payment endpoints are intentionally disabled in production mode. The existing in-memory authentication session requires the user to sign in again after the external checkout redirect.

## Personal Image Gallery

- A successful generation is automatically saved when storage is available.
- Each account may save up to 20 images, with a maximum of 4 MiB per image.
- Images are displayed in pages of six to avoid loading the entire collection at once.
- Only the owner can list, retrieve or delete their saved images.
- When storage is full or saving fails, the generated image is still returned for immediate download, with a storage notice.
- Previously generated images from before the history feature are not automatically recovered.

## Project Structure

```text
Imagify/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Login.jsx
│   │   ├── context/
│   │   │   └── AppContext.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Result.jsx
│   │   │   ├── BuyCredit.jsx
│   │   │   └── MyGallery.jsx
│   │   ├── services/api.js
│   │   └── App.jsx
│   └── .env.example
├── server/
│   ├── config/mongodb.js
│   ├── controllers/
│   ├── middleware/userAuth.js
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   │   ├── imageCredit.test.js
│   │   ├── paymentVerification.test.js
│   │   └── gallery.test.js
│   ├── .env.example
│   └── server.js
└── README.md
```

## Testing

Local testing during development covered authentication, credit deduction and failure refunds, AI generation, payment verification, gallery ownership, download and deletion, and frontend regression behavior.

With the backend running, the test scripts can be executed separately:

```bash
cd server
node tests/imageCredit.test.js
node tests/gallery.test.js
node tests/paymentVerification.test.js
```

The gallery test creates disposable accounts and generates one real AI image, consuming provider quota. The payment test creates disposable accounts and requires a manual sandbox checkout. Run tests individually, allowing rate-limit windows to reset if needed. Never run sandbox tests against a production service.

| Test milestone | Reported local result |
| --- | --- |
| Backend payment verification | 12/12 passed |
| Frontend payment flows | 12/12 passed |
| Backend gallery tests | 12/12 passed |
| Frontend gallery and animation regression | 20/20 passed |
| Security regression checks | Passed |

These results reflect the project's local development testing, not a continuous-integration certification or independent security audit.

## Deployment Roadmap

- [x] Full-stack application and local integration
- [x] Sandbox payment verification
- [x] Personal image gallery
- [x] Initial backend security hardening
- [ ] Complete deployment asset and environment audit
- [ ] Rotate development credentials before public launch
- [ ] Apply public-demo signup, usage and overall storage safeguards
- [ ] Deploy Express backend to Render
- [ ] Deploy Vite frontend as a Render static site with SPA routing
- [ ] Verify the live application

The intended deployment uses separate frontend and backend services, with HTTPS, environment-specific CORS and server-only secrets. Production payments would require merchant activation, authenticated webhooks, reconciliation and refund handling; they are outside the current sandbox demo.

## Learning Resources & Acknowledgments

- [GreatStack — Full Stack Text to Image Generator AI SaaS tutorial](https://www.youtube.com/watch?v=DSGFZb8KiO8), used as a learning reference.
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)
- [Safepay Sandbox documentation](https://safepay.helpscoutdocs.com/article/56-is-my-sandbox-account-different-from-my-production-account)
- [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)
- [Render documentation](https://render.com/docs)

Imagify's implementation extends the learning tutorial with a different AI provider, Safepay sandbox integration, atomic credit handling, a private image gallery and structured local tests. Third-party artwork and assets remain subject to their respective permissions; this README does not grant redistribution rights.

## Author

**Fareen Naz**  
Software Engineering — Capital University of Science & Technology, Islamabad  
[GitHub: @fareennaz](https://github.com/fareennaz)

---

<div align="center">

Built with curiosity, creativity and a passion for software engineering.

</div>
