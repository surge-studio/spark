# SurgeMenu

[Open the interactive preview](../../qa-artifacts/surge-switcher/surge-menu.html) directly in a browser. It starts with the nine-dot grid on Temploid. Click the grid or press Enter to open the menu. Choose Reveal to try the original Surge symbol and chevron.

The bottom bar switches between six sites, seven trigger examples and desktop or phone sizes. The menu stays open or closed as you switch sites or screen sizes. Selecting a project with a captured scene switches the preview in place. Other destinations open in new tabs.

## Placement

- **Temploid and Free Game Assets** — The optional symbol and chevron can sit before the product logo. Leave the product logo as the home link. On Temploid, keep it in the lobby and out of active games.
- **Jellybeans and Spark** — Use the default grid before a separate project home link. Spark uses a filled Lucide `Zap` beside its name. A studio mark in the footer also suits a tools page.
- **EV Native** — Use a wordmark or “More from Surge” in the footer so the header stays focused on vehicles.
- **Surge Studio** — Keep the full directory on the homepage. The shared project list can supply it as well as the menu.

## Directory and theme

The **3D assets** group pairs 12 tools in two columns. **Interface** contains HUD and Spark. **More from Surge** links to Free Game Assets, Temploid and EV Native. The studio wordmark opens the studio homepage.

Only Spark and the three websites show subtitles. In [projects.ts](projects.ts), set `showSummary` to display a project’s description. All descriptions remain searchable and available to screen readers on links. The terms “environment” and “models” still find their respective tools.

Search matches the start of words in names, descriptions, group headings and optional keywords. For example, “3D characters” finds Humans and Jellybeans. Press Enter to open the first match or use the up and down arrow keys to focus a result first. Escape clears a search, then closes the menu. On touch devices, tap the search field to bring up the keyboard.

The panel uses scoped styles and embedded Inter. It reads shadcn CSS colours such as `--popover`, `--popover-foreground`, `--accent` and `--border` from the document and falls back to neutral dark greys. Use `panelClassName` to apply a workspace’s theme class to the panel mounted under `document.body`. The trigger inherits its surrounding text colour.

## Link icons

Each project uses a monochrome Lucide icon. Set the `icon` field in [projects.ts](projects.ts) to a Lucide export name. The build includes the selected SVGs in the menu.

## Local build

From the Spark root, use Node 24 and the existing workspace dependencies.

```sh
node experiments/surge-projects/build.mjs --preview
npm pack ./qa-artifacts/surge-switcher/menu --pack-destination ./qa-artifacts/surge-switcher --ignore-scripts
```

Omit `--preview` to build just the library. The optional preview uses the screenshots already in the local `qa-artifacts/surge-switcher/` folder. The build emits a private ESM package with TypeScript declarations into `qa-artifacts/surge-switcher/menu/`. The pack command creates a local `surge-menu-0.0.0-local.tgz` you can install by path in a test project. No server, registry entry or host site change is required to view the preview.

## React 19

```tsx
import { SurgeMenu } from 'surge-menu/react';

const header = <SurgeMenu current="spark" />;
const reveal = <SurgeMenu trigger="symbol" current="temploid" />;
const dottedHeader = <SurgeMenu trigger="dots" current="assets" />;
const foldingHeader = <SurgeMenu trigger="fold" current="assets" />;
const footer = <SurgeMenu trigger="wordmark" current="ev" chevron={false} />;
```

Pass custom artwork as children. The component supplies the button.

```tsx
<SurgeMenu current="assets" label="More from Surge">
  <SurgeLogo variant="symbol" />
</SurgeMenu>
```

Use `render` with a native button or a component that forwards its ref to a button. Keep links and other interactive controls separate.

```tsx
<SurgeMenu current="ev" render={<button className="footer-brand" />}>
  More from Surge
</SurgeMenu>
```

## Plain TypeScript

```ts
import { createSurgeMenu } from 'surge-menu';

const button = document.querySelector<HTMLButtonElement>('#studio')!;
const menu = createSurgeMenu(button, { current: 'spark' });
```

The browser module has no runtime dependencies. An empty `<button id="studio"></button>` gets the preset artwork. A button with existing content keeps its children, styles and handlers. Style the button for its host. Use `menu.open()` and `menu.close()` for programmatic control. Call `menu.destroy()` on teardown to restore the original button.

## Shared behaviour

Both entry points use [the same controller](surge-menu.ts). [Compare the two new header triggers](../../qa-artifacts/surge-switcher/surge-triggers.gif).

- **Grid** (`grid`, default) uses nine Lucide `Grip` dots. It stays still and never adds a chevron.
- **Reveal** (`symbol`) centres the original Surge symbol at rest. On hover or keyboard focus, the mark moves left to reveal a chevron. On touch screens the chevron stays visible.
- **Dots** (`dots`) keeps the original mark fixed and turns a small ellipsis beside it into a chevron on hover or focus.
- **Fold** (`fold`) keeps the earlier experiment that folds the symbol into two upward chevrons. Closing the menu restores the original SVG.
- **Wordmark** (`wordmark`) displays the full studio name.

The motion respects the device’s reduced motion preference.

Inside a `<footer>` or `role="contentinfo"` container the logos stay still and chevron-free. For a custom footer or server-rendered logo, use `chevron={false}` in React or `chevron: false` in TypeScript. The grid always appears alone.

Set `label` to supply an accessible name. Positioning is automatic, with optional `align` values of `start`, `center` and `end`. Near the footer the panel opens upward. On phones it becomes a bottom sheet. Dismissing the menu returns focus to the trigger.

The menu matches the page’s exact hostname against the directory. Set `current` to a [project ID](projects.ts) to override the match or mark a project on a preview domain. Unrecognised hosts have no selection by default. The current project has a check mark. Selecting it closes the menu and restores focus without loading another page. Other destinations open in new tabs.

Edit [projects.ts](projects.ts) to update names, descriptions, keywords, order and destinations. Give each entry its canonical HTTPS URL and exactly one group. Run `pnpm registry:build` and `pnpm library:build` in the Spark root to refresh both install paths. The standalone preview has its own build step above.
