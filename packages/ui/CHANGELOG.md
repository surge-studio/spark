# @surge-studio/spark

## 1.2.2

### Patch Changes

- 1310121: Keep searches and text selections made in a server-rendered combobox while the page loads. Show matching options only if the field still has focus.

## 1.2.1

### Patch Changes

- 8d9de52: Spark’s own code is now available under the MIT licence. The npm package credits Surge Studio and includes the full licence. Individual registry installs share one `spark.LICENSE.txt` alongside the existing third-party notices.

## 1.2.0

### Minor Changes

- 1e7ebfa: Add PresetBrowser and ViewportToolbar. Search and favourite presets, adjust thumbnail sizes, group canvas actions and keep overlays inside fullscreen previews. Preset Browser is also available as an editable registry block.

  SliderField adds precision, bipolar fills, snap points, locks, endpoint labels and custom actions. InspectorSection adds section resets, enable switches, modified indicators and saved disclosure state. ColorField adds compact swatches, shared palettes, recent colours and optional eyedropper sampling. ThemeSwitcher accepts application state without a provider. Existing defaults remain available.

## 1.1.0

### Minor Changes

- 7e84a6c: Add the remaining general-purpose shadcn/ui Base UI Vega controls, including Checkbox, Select, Combobox, Accordion, Sidebar, Sheet, Drawer, Calendar, Chart and Toast. Add ready-to-use Form, DatePicker, DataTable and Typography compositions.

  Expose the new components from the package root, individual subpaths and the editable shadcn registry. Keep registry dependencies on the same version ranges as npm.

## 1.0.0

- Install the same 24 React components from npm or individually from the shadcn registry. Spark uses Base UI, the Vega style and your Tailwind CSS v4 theme.
- Build editing panels with draggable labels, filled and stepped sliders, a colour picker, preset browsing and before-and-after previews.
- Use the nine-dot SurgeMenu to switch between published projects. Choose light, dark or system appearance with ThemeSwitcher.
