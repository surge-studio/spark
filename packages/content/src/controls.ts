import type { ComponentContent } from './components';

function control(
  code: string | undefined,
  note: string,
  ...props: [string, string, string][]
): ComponentContent {
  return {
    usage: { code, note },
    props: props.map(([name, type, description]) => ({
      name,
      type,
      description,
    })),
  };
}

export const controls = {
  input: control(
    '<Input aria-label="Preset name" placeholder="Untitled" />',
    'Use a visible label when space allows. Native attributes such as type, required and autoComplete pass through to the input.',
    ['type', 'string', 'Native input type. Defaults to text.'],
    [
      'value, defaultValue',
      'string | number',
      'Controlled or initial content.',
    ],
    [
      'disabled, aria-invalid',
      'boolean',
      'Communicate unavailable or invalid values.',
    ]
  ),
  tabs: control(
    `<Tabs defaultValue="surface">
  <TabsList aria-label="Material panels">
    <TabsTrigger value="surface">Surface</TabsTrigger>
    <TabsTrigger value="lighting">Lighting</TabsTrigger>
  </TabsList>
  <TabsContent value="surface">Roughness</TabsContent>
  <TabsContent value="lighting">Exposure</TabsContent>
</Tabs>`,
    'Pair every trigger with a matching content value. Arrow keys move between tabs.',
    ['value, defaultValue', 'string', 'Controlled or initial tab.'],
    ['onValueChange', '(value: string) => void', 'Receive the active tab.'],
    [
      'orientation',
      "'horizontal' | 'vertical'",
      'Set the direction for keyboard navigation.',
    ]
  ),
  dialog: control(
    `<Dialog>
  <DialogTrigger>Keyboard shortcuts</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Keyboard shortcuts</DialogTitle>
      <DialogDescription>Press Home to reset the camera.</DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>`,
    'Supply a title and description for the panel. Escape closes it and restores focus to the trigger.',
    ['open, defaultOpen', 'boolean', 'Controlled or initial visibility.'],
    [
      'onOpenChange',
      '(open: boolean) => void',
      'Receive open and dismiss requests.',
    ],
    [
      'showCloseButton',
      'boolean',
      'Show the close button in DialogContent. Defaults to true.',
    ]
  ),
  popover: control(
    `<Popover>
  <PopoverTrigger>Lighting</PopoverTrigger>
  <PopoverContent aria-label="Lighting">
    <label><input type="checkbox" /> Show shadows</label>
  </PopoverContent>
</Popover>`,
    'Use a popover to keep contextual controls near their trigger. Give the content an accessible name.',
    ['open, defaultOpen', 'boolean', 'Controlled or initial visibility.'],
    ['onOpenChange', '(open: boolean) => void', 'Receive visibility changes.'],
    [
      'align',
      "'start' | 'center' | 'end'",
      'Align PopoverContent with the trigger.',
    ],
    [
      'portalContainer',
      'Element | ShadowRoot | RefObject',
      'Pass a target to PopoverContent to keep it inside a fullscreen element. Dialog, Tooltip, Select, Combobox, DropdownMenu and ColorField support the same option on their popup content.',
    ],
    [
      'positionMethod',
      "'absolute' | 'fixed'",
      'Choose how the positioner tracks its trigger.',
    ],
    [
      'collisionBoundary',
      'Element | Element[] | Rect | "clipping-ancestors"',
      'Constrain the popup to the available space.',
    ],
    ['sideOffset', 'number', 'Set the gap in pixels. Defaults to 4.']
  ),
  tooltip: control(
    `<TooltipProvider>
  <Tooltip>
    <TooltipTrigger>Reset view</TooltipTrigger>
    <TooltipContent>Shortcut — Home</TooltipContent>
  </Tooltip>
</TooltipProvider>`,
    'Place a single provider around a toolbar. Give icon-only controls their own accessible names, independent of the tooltip.',
    [
      'delay',
      'number',
      'Delay in milliseconds on TooltipProvider or TooltipTrigger.',
    ],
    [
      'side',
      "'top' | 'right' | 'bottom' | 'left'",
      'Preferred side for TooltipContent.',
    ],
    ['sideOffset', 'number', 'Set the distance from the trigger.']
  ),
  'dropdown-menu': control(
    `<DropdownMenu>
  <DropdownMenuTrigger>Panels</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem render={<a href="#materials" />}>Materials</DropdownMenuItem>
    <DropdownMenuItem render={<a href="#inspector" />}>Inspector</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
    'Use menu items for actions, radio items for one choice or checkbox items for independent options.',
    ['open, defaultOpen', 'boolean', 'Controlled or initial visibility.'],
    ['onOpenChange', '(open: boolean) => void', 'Receive visibility changes.'],
    [
      'align',
      "'start' | 'center' | 'end'",
      'Align DropdownMenuContent with its trigger.',
    ],
    [
      'onClick',
      '(event: React.MouseEvent) => void',
      'Run a command on selection of a menu item.',
    ]
  ),
  'surge-menu': control(
    `<SurgeMenu current="spark" align="start" />`,
    'Open the nine-dot grid to browse by group or search by name and description. Try “characters” to find Humans and Jellybeans. Use the up and down arrows to choose a result and Enter to open it. Escape clears a search or closes the menu. Choosing the current project keeps the open edit. Other destinations open in new tabs. For a plain DOM button, import createSurgeMenu from @surge-studio/spark/surge-menu-controller, call createSurgeMenu(button, options) and destroy the controller on unmount.',
    [
      'current',
      'ProjectId',
      'Override the exact hostname match with a project ID such as “humans” or “hud”. Useful on localhost and preview domains.',
    ],
    [
      'trigger',
      "'grid' | 'symbol' | 'dots' | 'fold' | 'wordmark'",
      'Defaults to the nine-dot grid. The dots preset pairs the Surge symbol with an ellipsis.',
    ],
    [
      'chevron',
      'boolean',
      'Show the menu indicator on compatible presets. Hidden by default in footers.',
    ],
    [
      'align',
      "'start' | 'center' | 'end'",
      'Anchor the menu to the trigger. Automatic by default.',
    ],
    ['label', 'string', 'Name the trigger for assistive technology.'],
    [
      'children, render',
      'ReactNode, ReactElement',
      'Provide custom content or pass a button element through render. Custom components must forward their ref to a native button.',
    ],
    [
      'className, style',
      'string, CSSProperties',
      'Customize the default trigger.',
    ],
    [
      'panelClassName',
      'string',
      'Apply a theme class to the panel under document.body. By default it uses the document’s shadcn colours.',
    ]
  ),
  'color-field': control(
    `'use client';

import { useState } from 'react';
import { ColorField } from '@/components/ui/color-field';

export function Tint({ save }: { save: (hex: string) => void }) {
  const [color, setColor] = useState('#38968B');
  return (
    <ColorField
      label="Base color"
      value={color}
      resetValue="#38968B"
      palette={['#38968B', '#B16C45', '#355CCC']}
      onValueChange={setColor}
      onValueCommit={save}
    />
  );
}`,
    'Open the swatch to adjust saturation and brightness together, then change the hue or expand RGB channels. Tab through the three colour sliders and use the arrow keys for exact steps. Both hex inputs accept three or six digits with an optional #. Escape cancels a drag or discards a typed edit.',
    ['label', 'string', 'Name of the property.'],
    [
      'layout',
      "'default' | 'compact'",
      'Use compact for a labelled swatch without a visible hex input.',
    ],
    [
      'recentLimit',
      'number',
      'Remember committed colours. Defaults to zero for a standalone field and six inside ColorPaletteProvider.',
    ],
    [
      'ColorPaletteProvider',
      '{ palette?, recentLimit?, storageKey? }',
      'Wrap related fields to share a palette and recent colours. An optional storage key persists recent colours locally.',
    ],
    [
      'eyeDropper',
      'boolean | ColorSampler',
      'Pass true for browser sampling when supported, or supply an async function receiving an AbortSignal and returning a hex string or null.',
    ],
    [
      'portalContainer',
      'Element | ShadowRoot | RefObject',
      'Keep the picker inside a fullscreen element or scoped theme.',
    ],
    [
      'value, defaultValue',
      'string',
      'Controlled or initial opaque hex color.',
    ],
    [
      'resetValue',
      'string',
      'Defaults to defaultValue. The reset stays beside the hex input and is disabled at the preset. Omit both props to hide it.',
    ],
    [
      'palette',
      'readonly string[]',
      'Optional project swatches in hex notation. Duplicates and invalid values are skipped.',
    ],
    [
      'id, name',
      'string',
      'Optional identifiers for the hex input in the field.',
    ],
    [
      'onValueChange, onValueCommit',
      '(hex: string) => void',
      'Receive an uppercase six-digit hex colour with a leading #. The first callback previews each change. The second records a changed gesture once on release or after a key step, swatch, reset or accepted entry.',
    ],
    ['disabled', 'boolean', 'Disable all entry modes.'],
    [
      'className, popoverClassName',
      'string',
      'Style the field or apply a scoped theme to the desktop popover and phone sheet.',
    ]
  ),
  'inspector-section': control(
    `<form>
  <InspectorSection label="Surface" actions={<button type="reset">Reset</button>}>
    <label><input type="checkbox" defaultChecked /> Use texture</label>
  </InspectorSection>
</form>`,
    'Each section opens independently. Pass onReset to restore multiple fields as a single edit. The chevron aligns with the reset buttons in ColorField and SliderField. The preview uses both controls, available separately from the registry.',
    ['label', 'string', 'Accessible trigger name.'],
    [
      'modified',
      'boolean',
      'Mark edited settings. False disables the section reset.',
    ],
    [
      'onReset',
      '() => void',
      'Show the reset action and restore your application defaults in one callback.',
    ],
    [
      'enabled, defaultEnabled',
      'boolean',
      'Show an enable switch. Inactive sections keep values and block interaction with their contents.',
    ],
    [
      'onEnabledChange',
      '(enabled: boolean) => void',
      'Apply the effect to the scene or bypass it.',
    ],
    [
      'storageKey',
      'string',
      'Persist the uncontrolled disclosure state across visits.',
    ],
    [
      'icon, actions',
      'ReactNode',
      'Optional leading icon and separate actions before the chevron. Actions do not toggle the section.',
    ],
    [
      'open, defaultOpen',
      'boolean',
      'Controlled or initial state. Open by default.',
    ],
    [
      'onOpenChange',
      '(open: boolean) => void',
      'Listen for disclosure changes.',
    ],
    [
      'className, contentClassName',
      'string',
      'Style the outer container or its grid of controls.',
    ]
  ),
  'viewport-toolbar': control(
    undefined,
    'Place the toolbar in a positioned container. Keep frequently used actions in children and put the rest in secondary. Pass a ref to the element that owns both the canvas and controls to enable fullscreen. Nested Spark menus automatically follow the fullscreen target.',
    [
      'children, secondary',
      'ReactNode',
      'Group actions with ViewportToolbarGroup. Secondary actions move into a More menu on narrow canvases.',
    ],
    [
      'label',
      'string',
      'Accessible name of the control group. Defaults to View controls.',
    ],
    [
      'position',
      "'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end'",
      'Anchor to an edge of the viewport. Defaults to bottom centre.',
    ],
    [
      'collapseBelow',
      'number',
      'Move secondary actions into the overflow menu below this available width in pixels. Defaults to 440.',
    ],
    [
      'fullscreenTarget',
      'RefObject<HTMLElement | null>',
      'Enable one fullscreen toggle. Browsers that decline native fullscreen use an in-page expanded view.',
    ],
    [
      'fullscreenLabels',
      '{ enter: string, exit: string }',
      'Name the enter and exit actions.',
    ],
    [
      'onFullscreenChange',
      '(active: boolean) => void',
      'Synchronise surrounding panels with entry, exit and Escape.',
    ],
    [
      'portalContainer',
      'Element | ShadowRoot | RefObject',
      'Override the portal used by the overflow menu and nested controls.',
    ]
  ),
  'preset-browser': control(
    undefined,
    'Use the same state in the sidebar and gallery so that opening a preset preserves the search, filters and thumbnail size. Type # followed by a tag to search tags only. Give the browser a height so the results can scroll independently.',
    [
      'options',
      'readonly BrowserPreset[]',
      'A PresetPicker option with an optional category, tags and search keywords. Use stable values as favourite IDs.',
    ],
    [
      'variant',
      "'sidebar' | 'full'",
      'Choose the compact sidebar or full gallery with a dedicated filter area.',
    ],
    [
      'label, itemLabel, itemsLabel',
      'string',
      'Heading and singular or plural names for search, filters and result counts.',
    ],
    [
      'categoryIcons',
      'Record<string, ReactNode>',
      'Optional icons indexed by category name.',
    ],
    ['value, defaultValue', 'string', 'Controlled or initial selection.'],
    [
      'onValueChange',
      '(value: string) => void',
      'Select with a click or the arrow keys in a radio group.',
    ],
    [
      'onActivate',
      '(value: string) => void',
      'Use buttons that open a preset on click, Space or Enter. Pass this in place of onValueChange for a launcher.',
    ],
    [
      'onBrowse',
      '() => void',
      'Show a sidebar action that opens the full browser.',
    ],
    [
      'state, defaultState',
      'PresetBrowserState, Partial<PresetBrowserState>',
      'Set query, category, tags, layout, thumbnailSize and favoritesOnly. Start with initialPresetBrowserState for a controlled browser.',
    ],
    [
      'onStateChange',
      '(state: PresetBrowserState) => void',
      'Receive updated search, filter and layout settings.',
    ],
    [
      'favorites, defaultFavorites',
      'readonly string[]',
      'Controlled or initial favourite IDs.',
    ],
    [
      'onFavoritesChange',
      '(ids: string[]) => void',
      'Save favourites with your project or user profile.',
    ],
    [
      'storageKey',
      'string',
      'Remember uncontrolled favourites in local storage.',
    ]
  ),
  'preset-picker': control(
    `<PresetPicker label="Finish" defaultValue="matte" options={[
  { value: "matte", label: "Matte", preview: <span className="size-10 rounded-full bg-zinc-500" /> },
  { value: "gloss", label: "Gloss", preview: <span className="size-10 rounded-full bg-linear-to-br from-white to-zinc-500" /> }
]} />`,
    'For a sidebar, use arrow keys to change the selected preset. For a full browser, pass onActivate and use Tab to explore, then Enter or Space to open a preset.',
    ['label', 'string', 'Accessible name for the preset group.'],
    [
      'options',
      'PresetOption[]',
      'Each item has a unique value, label and preview node. Add an optional description for metadata or disabled to prevent selection.',
    ],
    [
      'value, defaultValue',
      'string',
      'Controlled or initial selection. In a browser, value marks the current preset.',
    ],
    ['layout', "'grid' | 'list'", 'Arrange previews as thumbnails or rows.'],
    [
      'onValueChange',
      '(value: string) => void',
      'Receive a selection change in a radio group.',
    ],
    [
      'onActivate',
      '(value: string) => void',
      'Use buttons that open a preset on activation, including the current one. Omit onValueChange and defaultValue in this mode.',
    ]
  ),
  'preview-compare': control(
    `<PreviewCompare
  before={<div className="size-full bg-zinc-700" />}
  after={<div className="size-full bg-emerald-900" />}
/>`,
    'Drag the divider or use arrow keys, Shift and arrows, Home or End. Supply equally sized layers. Omit the original to show a single preview.',
    [
      'before, after',
      'ReactNode',
      'Original and updated content. The updated layer stays mounted.',
    ],
    [
      'beforeLabel, afterLabel',
      'string',
      'Caption each side. Defaults to Original and Edited.',
    ],
    [
      'value, defaultValue',
      'number',
      'Controlled or initial percentage of the original layer to show.',
    ],
    [
      'onValueChange',
      '(value: number) => void',
      'Receive the divider position from 0 to 100.',
    ],
    [
      'className, labelsClassName',
      'string',
      'Set preview size and position labels around viewport tools.',
    ]
  ),
  'slider-field': control(
    `'use client';

import { useState } from 'react';
import { SliderField } from '@/components/ui/slider-field';

export function MaterialControls() {
  const [exposure, setExposure] = useState(0.5);
  return (
    <div className="grid gap-4">
      <SliderField
        label="Exposure"
        layout="filled"
        min={-2}
        max={2}
        step={0.5}
        ticks
        unit=" EV"
        resetValue={0.5}
        value={exposure}
        onValueChange={setExposure}
        onValueCommit={(ev) => console.log('Committed', ev)}
      />
      <SliderField
        label="Metallic"
        layout="compact"
        defaultValue={68}
        unit="%"
      />
    </div>
  );
}`,
    'Drag a bar or use the arrow keys. An external label also lets you drag by one step per pixel or click to type. Enter or leaving the input applies the number. Escape cancels an edit. Page Up and Page Down move ten steps. Home and End reach the limits.',
    [
      'label',
      'string',
      'Visible label and accessible name for the slider and its optional number field.',
    ],
    [
      'value',
      'number',
      'Controlled value. Update it from onValueChange for live feedback.',
    ],
    [
      'defaultValue',
      'number',
      'Initial uncontrolled value. Falls back to the minimum.',
    ],
    [
      'resetValue',
      'number',
      'Defaults to defaultValue. The reset stays beside the bar or number box and is disabled at the preset. Omit both props to hide it.',
    ],
    ['min, max', 'number', 'Inclusive limits. Defaults to 0 and 100.'],
    [
      'step',
      'number',
      'Positive increment from the minimum. Defaults to 1. Decimal steps are supported.',
    ],
    ['unit', 'string', 'Suffix displayed and announced with the value.'],
    [
      'precision',
      'number',
      'Show a fixed number of fractional digits from 0 to 20. Step controls the underlying increment.',
    ],
    [
      'bipolar',
      'boolean',
      'Fill the track from zero for signed values such as rotation and exposure.',
    ],
    [
      'snapPoints, snapThreshold',
      'readonly number[], number',
      'Attract pointer drags to nearby values within the given distance in value units. The default distance is one step. Keyboard and typed edits retain every step.',
    ],
    [
      'minLabel, maxLabel',
      'string',
      'Describe the ends of the range below the track.',
    ],
    [
      'locked, defaultLocked',
      'boolean',
      'Show a lock action and prevent edits while locked.',
    ],
    [
      'onLockedChange',
      '(locked: boolean) => void',
      'Observe the lock or update a controlled field.',
    ],
    [
      'actions',
      'ReactNode',
      'Add controls beside the field, such as a command to mirror the value.',
    ],
    [
      'getAriaValueText',
      '(value: number) => string',
      'Describe the value and units for screen readers.',
    ],
    [
      'scrub',
      'boolean',
      'Enable horizontal dragging on external labels. Defaults to true. A click still focuses the number. In compact rows the entire bar adjusts the value.',
    ],
    [
      'layout',
      "'stacked' | 'inline' | 'filled' | 'compact'",
      'Stacked places a thin track below the controls. Inline fits them on one row. Filled adds a wide bar below an editable value. Compact places the label and readout inside the bar and omits the number input.',
    ],
    [
      'ticks',
      'boolean',
      'Mark selectable steps on the track. Large ranges show a subset of marks. The step controls snapping whether marks are visible or hidden.',
    ],
    [
      'onValueChange',
      '(value: number) => void',
      'Preview each change, including each new step during a drag.',
    ],
    [
      'onValueCommit',
      '(value: number) => void',
      'Run expensive work or record history once on release, key step, reset or accepted entry. Unchanged values skip this callback.',
    ],
    [
      'disabled',
      'boolean',
      'Disable label dragging, the slider, numeric input and reset together.',
    ],
    [
      'id, name',
      'string',
      'Set the number field’s ID and form name. In compact rows the ID belongs to the slider group and the name submits the range value.',
    ],
    [
      'aria-describedby',
      'string',
      'ID of instructions for the slider and its optional number field.',
    ],
    ['className', 'string', 'Apply classes to the field wrapper.']
  ),
  button: control(
    '<Button variant="outline" size="sm">Save preset</Button>',
    'Set type="button" on actions inside a form that should not submit it.',
    [
      'variant',
      "'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'",
      'Choose the visual weight of the action.',
    ],
    [
      'size',
      "'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg'",
      'Set text or icon spacing.',
    ],
    [
      'render',
      'ReactElement | RenderFunction',
      'Render another element with button behaviour. Use buttonVariants() to style a navigation link.',
    ],
    [
      'nativeButton',
      'boolean',
      'Whether the rendered element is a native button. Defaults to true.',
    ]
  ),
  slider: control(
    '<Slider aria-label="Size" defaultValue={40} max={100} step={2} />',
    'Pass one number for a single thumb or an array for a range. Use Slider Field when the user also needs exact input.',
    [
      'value, defaultValue',
      'number | readonly number[]',
      'Controlled or initial thumb positions.',
    ],
    ['min, max, step', 'number', 'Range and increment.'],
    [
      'onValueChange, onValueCommitted',
      '(value: number | readonly number[]) => void',
      'Listen while dragging or when the interaction ends.',
    ]
  ),
  switch: control(
    '<Switch aria-label="Show grid" defaultChecked />',
    'Use a switch when the effect of an on or off setting is immediate.',
    ['checked, defaultChecked', 'boolean', 'Controlled or initial state.'],
    ['onCheckedChange', '(checked: boolean) => void', 'Listen for a change.'],
    ['size', "'default' | 'sm'", 'Choose a compact switch for dense panels.']
  ),
  toggle: control(
    '<Toggle aria-label="Snap to grid">Snap</Toggle>',
    'The pressed state remains visible until the user toggles it again.',
    [
      'pressed, defaultPressed',
      'boolean',
      'Controlled or initial pressed state.',
    ],
    ['onPressedChange', '(pressed: boolean) => void', 'Listen for a change.'],
    ['variant', "'default' | 'outline'", 'Choose a plain or bordered control.']
  ),
  'toggle-group': control(
    `<ToggleGroup defaultValue={["solid"]} aria-label="Shading">
  <ToggleGroupItem value="solid">Solid</ToggleGroupItem>
  <ToggleGroupItem value="wire">Wireframe</ToggleGroupItem>
</ToggleGroup>`,
    'Import ToggleGroupItem alongside ToggleGroup. The registry installation also includes Toggle.',
    [
      'multiple',
      'boolean',
      'Allow multiple independent choices. Defaults to false.',
    ],
    [
      'value, defaultValue',
      'readonly string[]',
      'Provide selected items as an array, including for a single choice.',
    ],
    ['spacing', 'number', 'Gap between the items in spacing units.']
  ),
  'theme-provider': control(
    '<ThemeProvider defaultTheme="system" storageKey="my-studio">{children}</ThemeProvider>',
    'Wrap your app once. The provider sets a class on the root element and remembers the selected theme.',
    [
      'defaultTheme',
      'string',
      'Defaults to dark. Set system to follow the operating system.',
    ],
    [
      'storageKey',
      'string',
      'Defaults to spark-theme. Set a project-specific key to keep preferences separate.',
    ],
    ['children', 'ReactNode', 'Components that use the current theme.']
  ),
  'theme-switcher': control(
    `<div className="flex items-center gap-3">
  <ThemeSwitcher />
  <ThemeSwitcher variant="toggle" />
</div>`,
    'ThemeProvider manages the saved preference by default. For Vite or an existing theme store, pass value and onValueChange. Your app then owns the root class and persistence. System follows the device unless you supply resolvedTheme.',
    [
      'value',
      "'light' | 'system' | 'dark'",
      'Use controlled mode without a provider.',
    ],
    [
      'onValueChange',
      '(theme: ThemePreference) => void',
      'Handle a requested preference in your app.',
    ],
    [
      'resolvedTheme',
      "'light' | 'dark'",
      'Tell the compact toggle how your app resolves the system preference.',
    ],
    [
      'enableSystem',
      'boolean',
      'Show the system option in controlled mode. Defaults to true.',
    ],
    [
      'disabled',
      'boolean',
      'Prevent changes for a fixed workspace appearance.',
    ],
    [
      'variant',
      "'segmented' | 'toggle'",
      'Defaults to segmented. Use toggle for a single button in a narrow toolbar.',
    ],
    [
      'className',
      'string',
      'Style the group or compact button with the host theme.',
    ]
  ),
  snippet: control(
    '<Snippet cmd="pnpm dev" />',
    'The button copies just the command, without the prompt.',
    ['cmd', 'string', 'Command to display and copy.']
  ),
  'logo-preview-card': control(
    '<LogoPreviewCard label="Wordmark">Surge Studio</LogoPreviewCard>',
    'Use a short label to distinguish variants of a mark.',
    ['children', 'ReactNode', 'Mark to centre in the preview.'],
    ['label', 'string', 'Name shown below the preview.']
  ),
};
