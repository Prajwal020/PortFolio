# Prajwal Padmanabha Pujari · Developer portfolio

I build full-stack web apps and interactive art. Try three interactive projects that turn words into botanical lettering, digital bouquets and geometric patterns.

[Live portfolio](https://prajwal020.github.io/PortFolio/) · [Résumé](https://drive.google.com/file/d/1o6sGWzmlqezuuSheb9cfJ6WhpS5IXndp/view?usp=sharing) · [GitHub](https://github.com/Prajwal020) · [LeetCode](https://leetcode.com/u/PujariPajju/)

![Portfolio homepage with a smiling pixel-art computer and three illustrated project cards](docs/preview.png)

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

## Update the portfolio

| Change | Where to edit |
| --- | --- |
| Introduction, About and Contact sections, GitHub profile and page title | [index.html](index.html) |
| Résumé and LeetCode URLs | The `links` object in [portfolio.js](portfolio.js) |
| Project cards | The `projects` array and SVG illustrations in [portfolio.js](portfolio.js) |
| Colors, typography and responsive layout | [style.css](style.css) |
| Homepage illustration and browser icon | [desktop.png](desktop.png) and [favicon.svg](favicon.svg) |

Only projects with a live demo appear in the gallery. Each entry contains a title, repository name, summary, technology list, SVG artwork and a public demo URL.

After editing `portfolio.js`, change the `?v=` value on its script tag in `index.html` so returning visitors load the new project list. Before pushing changes, check the layout on a phone and a desktop, open the project links and test the résumé in a signed-out browser. Refresh [the preview](docs/preview.png) if the design changes.

## Publish with GitHub Pages

In [Pages settings](https://github.com/Prajwal020/PortFolio/settings/pages), select **Deploy from a branch**, choose **main** and **/ (root)**, then save. Once deployment succeeds, the expected address is `https://prajwal020.github.io/PortFolio/`.
