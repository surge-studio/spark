# Spark follow-ups

## Shared controls

- [x] **Use one foundation.** Spark uses Base UI with shadcn/ui’s Vega style, Lucide icons and Neutral tokens in the editor, package and registry.

- [x] **Refresh SurgeMenu content.** The [shared directory](../packages/registry/registry/default/surge-menu/surge-menu-projects.ts) groups 14 creative tools and three websites under Play, Create and Discover. HUD, Spark and the websites show subtitles. The React component and DOM controller share keyboard navigation and current project detection.
- [x] **Refine existing controls first.** [SliderField and ColorField](studio-control-review.md) now support label dragging and visual colour editing in the editor and both installation paths. Add further specialist controls when an editor needs them.
- [x] **Cover the shadcn/ui basics.** Both installs provide all 59 general-purpose Base UI Vega items and four shared compositions. Check for changes with `pnpm registry:compare`. Keep AI and chat components outside this catalogue.
- [x] **Share editor workflows.** The [material editor](../apps/docs/components/editor/editor.tsx) now uses PresetBrowser and ViewportToolbar. The [panel arrangement](../apps/docs/components/editor/panels.tsx) stays in the demo so each tool can choose its own layout. The [standalone examples](../apps/docs/components/previews/studio) use different data from the editor and compile for both installation paths.

## Humans pilot

Humans used 15 Spark modules directly and adapted three in its 1.1.0 rebuild. Its feedback established which editor behaviours were shared across tools.

- [x] Bring common preset search, filters, favourites, list/grid choice, and thumbnail sizing into Spark. Keep thumbnails, character logic and rendering in the host.
- [x] Add bipolar sliders, magnetic stops, precision, locks, endpoints, custom actions, section resets and persisted disclosure state. Support shared swatches, recent colours, host sampling and a controlled theme switcher.
- [x] Support custom portal targets and a single toolbar fullscreen action with an in-page fallback.
- [ ] During the next Humans integration, compare its local controls with the new Spark options. Revisit shared panel behaviour only when several tools need the same interaction.
- [ ] Compare the Filled and Compact bars on a real phone. Check notch snapping, label taps, vertical swipes, colour selection and keyboard dismissal. With a screen reader, check the names, announcements and focus order of the hue, saturation, brightness and RGB inputs. Review the neutral palette and target sizes in both themes.
- [ ] Keep the renderer and public API independent in non-React tools. Measure the cost of mounting React for one editor before expanding to the rest of a product.

## Distribution

- [x] Prepare Spark 1.0.0 from the shared component source. The guides read the package version directly and the website builds the registry before rendering.
- [x] Coordinate npm and website releases. [Verify Spark](../.github/workflows/verify-release.yml) verifies both installs, prepares release PRs and publishes the tested archive. The production website checks that the package is available. See [release checks](../README.md#release-checks).
- [ ] Gather density and contrast feedback from a second product before introducing new theme tokens or component sizes.
