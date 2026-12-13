# Portfolio site

A static site with no build step. Open `index.html` in a browser to preview it, or host the whole folder anywhere that serves static files (GitHub Pages, Netlify, Cloudflare Pages, Pitt's student web space).

```
index.html        page shell
css/style.css     all styling
js/data.js        YOUR CONTENT: profile and projects (edit this)
js/demos.js       interactive demos (add new ones here)
js/app.js         router and renderers (rarely edited)
assets/img/       project images
```

## Before you publish

1. Open `js/data.js` and fill in `SITE.links` (email, GitHub, LinkedIn, resume). Empty links are hidden, and the Contact section disappears until at least one is set.
2. Read the About text and the project write-ups once. Change anything that does not match what you would say yourself.
3. The lab reports contain your PeopleSoft ID. None of it is on the site, so keep it that way when you add images: crop screenshots rather than pasting whole report pages.

## Add a project

1. Put images in `assets/img/` (JPEG or PNG, around 1400 px wide at most).
2. Copy this template into the `PROJECTS` array in `js/data.js`. The array order is the display order, so put new projects at the top.

```js
{
  slug: "my-project",                 // lowercase, hyphens, unique
  title: "My project",
  meta: "Course or context, term",
  summary: "One or two sentences on what it is and does.",
  tags: ["Topic one", "Topic two"],
  image: { src: "assets/img/my-project.jpg", alt: "What the photo shows.", position: "50% 50%" },
  facts: [
    { label: "Parts", value: "ESP32-S3, AS5600" },
    { label: "Status", value: "In progress" }
  ],
  body: [
    { type: "heading", text: "Problem" },
    { type: "text", text: "A paragraph." },
    { type: "figure", src: "assets/img/x.jpg", alt: "Describe it.", caption: "Short caption.", size: "narrow" }
  ]
},
```

The page for it appears at `#/p/my-project` and is added to the home list automatically.

## Block types for `body`

| type | fields |
| --- | --- |
| `heading` | `text` |
| `text` | `text` (a string, or an array of strings for several paragraphs) |
| `figure` | `src`, `alt`, `caption`, `size` (`"narrow"`, `"wide"`, or omit) |
| `figures` | `items`: array of `{ src, alt, caption }`, shown side by side |
| `equations` | `items`: array of `{ label, expr }` |
| `table` | `head` (array), `rows` (array of arrays), optional `caption` |
| `demo` | `id` of a registered demo (`"multiplier"` or `"rps"`) |

Always write `alt` text that says what the image shows. Screen readers and slow connections depend on it.

## Add a demo

In `js/demos.js`, write a function that takes an empty container element and appends the interface to it, then register it in the `DEMOS` object at the bottom of the file. Use it in a project with `{ type: "demo", id: "your-id" }`. Put the real logic in the `LOGIC` object and add a check to `selfCheck` so a mistake shows up in the browser console.

## Publish on GitHub Pages

1. Create a repository and upload the contents of this folder to the root.
2. In the repository, open Settings, then Pages, and choose the main branch and the root folder.
3. The site goes live at `https://<username>.github.io/<repository>/`.

Links use `#/` hashes, so no server configuration is needed.
