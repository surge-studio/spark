---
'@surge-studio/spark': major
---

Use `<SurgeMenu />` for the 24 px dot grid in a 40 × 40 px button. Pass a logo or text as children to replace the grid. SurgeMenu supplies the button. Use `label` to name an icon-only trigger.

This removes the `trigger`, `chevron` and `render` props and the controller’s `triggerArtwork` export. For plain DOM integrations, call `createSurgeMenu` on an empty button for the grid or put your own content inside the button.

Browse 10 creative tools and three websites under Play, Create and Discover in SurgeMenu. Create lists nine asset tools in two columns. Spark and the websites show subtitles. Radio is no longer listed.

Choose a project with the arrow keys and Enter or tap it on the phone sheet. SurgeMenu recognises the current project by hostname so returning to it preserves your edit. Pass `current` to override the match.
