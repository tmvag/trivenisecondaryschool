# Triveni Secondary School Website

A simple, static school website built with HTML, CSS and plain JavaScript.

## Folder structure

```
.
├── index.html          # Website page and content sections
├── style.css           # All colours, layout and responsive design
├── package.json        # Small development setup (Vite only)
├── vite.config.js      # Vite configuration
├── public/
│   └── images/         # School photos and emblem
└── src/
    ├── main.js         # Website behaviour (slider, menu, cards)
    └── data.js         # Easy-to-edit school details, programs and notices
```

## Run locally

1. Install Node.js.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL shown in the terminal.

## Where to edit

- Text, programs and notices: `src/data.js`
- Page sections and headings: `index.html`
- Colours, spacing, fonts and mobile layout: `style.css`
- Slider and mobile menu behaviour: `src/main.js`
- School images: replace the files inside `public/images/` while keeping their filenames, or update the image paths in `index.html` and `src/data.js`.

This website does not use Firebase, a database, a login system, a CMS or a server-side API. Notices and other content are edited directly in the files and deployed as a normal static website.
