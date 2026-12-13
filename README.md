# BeastX Digitals — Smart Shop Profile System

A minimalist, fast, mobile-first Smart Shop Profile System built with React, Vite, Tailwind CSS, Firebase Authentication, and Cloud Firestore, ready for Netlify deployment.

## Features

- **Admin Dashboard** (`#09090B` dark theme with `#B6F36B` accent):
  - Protected by Firebase Authentication and a single-UID Firestore Security Rules allowlist.
  - Overview metrics (Total, Active, Inactive shops) and searchable shop directory.
  - Single reusable Add/Edit Shop form with auto-slug generation, duplicate slug prevention, URL & WhatsApp number validation, and up to 4 customizable customer links (Google Review, WhatsApp, Instagram, Website).
  - High-error-correction (`H`), 1024px print-ready QR code generator & PNG download per shop.
  - One-click permanent profile URL copy for NFC NDEF tag programming.
- **Public Shop Landing Pages** (`/shop/:slug`):
  - Clean, light-themed, mobile-first dynamic template.
  - Centered circular shop logo (with default shop icon fallback).
  - Displays only valid added links (up to 4) with large tap targets.
  - Inactive or missing shops display a clean unavailable page.
- **Netlify Ready**:
  - `netlify.toml` and `public/_redirects` configured for SPA routing on nested `/shop/:slug` URLs.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example` and fill in your Firebase Web App config and Admin UID:
   ```bash
   cp .env.example .env
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Firebase Security Rules & Indexes

Deploy Firestore rules and indexes to your Firebase project:

```bash
npx -y firebase-tools@latest deploy --only firestore
```

- Only the configured Admin UID in `firestore.rules` can create, edit, delete, or list all shops.
- Public visitors can only read shop documents where `active == true`.
- All other collections remain locked down.

## Netlify Deployment

1. Push this repository to GitHub (ensure `.env` is **not** committed — it is listed in `.gitignore`).
2. In Netlify, click **Add new site > Import an existing project** and select your GitHub repository.
3. Netlify will auto-detect settings from `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Under **Site configuration > Environment variables**, add all variables from `.env.example`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_ADMIN_UID`
5. Deploy the site. Your permanent QR and NFC URLs will be `https://<your-site>.netlify.app/shop/<slug>`.
