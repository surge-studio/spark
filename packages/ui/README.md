# @surge-studio/spark

React components for Surge Studio’s creative tools. Use [Spark](https://spark.surge.studio) with React 19, Tailwind CSS v4 and a shadcn/ui theme. The [material editor](https://spark.surge.studio/editor) shows the controls working together.

```sh
npm install @surge-studio/spark@1
```

Include Spark’s sources in your existing shadcn theme.

```css
@import 'tailwindcss';
@import '@surge-studio/spark/tailwind.css';
```

```tsx
'use client';

import { ColorField, SliderField } from '@surge-studio/spark';

export function Surface() {
  return (
    <div className="grid gap-3">
      <ColorField
        label="Base color"
        defaultValue="#38968B"
        palette={['#38968B', '#B16C45', '#355CCC']}
      />
      <SliderField label="Roughness" unit="%" defaultValue={38} />
    </div>
  );
}
```

Use `value` with `onValueChange` to control a live preview. `onValueCommit` receives the final number or six-digit hex string once per changed gesture. Escape cancels a drag or an unfinished entry. `resetValue` sets the preset independently of the current value. It defaults to `defaultValue`. Omit both props for a field without a reset.

InspectorSection aligns its chevron with the reset column on ColorField and SliderField. Put extra controls in `actions` to keep them separate from the disclosure button. The number box, hex box, filled bar and compact bar use the same `h-9` as a regular Vega button or input.

- In SliderField, drag a label sideways to adjust by one step per pixel or click it to type. Use `layout="inline"` to keep the number input on one row or `scrub={false}` to disable label dragging.
- Choose `layout="filled"` for a wide bar and editable readout. Add `ticks` to mark intervals defined by `step`. Choose `layout="compact"` to put the label and value inside the bar with a single range input.
- In ColorField, open the swatch to edit saturation, brightness, hue or RGB channels. The picker uses a popover on desktop and a sheet on phones. The field and picker accept three or six hex digits with an optional `#`. Colours are opaque sRGB.

## Editor controls

Keep your own panel layout and renderer. The [material editor](https://spark.surge.studio/editor) shows how to combine these controls in a workspace.

- [Preset Browser](https://spark.surge.studio/components/preset-browser) adds search, categories, tags, favourites, grid/list switching and thumbnail size to PresetPicker. Use `onActivate` for a launcher or `onValueChange` for sidebar selection. Share `state` and `onStateChange` between views. Initialise controlled state from `initialPresetBrowserState`.
- [Viewport Toolbar](https://spark.surge.studio/components/viewport-toolbar) groups controls with `ViewportToolbarGroup`. Pass `fullscreenTarget` a ref to an ancestor containing the stage and toolbar. Spark overlays in the toolbar follow it. Elsewhere, pass `portalContainer={stageRef}` to popup content or ColorField to keep overlays inside the same target.
- Use `modified` and `onReset` on InspectorSection to restore related values in one history entry. Use `enabled` with `onEnabledChange` to bypass a section while retaining settings. A unique `storageKey` remembers whether it is open.
- For a signed slider, set `bipolar`, `min`, `max`, `minLabel` and `maxLabel`. The `precision` prop formats the display. Use `snapPoints` and `snapThreshold` for pointer snapping in value units. Use `defaultLocked={false}` for a user-controlled lock, or control `locked` with `onLockedChange`. Pass additional buttons as `actions`.
- Wrap ColorField instances in `ColorPaletteProvider` to share `palette`, `recentLimit` and an optional `storageKey`. Set `layout="compact"` for a swatch. Pass `eyeDropper` for native sampling when available, or supply an async canvas sampler accepting an AbortSignal and returning a hex colour or null.

## Components

The package root exports the general-purpose shadcn/ui Base UI Vega components alongside Spark’s editor controls. Use either the root or individual subpaths for the same components and types.

```tsx
import { Checkbox, Select, SliderField } from '@surge-studio/spark';
import { DatePicker } from '@surge-studio/spark/date-picker';
```

[Browse the primitives](https://spark.surge.studio/components?category=primitives) for copyable examples. Form uses Base UI validation, DatePicker combines Calendar and Popover, DataTable provides sortable TanStack Table v8 columns, and Typography provides semantic text styles. Command uses Base UI Autocomplete and supports the Command group, item, input and list parts. Use Toast for notifications.

## Theme and editable source

Import ThemeProvider and ThemeSwitcher from `@surge-studio/spark`. Wrap the app once in `<ThemeProvider>` or keep your class-based `next-themes` provider. Use `<ThemeSwitcher />` for Light, System and Dark, or `<ThemeSwitcher variant="toggle" />` for a single dark mode button. The Spark provider defaults to dark and stores the preference under `spark-theme`. Set `defaultTheme="system"` to follow the device initially. With server rendering, add `suppressHydrationWarning` to `<html>`.

In Vite or any app with its own store, render `<ThemeSwitcher value={preference} onValueChange={setPreference} />` without a provider. The host applies the root class and saves the preference. Use `enableSystem={false}` to limit the choices to light and dark, or pass `resolvedTheme` when the host resolves system appearance itself. The installation includes `next-themes` for provider mode.

Spark uses Base UI with shadcn/ui’s Vega style. For a new project, run `pnpm dlx shadcn@latest init --base base --preset vega`. Use [the component guides](https://spark.surge.studio/components) for props and examples. To install just one component as editable source from the same registry, run the command from its guide.

```sh
npx shadcn@latest add https://spark.surge.studio/r/slider-field.json
```

Spark’s Tailwind import registers its sources without changing your palette. Use the same shadcn CSS variables as your app. For example, set `--primary`, `--primary-foreground` and `--ring` in `:root`, `.dark` or on a workspace class. Give floating panels the same class using `className` on the content, `popoverClassName` on ColorField or `panelClassName` on SurgeMenu.

Use `<SurgeMenu />` for a 24 px dot grid in a 40 × 40 px button. Browse Play, Create and Discover with the arrow keys or Tab. Place the project’s home link beside it. SurgeMenu recognises the current project by its exact hostname. Pass a project ID such as `current="weapons"` to override the match or support a preview URL. Choosing the current project keeps the open edit. Other links open in new tabs.

Pass your own logo or text as children to replace the grid. SurgeMenu supplies the button. Keep links and other controls outside it.

```tsx
import { SurgeLogo, SurgeMenu } from '@surge-studio/spark';

<SurgeMenu label="Surge projects">
  <SurgeLogo variant="symbol" className="w-5" />
</SurgeMenu>;
```

For a DOM button, leave it empty for the grid or keep your own content inside. Import `createSurgeMenu` from `@surge-studio/spark/surge-menu-controller` and call `destroy()` on the returned controller during teardown. This subpath has no React runtime imports.

## Licence

Spark’s own code is available under the [MIT licence](https://github.com/surge-studio/spark/blob/main/LICENSE) © 2026 Surge Studio. The package includes `LICENSE` at its root. Registry installs place `spark.LICENSE.txt` in your components directory.

The package includes the shadcn/ui and Flow Background notices under `dist`. The generated SurgeMenu artwork retains its font and icon notices.
