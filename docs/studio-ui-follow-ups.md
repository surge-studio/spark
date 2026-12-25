# Spark follow-ups

## Before a product pilot

- [x] **Use one foundation.** Spark uses Base UI with shadcn/ui’s Vega style, Lucide icons and Neutral tokens in the editor, package and registry.

- [x] **Refresh SurgeMenu content.** The [shared directory](../experiments/surge-projects/projects.ts) groups seven launched projects by task. The React component and DOM controller show only published projects. Each entry requires its live HTTPS URL.
- [x] **Refine existing controls first.** [SliderField and ColorField](studio-control-review.md) now support label dragging and visual colour editing in the editor and both installation paths. Add further specialist controls when an editor needs them.
- [x] **Cover the shadcn/ui basics.** Both installs provide all 59 general-purpose Base UI Vega items and four shared compositions. Check for changes with `pnpm registry:compare`. Keep AI and chat components outside this catalogue.
- [x] **Connect the preset browser and sidebar.** The [material editor](../apps/docs/components/editor/library.tsx) uses one [PresetPicker](../packages/registry/registry/default/ui/preset-picker.tsx) for opening presets and switching between them. Category, tags, query and layout carry over. Keep filtering in the host until a second tool needs the same search model.
- [ ] Compare the Filled and Compact bars on a real phone. Check notch snapping, label taps, vertical swipes, colour selection and keyboard dismissal. With a screen reader, check the names, announcements and focus order of the hue, saturation, brightness and RGB inputs. Review the neutral palette and target sizes in both themes.
- [ ] Pilot one lighting rotation control in Humans after review. Plan the pilot around the single Base UI and Vega foundation. Check the host’s existing interactions before changing dependencies. Keep the current degree range and compare preview and final-change behaviour. For non-React hosts, measure the cost of a small editor mount and leave the renderer and public APIs independent.

## Distribution

- [x] Prepare Spark 1.0.0 from the shared component source. The guides read the package version directly and the website builds the registry before rendering.
- [x] Coordinate npm and website releases. [Verify Spark](../.github/workflows/verify-release.yml) verifies both installs, prepares release PRs and publishes the tested archive. The production website checks that the package is available. See [release checks](../README.md#release-checks).
- [ ] When a second editor uses the controls, compare its defaults with the material editor before standardising additional density and theme options.
