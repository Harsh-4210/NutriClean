# NutriSense - Project Memory Log

## Project Overview
- **Name**: NutriSense — AI-Powered Food & Health Intelligence
- **Type**: Web Application (Food & Health Vertical)
- **Event**: AMD Workshop Hackathon (3-hour challenge)
- **Started**: 2026-04-07T14:42:00+05:30

## Decision Log

### Decision 1: App Concept — "NutriSense"
- **What**: An AI-powered food intelligence platform that helps users make smarter food choices through image analysis, personalized recommendations, and contextual health insights.
- **Why**: Most food apps are just calorie counters. NutriSense differentiates by using Google Gemini's multimodal capabilities for real food photo analysis, personalized AI nutritionist chat, and contextual recommendations.
- **Uniqueness Factor**: Multimodal AI analysis (photo + text), real-time health scoring, contextual meal planning (time-aware, goal-aware), beautiful premium UI.

### Decision 2: Tech Stack
- **Frontend**: Vite + Vanilla HTML/CSS/JS (lightweight, fast, keeps repo < 1MB)
- **AI Engine**: Google Gemini API (multimodal — image + text food analysis)
- **Auth**: Google OAuth via Firebase Auth
- **Database**: Firebase Firestore (real-time, serverless)
- **Maps**: Google Maps/Places API (find healthy restaurants nearby)
- **Deployment**: Google Cloud Run (containerized)
- **Why this stack**: 
  - Vite for blazing fast dev experience
  - Vanilla JS keeps bundle small and repo under 1MB
  - Firebase provides auth + database with minimal setup
  - Gemini API is the most capable multimodal AI for food analysis
  - Google Cloud Run for easy deployment with Docker

## Implementation Progress
- [ ] Phase 1: Project Setup & Foundation
- [ ] Phase 2: Core UI & Design System
- [ ] Phase 3: Google Services Integration
- [ ] Phase 4: Core Features Implementation
- [ ] Phase 5: Polish, Testing & Accessibility
- [ ] Phase 6: Deployment to Google Cloud

## Changes Log
| Timestamp | Change | Files Affected |
|-----------|--------|----------------|
| 14:42 | Project initialized, planning phase | docs/memory.md |
