/**
 * The showroom's vocabulary.
 *
 * Everything the 3D engine renders is described by these types and nothing else.
 * Components read this data; they never hardcode a position, a floor count or a
 * vehicle. That is what lets the same code path serve one floor or ten, and ten
 * vehicles or a hundred.
 */

/** World-space triple. Tuples rather than objects because react-three-fiber takes tuples. */
export type Vec3 = [number, number, number]

/** Planar point on a floor slab (x, z) — used for footprints and the minimap. */
export type Vec2 = [number, number]

/** Axis-aligned rectangle on the floor plane. */
export interface Rect {
  min: Vec2
  max: Vec2
}

/** Axis-aligned box in world space. The collision solver works exclusively in these. */
export interface Box3 {
  min: Vec3
  max: Vec3
}

// ---------------------------------------------------------------------------
// Floors and zones
// ---------------------------------------------------------------------------

/**
 * Zone categories drive minimap colouring, directory grouping and search
 * synonyms. Adding one is additive — no component switches on the full set.
 */
export type ZoneCategory =
  | 'reception'
  | 'new-cars'
  | 'featured'
  | 'suv'
  | 'lounge'
  | 'premium'
  | 'luxury'
  | 'sedan'
  | 'configurator'
  | 'family'
  | 'mpv'
  | 'hybrid-ev'
  | 'technology'
  | 'offers'
  | 'accessories'
  | 'finance'
  | 'service'
  | 'booking'

export interface Zone {
  id: string
  name: string
  floor: number
  category: ZoneCategory
  /** Footprint used for "which zone am I standing in", the minimap and the directory. */
  bounds: Rect
  /** Short line shown on the directory card and the tour info card. */
  blurb?: string
}

export interface Floor {
  /** 0 is the ground floor. Contiguous from 0 upward. */
  id: number
  /** "Ground Floor", "Floor 1" — shown in the HUD breadcrumb. */
  name: string
  /** "G", "1" — shown on the floor selector. */
  shortLabel: string
  /** World Y of this slab's walking surface. */
  elevation: number
  /** Floor-to-ceiling height for this storey. */
  height: number
  zones: Zone[]
  /** Rectangles cut out of this slab so the atrium reads as double-height. */
  voids?: Rect[]
}

// ---------------------------------------------------------------------------
// Architecture
// ---------------------------------------------------------------------------

/** Which cardinal edge of the rectangular plan a wall sits on. */
export type WallSide = 'north' | 'south' | 'east' | 'west'

export interface WallSpec {
  side: WallSide
  /**
   * `glass` renders a mullioned curtain wall, `solid` a plastered wall.
   * The reference showroom is glass on two sides and solid where the slat wall
   * and reception backdrop sit.
   */
  kind: 'glass' | 'solid'
  /** Fraction of the wall's span, so a side can be part glass and part solid. */
  from?: number
  to?: number
}

export interface ColumnSpec {
  position: Vec2
  /** The reference building mixes cylindrical and square columns. */
  shape: 'round' | 'square'
  radius: number
}

/** Content shown on an in-world digital screen. */
export interface ScreenContent {
  kind: 'welcome' | 'offer' | 'technology' | 'finance' | 'service' | 'brand'
  heading: string
  subheading?: string
  /** Links the screen to a record elsewhere, e.g. an offer id. */
  refId?: string
}

/**
 * Every piece of furniture and fixture in the building. A tagged union so adding
 * a prop type is a new case in one factory rather than a new component tree.
 */
export type PropSpec =
  | { kind: 'reception-desk'; position: Vec3; rotation: number; width?: number }
  | { kind: 'lounge-set'; position: Vec3; rotation: number; seats?: number }
  | { kind: 'planter'; position: Vec3; scale?: number }
  | { kind: 'digital-screen'; position: Vec3; rotation: number; size: Vec2; content: ScreenContent }
  | { kind: 'display-platform'; position: Vec3; size: Vec2; shape: 'rect' | 'round' }
  | { kind: 'logo-wall'; position: Vec3; rotation: number; width: number; height: number }
  | { kind: 'slat-wall'; position: Vec3; rotation: number; width: number; height: number }
  | { kind: 'info-panel'; position: Vec3; rotation: number; content: ScreenContent }
  | { kind: 'mezzanine'; position: Vec3; size: Vec2 }

export interface ElevatorSpec {
  id: string
  /** Centre of the shaft on the plan. */
  position: Vec2
  width: number
  depth: number
  /** Yaw the doors face, radians. */
  facing: number
  servesFloors: number[]
}

export interface StairSpec {
  id: string
  fromFloor: number
  toFloor: number
  /** Foot of the flight. */
  position: Vec3
  /** Direction of ascent, radians. */
  rotation: number
  width: number
  steps: number
}

/** Per-floor architecture. Separate from {@link Floor} so layout and geometry stay decoupled. */
export interface FloorArchitecture {
  floor: number
  walls: WallSpec[]
  columns: ColumnSpec[]
  props: PropSpec[]
  /** Extra colliders for geometry the generator cannot infer. */
  blockers?: Box3[]
}

export interface BuildingConfig {
  name: string
  /** Plan dimensions shared by every slab, centred on the origin. */
  plan: { width: number; depth: number }
  storeyHeight: number
  /** Slab thickness, used when drawing floor edges around voids. */
  slabThickness: number
  architecture: FloorArchitecture[]
  elevators: ElevatorSpec[]
  stairs: StairSpec[]
}

// ---------------------------------------------------------------------------
// Vehicles
// ---------------------------------------------------------------------------

/**
 * Body archetypes the procedural generator knows how to build. These cover the
 * full reference lineup, from Glanza (hatchback) to Land Cruiser (luxury-suv).
 */
export type BodyType =
  | 'hatchback'
  | 'sedan'
  | 'compact-suv'
  | 'suv'
  | 'luxury-suv'
  | 'mpv'
  | 'luxury-van'
  | 'pickup'

/**
 * Overridable dimensions for a procedural vehicle. Every field is optional; the
 * body archetype supplies the defaults.
 */
export interface CarProfileOverrides {
  length?: number
  width?: number
  height?: number
  wheelbase?: number
  trackWidth?: number
  wheelRadius?: number
  rideHeight?: number
  /** 0 = vertical windscreen, 1 = heavily raked. */
  windscreenRake?: number
  /** 0 = flat roof running to the tail, 1 = fast fastback drop. */
  rooflineDrop?: number
  hoodLength?: number
  /** Grille size relative to the nose. Land Cruisers and Hiluxes run large. */
  grilleScale?: number
  beltlineHeight?: number
}

/** Renames GLB meshes/materials onto the roles the configurator drives. */
export interface GlbMaterialMap {
  body?: string[]
  glass?: string[]
  wheelRim?: string[]
  tyre?: string[]
  chrome?: string[]
  interiorPrimary?: string[]
  lights?: string[]
}

/**
 * How a vehicle gets on screen. The two branches are interchangeable — both
 * satisfy the same `applyConfig` contract — so swapping a procedural vehicle for
 * a real model is a data edit with no component changes.
 */
export type VehicleAsset =
  | { kind: 'procedural'; body: BodyType; tuning?: CarProfileOverrides }
  | {
      kind: 'glb'
      url: string
      /** Set when the file was compressed with Draco. */
      draco?: boolean
      scale?: number
      /** Lifts the model so its wheels touch the floor. */
      yOffset?: number
      materials?: GlbMaterialMap
    }

export interface VehicleColor {
  id: string
  name: string
  hex: string
  /** Present on dual-tone finishes; paints the roof separately. */
  roofHex?: string
  metallic?: boolean
  priceDelta?: number
}

export interface VehicleVariant {
  id: string
  name: string
  price: number
  highlights: string[]
}

export interface WheelOption {
  id: string
  name: string
  style: 'standard' | 'alloy' | 'premium-alloy'
  /** Spoke count drives the generated rim geometry. */
  spokes: number
  priceDelta: number
}

export interface InteriorOption {
  id: string
  name: string
  primaryHex: string
  /** Second tone on dual-tone cabins. */
  secondaryHex?: string
}

export type AccessoryKind =
  | 'roof-rails'
  | 'body-kit'
  | 'floor-mats'
  | 'mud-flaps'
  | 'spoiler'
  | 'chrome-package'

export interface AccessoryOption {
  id: string
  name: string
  kind: AccessoryKind
  price: number
  /** Accessories with no geometry (floor mats) still belong in the price total. */
  visual: boolean
}

export interface Hotspot {
  id: string
  label: string
  description: string
  /** Vehicle-local position, so it survives the car being moved or re-scaled. */
  position: Vec3
  scope: 'exterior' | 'interior'
}

export interface VehicleSpecs {
  engine: string
  fuel: string
  transmission: string
  mileage: string
  seating: number
  power: string
  torque: string
  safetyRating: string
  bootSpace: string
  groundClearance: string
}

/** CTAs offered by a floating label. Data-driven because the reference varies them per vehicle. */
export type LabelCta = 'view' | 'tour' | 'configure'

export interface VehiclePlacement {
  floor: number
  zone: string
  position: Vec3
  /** Yaw, radians. */
  rotation: number
  scale?: number
}

export interface Vehicle {
  id: string
  slug: string
  name: string
  /** Second line on the floor nameplate, as on the reference's INNOVA / CRYSTA plaque. */
  subName?: string
  brand: string
  category: string
  tagline: string
  /** Starting price, INR. */
  price: number
  description: string
  asset: VehicleAsset
  placement: VehiclePlacement
  labelCtas: LabelCta[]
  /** Drives the nameplate accent — the reference's EV plaque is green. */
  badge?: 'ev' | 'hybrid' | 'new'
  colors: VehicleColor[]
  variants: VehicleVariant[]
  wheels: WheelOption[]
  interiors: InteriorOption[]
  accessories: AccessoryOption[]
  features: string[]
  specs: VehicleSpecs
  hotspots: Hotspot[]
  brochureUrl?: string
  /** Search synonyms — "7 seater", "automatic", "electric". */
  searchTags: string[]
}

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

export type WaypointCategory =
  | 'vehicle'
  | 'zone'
  | 'reception'
  | 'facility'
  | 'elevator'
  | 'stairs'
  | 'exit'

export interface Waypoint {
  id: string
  name: string
  floor: number
  /** Where the camera or player lands. */
  position: Vec3
  /** Yaw the camera settles at, radians. */
  rotation: number
  category: WaypointCategory
  zone?: string
  vehicleId?: string
}

/** One stop on the guided tour. */
export interface TourStop {
  waypointId: string
  title: string
  body: string
  /** Seconds the camera takes to fly here. Kept in the 1–3 s cinematic range. */
  travelSeconds?: number
}

// ---------------------------------------------------------------------------
// Commercial content
// ---------------------------------------------------------------------------

export interface Offer {
  id: string
  title: string
  subtitle: string
  body: string
  /** Empty means the offer applies to the whole range. */
  vehicleIds: string[]
  validUntil: string
  badge?: string
}

export interface FinancePlan {
  id: string
  name: string
  interestRate: number
  minTenureMonths: number
  maxTenureMonths: number
  minDownPaymentPct: number
  description: string
}

export interface ServiceItem {
  id: string
  name: string
  description: string
  startingPrice?: number
}

/** Digital staff the player can talk to. */
export interface StaffMember {
  id: string
  name: string
  role: string
  floor: number
  position: Vec3
  rotation: number
  greeting: string
  options: Array<{ label: string; action: string }>
}

// ---------------------------------------------------------------------------
// Assembled showroom
// ---------------------------------------------------------------------------

export interface ShowroomData {
  building: BuildingConfig
  floors: Floor[]
  vehicles: Vehicle[]
  waypoints: Waypoint[]
  tour: TourStop[]
  offers: Offer[]
  financePlans: FinancePlan[]
  services: ServiceItem[]
  staff: StaffMember[]
}
