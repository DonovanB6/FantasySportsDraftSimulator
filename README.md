# NBA Fantasy Snake Draft Simulator

A web application that simulates an NBA fantasy basketball snake draft where you compete against 3 AI opponents. Built as a fun side project using [Claude Code](https://claude.ai/code).

## About

This project was written mostly for fun as an experiment in AI-assisted development. The entire codebase—from the backend API to the frontend UI and the "Prime Time Draft Night" visual design—was created collaboratively with Claude Code.

The app lets you experience the excitement of a fantasy draft without needing to coordinate schedules with friends. Pick your position in the draft order, then compete against AI opponents who make intelligent picks based on player fantasy scores and team needs.

## Features

- **Snake Draft Format**: Classic snake draft order (1-2-3-4-4-3-2-1) across 13 rounds
- **Real NBA Rosters**: Uses 2025-26 NBA roster data with 3,800+ players
- **Smart AI Opponents**: AI prioritizes filling starting roster slots with high-value players
- **Live Draft Experience**:
  - 2-minute pick timer with visual countdown
  - AI picks with realistic delays (1.5-3.5 seconds)
  - Real-time draft board updates
- **Position-Based Rosters**: Standard fantasy roster with PG, SG, SF, PF, C, G, F, UTIL, and 5 bench slots
- **Fantasy Scoring**: Players ranked by composite score (PPG + APG + RPG) / 3

## Tech Stack

**Frontend**
- Angular 18 (standalone components)
- SCSS with CSS custom properties
- Lazy-loaded routes

**Backend**
- Node.js + Express
- TypeScript
- JSON file storage

## Quick Start

```bash
# Clone the repo
git clone <repo-url>
cd FantasySportsDraftSimulator

# Start the backend
cd backend
npm install
npm run dev

# In a new terminal, start the frontend
cd frontend
npm install
ng serve
```

Visit `http://localhost:4200` to start drafting.

## Screenshots

The app features a dark, broadcast-style "Prime Time Draft Night" aesthetic with:
- Gold and cyan accent colors
- Premium typography (Bebas Neue, Barlow)
- Animated transitions and visual feedback
- Glass-morphism effects

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   └── data/           # Player data & draft storage
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/ # Shared UI components
│   │   │   ├── pages/      # Route pages (Home, Draft, Results)
│   │   │   ├── models/     # TypeScript interfaces
│   │   │   └── services/   # API service
│   │   └── styles.scss     # Global styles & design system
│   └── angular.json
│
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/players` | Get all players with stats |
| POST | `/api/draft/new` | Create a new draft |
| GET | `/api/draft/:id` | Get draft state |
| POST | `/api/draft/:id/pick` | Make a user pick |
| POST | `/api/draft/:id/auto-pick` | Trigger AI/auto pick |
| GET | `/api/draft/:id/available` | Get available players |

## License

MIT
