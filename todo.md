# SAFER-AI Consultation System - TODO

## Phase 1: Database Schema & Backend Setup
- [x] Create database schema for assessments table
- [x] Create database schema for prompt changes table
- [x] Create database schema for audit logs table
- [x] Generate and apply database migrations
- [x] Create database helper functions for assessments
- [x] Create database helper functions for prompt changes
- [x] Create database helper functions for audit logs

## Phase 2: Backend tRPC Routers
- [x] Create assessment router with list/detail/create procedures
- [x] Create SWAT router with decision submission procedures
- [x] Create prompt changes router with submission/verification procedures
- [x] Create metrics router for leadership dashboard
- [x] Add mock data generation for development
- [x] Implement role-based access control (Developer/SWAT/Admin)

## Phase 3: Multi-Agent Lambda Orchestration
- [x] Create Agent 1 - PDF Parser simulation
- [x] Create Agent 2 - Risk Analyzer simulation
- [x] Create Agent 3 - Consultation Generator with Claude integration
- [x] Create Agent 4 - Prompt Verifier with AI verification
- [x] Create Agent 5 - Decision Handler with email notifications
- [x] Create Step Functions workflow orchestration
- [ ] Add S3 storage integration for PDFs and reports

## Phase 4: Developer Portal
- [x] Create My Assessments page with list view
- [x] Create Assessment Detail page
- [x] Create Submit Changes page with fix forms
- [ ] Add side-by-side comparison UI for prompts
- [ ] Implement file upload for PDF submissions
- [ ] Add status tracking and timeline view

## Phase 5: SWAT Command Center
- [x] Create SWAT Dashboard with active queue
- [x] Create Review Detail page with all assessment info
- [x] Add AI Analysis summary card
- [x] Add Required/Recommended Fixes sections
- [x] Add ASR Tasks section with narratives
- [x] Create Decision Panel with approval workflow
- [ ] Add verification results review UI

## Phase 6: Leadership Dashboard
- [x] Create metrics overview with KPI cards
- [x] Add risk distribution chart
- [x] Add SLA compliance tracking
- [x] Add review outcomes breakdown
- [x] Add SWAT workload distribution
- [ ] Add time-series charts for trends

## Phase 7: Integration & Testing
- [ ] Connect frontend to backend tRPC procedures
- [ ] Test end-to-end workflow from submission to approval
- [ ] Test prompt verification flow
- [ ] Test email notification triggers
- [ ] Add loading states and error handling
- [ ] Add optimistic updates for mutations

## Phase 8: Polish & Deployment
- [ ] Add responsive design for mobile
- [ ] Implement proper authentication checks
- [ ] Add empty states and loading skeletons
- [ ] Write vitest tests for critical procedures
- [ ] Create deployment checkpoint
- [ ] Document API endpoints and workflows

## Phase 9: SWAT Authentication System (NEW REQUIREMENT)
- [x] Create swat_users table in database schema
- [x] Add password hashing utilities for SWAT credentials
- [x] Create SWAT login page with username/password form
- [x] Implement SWAT session management (separate from OAuth)
- [x] Update audit logs to capture SWAT reviewer identity
- [x] Update SWAT decision submission to log reviewer username
- [x] Add SWAT logout functionality
- [x] Update SWAT Dashboard to check SWAT authentication
- [x] Update SWAT Review Detail to check SWAT authentication
- [x] Create initial SWAT user accounts with secure passwords

## Phase 10: Navigation & UX Improvements
- [x] Add portal navigation links to Developer Home page
- [x] Add quick access cards for SWAT and Leadership portals
- [x] Add logout button to SWAT Dashboard
- [ ] Test navigation flow between all three portals
- [ ] Verify SWAT decision buttons are visible and functional

## Phase 11: Fix SWAT Login Issue
- [x] Check SWAT user password hashes in database
- [x] Fix password hashing to match stored hashes
- [ ] Test SWAT login with correct credentials
- [ ] Verify authentication flow works end-to-end

## Phase 12: Reference App Analysis & Updates
- [x] Extract reference application ZIP file
- [x] Analyze complete workflow from reference app
- [x] Update color scheme to Amazon orange and black
- [x] Fix SWAT review detail page to show complete assessment data
- [x] Ensure decision buttons (Approve/Reject/Need More Info) are visible
- [ ] Implement proper agent workflow sequence
- [ ] Add verification status display on SWAT review page
- [x] Update all UI components with Amazon branding

## Phase 13: Local Development Fixes
- [x] Create .env.example file with all required environment variables
- [x] Update const.ts to handle missing VITE_OAUTH_PORTAL_URL gracefully
- [x] Add fallback for local development without OAuth
- [x] Create README with local setup instructions
- [ ] Test application runs locally without errors
- [ ] Create updated ZIP file with local dev support
