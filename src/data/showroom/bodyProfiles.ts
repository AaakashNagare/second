import type { BodyType, CarProfileOverrides } from './types'

/**
 * Dimension tables for the procedural vehicle generator.
 *
 * These live in `data/` rather than next to the generator because two consumers
 * need them: the generator builds geometry from them, and the vehicle records
 * position hotspots from them. One table, no drift.
 *
 * All linear dimensions are metres, matching world scale — a Fortuner really is
 * 4.795 m long in the scene. Ratios (`windscreenRake`, `rooflineDrop`) run 0..1.
 *
 * Vehicle-local space: X = right, Y = up, **Z = forward with the nose at +Z**.
 */

/** A fully-resolved dimension set. Derived from the overrides type so the two cannot drift. */
export type CarProfile = Required<CarProfileOverrides>

export const BODY_PROFILES: Record<BodyType, CarProfile> = {
  hatchback: {
    length: 3.99,
    width: 1.745,
    height: 1.5,
    wheelbase: 2.49,
    trackWidth: 1.48,
    wheelRadius: 0.32,
    rideHeight: 0.17,
    windscreenRake: 0.6,
    rooflineDrop: 0.35,
    hoodLength: 0.85,
    grilleScale: 0.85,
    beltlineHeight: 1.02,
  },

  sedan: {
    length: 4.885,
    width: 1.84,
    height: 1.445,
    wheelbase: 2.825,
    trackWidth: 1.58,
    wheelRadius: 0.345,
    rideHeight: 0.145,
    windscreenRake: 0.72,
    rooflineDrop: 0.85,
    hoodLength: 1.25,
    grilleScale: 0.95,
    beltlineHeight: 0.98,
  },

  'compact-suv': {
    length: 4.2,
    width: 1.79,
    height: 1.635,
    wheelbase: 2.6,
    trackWidth: 1.53,
    wheelRadius: 0.34,
    rideHeight: 0.2,
    windscreenRake: 0.55,
    rooflineDrop: 0.25,
    hoodLength: 0.95,
    grilleScale: 0.9,
    beltlineHeight: 1.08,
  },

  suv: {
    length: 4.795,
    width: 1.855,
    height: 1.835,
    wheelbase: 2.745,
    trackWidth: 1.55,
    wheelRadius: 0.375,
    rideHeight: 0.225,
    windscreenRake: 0.45,
    rooflineDrop: 0.12,
    hoodLength: 1.15,
    grilleScale: 1.05,
    beltlineHeight: 1.2,
  },

  'luxury-suv': {
    length: 5.1,
    width: 1.99,
    height: 1.945,
    wheelbase: 2.85,
    trackWidth: 1.66,
    wheelRadius: 0.4,
    rideHeight: 0.23,
    windscreenRake: 0.42,
    rooflineDrop: 0.1,
    hoodLength: 1.25,
    grilleScale: 1.25,
    beltlineHeight: 1.26,
  },

  mpv: {
    length: 4.755,
    width: 1.83,
    height: 1.795,
    wheelbase: 2.75,
    trackWidth: 1.55,
    wheelRadius: 0.36,
    rideHeight: 0.185,
    windscreenRake: 0.62,
    rooflineDrop: 0.15,
    hoodLength: 0.85,
    grilleScale: 0.95,
    beltlineHeight: 1.14,
  },

  'luxury-van': {
    length: 4.995,
    width: 1.85,
    height: 1.95,
    wheelbase: 3.0,
    trackWidth: 1.58,
    wheelRadius: 0.37,
    rideHeight: 0.16,
    windscreenRake: 0.6,
    rooflineDrop: 0.06,
    hoodLength: 0.7,
    grilleScale: 1.15,
    beltlineHeight: 1.2,
  },

  pickup: {
    length: 5.325,
    width: 1.855,
    height: 1.815,
    wheelbase: 3.085,
    trackWidth: 1.57,
    wheelRadius: 0.39,
    rideHeight: 0.28,
    windscreenRake: 0.4,
    // A pickup's cab stops rather than tapering; the bed carries the rear.
    rooflineDrop: 0,
    hoodLength: 1.3,
    grilleScale: 1.2,
    beltlineHeight: 1.22,
  },
}

/**
 * Merges a body archetype with a vehicle's tuning. Explicit `undefined` values in
 * `tuning` are dropped rather than allowed to clobber the archetype, which spread
 * alone would do.
 */
export function profileFor(body: BodyType, tuning?: CarProfileOverrides): CarProfile {
  const base = BODY_PROFILES[body]
  if (!tuning) return { ...base }

  const merged = { ...base }
  for (const [key, value] of Object.entries(tuning) as Array<[keyof CarProfile, number | undefined]>) {
    if (value !== undefined) merged[key] = value
  }
  return merged
}

/** Overall bounding size of a profile, `[width, height, length]`. */
export function profileSize(profile: CarProfile): [number, number, number] {
  return [profile.width, profile.height, profile.length]
}
