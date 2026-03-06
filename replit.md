# منصة محاكاة الرخصة المهنية

## Overview
An Arabic RTL platform for teachers to practice for the Professional License Exam through realistic simulation tests. Questions are extracted from 4 PDF sections.

## Architecture
- **Frontend**: React + Vite + TanStack Query + Wouter + Tailwind + Shadcn UI
- **Backend**: Express.js API
- **Storage**: In-memory storage (MemStorage)
- **Language**: Full Arabic RTL interface

## Key Files
- `server/data/questions.ts` - Question bank extracted from PDFs (64 questions across 4 sections)
- `shared/schema.ts` - TypeScript interfaces and Zod schemas
- `server/routes.ts` - API endpoints
- `server/storage.ts` - Storage layer (questions + attempts)
- `client/src/App.tsx` - Main app with sidebar layout
- `client/src/pages/` - All page components

## Pages
1. **Home** (`/`) - Dashboard with stats and section overview
2. **Exam Setup** (`/exam-setup`) - Configure exam (length, sections, timer)
3. **Exam** (`/exam`) - Take the exam with timer and question navigation
4. **Results** (`/results`) - Detailed performance report with question review
5. **Analytics** (`/analytics`) - Strength/weakness analysis
6. **Leaderboard** (`/leaderboard`) - Honor board

## API Endpoints
- `GET /api/sections` - List sections with question counts
- `GET /api/questions?sections=...&count=N` - Get randomized questions
- `POST /api/submit-exam` - Submit exam and get results
- `GET /api/attempts?userName=...` - Get user's attempts
- `GET /api/stats?userName=...` - Get performance analytics
- `GET /api/leaderboard` - Get leaderboard data

## Question Sections
1. شرح أسئلة تربوي عام (18 questions)
2. القسم اللفظي والكمي (16 questions)
3. تجميعات رخصة مهنية عام (14 questions)
4. ملزمة الرخصة المهنية تربوي (16 questions)
