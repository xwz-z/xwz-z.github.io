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
│   │   ├── research-figures.css
│   │   ├── robot-nav.css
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
│   │   ├── demo-viewer.js
│   │   ├── research-figures.js
│   │   ├── robot/
│   │   │   └── model.js
│   │   ├── robot-nav.js
│   │   └── section-nav.js
│   ├── publications/
│   │   ├── forediffusion/
│   │   │   ├── architecture.png
│   │   │   ├── denoising.png
│   │   │   ├── explorer.js
│   │   │   └── forediffusion.png
│   │   └── intentwam/
│   │       ├── explorer.js
│   │       ├── intentwam-method.png
│   │       └── intentwam-overview.png
│   └── vendor/
│       └── three/
│           ├── LICENSE
│           └── three.module.min.js
├── index.html
└── zh.html
```

Edit corresponding sections in the English and Chinese pages together. Each demo video shares its filename stem with its JPEG poster.

## Robot guide

Drag the robot to a section or use the up and down arrow keys to navigate. Click the robot to toss the cube. On mobile, tap the robot icon to open the section menu.

The desktop guide uses the bundled Three.js 0.167.1 ([MIT license](assets/vendor/three/LICENSE)) with an SVG fallback for browsers without WebGL 2. Reduced motion disables the guide animations.
