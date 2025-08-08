# Flappy Bird Arcade Game

A modern Flappy Bird game built with Nuxt 4, Vue 3, and TypeScript. Features responsive design, gamepad support, and a retro arcade aesthetic.

## Features

- 🎮 **Gamepad Support** - Full controller compatibility with Xbox, PlayStation, and generic gamepads
- 📱 **Mobile Optimized** - Touch controls and responsive design for mobile devices
- 🎯 **Lives System** - 3 lives with invincibility periods after losing a life
- 🏆 **High Score Tracking** - Persistent high score system
- 🎨 **Retro Arcade Style** - Matrix-inspired green terminal aesthetic with glow effects
- ⚡ **Smooth Performance** - 60fps gameplay with optimized rendering

## Controls

- **Keyboard**: Space to jump/confirm, Escape to pause
- **Touch**: Tap screen to jump/confirm
- **Gamepad**: A button to jump/confirm, D-pad for navigation

## Development

### Prerequisites

- Node.js 22+ (use `nvm use 22`)
- pnpm (recommended) or npm

### Setup

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

### Available Scripts

```bash
# Development
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm preview      # Preview production build

# Code Quality
pnpm format       # Format code with Prettier
pnpm format:check # Check formatting without changes
pnpm lint         # Run ESLint
pnpm lint:fix     # Run ESLint with auto-fix
```

## Project Structure

```
app/
├── app.vue              # Main application component
├── components/          # Vue components
│   ├── GameCanvas.vue   # Game rendering canvas
│   ├── GameControls.vue # Control panel
│   ├── GameFooter.vue   # Status footer
│   └── GameHeader.vue   # Score display header
└── composables/         # Vue composables
    ├── useGameEngine.ts # Game physics and rendering
    ├── useGamepad.ts    # Gamepad input handling
    ├── useGameState.ts  # Game state management
    └── useInputHandler.ts # Keyboard/touch input
```

## Technologies

- **Nuxt 4** - Full-stack Vue framework
- **Vue 3** - Progressive JavaScript framework
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Canvas API** - 2D game rendering
- **Gamepad API** - Controller support

## Browser Support

- Modern browsers with ES2020+ support
- Mobile browsers with touch support
- Browsers with Gamepad API support (Chrome, Firefox, Safari)

## License

MIT License
