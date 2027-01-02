# Prajwal Padmanabha Pujari · Developer portfolio

I build full-stack web apps and interactive art. Explore my interactive projects, technical skills, coding activity and résumé timeline. I’m open to collaborating on software projects.

[Live portfolio](https://prajwal020.github.io/PortFolio/) · [Résumé](https://drive.google.com/file/d/1o6sGWzmlqezuuSheb9cfJ6WhpS5IXndp/view?usp=sharing) · [GitHub](https://github.com/Prajwal020) · [LeetCode](https://leetcode.com/u/PujariPajju/)

![Portfolio with a pixel computer, terminal shortcuts, technical skills and live projects](docs/preview.png)

## Featured projects

| Project | What it does | Built with |
| --- | --- | --- |
| [Type Garden](https://github.com/Prajwal020/Garden) | Grows flowers around text for prints and animated posters. [Choose a garden](https://prajwal020.github.io/Garden/) | Canvas, SVG |
| [Nocturne Herbarium](https://github.com/Prajwal020/Flowers) | Grows 17 kinds of digital flowers and lets visitors compose bouquets. [Explore the gallery](https://prajwal020.github.io/Flowers/) | WebGL |
| [Kolam Writer](https://github.com/Prajwal020/Kolam-Writer) | Turns names in five scripts into kolam-inspired patterns with printable drawing guides. [Try the studio](https://prajwal020.github.io/Kolam-Writer/) | TypeScript, Canvas, SVG |

## Add a live project

Create a public, non-fork repository under **Prajwal020**. Set its **About → Website** to the HTTPS demo URL, enable GitHub Pages, or include a link like `[Live demo](https://example.com/)` on a line in the README. The scanner tries Pages first, then Website, then labeled README links. The sync extracts a short description from the opening paragraph or an **Overview** section. Explicit **Tech Stack**, **Technologies** or **Built With** lists take priority over technologies detected in prose. Cards show up to three badges and project details show up to eight. Keep the first paragraph focused and list your stack as comma-separated names for the best results.

The parser uses Markdown text and technology matching without an external AI service. Missing fields fall back to GitHub metadata or the original curated copy. README changes are picked up on the next scan. Run `python scripts/test_readme.py` to check the parser.

 The gallery automatically takes a 1280 × 800 WebP screenshot of each public demo. To override it, put `portfolio.webp` at the repository root (8:5, up to 2 MB). The original demos retain fallback copy and Flowers keeps its curated lily close-up.

An optional second screenshot from below the fold animates on hover. The sync checks for new demo URLs, repository pushes (with a five-minute deployment buffer), and previews older than seven days. The browser runs in a disposable container without repository credentials or workspace mounts. Failed captures retry on the next scan. Existing images remain available for the same URL, with a retro cover for new projects awaiting their first capture. Only publish demos suitable for a public screenshot.

[Sync demo projects](https://github.com/Prajwal020/PortFolio/actions/workflows/projects.yml) checks every 3 hours (at minute 12 UTC). Use **Run workflow** for an earlier check, or send a GitHub repository dispatch event named `project-published`. Scheduling and CDN caching can delay publication. The gallery loads [projects.json](https://github.com/Prajwal020/PortFolio/blob/projects-data/projects.json) and retains the last successful list offline.

Add the topic `portfolio-hide` to opt out. Archived and private repositories, forks and the portfolio itself are skipped. Only public HTTPS pages returning HTML qualify. Temporary server or network failures retain a previously verified link. Removing all demo links and disabling Pages removes the card.

## Run locally

Download the repository or clone it with Git.

```sh
git clone https://github.com/Prajwal020/PortFolio.git
cd PortFolio
```

Open [index.html](index.html) in a browser with JavaScript enabled. The site uses plain HTML, CSS and JavaScript. There are no packages to install or build steps to run.

## Explore the site

- Open the pixel computer for a miniature desktop. The toolbar switches between day and night and toggles CRT scanlines. The terminal stays below About Me.
- Press **Ctrl/⌘ + K** for quick commands, **Alt + T** for the terminal, or **Alt + P** for projects. The terminal supports Tab completion, arrow-key history, `neofetch`, `matrix` and optional key sounds.
- Play **Star Dash** from the desktop or type `game`. Move with the arrow keys, A/D or a drag. Catch ten stars before losing three lives.
- Filter projects by technology, select a title to open a shareable project page, or expand its screenshot. The three original pages include case studies. New projects use their GitHub metadata until a study is added in [gallery.js](gallery.js).
- The daily feed includes exact contribution counts and the primary language of each public repository. The monthly chart covers the latest twelve calendar months, including the current partial month. The LeetCode ring shows the difficulty mix of solved problems.
- **Print résumé** produces a printable summary of the portfolio. **Save contact** downloads [a vCard](prajwal.vcf).
- To test installation and offline behavior locally, run `python -m http.server 8000 --bind 127.0.0.1` and open the local site. After the first online visit, the service worker caches the interface and viewed previews. Live demos, Google Drive and sending email still need a connection.
- Visitor analytics are disabled. To opt in, set `goatcounterSite` in [retro.js](retro.js) to a GoatCounter site code. Do Not Track and Global Privacy Control opt-outs are respected.

- Toggle the theme in the header. The browser saves the preference locally.
- Select a project screenshot to open its details. Press Escape to close.
- Try `help`, `skills`, `projects`, `theme` or `hello` in the terminal. Commands run locally.
- The contact form sends the visitor’s name, email and message through [Web3Forms](https://docs.web3forms.com/getting-started/installation). A hidden checkbox filters basic spam. Visitors can also open a prefilled draft in Gmail or their mail app, or copy the address. Choosing **Open Gmail** passes the draft to Gmail in a new tab. If you fork this site, replace the public form access key and contact details in `index.html` before publishing.

## Maintenance

- [index.html](index.html) contains the profile, résumé links, skills, experience and contact details.
- [portfolio.js](portfolio.js) renders the gallery and supplies the original custom cards. Test [the scanner](scripts/projects.py) with `python scripts/projects.py`.
- [Daily coding stats](https://github.com/Prajwal020/PortFolio/actions/workflows/stats.yml) runs at 06:17 IST (00:47 UTC) and supports **Run workflow**. The [updater](scripts/update-stats.mjs) reads public GitHub and LeetCode data and publishes [daily.json](https://github.com/Prajwal020/PortFolio/blob/stats-data/daily.json) on the separate `stats-data` branch. No personal access tokens are required.
- Each card shows its last successful update. A failed source retains its previous data and triggers a workflow warning. Visitors see a cached or bundled snapshot if the data feed is unavailable. To test locally, run `node scripts/update-stats.mjs daily.json` with Node 22 or later.
- Run `python scripts/version.py` after changing front-end files to update the asset URLs and offline cache version. Check both themes and phone layouts before publishing.
- [404.html](404.html) and the social preview use the GitHub Pages project path. Update these paths and the canonical URL if the site moves.

Skill and LinkedIn icons come from [Devicon](https://github.com/devicons/devicon) under its [MIT license](assets/icons/LICENSE.txt). Project previews come from my live apps and the Flowers repository.

## Deployment

GitHub Pages publishes the root of `main` at [prajwal020.github.io/PortFolio](https://prajwal020.github.io/PortFolio/).
