# Prajwal Padmanabha Pujari · Developer portfolio

I build full-stack web apps and interactive art. Explore my interactive projects, technical skills, coding activity and résumé timeline. I’m open to collaborating on software projects.

[Live portfolio](https://prajwal020.github.io/PortFolio/) · [Résumé](https://drive.google.com/file/d/1o6sGWzmlqezuuSheb9cfJ6WhpS5IXndp/view?usp=sharing) · [GitHub](https://github.com/Prajwal020) · [LeetCode](https://leetcode.com/u/PujariPajju/)

![Portfolio with a pixel computer, skills and three demo previews](docs/preview.png)

## Featured projects

| Project | What it does | Built with |
| --- | --- | --- |
| [Type Garden](https://github.com/Prajwal020/Garden) | Grows flowers around text for prints and animated posters. [Choose a garden](https://prajwal020.github.io/Garden/) | Canvas, SVG |
| [Nocturne Herbarium](https://github.com/Prajwal020/Flowers) | Grows 17 kinds of digital flowers and lets visitors compose bouquets. [Explore the gallery](https://prajwal020.github.io/Flowers/) | WebGL |
| [Kolam Writer](https://github.com/Prajwal020/Kolam-Writer) | Turns names in five scripts into kolam-inspired patterns with printable drawing guides. [Try the studio](https://prajwal020.github.io/Kolam-Writer/) | TypeScript, Canvas, SVG |

## Run locally

Download the repository or clone it with Git.

```sh
git clone https://github.com/Prajwal020/PortFolio.git
cd PortFolio
```

Open [index.html](index.html) in a browser with JavaScript enabled. The site uses plain HTML, CSS and JavaScript. There are no packages to install or build steps to run.

## Explore the site

- Toggle the theme in the header. The browser saves the preference locally.
- Select a project screenshot to open its details. Press Escape to close.
- Try `help`, `skills`, `projects`, `theme` or `hello` in the terminal. Commands run locally.
- The contact form prepares a draft in the visitor’s email app. Visitors review and send it there. No server stores submissions.

## Maintenance

- [index.html](index.html) contains the profile, résumé links, skills, experience and contact details.
- [portfolio.js](portfolio.js) contains the project list, interactions and GitHub activity levels. Each featured repository needs a GitHub Pages demo and a matching WebP screenshot in [assets](assets).
- [Daily coding stats](https://github.com/Prajwal020/PortFolio/actions/workflows/stats.yml) runs at 06:17 IST (00:47 UTC) and supports **Run workflow**. The [updater](scripts/update-stats.mjs) reads public GitHub and LeetCode data and publishes [daily.json](https://github.com/Prajwal020/PortFolio/blob/stats-data/daily.json) on the separate `stats-data` branch. No personal access tokens are required.
- Each card shows its last successful update. A failed source retains its previous data and triggers a workflow warning. Visitors see a cached or bundled snapshot if the data feed is unavailable. To test locally, run `node scripts/update-stats.mjs daily.json` with Node 22 or later.
- Update the script and stylesheet version strings in the HTML when those files change. Check both themes and phone layouts before publishing.
- [404.html](404.html) and the social preview use the GitHub Pages project path. Update these paths and the canonical URL if the site moves.

Skill and LinkedIn icons come from [Devicon](https://github.com/devicons/devicon) under its [MIT license](assets/icons/LICENSE.txt). Project previews come from my live apps and the Flowers repository.

## Deployment

GitHub Pages publishes the root of `main` at [prajwal020.github.io/PortFolio](https://prajwal020.github.io/PortFolio/).
