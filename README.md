# Times Table Trainer

A fun, interactive times table learning app for kids using spaced repetition to optimize long-term memory retention.

## Features

### 🧠 Smart Spaced Repetition
- Problems appear at increasing intervals (1, 3, 7, 15, 30 questions later)
- Incorrect answers reset the interval, bringing them back sooner
- Prioritizes problems that need more practice

### 👥 Multi-User Support
- Create profiles for multiple kids
- Track individual progress for each learner
- Easy user switching

### 📊 Progress Tracking
- **Total Score**: All problems ever solved
- **Best Streak**: Highest consecutive correct answers
- **Mastery Level**: Shows how many of 144 problems (12×12 times tables) are mastered
- Progress persists across sessions using localStorage

### 🎮 Kid-Friendly Interface
- Large, colorful design
- Score tracker and streak counter
- Celebration animations every 5 correct answers
- Instant feedback on each answer

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## How It Works

### Spaced Repetition Algorithm

The app uses a spaced repetition system to help kids remember times tables:

1. **New Problems**: Start at interval 0
2. **Correct Answer**: Move to next interval (1 → 3 → 7 → 15 → 30)
3. **Incorrect Answer**: Reset to interval 0
4. **Review Scheduling**: Problems appear when their review count matches the total problems completed

### Problem Prioritization

When multiple problems are due for review:
- Problems with lower accuracy are shown first
- Helps focus on the most challenging times tables

### Data Storage

- Uses browser `localStorage` for persistent storage
- Each user's progress is saved automatically
- Data includes:
  - User profiles
  - Individual problem statistics (correct count, total attempts, repetition level)
  - Best streaks and total scores

## Project Structure

```
times-table-app/
├── index.html              # HTML entry point
├── package.json            # Dependencies and scripts
├── vite.config.js         # Vite configuration
├── tailwind.config.js     # Tailwind CSS configuration
├── postcss.config.js      # PostCSS configuration
├── src/
│   ├── main.jsx           # React entry point
│   ├── App.jsx            # Main application component
│   └── index.css          # Global styles and Tailwind imports
└── README.md              # This file
```

## Technologies Used

- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling
- **Lucide React**: Icons
- **localStorage**: Data persistence

## Future Enhancements

Potential features to add:
- [ ] Statistics dashboard with charts
- [ ] Customizable difficulty levels (e.g., 1-5, 1-10, or 1-12 times tables)
- [ ] Sound effects and more animations
- [ ] Dark mode
- [ ] Export/import user data
- [ ] Timed challenges
- [ ] Parent dashboard with detailed analytics
- [ ] Achievements and badges

## License

MIT

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.
