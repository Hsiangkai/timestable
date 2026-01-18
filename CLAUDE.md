# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build and Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server at http://localhost:3000 (auto-opens browser)
npm run build        # Production build to dist/
npm run preview      # Preview production build

# Mobile (Capacitor)
npm run cap:sync     # Build web and sync to native projects
npm run cap:android  # Build, sync, and open in Android Studio
npm run cap:ios      # Build, sync, and open in Xcode

# Run on simulators (requires JAVA_HOME set to Android Studio JDK)
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
npx cap run android --target <emulator_name>  # Run on Android emulator
npx cap run ios --target <simulator_name>     # Run on iOS simulator

# List available emulators/simulators
$ANDROID_HOME/emulator/emulator -list-avds   # List Android emulators
xcrun simctl list devices available          # List iOS simulators
```

## Architecture

This is a React 18 + Vite single-page application for times table practice with spaced repetition.

### Key Components

**src/App.jsx** - The entire application lives in a single component with:
- Three screens managed by `screen` state: `'select'` (user picker), `'practice'` (main game), `'stats'` (unused)
- Multi-user support with profiles stored in localStorage under key `timesTableUsers`
- Configurable difficulty via `maxNumber` (5, 10, or 12) - determines problem count (maxNumber²)
- Problems per user track repetition level, accuracy, and review scheduling

### Spaced Repetition System

Problems use intervals of `[1, 3, 7, 15, 30]` questions:
- Correct answer: advances to next interval
- Incorrect answer: resets to interval 0
- Due problems are prioritized by lowest accuracy
- New (unseen) problems introduced when no reviews are due

### Data Model

User object includes:
- `maxNumber`: difficulty level (5, 10, or 12) - changing resets progress
- `problems`: array of problem objects
- `totalScore`, `bestStreak`: stats

Each problem object tracks:
- `num1`, `num2`, `answer`: the multiplication problem
- `repetition`: current interval index (0-4)
- `nextReview`: total problem count when next due
- `correctCount`, `totalAttempts`: accuracy stats
- `lastSeen`: when last answered

User data persists automatically via localStorage effects.

## Tech Stack

- React 18 (no TypeScript)
- Vite 5 (dev server, build)
- Tailwind CSS 3 (styling)
- Lucide React (icons)
- localStorage (persistence)
