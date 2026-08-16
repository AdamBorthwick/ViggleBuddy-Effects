/**
 * Virtual Buddy settings export (effects)
 *
 * Replace this entire file with an Effects export from the authoring app:
 *   Export → Effects → Download settings
 *
 * See HANDOFF.md for the full steps.
 */

export const virtualBuddyExport = {
  version: 1,
  preset: 'virtual-buddy',
  scope: 'effects',
  repo: 'https://github.com/AdamBorthwick/virtual-buddy-effects',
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
  },
} as const

export type VirtualBuddyExport = typeof virtualBuddyExport
