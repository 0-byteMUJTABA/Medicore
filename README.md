# MedCore Frontend

Production-ready React + Vite frontend for the MedCore healthcare UI.

## Stack
- React 18
- Vite 7
- Vanilla CSS (custom design system)

## Quick Start
1. Install dependencies
   npm install
2. Start development server
   npm run dev
3. Build production files
   npm run build
4. Preview production build locally
   npm run preview

## Share This Project
### Option 1: Share source code
Share the full medcore folder (without node_modules). The receiver can run:
- npm install
- npm run dev

### Option 2: Share production build only
After running npm run build, share the dist folder.
It can be deployed on any static hosting platform.

## Deploy (Static Hosting)
This app outputs static files in dist, so it works with:
- Netlify
- Vercel (static)
- GitHub Pages
- Firebase Hosting

Build command: npm run build
Publish directory: dist

## Project Structure
- index.html: Vite HTML entry
- src/main.jsx: React root entry
- src/App.jsx: React app shell
- src/legacyApp.js: Existing full UI logic bootstrap
- src/app-markup.html: Main UI markup
- src/styles.css: Global styles
- vite.config.js: Vite + React plugin config

## Notes
- App state is persisted in browser localStorage.
- Existing UI behavior from the original single HTML file is preserved.
