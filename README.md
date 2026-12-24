# Triveni Secondary School Website

A simple static multi-page website for Triveni Secondary School, built with HTML, CSS, JavaScript and Vite. It does not require Firebase or a database.

## Pages

Each page is a separate HTML file and contains its own CSS inside a `<style>` block:

- `index.html` — Home
- `about.html` — About
- `programs.html` — Academic Programs
- `principal.html` — Principal
- `notices.html` — Notices
- `gallery.html` — Gallery
- `admissions.html` — Admissions
- `contact.html` — Contact

The navigation links open separate pages rather than jumping to sections on one long page.

## Edit school content

- Edit `src/data.js` to update the school introduction, academic programs, home slider images and notices.
- Replace or add school photos in `public/images/`. Keep the filenames used by the pages, or update the image paths in the HTML/data file.
- To change a page's appearance, edit the CSS inside that page's own `<style>` block.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

Vite is configured to build all eight HTML pages. The `dist/` folder is the deployment output.
