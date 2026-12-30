# Spark

Spark is the shared React UI library for Surge Studio. Each component is built once for two installation paths. Use `@surge-studio/spark` for shared upgrades or the shadcn registry for editable source.

The [studio UI brief](docs/studio-ui.md) guides this first milestone. See the [control review](docs/studio-control-review.md) for the interaction studies behind the fields and the [follow-ups](docs/studio-ui-follow-ups.md) for product pilots and publishing.

## Try Spark

Use Node.js 24 and pnpm 10.20.0 from the repository’s `.nvmrc` and `packageManager` settings.

```sh
pnpm install
pnpm dev
```

Use the address printed by Next.js. The default is `http://127.0.0.1:4374`. Set `PORT` to choose another port. If the requested port is busy or reserved, Spark looks for a free port.

For a fresh cloud checkout, follow the [setup and preview instructions](AGENTS.md#cloud-setup). The editor runs with local sample data and requires no API keys.

- **`/components`** has a searchable sidebar and live previews. Open a component’s name for its props, examples and installation methods.
- **`/docs`** explains project setup, theming and the two installation paths.
- **`/editor`** opens the full material library. Pick a category, combine tags or search by name, category and `#tag`. Select a preset to start editing, or choose **Open editor** to load Verdigris. **Browse presets** expands the sidebar and keeps your filters, layout and edits intact. **Back to editor** returns to the current material. Use the bottom toolbar for preview shape, zoom, reset, focus and shortcuts.

To try a precision edit, select Cobalt, drag the Roughness label 67 pixels to the right to move from 17% to 84%, turn on Compare and move the divider. Click Undo once to return to 17%. Each preset has a separate in-memory history. Reloading starts a new session.

Drag the front of the model up or down to turn it in the same direction, or use the arrow keys while the preview has focus. Scroll or use the zoom buttons. Home resets the camera. Export a 1536 × 1536 transparent PNG of the object or a JSON snapshot of the current finish and view.

- **Numbers** — Drag the label horizontally by one pixel per step, or click it to type. Enter or leaving the input applies the value. Shift and an up or down arrow move ten steps. The demo opens with Filled sliders. Use **Slider style** beside the material name to switch to Standard or Compact. Try half-stop snapping in `/components/slider-field#filled`.
- **Colours** — Open the swatch to adjust saturation and brightness, choose a hue or expand the RGB controls. Tab between the three colour sliders to adjust them with the arrow keys. Both hex inputs accept three or six digits. In `/components/color-field`, try changing the base and the metallic flecks independently.

Escape cancels a drag or unfinished entry. Each changed drag commits once on release. Reset a property, use the curved arrow next to a section heading or choose **Reset all properties** to restore the entire finish. One Undo restores everything changed by that reset.

The inspector uses Vega’s default `h-9` for inputs, buttons and filled or compact sliders (36 px at the default font size). The desktop toolbar uses Vega’s small size (`h-8`, 32 px) for Open editor and Export. The thin Standard track keeps its own proportions. Each section chevron lines up with the field resets. A reset stays in place and is disabled while its value matches the preset.

## Editor workflows

The material editor now consumes Spark’s public controls. The renderer, preset data, undo history and export commands stay in the host. Two runnable guides show the integration in smaller pieces.

| Guide                                                                         | Try it                                                                                      |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [Preset Browser](apps/docs/components/previews/studio/preset-browser.tsx)     | Star a sky, search for `#warm`, then change the thumbnail size or switch to a list.         |
| [Viewport Toolbar](apps/docs/components/previews/studio/viewport-toolbar.tsx) | Rotate the artwork, resize the container and open the secondary grid control in fullscreen. |

The editor saves pane widths, collapsed sections, recent colours and favourite IDs under separate `spark.materials.*` keys. Committed values and undo history stay in memory. For a new tool, give each preference its own key, and pass a controlled value when the preference belongs to a project file.

Preset Browser is a `registry:block` with a `registry:ui` entry file. It installs PresetPicker and the controls for search, filters and sizing. Viewport Toolbar installs independently. The [consumer test](tests/consumers/verify.mjs) compiles the examples against both installation paths using its own CSS layout.

## Component coverage

The [Vega registry](https://ui.shadcn.com/r/styles/base-vega/registry.json) supplies 59 general-purpose components. Spark also offers four ready-to-use compositions for patterns in the [shadcn/ui guides](https://ui.shadcn.com/docs/components). Together they form the **63 primitives** at `/components?category=primitives`. The other 15 entries cover creative controls, Surge Studio navigation, effects and utilities.

- **Form** uses Base UI validation. **DatePicker** pairs Calendar with Popover. **DataTable** uses TanStack Table v8 and includes keyboard-accessible sorting. **Typography** supplies semantic text styles.
- **Command** uses Base UI Autocomplete for keyboard navigation and selection. It supports the familiar Command parts, filtering and item callbacks. Use the documented props when porting a custom `cmdk` integration.
- **Toast** is the [current Base UI notification control](https://ui.shadcn.com/docs/components/base/toast). There is no separate Sonner wrapper. AI Elements and the conversation-specific Bubble, Message, Message Scroller and Trace are out of scope.

Use `pnpm registry:compare` to check for new component names against the live Vega catalogue. Routine builds check the supported list offline. When adding a primitive, include a working [example](apps/docs/components/previews/foundation). The guide uses that file for both the rendered preview and copyable code. The consumer tests compile both import styles.

## Installation

Both paths use React 19, Base UI, shadcn/ui’s Vega style and Tailwind CSS v4. In an app without a shadcn setup, run `pnpm dlx shadcn@latest init --base base --preset vega`. The CLI writes `"style": "base-vega"` to `components.json`. SliderField and ColorField share their field helpers and leave a host’s `slider.tsx` and `popover.tsx` in place.

### Shared npm package

The package and registry share the same component source. For components marked as unreleased, use `pnpm library:pack` to try the workspace package from `qa-artifacts/` or install its local registry item.

```sh
npm install @surge-studio/spark@1
```

Include the package stylesheet after the Tailwind import. It registers the package with Tailwind’s source scanner. The host supplies its own theme.

```css
@import 'tailwindcss';
@import '@surge-studio/spark/tailwind.css';
```

```tsx
import { ColorField, PresetPicker, SliderField } from '@surge-studio/spark';
```

Spark re-exports the shadcn/ui components it ships, including Button, Input, Slider and Dialog. Import them alongside the editor controls from `@surge-studio/spark` or use subpaths such as `@surge-studio/spark/button` and `@surge-studio/spark/slider-field`.

### Editable shadcn registry item

Choose an individual item from the Spark registry in your shadcn project.

```sh
pnpm dlx shadcn@latest add https://spark.surge.studio/r/slider-field.json
pnpm dlx shadcn@latest add https://spark.surge.studio/r/color-field.json
pnpm dlx shadcn@latest add https://spark.surge.studio/r/preset-picker.json
```

```tsx
import { ColorField } from '@/components/ui/color-field';
import { PresetPicker } from '@/components/ui/preset-picker';
import { SliderField } from '@/components/ui/slider-field';
```

Each command works on its own. ColorField includes SliderField for its RGB controls. The CLI uses the aliases in the receiving project’s `components.json`. Review any overwrite prompt for a shared dependency you have customised.

To test a local change, start Spark and use its local registry URL. The command in each component guide follows the current origin and supports npm, pnpm, Yarn and Bun.

```sh
pnpm dlx shadcn@latest add http://127.0.0.1:4374/r/slider-field.json
```

The original endpoints remain at `/r/surge-logo.json`, `/r/pixel-loader.json` and `/r/flow-background.json`. The index is `/r/registry.json`. For a file-based install, run `pnpm registry:build` in Spark and give the CLI the absolute path to an item in `packages/registry/public/r`.

### Theme switcher

If your Vite or React app already owns its theme preference, pass `value` and `onValueChange`. The host sets the theme class and handles storage. The switcher accepts light, dark and system, with optional `resolvedTheme` and `enableSystem` props.

```tsx
<ThemeSwitcher value={preference} onValueChange={setPreference} />
```

For automatic storage and root classes, wrap the app once in ThemeProvider. If you already use a class-based `next-themes` provider, keep it and add just the switcher.

```tsx
import { ThemeProvider, ThemeSwitcher } from '@surge-studio/spark';

export function Appearance() {
  return (
    <ThemeProvider storageKey="my-tool-theme" defaultTheme="system">
      <ThemeSwitcher />
      <ThemeSwitcher variant="toggle" />
    </ThemeProvider>
  );
}
```

The segmented control offers Light, System and Dark. System follows changes to the device setting. The compact button switches between explicit light and dark preferences. Spark’s provider defaults to dark and saves the choice under `spark-theme`. With server rendering, put `suppressHydrationWarning` on `<html>`. Use the shadcn class-based dark variant in your Tailwind CSS.

```css
@custom-variant dark (&:where(.dark, .dark *));
```

For editable source, install `theme-switcher.json`. It includes the provider. Import from `@/components/theme-switcher` and `@/components/theme-provider` with the default shadcn aliases.

### Colour overrides

Both installs use the host’s shadcn/ui variables. The Spark site uses Tailwind v4’s Neutral scale for surfaces, text and borders. The controls use Base UI primitives where they need accessible interaction behaviour. Spark supplies no global palette in the package stylesheet.

Set colours in `:root` and `.dark` for the whole application. For a single workspace, put classes such as `my-tool dark` on the container and add a scoped rule after your shadcn theme. Use complete CSS colours with Tailwind v4’s inline theme mappings.

```css
.my-tool.dark {
  --primary: #83dfcf;
  --primary-foreground: #0c2622;
  --ring: var(--primary);
}
```

The example changes active controls and focus rings. Set `--background`, `--card`, `--popover`, `--border`, `--muted` and their foreground colours for surfaces and text. The demo’s `--studio-viewport` sets the neutral base for the material backdrop and thumbnails independently of the model.

Panels mounted under `document.body` inherit the document theme. To match a scoped workspace, use `className="my-tool dark"` on the menu or dialog content, `popoverClassName` on ColorField and `panelClassName` on SurgeMenu. The live example at `/docs#theming` previews a colour and generates CSS.

### Project switcher and logo

[The site and editor header](apps/docs/components/navigation/spark-brand.tsx) pairs two independent controls. `<SurgeMenu current="spark" />` opens the project directory from a nine-dot grid. The adjacent home link carries Spark’s filled Lucide `Zap` and name. The host owns its home URL, icon and title.

SurgeMenu matches the page’s exact hostname against the [directory](packages/registry/registry/default/surge-menu/surge-menu-projects.ts). Pass `current` to override that match, including on localhost, preview URLs and custom domains. Choosing the current project returns to the open edit. Other destinations open in new tabs.

The original animated studio symbol remains available with `trigger="symbol"` or `trigger="fold"`. The `dots` option is the studio symbol with an ellipsis. The standard trigger is the dot grid.

### Selecting and opening presets

The [material library](apps/docs/components/editor/library.tsx) uses PresetBrowser to keep one search, layout and selection across both views. Each option has a stable `value`, a `label`, a `preview` and an optional `description`. Supply `category`, `tags` and `keywords` to make those terms searchable.

```tsx
const [state, setState] = useState(initialPresetBrowserState);

<PresetBrowser
  options={presets}
  value={current}
  variant={browsing ? 'full' : 'sidebar'}
  state={state}
  onStateChange={setState}
  storageKey="my-tool.favorites"
  {...(browsing ? { onActivate: openPreset } : { onValueChange: setCurrent })}
/>;
```

For a small set of options or an existing filter interface, use PresetPicker directly.

```tsx
// Full browser. Users can tab through options and open one with Enter or Space.
<PresetPicker label="Presets" options={results} value={current} onActivate={openPreset} />

// Sidebar. Arrow keys change the current preset within the radio group.
<PresetPicker label="Presets" options={results} value={current} onValueChange={setCurrent} layout="list" />
```

Both modes support grid and list. The host supplies its own categories, tags and preview renderer. The [consumer example](tests/consumers/fixture/main.tsx) shows both views connected to the same state.

### Preview and commit

Use the import for your chosen installation path. Update the live value on every step. Use the commit callback to add a single undo entry or rebuild expensive geometry.

```tsx
'use client';

import { useState } from 'react';
import { SliderField } from '@surge-studio/spark';

export function Rotation({ save }: { save: (degrees: number) => void }) {
  const [degrees, setDegrees] = useState(45);
  return (
    <SliderField
      label="Rotation"
      unit="°"
      min={-180}
      max={180}
      step={0.5}
      value={degrees}
      resetValue={45}
      onValueChange={setDegrees}
      onValueCommit={save}
    />
  );
}
```

SliderField supports four layouts with the same range and event contract.

| Layout              | When to use it                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `stacked` (default) | A property needs a number input and the full width of the track.                         |
| `inline`            | A short label, track and number input fit on one line, as in RGB channels.               |
| `filled`            | A prominent setting benefits from a larger target and an editable readout above the bar. |
| `compact`           | A dense inspector needs the label and value inside one bar. The range is the sole input. |

Use `ticks` for visible stops. For example, `min={-2} max={2} step={0.5} ticks` marks half stops. The step determines the legal values in every layout. Use `scrub={false}` to disable dragging on external labels.

ColorField uses the same change and commit callbacks with uppercase six-digit hex values. A cancelled drag sends the starting value back to the live preview and skips the commit. The host owns undo history.

## Development

| Command               | Result                                                                                                                                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm registry:build` | Prepare SurgeMenu, generate and verify the shadcn files and sync them to the docs app.                                                                                                               |
| `pnpm registry:check` | Compare generated content, paths and metadata with the source.                                                                                                                                       |
| `pnpm library:build`  | Compile the same public files to ESM and TypeScript declarations.                                                                                                                                    |
| `pnpm library:pack`   | Create the npm release tarball under `qa-artifacts/` with workspace references resolved.                                                                                                             |
| `pnpm build`          | Produce the registry, package and production Next.js site.                                                                                                                                           |
| `pnpm check`          | Run formatting, linting, type checks, registry tests and the production build.                                                                                                                       |
| `pnpm test:e2e`       | After a build, run Chromium interaction tests and axe checks on the site and editor.                                                                                                                 |
| `pnpm test:consumers` | Check the npm package and the Base UI Vega registry install in temporary projects. Compare types, behaviour and light and dark screenshots. Bundle items in isolation and type-check each catalogue. |

Run `pnpm run ci` for the repository checks, production browser tests and clean installs. The standard type check includes the browser tests.

Install Chromium with `pnpm exec playwright install chromium` if needed. Browser tests request port 4173 by default and fall back to a free port. Set `PLAYWRIGHT_PORT` to pick another port or `PLAYWRIGHT_BASE_URL` to use a specific running site. The consumer checks need access to npm for dependencies. Use `KEEP_CONSUMERS=1` to retain the temporary projects for inspection.

## Release checks

Run `pnpm verify:release` from a clean commit with Chromium installed. It builds the site and registry, checks the editor and tests the same controls in clean npm and shadcn apps. The tested tarball and its commit and integrity record go into `qa-artifacts/package/`. Run `node scripts/release.mjs check` to validate them again.

1. Run `pnpm changeset` for a change that affects library users. Choose `@surge-studio/spark`, select a bump and describe the change. Commit the note with the code.
2. After the change reaches `main`, [Verify Spark](https://github.com/surge-studio/spark/actions/workflows/verify-release.yml) runs the checks and updates the draft **Release Spark** pull request. Changesets updates the library version and [changelog](packages/ui/CHANGELOG.md). Private workspaces keep their own versions.
3. Merge **Release Spark** to publish. GitHub Actions verifies the merged commit, sends its tested archive to npm and compares the public download with the archive. Site-only changes leave the npm version alone.

[Vercel](https://vercel.com/surge-studio/spark) builds `apps/docs` on Node 24 with the full workspace. The guides use the version from `packages/ui/package.json`. Production waits up to 20 minutes for npm to serve that version before the site and registry go live. Previews can show unreleased code. Check the [editor](https://spark.surge.studio/editor), install command and a [registry item](https://spark.surge.studio/r/surge-menu.json) after publishing.

To retry, run **Verify Spark** on `main` with **Publish the verified tarball to npm** selected. An existing version must match the verified archive. Fix a released package with a new changeset. If Vercel timed out, redeploy the same commit after npm succeeds.

The npm [trusted publisher](https://docs.npmjs.com/trusted-publishers/) uses owner `surge-studio`, repository `spark`, workflow `verify-release.yml`, direct publishing and no environment name. Only the publishing job has permission to request an identity token. The repository allows Actions to create release pull requests.

## One component source

- [The registry manifest](packages/registry/registry.json) defines the public components, dependencies, file lists and original URLs. Author React source under [the registry](packages/registry/registry/default). Each item includes the local files needed by that item. Editable installs use the project's `cn` utility.
- [SurgeMenu](packages/registry/registry/default/surge-menu) lives beside [SurgeLogo](packages/registry/registry/default/surge-logo). Both installation paths use the same React component, DOM controller and [project directory](packages/registry/registry/default/surge-menu/surge-menu-projects.ts). The [preparation script](packages/registry/scripts/prepare-menu.mjs) generates only the embedded artwork, including styles, icons and font data.
- [The library builder](packages/ui/scripts/build.mjs) reads the manifest, deduplicates shared files, resolves the utility alias, emits ESM imports and compiles declarations. Its output contains the public components and supporting files. The editor’s material data, renderer, history and export logic live in [the docs app](apps/docs/components/editor).
- [Component metadata](packages/content/src/components.ts) and [live examples](apps/docs/components/previews) drive the guides and catalogue. The site uses the same components through workspace exports during development.

To add a component, register its files and runtime dependencies with the same version ranges in both distributions, expose its source in `packages/registry/package.json` and its JS and type subpath in `packages/ui/package.json`. Add the guide, category and preview. Run all three verification commands before release.

The shadcn/ui primitives use the Base UI Vega style from [Spark’s configuration](apps/docs/components.json).

## Licence

Spark’s own code is available under the [MIT licence](LICENSE) © 2026 Surge Studio. The npm package includes `LICENSE` at its root. Each registry install adds the same notice as `spark.LICENSE.txt` in your components directory.

Keep the applicable third-party notices with the code and assets you redistribute. Spark includes the [shadcn/ui notice](packages/registry/registry/default/ui/shadcn.LICENSE.txt), the [Flow Background shader licence](packages/registry/registry/default/flow-background/flow-background.LICENSE.txt) and the [Lucide](packages/registry/registry/default/surge-menu/art/LICENSE-Lucide.txt) and [Inter](packages/registry/registry/default/surge-menu/art/OFL-Inter.txt) notices in SurgeMenu.
