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
│   │   ├── print.css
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
│   ├── downloads/
│   │   ├── Weize-Xie-EN.pdf
│   │   └── Weize-Xie-ZH.pdf
│   ├── favicon.ico
│   ├── js/
│   │   ├── demo-viewer.js
│   │   ├── paper-notes.js
│   │   ├── research-figures.js
│   │   ├── robot/
│   │   │   ├── arm.js
│   │   │   └── model.js
│   │   ├── robot-nav.js
│   │   ├── section-nav.js
│   │   └── trajectory.js
│   ├── profile/
│   │   └── weize-xie.jpg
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

## Navigation and interactions

The sidebar highlights the current section as you scroll. Select a heading to jump to that section. On mobile, open the section menu from the top of the page or the reading bar.

The illustration beside Research Interests shows a robotic arm made of particles. Streams of points settle across the base, joints and gripper as the arm reaches for a block. The particles keep flowing after the grasp. A fixed perspective view shows the arm turning toward the block. Click to replay the grasp. The animation uses synthetic geometry and respects reduced motion preferences.

ForeDiffusion’s injection controls update the highlighted path and the success rates from [Table 3](https://arxiv.org/pdf/2601.12925#page=7).

## PDF export

Select **Download PDF** beside GitHub to download the two-page profile in the current language. The PDFs in `assets/downloads/` are generated from the public pages. Refresh both files whenever the profile content changes.
