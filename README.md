# Portfolio site

index.html    – home page (edit the TODOs)
style.css     – all styling; change the variables at the top
projects/     – one HTML file per project

## Preview locally
Open a terminal in this folder and run:
    python3 -m http.server
then go to http://localhost:8000

## Add a project
1. Put its HTML in projects/ (it needs to work on its own; embed the data or put CSVs next to it).
2. Copy an <article class="project"> block in index.html and point the iframe/links at the new file.

## Publish free on GitHub Pages
1. Create a repo named  <your-username>.github.io
2. Upload everything in this folder (index.html at the top level).
3. Repo Settings → Pages → Source: "Deploy from a branch", branch main, folder / (root).
4. After a minute the site is live at https://<your-username>.github.io
