import type { BuildingConfig, ColumnSpec, FloorArchitecture, PropSpec, Vec2 } from './types'

/**
 * The showroom building.
 *
 * Conventions used throughout:
 *  - The plan is centred on the origin, so x spans ±width/2 and z spans ±depth/2.
 *  - Yaw is in radians; 0 faces +Z (toward the south entrance) and increases anticlockwise.
 *  - +Z is south (the entrance), -Z is north (reception backdrop), -X is west (slat wall).
 *
 * Adding a storey means appending to {@link FLOORS} and pushing one more entry into
 * `architecture` here. Nothing in the engine counts floors.
 */

const PLAN = { width: 76, depth: 46 }
const STOREY_HEIGHT = 5.5

const HALF_W = PLAN.width / 2
const HALF_D = PLAN.depth / 2

/**
 * Structural column grid. The reference building alternates cylindrical columns
 * along the display row with square ones toward the entrance.
 */
function columnGrid(): ColumnSpec[] {
  const xs = [-30, -15, 15, 30]
  const rows: Array<{ z: number; shape: ColumnSpec['shape']; radius: number }> = [
    { z: -13, shape: 'round', radius: 0.55 },
    { z: 9, shape: 'square', radius: 0.5 },
  ]
  return rows.flatMap((row) =>
    xs.map((x): ColumnSpec => ({ position: [x, row.z], shape: row.shape, radius: row.radius })),
  )
}

/** Planters, scattered from a list of plan positions so the data stays readable. */
function planters(positions: Vec2[], scale = 1): PropSpec[] {
  return positions.map(([x, z]) => ({ kind: 'planter', position: [x, 0, z], scale }))
}

/**
 * Perimeter treatment shared by every storey: glass to the south and east so the
 * exterior reads through the building, solid plaster north and west where the
 * reception backdrop and slat wall sit.
 */
const PERIMETER: FloorArchitecture['walls'] = [
  { side: 'south', kind: 'glass' },
  { side: 'east', kind: 'glass' },
  { side: 'north', kind: 'solid' },
  { side: 'west', kind: 'solid', from: 0, to: 0.62 },
  { side: 'west', kind: 'glass', from: 0.62, to: 1 },
]

const GROUND: FloorArchitecture = {
  floor: 0,
  walls: PERIMETER,
  columns: columnGrid(),
  props: [
    // Brand wall and reception, on the north backdrop.
    { kind: 'logo-wall', position: [0, 0, -HALF_D + 0.4], rotation: 0, width: 24, height: 5.2 },
    { kind: 'reception-desk', position: [0, 0, -17], rotation: 0, width: 6.5 },
    { kind: 'mezzanine', position: [0, 0, -19.5], size: [34, 7] },

    // Walnut slat feature wall on the west, exactly as in the reference.
    { kind: 'slat-wall', position: [-HALF_W + 0.4, 0, -6], rotation: Math.PI / 2, width: 24, height: 5.2 },

    // Welcome screens flanking the brand wall.
    {
      kind: 'digital-screen',
      position: [-15, 2.5, -HALF_D + 0.45],
      rotation: 0,
      size: [5.4, 3],
      content: {
        kind: 'welcome',
        heading: 'WELCOME TO OUR VIRTUAL SHOWROOM',
        subheading: 'Explore cars · Take a tour · Find a car · Book a test drive',
      },
    },
    {
      kind: 'digital-screen',
      position: [15, 2.5, -HALF_D + 0.45],
      rotation: 0,
      size: [5.4, 3],
      content: { kind: 'brand', heading: 'BUILT TO LAST', subheading: 'Quality · Durability · Reliability' },
    },

    // Display platforms under the featured row. Sized to clear the longest car
    // that can stand on them, including the angled presentation on the pedestal.
    { kind: 'display-platform', position: [0, 0, -4], size: [9.2, 5.8], shape: 'round' },
    { kind: 'display-platform', position: [-14, 0, -4], size: [8.6, 5.6], shape: 'rect' },
    { kind: 'display-platform', position: [14, 0, -4], size: [8.6, 5.6], shape: 'rect' },

    // Customer lounge in the south-west, plus a second seating cluster east.
    { kind: 'lounge-set', position: [-28, 0, 15], rotation: -0.35, seats: 3 },
    { kind: 'lounge-set', position: [28, 0, 16], rotation: 0.4, seats: 2 },
    {
      kind: 'info-panel',
      position: [-HALF_W + 0.5, 1.7, 15],
      rotation: Math.PI / 2,
      content: { kind: 'finance', heading: 'FINANCE & INSURANCE', subheading: 'Flexible plans from 8.4% p.a.' },
    },

    ...planters([
      [-20, -10],
      [-8, -14],
      [8, -14],
      [20, -10],
      [-34, 6],
      [34, 6],
      [-19, 18],
      [19, 18],
    ]),
  ],
}

const FIRST: FloorArchitecture = {
  floor: 1,
  walls: PERIMETER,
  columns: columnGrid(),
  props: [
    { kind: 'slat-wall', position: [-HALF_W + 0.4, 0, -8], rotation: Math.PI / 2, width: 20, height: 5.2 },
    {
      kind: 'digital-screen',
      position: [0, 2.6, -HALF_D + 0.45],
      rotation: 0,
      size: [9, 4],
      content: { kind: 'technology', heading: 'THE PREMIUM COLLECTION', subheading: 'Crafted without compromise' },
    },

    // Premium cars get round pedestals rather than rectangular pads.
    { kind: 'display-platform', position: [-18, 0, -4], size: [9, 5.4], shape: 'round' },
    { kind: 'display-platform', position: [0, 0, -4], size: [9, 5.4], shape: 'round' },
    { kind: 'display-platform', position: [18, 0, -4], size: [9, 5.4], shape: 'round' },

    // Configurator bay in the south-east.
    {
      kind: 'info-panel',
      position: [24, 1.7, 14],
      rotation: Math.PI,
      content: { kind: 'technology', heading: 'CONFIGURE YOUR CAR', subheading: 'Colour · Variant · Wheels · Interior' },
    },
    { kind: 'display-platform', position: [24, 0, 8], size: [10, 6], shape: 'round' },
    { kind: 'lounge-set', position: [-26, 0, 14], rotation: -0.25, seats: 3 },

    ...planters([
      [-30, -12],
      [30, -12],
      [-10, 12],
      [10, 12],
      [34, -2],
    ]),
  ],
}

const SECOND: FloorArchitecture = {
  floor: 2,
  walls: PERIMETER,
  columns: columnGrid(),
  props: [
    {
      kind: 'digital-screen',
      position: [-12, 2.6, -HALF_D + 0.45],
      rotation: 0,
      size: [7.5, 3.6],
      content: { kind: 'technology', heading: 'HYBRID ELECTRIC', subheading: 'Self-charging. No plug required.' },
    },
    {
      kind: 'digital-screen',
      position: [12, 2.6, -HALF_D + 0.45],
      rotation: 0,
      size: [7.5, 3.6],
      content: { kind: 'technology', heading: 'SAFETY SENSE', subheading: 'ADAS · 360° camera · 6 airbags' },
    },
    { kind: 'slat-wall', position: [-HALF_W + 0.4, 0, -6], rotation: Math.PI / 2, width: 18, height: 5.2 },

    { kind: 'display-platform', position: [-20, 0, -4], size: [8.4, 5.4], shape: 'rect' },
    { kind: 'display-platform', position: [-6, 0, -4], size: [8.4, 5.4], shape: 'rect' },
    { kind: 'display-platform', position: [10, 0, -4], size: [8.4, 5.4], shape: 'rect' },

    // Technology zone: a wall of interactive panels along the south-east.
    {
      kind: 'info-panel',
      position: [20, 1.7, 16],
      rotation: Math.PI,
      content: { kind: 'technology', heading: 'CONNECTED CARS', subheading: 'Remote start · Geo-fencing · OTA' },
    },
    {
      kind: 'info-panel',
      position: [28, 1.7, 16],
      rotation: Math.PI,
      content: { kind: 'technology', heading: 'ADAS', subheading: 'Adaptive cruise · Lane trace · Pre-collision' },
    },
    { kind: 'lounge-set', position: [-26, 0, 15], rotation: -0.3, seats: 3 },

    ...planters([
      [-32, -12],
      [32, -12],
      [0, 12],
      [-14, 18],
    ]),
  ],
}

const THIRD: FloorArchitecture = {
  floor: 3,
  walls: PERIMETER,
  columns: columnGrid(),
  props: [
    // Offers wall — three promotional screens across the north backdrop.
    {
      kind: 'digital-screen',
      position: [-20, 2.6, -HALF_D + 0.45],
      rotation: 0,
      size: [6.6, 3.6],
      content: { kind: 'offer', heading: 'FESTIVE OFFER', subheading: 'Benefits up to ₹65,000', refId: 'festive-2026' },
    },
    {
      kind: 'digital-screen',
      position: [-6, 2.6, -HALF_D + 0.45],
      rotation: 0,
      size: [6.6, 3.6],
      content: { kind: 'offer', heading: 'EXCHANGE BONUS', subheading: 'Up to ₹40,000 on your old car', refId: 'exchange-2026' },
    },
    {
      kind: 'digital-screen',
      position: [8, 2.6, -HALF_D + 0.45],
      rotation: 0,
      size: [6.6, 3.6],
      content: { kind: 'offer', heading: 'SPECIAL FINANCE', subheading: '8.4% p.a. · 90% funding', refId: 'finance-2026' },
    },
    {
      kind: 'digital-screen',
      position: [22, 2.6, -HALF_D + 0.45],
      rotation: 0,
      size: [6.6, 3.6],
      content: { kind: 'offer', heading: 'ACCESSORY PACKAGE', subheading: 'Flat 20% off fitted accessories', refId: 'accessories-2026' },
    },

    // Finance desk with the EMI calculator.
    {
      kind: 'info-panel',
      position: [-HALF_W + 0.5, 1.7, -4],
      rotation: Math.PI / 2,
      content: { kind: 'finance', heading: 'MAKE YOUR DREAM CAR AFFORDABLE', subheading: 'Calculate your EMI' },
    },
    { kind: 'lounge-set', position: [-28, 0, -8], rotation: 1.2, seats: 3 },

    // Service reception.
    {
      kind: 'info-panel',
      position: [HALF_W - 0.5, 1.7, -4],
      rotation: -Math.PI / 2,
      content: { kind: 'service', heading: 'SERVICE & MAINTENANCE', subheading: 'Book a service · Packages · Body & paint' },
    },

    // Booking / enquiry centre at the south end.
    { kind: 'reception-desk', position: [0, 0, 14], rotation: Math.PI, width: 7 },
    {
      kind: 'digital-screen',
      position: [0, 2.5, 19],
      rotation: Math.PI,
      size: [8, 3.4],
      content: { kind: 'welcome', heading: 'BOOKING & ENQUIRY CENTRE', subheading: 'Test drives · On-road price · Enquiries' },
    },

    // Accessories display bay, centred in the accessories zone.
    { kind: 'display-platform', position: [0, 0, -2], size: [9.4, 6], shape: 'rect' },

    ...planters([
      [-30, 6],
      [30, 6],
      [-12, 12],
      [12, 12],
    ]),
  ],
}

export const BUILDING: BuildingConfig = {
  name: 'Toyota Virtual Showroom',
  plan: PLAN,
  storeyHeight: STOREY_HEIGHT,
  slabThickness: 0.4,
  architecture: [GROUND, FIRST, SECOND, THIRD],

  elevators: [
    {
      id: 'elevator-core',
      position: [30, -19],
      width: 4.4,
      depth: 4,
      // Doors open toward the room (+Z).
      facing: 0,
      servesFloors: [0, 1, 2, 3],
    },
  ],

  /**
   * One flight per storey change, all stacked in the north-west core. A 5.5 m rise
   * over an 8 m run is a walkable ~35°.
   */
  stairs: [0, 1, 2].map((from) => ({
    id: `stair-${from}-${from + 1}`,
    fromFloor: from,
    toFloor: from + 1,
    position: [-30, from * STOREY_HEIGHT, -20] as [number, number, number],
    rotation: 0,
    width: 3.2,
    steps: 22,
  })),
}
