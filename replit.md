# منصة محاكاة الرخصة المهنية

## Overview
An Arabic RTL platform for teachers to practice for the Professional License Exam through realistic simulation tests. Questions are extracted from 4 PDF sections.

## Architecture
- **Frontend**: React + Vite + TanStack Query + Wouter + Tailwind + Shadcn UI
- **Backend**: Express.js API
- **Database**: PostgreSQL via Drizzle ORM (attempts persisted)
- **Language**: Full Arabic RTL interface

## Key Files
- `server/data/questions.ts` - Question bank extracted from PDFs (153 questions across 5 sections)
- `shared/schema.ts` - Drizzle table definitions and Zod schemas
- `server/db.ts` - Database connection (Drizzle + Neon serverless)
- `server/routes.ts` - API endpoints
- `server/storage.ts` - Storage layer (DatabaseStorage using PostgreSQL)
- `client/src/App.tsx` - Main app with sidebar layout
- `client/src/pages/` - All page components

## Database Tables
- `simulation_attempts` - Stores all exam attempt results (score, answers, section performance, etc.)

## Pages
1. **Home** (`/`) - Dashboard with stats and section overview
2. **Exam Setup** (`/exam-setup`) - Configure exam (length, sections, timer)
3. **Exam** (`/exam`) - Take the exam with timer and question navigation
4. **Results** (`/results`) - Detailed performance report with question review
5. **Analytics** (`/analytics`) - Strength/weakness analysis

## API Endpoints
- `GET /api/sections` - List sections with question counts
- `GET /api/questions?sections=...&count=N` - Get randomized questions
- `POST /api/submit-exam` - Submit exam and get results
- `GET /api/attempts?userName=...` - Get user's attempts
- `GET /api/stats?userName=...` - Get performance analytics

## Question Sections
1. شرح أسئلة تربوي عام (18 questions)
2. القسم اللفظي والكمي (16 questions)
3. تجميعات رخصة مهنية عام (14 questions)
4. ملزمة الرخصة المهنية تربوي (16 questions)
5. تجميعات الرخصة المهنية (89 questions) - extracted from PDFs eQiyasKefayat-00035 and eQiyasKefayat-00094

**Total: 153 questions**
