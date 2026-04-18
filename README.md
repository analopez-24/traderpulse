# TraderPulse

AI-Powered Market Dashboard — AI Native Dev Course · Challenge Lab

## Features
- **Ticker Tape**: Live symbols with prices and changes
- **Stock Analysis**: AI sentiment (Bullish/Bearish/Neutral) per ticker
- **Gamification**: XP system, levels, badges, progress bar

## Gamification System

| Level | Name | XP Required |
|-------|------|-------------|
| 1 | Novice Trader | 0 |
| 2 | Apprentice | 100 |
| 3 | Analyst | 300 |
| 4 | Senior Analyst | 600 |
| 5 | Market Expert | 1000 |

## Architecture

```mermaid
flowchart TD
    A[User] --> B[Next.js Frontend - Vercel]
    B --> C[FastAPI Backend - Cloud Run]
    C --> D[Yahoo Finance API]
    C --> E[Google Gemini API]
    C --> F[Google Secret Manager]
    F -->|GEMINI_API_KEY| C
```

## Setup

```bash
npm install
npm run dev
npm test
```