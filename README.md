# Lu He · personal website

A standalone static site for GitHub Pages, with no build step. It's the same cactus design as the lab site, with its own copy of the styles, icons and publication list.

| Page | File |
|---|---|
| Home | `index.html` |
| All publications | `publications.html` |

## Deploy on GitHub Pages

**Recommended:** name the repository **`<your-username>.github.io`**. The site then lives at `https://<your-username>.github.io/`, the usual address for a personal academic page. (Any other repo name gives `https://<your-username>.github.io/<repo>/`.)

1. Create the repository on GitHub (public).
2. Upload the *contents* of this folder (**Add file → Upload files**, then **Commit changes**), or with git:
   ```bash
   cd lu-he-site
   git init && git add . && git commit -m "Personal site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-username>.github.io.git
   git push -u origin main
   ```
3. Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose **main** and **/ (root)**, then **Save**.
4. After a minute or two the address appears at the top of the Pages settings. Later commits update the site automatically.

> If the lab site also goes in a repo under the same account (for example `he-lab`), it will be at `https://<your-username>.github.io/he-lab/`. Put that address in place of `https://USERNAME.github.io/he-lab/` in `index.html` (two places).

## Publications

They're read from **`data/publications.bib`**.

1. Export BibTeX from Zotero (*Export Items… → BibTeX*) or Google Scholar (*Export → BibTeX*).
2. Replace the contents of the file, deleting the EXAMPLE entries.
3. Add `keywords = {selected}` to the papers you want on the home page. The home page shows up to 5; without any marked, it shows the newest. `publications.html` lists everything by year, with search.

Your name is bolded when it appears as "Lu He" or "L. He". To change that, edit `HIGHLIGHT` at the top of `assets/pubs.js`.

**Using both sites?** Each has its own `publications.bib`. Keep them in sync by copying the same file into both repos, or keep separate lists on purpose (yours vs. the lab's).

## Fill in

Search `index.html` for `YOUR.EMAIL`, `USERNAME` and `TODO`.

- **Portrait:** save it as `assets/img/lu-he.jpg`. Until then, a placeholder circle shows.
- **CV:** add `assets/cv.pdf`.
- **Links:** your Google Scholar and ORCID profile URLs.
- **Teaching & service:** add lines in that section, one `<div>` each.

## Time-of-day colors

`assets/sky.js` changes the look with each visitor's clock: sunrise 6:30–8:00 am, day until 5:30 pm, sunset until 7:30 pm, then night.
Preview a phase by adding `?sky=sunrise`, `?sky=day`, `?sky=sunset` or `?sky=night` to the address.

## Preview on your computer

Publications only load when the site is served. From this folder:

```bash
python3 -m http.server 8000
```

then open http://localhost:8000.
