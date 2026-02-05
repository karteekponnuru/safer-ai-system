# Local Development Setup Guide

This guide will help you run the SAFER-AI Consultation System on your local machine.

## Prerequisites

- Node.js 22+ (recommended: use nvm)
- pnpm (install with `npm install -g pnpm`)
- MySQL database (or use SQLite for testing)

## Step 1: Install Dependencies

```bash
cd safer-ai-system
pnpm install
```

## Step 2: Create Environment File

Create a `.env` file in the project root with the following configuration:

```env
# Database Configuration
DATABASE_URL=mysql://root:password@localhost:3306/saferai

# JWT Secret for Session Management
JWT_SECRET=your-secret-key-change-this-in-production

# OAuth Configuration (Mock for local development)
OAUTH_SERVER_URL=http://localhost:3000
VITE_OAUTH_PORTAL_URL=http://localhost:3000/login
VITE_APP_ID=local-dev

# Owner Information
OWNER_OPEN_ID=local-owner
OWNER_NAME=Local Admin

# Manus Services (Mock - not required for basic functionality)
BUILT_IN_FORGE_API_URL=http://localhost:3000/api
BUILT_IN_FORGE_API_KEY=mock-api-key
VITE_FRONTEND_FORGE_API_KEY=mock-frontend-key
VITE_FRONTEND_FORGE_API_URL=http://localhost:3000/api

# App Branding
VITE_APP_TITLE=SAFER-AI Consultation System
VITE_APP_LOGO=/logo.svg

# Analytics (optional)
VITE_ANALYTICS_ENDPOINT=
VITE_ANALYTICS_WEBSITE_ID=
```

## Step 3: Setup Database

### Option A: MySQL (Recommended)

1. Create a MySQL database:
```sql
CREATE DATABASE saferai;
```

2. Update `DATABASE_URL` in `.env` with your MySQL credentials

### Option B: SQLite (Simpler for testing)

Update your `.env`:
```env
DATABASE_URL=file:./dev.db
```

## Step 4: Run Database Migrations

```bash
pnpm db:push
```

This will create all necessary tables.

## Step 5: Seed SWAT Users

The SWAT authentication requires users in the database. Run:

```bash
node scripts/seed-swat-users.mjs
```

Or manually insert users via SQL (see `SWAT_CREDENTIALS.md`).

## Step 6: Start Development Server

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## Access the Portals

### Developer Portal
- URL: `http://localhost:3000/`
- Uses OAuth (mock in local dev)

### SWAT Command Center
- URL: `http://localhost:3000/swat/login`
- Username: `alice.reviewer`
- Password: `SaferAI2026!`

### Leadership Dashboard
- URL: `http://localhost:3000/leadership`

## Troubleshooting

### "Invalid URL" Error

If you see `TypeError: Invalid URL` at startup, make sure all `VITE_*` variables are set in your `.env` file.

### Database Connection Issues

- Check that MySQL is running: `mysql -u root -p`
- Verify DATABASE_URL format: `mysql://username:password@host:port/database`
- For SQLite, use: `file:./dev.db`

### Permission Errors (macOS)

If you get `EPERM: operation not permitted`:
1. Grant Terminal "Full Disk Access" in System Settings → Privacy & Security
2. Or move project out of Desktop: `mv ~/Desktop/safer-ai-system ~/safer-ai-system`

## Features That Require Manus Platform

The following features are designed for the Manus platform and may not work in local development:

- AI-powered consultation generation (requires Bedrock/Claude API)
- Email notifications (requires AWS SES)
- S3 file storage (requires AWS S3)
- OAuth authentication (mocked locally)

For local development, these features use mock data and simulated responses.

## Production Deployment

For production deployment on the Manus platform, all environment variables are automatically injected. No manual configuration needed.
