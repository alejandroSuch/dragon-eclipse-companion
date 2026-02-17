# Dragon Eclipse Companion

A web-based companion app for the Dragon Eclipse board game.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create folder structure:
   ```bash
   chmod +x create-structure.sh
   ./create-structure.sh
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

4. Open browser at `http://localhost:3000`

## Available Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Generate coverage report
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run typecheck` - Check TypeScript types

## Project Structure

See PRD.md Section 15 for complete file structure.

## Features

- ✅ Game state management with Zustand
- ✅ Persistent storage with localStorage
- ✅ Internationalization (English/Spanish)
- ✅ Responsive design (mobile/tablet/desktop)
- ✅ Offline-first architecture
- ✅ TypeScript for type safety
- ✅ Comprehensive testing with Vitest

## Tech Stack

- React 18 + TypeScript
- Vite 5
- TailwindCSS 3
- Zustand 4
- react-i18next 13
- Vitest + React Testing Library

## License

MIT
