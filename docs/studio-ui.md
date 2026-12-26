# Spark studio UI

Build Spark into the shared React UI for Surge Studio’s creative tools. Someone who knows Weapons should feel at home in Buildings, Textures or Skies. Each team should be able to pick up a polished control without solving the same interaction again.

## First milestone — a working editor

Build a self-contained mock editor in [Spark’s docs app](../apps/docs) and link it from the site. Make it a full demo and the place to refine the UI before changing any product. Keep this phase inside Spark.

Give the demo one complete creative task. For example, choose a material from thumbnails, adjust its finish in a compact inspector, compare the live preview with the original and undo the edit. Use local sample data. Keep the preview central and the tools usable when the window narrows. Every visible control should do something useful.

Start with one excellent slider field. Let people drag, type an exact value, adjust with the keyboard and reset to the preset. Keep the value, unit, limits and step in sync. A drag should update the preview continuously and create one undo step. Expose the final change separately so an app can defer expensive work. Reuse the field for a second property with different units.

## What belongs in Spark

- Stay close to [the existing shadcn/ui setup](../apps/docs/components.json). Review [the current controls](../apps/docs/components/ui) first. Preserve familiar APIs, keyboard behaviour, labels and focus states.
- Create a family resemblance through shared typography, spacing, density, colour tokens and interaction states. Use thumbnails or swatches when appearance drives a choice. Leave room for each studio’s identity.
- Each tool chooses its own panels, placement, responsive behaviour and layout preferences. Compose Spark controls inside those panels. The material editor shows one possible arrangement.
- Let the demo guide which patterns to extract next. Keep product logic, sample data, undo history and rendering in the app. Games and generators should stay usable without React or Spark.

## One source, two ways to install

Author each public Spark component once. Offer it through both `@surge-studio/spark` for shared upgrades and an individual shadcn registry install for editable local source. Each project can choose either path. Preserve [existing registry items](../packages/registry/registry.json) and URLs.

Prove the first control locally in two clean consumer apps. Install a packed npm tarball in one and the generated registry item in the other. Verify matching types, styling and behaviour without imports from the Spark workspace. Keep the demo out of both outputs. Publishing is a separate decision.

## First review

Show desktop and narrow views, demonstrate a complete edit and undo, and share both install examples. Run [the repository checks](../README.md#development) and cover the main interaction in a browser test. Call out any gaps before proposing the first product integration.
