# Prajwal Padmanabha Pujari · Developer portfolio

I build full-stack web apps and interactive art. This portfolio brings together three projects, from scheduling office hours to drawing patterns with math.

[Résumé](https://drive.google.com/file/d/1o6sGWzmlqezuuSheb9cfJ6WhpS5IXndp/view?usp=sharing) · [GitHub](https://github.com/Prajwal020) · [LeetCode](https://leetcode.com/u/PujariPajju/)

![Portfolio homepage with a smiling pixel-art computer and three illustrated project cards](docs/preview.png)

## Featured projects

| Project | What it does | Built with |
| --- | --- | --- |
| [Faculty Scheduler](https://github.com/Prajwal020/faculty-availability-scheduler) | Finds bookable office hours from faculty schedules, leave and existing appointments. | React, FastAPI, PostgreSQL |
| [Nocturne Herbarium](https://github.com/Prajwal020/Flowers) | Grows 17 kinds of digital flowers and lets visitors compose bouquets. [Explore the gallery](https://prajwal020.github.io/Flowers/) | WebGL |
| [Kolam Writer](https://github.com/Prajwal020/Kolam-Writer) | Turns names in five scripts into kolam-inspired patterns with printable drawing guides. [Try the studio](https://prajwal020.github.io/Kolam-Writer/) | TypeScript, Canvas, SVG |

## Run locally

Download the repository or clone it with Git.

```sh
git clone https://github.com/Prajwal020/PortFolio.git
cd PortFolio
```

Open [index.html](index.html) in a browser with JavaScript enabled. The site uses plain HTML, CSS and JavaScript. There are no packages to install or build steps to run.

## Update the portfolio

| Change | Where to edit |
| --- | --- |
| Introduction, About section, GitHub profile and page title | [index.html](index.html) |
| Résumé and LeetCode URLs | The `links` object in [portfolio.js](portfolio.js) |
| Project cards | The `projects` array and SVG illustrations in [portfolio.js](portfolio.js) |
| Colors, typography and responsive layout | [style.css](style.css) |
| Homepage illustration and browser icon | [desktop.png](desktop.png) and [favicon.svg](favicon.svg) |

Project cards are curated by hand. Each entry contains a title, repository name, summary, technology list, SVG artwork and an optional demo flag. Set the flag to `true` only when the demo is hosted at `https://prajwal020.github.io/<repository-name>/`.

Before pushing changes, check the layout on a phone and a desktop, open the project links and test the résumé in a signed-out browser. Refresh [the preview](docs/preview.png) if the design changes.

## Publish with GitHub Pages

In [Pages settings](https://github.com/Prajwal020/PortFolio/settings/pages), select **Deploy from a branch**, choose **main** and **/ (root)**, then save. Once deployment succeeds, the expected address is `https://prajwal020.github.io/PortFolio/`.
