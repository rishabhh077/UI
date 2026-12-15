# Rishabh Prajapati · Portfolio (test build)

The next version of [my portfolio](https://rishabhh077.github.io/Portfolio-draft/), watched over by **Vesper**: an original hooded Shinigami with a cracked porcelain mask, built procedurally in Three.js.

## Vesper

- A real jointed 3D character: hood, mask, hinged jaw, brows, eyelids, independently tracking eyeballs, two-bone arms and 28 finger joints, all driven procedurally (`src/components/Shinigami/`).
- Eyes glow red. **Every click anywhere on the page** blinks them to normal eyes (ivory, gold iris, slit pupil) for about a second, then the glow re-ignites. One capture-phase listener on `window` handles it, so nested elements never double-fire.
- Head and eyes follow the cursor (each eye aims on its own, so he goes cross-eyed up close); he narrows his eyes as you approach, grins when hovered, laughs or startles when clicked, and can be dragged (elastic, springs back on release).
- Idle behaviours (look around, tilt, grin, shrug, finger stretch, drift, a rare creepy stare) start only after 3.5 s without input and give way to any interaction.
- Sections reserve space with `<ShinigamiSlot>`; one fixed WebGL layer flies him between slots as you scroll, so he never covers text or navigation.
- Respects `prefers-reduced-motion`; falls back to a static SVG without WebGL2; drops pixel ratio when frames run long.

## Develop

```bash
npm install
npm run dev
```

## Build & deploy

```bash
npm run build
```

Pushing to `main` deploys with GitHub Actions (`.github/workflows/deploy.yml`). In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**. The build uses relative paths, so it works under any repository name (currently `https://rishabhh077.github.io/rishabh_UI/`).

## Content

All copy lives in `src/data/site.ts`, taken from the existing portfolio. Marquee and project imagery: two real project images (`public/projects/`) plus designed covers in `src/components/ProjectCover.tsx`; swap in real screenshots there when available.
