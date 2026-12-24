# Triveni Secondary School Website

A responsive multi-page school website built with React, React Router and Vite.

## Project structure
- src/components/: reusable navigation, page hero and section heading components
- src/pages/: Home.jsx, About.jsx, Programs.jsx, Principal.jsx, Notices.jsx, Gallery.jsx, Admissions.jsx and Contact.jsx
- src/App.jsx: application routing
- src/data.js: school information, programs, slides, notices and gallery content
- src/global.css: shared responsive design system
- public/images/: school image assets

## Features
- Separate React JSX page components with shared reusable layout components.
- Responsive navigation with active-page state and keyboard support.
- Automatic homepage slideshow with manual controls.
- Academic program cards driven by central data.
- Searchable and category-filterable notice board.
- Gallery preview/lightbox with Escape-to-close support.
- Admission guidance and direct school-office calling link.
- Consistent contact details, Google Maps link and footer.
- Page titles, social sharing metadata, accessible labels and reduced-motion support.

## Update school content
Edit src/data.js to update school information, academic programs, homepage slides, gallery images and official notices.

All image files are stored in public/images/. Reference them in React using absolute public paths such as /images/campus.jpg. Keep filenames and letter case exactly the same.

The principal portrait uses /images/headteacher.png, which is present in the repository. Do not use /images/principal.jpg unless that file is added to public/images/.

## Run locally
    npm install
    npm run dev

## Production build
    npm run build
    npm run preview
