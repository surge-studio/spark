# SurgeMenu

Use [the component guide](https://spark.surge.studio/components/surge-menu) to try the triggers. The default is a nine-dot grid. Both the npm library and the editable registry item use [the same React component](surge-menu.tsx) and [DOM controller](surge-menu-controller.ts).

## Placement

- **Temploid and Free Game Assets** — The optional symbol and chevron can sit before the product logo. Leave the product logo as the home link. On Temploid, keep it in the lobby and out of active games.
- **Jellybeans and Spark** — Use the default grid before a separate project home link. Spark uses a filled Lucide `Zap` beside its name. A studio mark in the footer also suits a tools page.
- **EV Native** — Use a wordmark or “More from Surge” in the footer to keep the header focused on the car comparison.
- **Surge Studio** — Keep the full directory on the homepage. The shared project list can supply it as well as the menu.

## Directory and theme

**Play** opens Temploid. **Create** lists nine asset tools in two columns. **Discover** links to Free Game Assets, Spark and EV Native. The studio wordmark opens the studio homepage.

Spark and the three websites show subtitles. In [surge-menu-projects.ts](surge-menu-projects.ts), set `showSummary` to display a project’s description. Screen readers can access descriptions on all project links.

Use the arrow keys to move through the visible rows and columns. Home and End focus the first and last projects. Tab follows the section order and reaches the studio link. Press Enter to open a project or Escape to close the menu. On phones the studio link and close button stay above the list as you scroll.

The panel uses scoped styles and embedded Inter. It reads shadcn CSS colours such as `--popover`, `--popover-foreground`, `--accent` and `--border` from the document and falls back to neutral dark greys. Use `panelClassName` to apply a workspace’s theme class to the panel mounted under `document.body`. The trigger inherits its surrounding text colour.

## Link icons

Each project uses a monochrome Lucide icon. Set the `icon` field in [surge-menu-projects.ts](surge-menu-projects.ts) to a Lucide export name. The build includes the selected SVGs in the menu.

## Development

Edit [the project directory](surge-menu-projects.ts) to change names, descriptions, order and destinations. Give each entry a canonical HTTPS URL and exactly one group. The build combines the directory, styles, icons, font and [SurgeLogo](../surge-logo/surge-logo.tsx) into `surge-menu-artwork.ts`. Leave this generated file out of commits.

Run `pnpm registry:build` and `pnpm library:build` from the Spark root. Use `pnpm dev` and open `/components/surge-menu` for the local guide.

If you have the local site captures in `qa-artifacts/surge-switcher/`, run `node scripts/preview-surge-menu/build.mjs` after the library build. Open `qa-artifacts/surge-switcher/surge-menu.html` to compare the triggers over desktop and phone screenshots.

## React 19

```tsx
import { SurgeMenu } from '@surge-studio/spark/surge-menu';

const header = <SurgeMenu current="spark" />;
const reveal = <SurgeMenu trigger="symbol" current="temploid" />;
const dottedHeader = <SurgeMenu trigger="dots" current="assets" />;
const foldingHeader = <SurgeMenu trigger="fold" current="assets" />;
const footer = <SurgeMenu trigger="wordmark" current="ev" chevron={false} />;
```

Pass custom artwork as children. The component supplies the button.

```tsx
import { SurgeLogo } from '@surge-studio/spark/surge-logo';

<SurgeMenu current="assets" label="More from Surge">
  <SurgeLogo variant="symbol" />
</SurgeMenu>;
```

Use `render` with a native button or a component that forwards its ref to a button. Keep links and other interactive controls separate.

```tsx
<SurgeMenu current="ev" render={<button className="footer-brand" />}>
  More from Surge
</SurgeMenu>
```

## Plain TypeScript

```ts
import { createSurgeMenu } from '@surge-studio/spark/surge-menu-controller';

const button = document.querySelector<HTMLButtonElement>('#studio')!;
const menu = createSurgeMenu(button, { current: 'spark' });
```

The browser module has no runtime dependencies. An empty `<button id="studio"></button>` gets the preset artwork. A button with existing content keeps its children, styles and handlers. Style the button for its host. Use `menu.open()` and `menu.close()` for programmatic control. Call `menu.destroy()` on teardown to restore the original button.

## Shared behaviour

- **Grid** (`grid`, default) uses nine Lucide `Grip` dots. It stays still and never adds a chevron.
- **Reveal** (`symbol`) centres the original Surge symbol at rest. On hover or keyboard focus, the mark moves left to reveal a chevron. On touch screens the chevron stays visible.
- **Dots** (`dots`) keeps the original mark fixed and turns a small ellipsis beside it into a chevron on hover or focus.
- **Fold** (`fold`) folds the symbol into two upward chevrons. Closing the menu restores the original SVG.
- **Wordmark** (`wordmark`) displays the full studio name.

The motion respects the device’s reduced motion preference.

Inside a `<footer>` or `role="contentinfo"` container the logos stay still and chevron-free. For a custom footer or server-rendered logo, use `chevron={false}` in React or `chevron: false` in TypeScript. The grid always appears alone.

Set `label` to supply an accessible name. Positioning is automatic, with optional `align` values of `start`, `center` and `end`. Near the footer the panel opens upward. On phones it becomes a bottom sheet. Dismissing the menu returns focus to the trigger.

The menu matches the page’s exact hostname against the directory. Set `current` to a [project ID](surge-menu-projects.ts) to override the match or mark a project on a preview domain. Unrecognised hosts have no selection by default. The current project has a check mark. Selecting it closes the menu and restores focus without loading another page. Other destinations open in new tabs.
