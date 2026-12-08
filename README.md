# Weize Xie（谢伟泽）

Bilingual academic homepage on embodied AI and robot manipulation. [English](https://xwz-z.github.io/) · [中文](https://xwz-z.github.io/zh.html)

## Repository layout

```text
xwz-z.github.io/
├── .gitignore
├── .nojekyll
├── README.md
├── assets/
│   ├── challenges/
│   │   └── iros-2025/
│   │       └── iros-tabletop.jpg
│   ├── css/
│   │   └── style.css
│   ├── demos/
│   │   └── velabot/
│   │       ├── velabot-packaging.jpg
│   │       ├── velabot-packaging.mp4
│   │       ├── velabot-plug.jpg
│   │       ├── velabot-plug.mp4
│   │       ├── velabot-table.jpg
│   │       └── velabot-table.mp4
│   ├── favicon.ico
│   ├── js/
│   │   └── demo-viewer.js
│   └── publications/
│       ├── forediffusion/
│       │   └── forediffusion.png
│       └── intentwam/
│           ├── intentwam-method.png
│           └── intentwam-overview.png
├── index.html
└── zh.html
```

Edit corresponding sections in the English and Chinese pages together. Each demo video shares its filename stem with its JPEG poster.

## Preview and publish

Run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000/` or `http://localhost:8000/zh.html`. GitHub Pages serves the root of the `main` branch as a static site. Preserve section IDs when editing so links to individual papers, internships and awards keep working.
