# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NBA Fantasy Snake Draft Simulator - a web application where users compete against 3 AI opponents in a fantasy basketball snake draft. Built with Angular frontend and Node.js/Express backend.

## Commands

### Backend (from `/backend` directory)
```bash
npm run dev      # Start development server with hot reload (port 3000)
npm run build    # Compile TypeScript to dist/
npm start        # Run compiled production build
```

### Frontend (from `/frontend` directory)
```bash
ng serve         # Start Angular dev server (port 4200)
ng build         # Build for production
```

## Architecture

### Backend (`/backend`)
- **Express API** on port 3000
- **TypeScript** with CommonJS modules
- **JSON file storage** for drafts (`/backend/src/data/drafts/`)
- **Player cache** auto-generated from roster data (`/backend/src/data/players-cache.json`)

Key services:
- `player.service.ts` - Loads roster JSON, calculates PPG/APG/RPG, caches results
- `draft.service.ts` - Draft state management, snake order generation
- `ai.service.ts` - Computer pick logic: `(PPG + APG + RPG) / 3`, position need priority

### Frontend (`/frontend`)
- **Angular 18** with standalone components
- **Lazy-loaded routes** for Home, Draft, Results pages

Key components:
- `PlayerListComponent` - Sortable/filterable player table with draft buttons
- `DraftBoardComponent` - 4x13 grid showing all picks
- `TeamRosterComponent` - User's roster with slot assignments
- `DraftTickerComponent` - Current pick indicator

## Data Architecture

Source: `2025-26.NBA.Roster.json` (3,806 players, ~6.7MB)

Player stats used:
- `pts / gp` → PPG (points per game)
- `ast / gp` → APG (assists per game)
- `(orb + drb) / gp` → RPG (rebounds per game)
- Fantasy Score = `(PPG + APG + RPG) / 3`

Position eligibility matrix:
| Slot | Eligible Positions |
|------|-------------------|
| PG | PG, G |
| SG | SG, G, GF |
| SF | SF, F, GF |
| PF | PF, F, FC |
| C | C, FC |
| G | PG, SG, G, GF |
| F | SF, PF, F, GF, FC |
| UTIL/Bench | All |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/players` | All players with calculated stats |
| POST | `/api/draft/new` | Create draft `{ userTeamIndex: 0-3 }` |
| GET | `/api/draft/:id` | Get draft state |
| POST | `/api/draft/:id/pick` | User pick `{ playerId }` |
| POST | `/api/draft/:id/auto-pick` | Trigger AI pick |
| GET | `/api/draft/:id/available` | Remaining players |
