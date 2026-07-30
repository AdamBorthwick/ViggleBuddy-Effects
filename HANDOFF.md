# ViggleBuddy-Effects — Handoff

Headless **effects** consumer for Virtual Buddy.

- **What this is:** Post-process filter library (Game Boy, Cartoon, PS1) driven by exported settings.
- **What this is not:** 3D models, ragdoll physics, or stage chrome. No character GLBs.
- **Settings entrypoint:** `src/virtualBuddyExport.ts` (replace this file with an export from the demo).

Sister repo (full stage + models + physics): [ViggleBuddy-Scene](https://github.com/AdamBorthwick/ViggleBuddy-Scene).

---

## Consumer flow (from the authoring demo)

Do this when someone has tuned **look / filter** knobs in ViggleDemo and wants a headless effects-only build.

### 1. Export from ViggleDemo

1. Open the Virtual Buddy authoring app ([ViggleDemo](https://github.com/AdamBorthwick/ViggleDemo)).
2. Set **Style** (and related filter knobs) under Effects.
3. Open **Export** in the control panel.
4. Select **Effects**.
5. Click **Download Effects repo** (or clone this repo from GitHub if you already have it).
6. Click **Download settings** — saves a TypeScript module (e.g. `virtual-buddy-effects-settings.ts`).

### 2. Install this repo

```bash
git clone https://github.com/AdamBorthwick/ViggleBuddy-Effects.git
cd ViggleBuddy-Effects
npm install
```

### 3. Drop in settings

Replace the settings module with the downloaded file:

| Action | Path |
|--------|------|
| **Replace** | `src/virtualBuddyExport.ts` |

The file must export:

```ts
export const virtualBuddyExport = { ... } as const
```

Scope in the payload should be `"effects"`. Effects exports include **filter-related knobs only** (not full physics / buddy lists).

### 4. Run

```bash
npm run dev
```

Expected UI:

- Full-viewport filtered demo surface (no characters)
- **No** control panel, add-buddy button, or 3D stage

### 5. Ship

```bash
npm run build
npm run preview
```

Deploy `dist/`. Relative `base: './'` supports GitHub Pages-style paths.

---

## What “effects” means

| Included | Not included |
|----------|----------------|
| Filter stack (Off / Game Boy / Cartoon / PS1) | Mixamo models / GLBs |
| Strength, color intensity, per-filter knobs | Rapier physics / ragdoll |
| Minimal beauty pass → filter composer | Grab / throw / add buddy |
| | Authoring control panel |

For models + physics + filters together, use **ViggleBuddy-Scene**.

---

## Settings shape (reference)

Exported module shape (simplified):

```ts
export const virtualBuddyExport = {
  version: 1,
  preset: 'virtual-buddy',
  scope: 'effects',
  repo: 'https://github.com/AdamBorthwick/ViggleBuddy-Effects',
  settings: {
    filter: 0,
    filterStrength: 1,
    colorIntensity: 0.92,
    gbPixelSize: 5,
    gbContrast: 1.25,
    gbDither: 0.4,
    gbGrid: 0.25,
    gbColor0: 0x0f380f,
    gbColor1: 0x306230,
    gbColor2: 0x8bac0f,
    gbColor3: 0x9bbc0f,
    blEdgeThreshold: 0.15,
    blEdgeStrength: 0.45,
    blInkColor: 0x0a0a0a,
    blPosterize: 4,
    blFillBoost: 0.45,
    ps1Resolution: 256,
    ps1Affine: 0.5,
    ps1Jitter: 0.17,
    ps1ColorDepth: 4,
    ps1Dither: 0.71,
    /* may also include brightness if exported with shared keys */
  },
} as const
```

No `buddies` array. The runtime merges `settings` onto filter defaults and calls `FilterStack.sync(...)`.

---

## Implementer checklist (bring up the app from ViggleDemo)

Use this if the headless app is still a stub and needs to be wired from the authoring source.

### Source of truth

| Piece | Path in ViggleDemo |
|-------|--------------------|
| Filter stack | `src/effects/virtual-buddy/filters/FilterStack.ts` |
| Filter shaders | `src/effects/virtual-buddy/filters/shaders.ts` |
| Params type (filter fields) | `src/effects/virtual-buddy/types.ts` |
| Color helpers | `src/presets/types.ts` (`hexToRgb01`) |
| Export contract | `src/effects/virtual-buddy/exportScope.ts` (`EFFECTS_KEYS`) |

### Build steps

1. **Scaffold** Vite + React + TS + Three (+ glsl plugin if shaders are imported as modules). **Do not** add Rapier or model assets.
2. **Copy** filter pipeline only: `filters/FilterStack.ts`, `filters/shaders.ts`, and minimal types/helpers.
3. **App shell**:
   - Simple Three renderer + `EffectComposer` + beauty scene (gradient plane, solid color, or lightweight untextured geometry — **no GLBs**).
   - One `FilterStack` pass driven by `virtualBuddyExport.settings`.
   - No control panel, no add button.
4. **Settings file** — keep `src/virtualBuddyExport.ts` as the single replace target.
5. **Merge partial settings** — effects export is a partial `VirtualBuddyParams`; fill missing keys from defaults.
6. **Verify** replace-settings flow: export Effects from demo → overwrite file → filter look updates without code edits.

### Out of scope for this repo

- Character models, Mixamo, skinned meshes  
- Physics / grab / spawn  
- Full scene lighting kit beyond what the beauty pass needs  
- Authoring UI  

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Settings file wrong name | Must be `src/virtualBuddyExport.ts` with `export const virtualBuddyExport` |
| `scope: "full"` in export | Full-scene file — use ViggleBuddy-Scene or re-export as Effects |
| Missing filter knobs | Re-export from demo with **Effects** scope selected |
| Black / broken post | Confirm composer order: beauty → FilterStack; `setSize` with DPR |
| Accidental GLB / Rapier deps | Remove them — this repo must stay filter-only |

---

## Links

- Authoring demo: https://github.com/AdamBorthwick/ViggleDemo  
- This repo: https://github.com/AdamBorthwick/ViggleBuddy-Effects  
- Full scene: https://github.com/AdamBorthwick/ViggleBuddy-Scene  
