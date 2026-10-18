# D3 portfolio starter

A hand-built portfolio: a home page with a live D3 chart, a project list, and a reusable D3 project page. No build step.

## Run it locally

Browsers block ES modules and CSV loading from `file://`, so serve the folder:

```
cd portfolio
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Structure

```
index.html                 Home: hero chart, projects, about, contact
css/style.css              All styles, with color and type tokens at the top
js/hero.js                 Home page hero chart (inline sample data)
js/sparks.js               Sparklines in the project index
projects/_template/
  index.html               Project page: chart plus write-up
  script.js                Responsive line chart, tooltip, keyboard support
  data.csv                 Sample data (date,value)
```

## Add a project

1. Copy `projects/_template` to `projects/your-project-name`.
2. Replace `data.csv` with your data. If the columns differ, edit `parseRow` in `script.js`.
3. Edit the `CONFIG` block (labels, formats, which point to annotate).
4. Rewrite the text in `index.html`: title, "What to look for", and the four write-up sections.
5. Link it from the project index in the home page `index.html`. Put a handful of its values in the row's `data-spark` attribute to draw its sparkline.

For a different chart type (bar, scatter, map), keep the structure of `script.js`: load data, `render()` into `#chart` at the container width, redraw on resize. Reuse the classes in `style.css` (`.axis`, `.grid`, `.series`, `.mark-dot`, `.mark-leader`, `.mark-label`) so every chart matches.

## Make it yours

- Search the files for "Your Name", `you@example.com`, and `yourname` and replace them.
- Change colors and fonts in the `:root` block of `css/style.css`.
- Put your resume at `resume.pdf` in the project root, or remove the link.
- Replace the hero data in `js/hero.js` with your strongest result.

## Publish (free)

**GitHub Pages:** push the folder to a repo, then Settings > Pages > deploy from the `main` branch root. Your site will be at `https://yourname.github.io/repo-name/`.

**Netlify:** drag the folder onto app.netlify.com/drop.

Both can use a custom domain later.

## Checklist before sharing

- Open it on your phone and resize the browser narrow.
- Tab through the page and the chart (arrow keys read values).
- Replace every placeholder, and check every link.
