# Weize Xie（谢伟泽）

Bilingual academic homepage on embodied AI and robot manipulation. [English](https://xwz-z.github.io/) · [中文](https://xwz-z.github.io/zh.html)

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html`, `zh.html` | English and Chinese pages. Edit corresponding sections together. |
| `cv.html` | Existing CV link that opens the homepage. |
| `assets/publications/` | Paper figures, grouped by project. |
| `assets/challenges/` | Competition images, grouped by event. |
| `assets/demos/velabot/` | Robot demonstrations. Each MP4 and its JPEG poster share a filename stem. |
| `assets/css/`, `assets/js/` | Shared stylesheet and video player behavior. |

## Preview and publish

Run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000/` or `http://localhost:8000/zh.html`. GitHub Pages serves the root of the `main` branch as a static site. Preserve section IDs when editing so links to individual papers, internships and awards keep working.
