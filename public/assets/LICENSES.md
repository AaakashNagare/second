# Third-party assets

Every asset below comes from [Poly Haven](https://polyhaven.com) and is released under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain). Attribution is
not legally required; it is recorded here because the authors deserve the credit.

Regenerate with `npm run assets`.

| Asset | Poly Haven ID | Type | Author(s) |
| --- | --- | --- | --- |
| Farm Field (Pure Sky) | `farm_field_puresky` | HDRI | Dimitrios Savva, Jarod Guest |
| Evening Road 01 (Pure Sky) | `evening_road_01_puresky` | HDRI | Jarod Guest, Sergej Majboroda |
| Brown Photostudio 02 | `brown_photostudio_02` | HDRI | Sergej Majboroda |
| Marble 01 | `marble_01` | Texture | Rob Tuytel |
| Dark Wood | `dark_wood` | Texture | Dario Barresi, Dimitrios Savva, Rico Cilliers |
| Beige Wall 001 | `beige_wall_001` | Texture | Dimitrios Savva, Rico Cilliers |

## Vehicle models

The vehicles in the showroom are generated procedurally at runtime by
`src/showroom/vehicles/procedural/` — no third-party car models are bundled.
Any vehicle can be swapped to a real GLB by setting `asset.kind = "glb"` on its
record in `src/data/showroom/vehicles.ts`; nothing else has to change.
