import type { Floor, Rect, Zone } from './types'
import { BUILDING } from './building'

/**
 * Floors and the zones that tile them.
 *
 * Zone bounds do double duty: they resolve "which zone am I standing in" for the
 * HUD breadcrumb, and they draw the coloured regions on the minimap. They are
 * allowed to leave gaps — the circulation cores are deliberately unzoned.
 */

const HALF_W = BUILDING.plan.width / 2
const HALF_D = BUILDING.plan.depth / 2

const rect = (minX: number, minZ: number, maxX: number, maxZ: number): Rect => ({
  min: [minX, minZ],
  max: [maxX, maxZ],
})

/** Trims the boilerplate of repeating `floor` on every zone in a storey. */
function zones(floor: number, list: Array<Omit<Zone, 'floor'>>): Zone[] {
  return list.map((z) => ({ ...z, floor }))
}

export const FLOORS: Floor[] = [
  {
    id: 0,
    name: 'Ground Floor',
    shortLabel: 'G',
    elevation: 0,
    height: BUILDING.storeyHeight,
    // The slab above is cut back over the entrance so the atrium reads double-height.
    voids: [rect(-14, 4, 14, HALF_D)],
    zones: zones(0, [
      {
        id: 'reception',
        name: 'Reception',
        category: 'reception',
        bounds: rect(-11, -HALF_D, 11, -13),
        blurb: 'Start here. Meet the team and pick how you want to explore.',
      },
      {
        id: 'new-cars',
        name: 'New Cars',
        category: 'new-cars',
        bounds: rect(-HALF_W, -13, -8, 4),
        blurb: 'The latest arrivals, straight off the line.',
      },
      {
        id: 'featured',
        name: 'Featured Cars',
        category: 'featured',
        bounds: rect(-8, -13, 8, 4),
        blurb: 'This month’s spotlight, on the centre pedestal.',
      },
      {
        id: 'suv-zone',
        name: 'SUV Zone',
        category: 'suv',
        bounds: rect(8, -13, HALF_W, 4),
        blurb: 'Body-on-frame and monocoque SUVs, side by side.',
      },
      {
        id: 'customer-lounge',
        name: 'Customer Lounge',
        category: 'lounge',
        bounds: rect(-HALF_W, 4, HALF_W, HALF_D),
        blurb: 'Sit down, take a coffee, read up on finance and service.',
      },
    ]),
  },

  {
    id: 1,
    name: 'Floor 1',
    shortLabel: '1',
    elevation: BUILDING.storeyHeight,
    height: BUILDING.storeyHeight,
    zones: zones(1, [
      {
        id: 'premium-cars',
        name: 'Premium Cars',
        category: 'premium',
        bounds: rect(-HALF_W, -HALF_D, -8, 2),
        blurb: 'Flagship comfort and presence.',
      },
      {
        id: 'luxury-cars',
        name: 'Luxury Cars',
        category: 'luxury',
        bounds: rect(-8, -HALF_D, 10, 2),
        blurb: 'The top of the range, on round pedestals.',
      },
      {
        id: 'sedan-zone',
        name: 'Sedan Zone',
        category: 'sedan',
        bounds: rect(10, -HALF_D, HALF_W, 2),
        blurb: 'Three-box saloons, hybrid and petrol.',
      },
      {
        id: 'configurator-bay',
        name: 'Car Configurator',
        category: 'configurator',
        bounds: rect(6, 2, HALF_W, HALF_D),
        blurb: 'Build your car: colour, variant, wheels, interior, accessories.',
      },
    ]),
  },

  {
    id: 2,
    name: 'Floor 2',
    shortLabel: '2',
    elevation: BUILDING.storeyHeight * 2,
    height: BUILDING.storeyHeight,
    zones: zones(2, [
      {
        id: 'family-cars',
        name: 'Family Cars',
        category: 'family',
        bounds: rect(-HALF_W, -HALF_D, -12, 2),
        blurb: 'Seven and eight seaters built around the school run.',
      },
      {
        id: 'mpv-zone',
        name: 'MPV Zone',
        category: 'mpv',
        bounds: rect(-12, -HALF_D, 4, 2),
        blurb: 'People movers with three usable rows.',
      },
      {
        id: 'hybrid-ev-zone',
        name: 'Hybrid / EV Zone',
        category: 'hybrid-ev',
        bounds: rect(4, -HALF_D, HALF_W, 2),
        blurb: 'Self-charging hybrids and the all-electric range.',
      },
      {
        id: 'technology-zone',
        name: 'Technology Zone',
        category: 'technology',
        bounds: rect(4, 2, HALF_W, HALF_D),
        blurb: 'Safety Sense, ADAS and connected-car features, hands on.',
      },
    ]),
  },

  {
    id: 3,
    name: 'Floor 3',
    shortLabel: '3',
    elevation: BUILDING.storeyHeight * 3,
    height: BUILDING.storeyHeight,
    zones: zones(3, [
      {
        id: 'offers-zone',
        name: 'Offers',
        category: 'offers',
        bounds: rect(-HALF_W, -HALF_D, HALF_W, -14),
        blurb: 'Live campaigns: festive benefits, exchange bonus, finance.',
      },
      {
        id: 'finance-zone',
        name: 'Finance',
        category: 'finance',
        bounds: rect(-HALF_W, -14, -12, 8),
        blurb: 'Work out an EMI and apply, in one place.',
      },
      {
        id: 'accessories-zone',
        name: 'Accessories',
        category: 'accessories',
        bounds: rect(-12, -14, 12, 8),
        blurb: 'Genuine accessories, fitted and shown on the car.',
      },
      {
        id: 'service-zone',
        name: 'Service',
        category: 'service',
        bounds: rect(12, -14, HALF_W, 8),
        blurb: 'Book a service, pick a package, check body and paint.',
      },
      {
        id: 'booking-zone',
        name: 'Booking / Enquiry Centre',
        category: 'booking',
        bounds: rect(-HALF_W, 8, HALF_W, HALF_D),
        blurb: 'Test drives, on-road pricing and enquiries.',
      },
    ]),
  },
]

/** Flat list of every zone across every floor — handy for search and the directory. */
export const ALL_ZONES: Zone[] = FLOORS.flatMap((f) => f.zones)

/** Resolves the zone containing a plan position, or undefined over circulation. */
export function zoneAt(floor: number, x: number, z: number): Zone | undefined {
  return FLOORS.find((f) => f.id === floor)?.zones.find(
    (zone) =>
      x >= zone.bounds.min[0] && x <= zone.bounds.max[0] && z >= zone.bounds.min[1] && z <= zone.bounds.max[1],
  )
}
