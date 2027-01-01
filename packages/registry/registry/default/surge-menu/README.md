# SurgeMenu

[Try both examples](https://spark.surge.studio/components/surge-menu). The npm package and editable registry item use the same [React component](surge-menu.tsx) and [DOM controller](surge-menu-controller.ts).

## React 19

Use `<SurgeMenu />` beside the product’s home link. It centres a 24 px dot grid in a 40 × 40 px button. Keep that minimum target when styling the button with `className` or `style`.

```tsx
import { SurgeMenu } from '@surge-studio/spark/surge-menu';

<SurgeMenu />;
```

Pass a logo, text or other non-interactive content as children to replace the grid. The button grows to fit. Keep links and other buttons outside it. Give an icon-only button a descriptive `label`.

```tsx
import { SurgeLogo, SurgeMenu } from '@surge-studio/spark';

<SurgeMenu label="Surge projects">
  <SurgeLogo variant="symbol" className="w-5" />
</SurgeMenu>;
```

For editable source, add [Surge Logo](https://spark.surge.studio/components/surge-logo) separately if you use it. Import each component from its local file.

## Plain TypeScript

```ts
import { createSurgeMenu } from '@surge-studio/spark/surge-menu-controller';

const button = document.querySelector<HTMLButtonElement>('#studio')!;
const menu = createSurgeMenu(button);
```

An empty `<button id="studio"></button>` gets the 24 px grid. Style the button in your app with a minimum width and height of 40 px. A button with content keeps its children, styles and handlers. This module has no runtime dependencies.

Call `menu.open()` or `menu.close()` for programmatic control. Call `menu.destroy()` on teardown to restore the original button.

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

## Behaviour

The panel opens above or below its button and becomes a bottom sheet on phones. Use `align` to choose `start`, `center` or `end`. Dismissing the menu returns focus to the button.

The menu matches the page’s exact hostname against the directory. Set `current` to a [project ID](surge-menu-projects.ts) to override the match or mark a project on a preview domain. Unrecognised hosts have no selection by default. The current project has a check mark. Selecting it closes the menu and restores focus without loading another page. Other destinations open in new tabs.
