# Triveni Secondary School Website

React + Vite website for Triveni Secondary School.

## Page structure
All website pages are individual React JSX files inside `src/pages/`:

- `src/pages/Home.jsx`
- `src/pages/About.jsx`
- `src/pages/Programs.jsx`
- `src/pages/Principal.jsx`
- `src/pages/Notices.jsx`
- `src/pages/Gallery.jsx`
- `src/pages/Admissions.jsx`
- `src/pages/Contact.jsx`

Each page contains its own page markup and CSS in the same JSX file. Routing and shared page behavior are managed in `src/App.jsx`. School programs, homepage slides and notices are editable in `src/data.js`.

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```
