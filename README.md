# Carpets.fun - Interactive Trading Game

A real-time trading simulation game featuring live candlestick charts, 60fps animations, and a unique "rug pull" mechanic. Built with Next.js 15, React 19, and TypeScript.

## Overview

Interactive web game simulating cryptocurrency trading with timed rounds. Players open positions during the round and must close them before the round ends—or get "rugged" (lose everything).

**Key Features:**

- Real-time candlestick charts with smooth animations (Canvas + RAF)
- 4-phase game loop with dynamic timing
- Position accumulation with weighted average entry prices
- Persistent state with localStorage migrations

## Tech Stack

**Next.js 15** • **React 19** • **TypeScript 5** • **Tailwind CSS 4** • **Framer Motion**

## Key Technical Decisions

### 1. Canvas-Based Chart Rendering

DOM-based charts (Chart.js, Recharts) couldn't maintain 60fps. Built custom canvas renderer with `requestAnimationFrame` for smooth 1-second candle formations.

### 2. Page Visibility API + State Reconciliation

Browsers throttle timers (50ms → 1000ms) when tabs are hidden. Solution: pause animations when hidden, fast-forward state based on elapsed time when visible.

### 3. Counter-Based ID Generation

`Math.random()` caused duplicate React keys in same millisecond. Switched to counter-based system with automatic localStorage migration for backwards compatibility.

### 4. State Machine with Race Condition Prevention

Multi-phase game loop (Pregame → Active → Reveal → Cooldown) with processing flags to prevent concurrent transitions and functional updates for dependent state.

### 5. Separation of Concerns

```
/lib         → Pure business logic (testable)
/contexts    → Global state management
/components  → Presentational (UI only)
/hooks       → Reusable stateful logic
```

## Performance Highlights

- **60fps animations**: RAF loop synced to browser refresh rate
- **Optimistic updates**: Instant UI feedback with rollback on validation failure
- **React 19 features**: Automatic batching, useCallback/useMemo for stable references
- **Mobile-first responsive**: Tailwind breakpoints

## Getting Started

```bash
npm install
npm run dev      # Development with Turbopack
npm run build    # Production build
npm run lint     # ESLint check
```

## Technical Challenges Solved

| Challenge                    | Solution                                                |
| ---------------------------- | ------------------------------------------------------- |
| **Browser timer throttling** | Page Visibility API + state reconciliation on tab focus |
| **Duplicate React keys**     | Counter-based ID generation + automatic migration       |
| **60fps requirement**        | Custom canvas renderer with RAF loop                    |
| **Race conditions**          | Processing flags + functional state updates             |
| **Candle continuity**        | Price validation ensuring open = previous close         |

**Modern Stack:**

- Next.js 15 App Router with React 19 and TypeScript strict mode
- Advanced React patterns: custom hooks, memoization, ref management
- Server/client component separation for optimal performance

**Performance Engineering:**

- Custom canvas renderer achieving 60fps animations
- Optimistic UI updates with automatic rollback on validation failure
- State reconciliation handling browser tab throttling

**Architecture:**

- Clean separation: `/lib` (pure logic) → `/contexts` (state) → `/components` (UI)
- Comprehensive TypeScript coverage for type safety
- Data persistence with automatic migration system

**Production-Ready:**

- Edge case handling (tab visibility, race conditions, price continuity)
