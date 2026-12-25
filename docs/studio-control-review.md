# Spark field interactions

23 December 2026 · Material editor review

The [material editor](../apps/docs/components/editor), npm package and shadcn registry now use the same two revised controls. The first release included these fields among its 24 items. See [component coverage](../README.md#component-coverage) for the expanded catalogue. Spark uses **Base UI and shadcn/ui’s Vega style** throughout. The controls inherit their host’s Tailwind v4 colour variables. Spark uses the Neutral scale as its default.

1. **Drag a label to adjust a value.** Start with Roughness and Rotation in [SliderField](../packages/registry/registry/default/ui/slider-field.tsx). A click focuses the number. A horizontal drag moves one step per pixel within the field’s limits, with one undo entry on release. A cancelled gesture restores the starting value. Vertical swipes still scroll on phones. The inline layout is optional.
2. **Pick a colour visually.** A saturation and brightness area with a hue strip sits inside [ColorField](../packages/registry/registry/default/ui/color-field.tsx). The popover and phone sheet share hex entry, preset swatches and inline RGB fields. Reset stays beside the label. Colours remain opaque until a material actually needs transparency.

## One foundation

Start a shadcn project with `pnpm dlx shadcn@latest init --base base --preset vega`. In a clean Vite project this produces `"style": "base-vega"`, Neutral and Lucide. The [docs configuration](../apps/docs/components.json) and [clean consumer](../tests/consumers/fixture/components.json) use those settings. The [shared sources](../packages/registry/registry/default/ui) supply both the npm package and individual registry items.

The [Vega style](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create) supplies spacing, typography and states. Use its regular `h-9` (2.25rem, normally 36 px) for property inputs, filled and compact bars, and `size-9` for reset buttons. The bars and resets extend their hit areas to 44 px on coarse pointers at the default scale. Buttons transition between visual states and resize immediately with the fields when a host changes its root font size. Use the smaller variants for secondary toolbar actions. Keep the editor’s palette and rendering outside the library.

### Why keep a specialised drag handler?

The stock Base UI [Number Field](https://base-ui.com/react/components/number-field) and Spark’s label both moved 38% to 74% on a 36 px drag, with one commit on release. Two behaviours mattered for a touch editor. In a Chromium trial with Base UI 1.10.0, cancelling a touch left the preview at 74%. A vertical swipe with 3 px of sideways drift adjusted the value to 41%. Spark’s [gesture handler](../packages/registry/registry/default/ui/field-drag.ts) restores 38% on cancellation and lets the inspector scroll on a vertical swipe.

SliderField uses Base UI Slider for the track and keyboard interaction. ColorField uses Base UI Popover and Dialog, with native range inputs for the spectrum. Both fields use the same release and cancellation rules. Neither registry item installs a generic slider or popover file. The [consumer suite](../tests/consumers/verify.mjs) exercises the two installation paths against the same field contracts.

### Which slider layout fits?

The material editor starts with Filled sliders. The shared SliderField defaults to `stacked` (Standard). Open **Slider style** in the inspector to compare layouts on the same finish. Compact fits all six properties in the desktop inspector at 1440 × 900. It leaves more of a phone screen for the preview. Filled gives a prominent parameter a larger track and keeps a number above it for exact entry. Use inline rows when related values such as RGB channels need individual text inputs.

Keep the trailing column in place during edits. For a field with a preset, show a disabled reset at the preset and enable it after a change. Align it with the number box in Standard, the bar in Filled and Compact, and the hex box for colours. The section chevron sits directly above these controls. Place extra header controls in `actions` so they work independently of the disclosure trigger.

The [slider examples](../apps/docs/components/previews/controls.tsx) show Exposure in half stops. The editor retains its finer 0.1 EV increment when switching layouts. Tick marks follow the range and its step, so edits by pointer, keyboard and direct entry land on the same values. Switching layouts preserves history and does not change the material.

## Editor checks

In Chromium, a 36 px horizontal drag on Roughness moved 38% to 74% with nine live updates. One undo restored 38%. A cancelled touch drag returned to 38% with zero commits. A click still focused the number. A vertical swipe on the label scrolled the inspector without changing the material.

The colour trial used a popover on desktop and a bottom sheet on a phone so the material stayed visible. A drag in the area and a drag on the hue strip each created one undo step. Hex, swatches and keyboard adjustments worked, and opening the picker preserved grey, black and white. The trial ran at 1344 × 830, 390 × 844 and 320 × 568 with desktop and emulated touch input.

The spectrum captures the starting colour so a cancelled touch restores the previous value without creating an undo step. A drag to neutral grey (`#969696`) and back retained the chosen 173° hue.

The [browser checks](../tests/e2e/fields.spec.ts) exercise the shared implementation, including switching materials mid-drag, cancelling typed edits and restoring the exact previous colour. The [conversion tests](../packages/registry/scripts/color-space.test.mjs) cover lossless hex round trips and retaining hue through grey and black. A separate sweep of all 16,777,216 opaque sRGB colours converted each hex value to HSB and back with zero byte changes. Physical touch devices and screen readers still need a review before a product pilot.

## What the comparisons showed

| Task                  | Observed in the test app                                                                                                                                                                                                                                                                                                                                                        | Decision                                                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fine adjustments      | Dragging the label on [coss ui Number Field](https://coss.com/ui/docs/components/number-field) by 14 px took 37° to 51°. It emitted seven changes and one final event.                                                                                                                                                                                                          | Borrow the [Base UI scrub interaction](https://base-ui.com/react/components/number-field). Keep one numeric API in Spark.                                              |
| Colour fidelity       | Spark and [Dice UI Color Picker](https://diceui.com/docs/components/radix/color-picker) displayed all 12 controlled hex values. [Kibo UI Color Picker](https://www.kibo-ui.com/components/color-picker) displayed all 12 fresh defaults, but matched 0 of 12 controlled hex values and 0 of 12 controlled RGB arrays. Verdigris `#38968B` displayed as `#FFFFFF` in that setup. | Keep Spark’s controlled value. An external value change is how presets and undo restore the UI. Recheck Kibo if its colour conversion changes.                         |
| Visual colour editing | A [React Aria ColorArea](https://react-aria.adobe.com/ColorArea) exposed two keyboard sliders. Arrow Right took saturation from 80 to 81. A drag fired ten updates and one end event.                                                                                                                                                                                           | Use this behaviour as the reference for precision and undo. Measure the cost of the area and [hue slider](https://react-aria.adobe.com/ColorSlider) together.          |
| Rotation              | Spark’s slider and [Dice UI Angle Slider](https://diceui.com/docs/components/radix/angle-slider) both gave one commit per drag over −180° to 180°. Up from zero produced +1° in Spark and −1° in the tested dial. Page Up gave +10° and −10°.                                                                                                                                   | Keep the linear control for now. Try a dial for compass bearings in Skies if it helps people aim light or wind. Check wrapping and keyboard direction first.           |
| Before and after      | Spark and [Dice UI Compare Slider](https://diceui.com/docs/components/radix/compare-slider) moved from 50 to 51 on Right and reached both ends with Home and End. In [Kibo UI Comparison](https://www.kibo-ui.com/components/comparison) drag mode, the focused handle stayed at 50 through the same keys.                                                                      | Keep [PreviewCompare](../packages/registry/registry/default/ui/preview-compare.tsx). The editor needs keyboard control and a canvas that stays available for orbiting. |

### How to repeat the checks

These comparisons informed the design before the switch to Vega. They are separate research trials. The tested controls came from the upstream registries in a disposable React 19 and Tailwind CSS v4 app.

- Use [Spark’s 12 material colours](../apps/docs/components/editor/materials.ts). Compare the displayed hex after rendering each controlled `value`, ignoring case. For [Kibo’s registry item](https://www.kibo-ui.com/r/color-picker.json), include `ColorPickerFormat`, try both hex and numeric RGB, then mount a fresh instance per `defaultValue`. The tested controlled path assigns RGB channel values to hue, saturation and lightness.
- Start both comparison handles at 50% in drag mode. Read `aria-valuenow` after Right, Left, Up, Down, Page Up, Home and End. Use the same sequence for rotation starting at zero with step 1°. For drag tests, count changes during movement and final events before and after release.
- Compare compressed output for selected exports with React and React DOM external. Check the target app’s bundle before adding a dependency.

## Where a new component could earn its place

Look for a concrete editing task in a second tool, try the smallest working version in Spark, then verify both install paths. A useful one-off composition can stay in a product.

- **Humans, Weapons and Skies** already have rotation or direction controls. Start with one SliderField and let each host choose its range and units. Buildings can use the same entry and reset behaviour for dimensions.
- **Textures** has a layer stack. Try keyboard reordering and undo there when a second tool needs it. [Kibo UI Tree](https://www.kibo-ui.com/components/tree) is worth revisiting for nested objects if a flat list becomes limiting.
- **Desktop layout** could use adjustable panels if editors need more room for their previews. Revisit file selection when several tools share a workflow. Keep file parsing, rendering, scene models and undo history with each host.
