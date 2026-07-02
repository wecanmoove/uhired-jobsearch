# uHired Job Search

AI-powered interview prep assistant inspired by [uHired.ai](https://www.uhired.ai/), built with Next.js and the Gemini API.

## Features

- Paste a job description (and optionally your resume) to generate 8 tailored interview questions (behavioral, technical, situational)
- Answer each question in a mock-interview flow
- Get instant AI feedback per answer: score /10, strengths, improvements, and a suggested stronger answer
- Session summary with average readiness score

## Setup

1. Get a free Gemini API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Copy `.env.local.example` to `.env.local` and set `GEMINI_API_KEY`
3. Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- `@google/genai` with `gemini-2.5-flash`
