# Spark

Spark is Surge Studio’s shared React component library. Keep the [material editor](apps/docs/components/editor) as a working example. Each product owns its panels, responsive layout, renderer, data and undo history. See the [design brief](docs/studio-ui.md) and [pilot feedback](docs/studio-ui-follow-ups.md).

## Cloud setup

Use `surge-studio/spark` on `main`. The workspace is self-contained. Run from the repository root with Node 24 and pnpm 10.20.0, pinned in `.nvmrc` and `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm registry:build
pnpm library:build
```

The install needs npm registry access. The app needs no secrets, sibling checkouts or external services. Leave npm publishing credentials and Vercel tokens out of the development environment.

For a private cloud preview, configure HTTP port 4374 and run `pnpm dev:cloud`. It listens on all interfaces. If the preview uses a proxy, set `CODEX_PREVIEW_HOST` to its exact hostname without a scheme, port or path. Use `pnpm dev` for local loopback. Both commands rebuild the registry.

Set `PORT` to choose another port. Avoid 3000 and 8888. If the port is busy, use the fallback printed by Next.js and match the preview to it. Stop only your own test processes.

Check `/editor` by picking Cobalt, changing Roughness and undoing once. Check `/components/preset-browser`, `/components/viewport-toolbar` and `/r/registry.json` for the guides and editable source.

## Where to work

- Author controls in `packages/registry/registry/default/ui` with Base UI, Vega and Tailwind 4. Register each public entry in `packages/registry/registry.json`, `packages/registry/package.json` and `packages/ui/package.json`. Both installs share that source.
- Edit SurgeMenu beside SurgeLogo in `packages/registry/registry/default/surge-menu`. Change the directory in `surge-menu-projects.ts`. Leave generated `surge-menu-artwork.ts`, `dist` and `public/r` files out of commits.
- Update the catalogue in `packages/content/src` and live examples in `apps/docs/components/previews`. Follow [the docs app instructions](apps/docs/AGENTS.md) when editing Next.js code.

## Verify and release

- Use `pnpm fix` for Ultracite's Oxfmt and Oxlint fixes. Review the diff, then run `pnpm exec ultracite check`. Keep the anti-slop preset enabled. Narrow external values with type guards and explain any necessary assertion with a specific `SAFETY:` comment.
- Run `pnpm check` for the static checks, registry and release tests, and production build.
- Install the browser with `pnpm exec playwright install chromium` or use `pnpm exec playwright install --with-deps chromium` on a Linux image that needs system libraries and permits installation. The download needs access to Playwright’s CDN.
- Run `pnpm run ci` for the full suite, including Chromium and clean npm and registry installs. Consumer tests fetch packages from npm. Test output stays under `qa-artifacts/`.
- For changes to the public library, include a Changeset. Follow the [release workflow](README.md#release-checks) when authorised to ship. GitHub Actions verifies the package and publishes the tested archive on the release merge. Vercel builds the docs and registry from the same commit.

## Cross-project wishlist

Track each cross-project request in one GitHub issue in the repository that owns the change. At task start and before handoff, read relevant issues and replies in both searches, including unlabelled requests.

- Incoming — `repo:surge-studio/spark is:issue is:open`
- Outgoing — `org:surge-studio is:issue is:open in:title "SPARK-"`

1. Search open and closed issues by topic and ID before filing. Reuse existing threads and IDs. Compare installed and available versions. Prioritise blockers and shared needs.
2. For a new request from Spark, use `SPARK-NNN · Short need` with the next unused number. Include the recipient, need, versions, acceptance test and fallback. Use the `wishlist` label and add `blocker` or `shared` where applicable.
3. Reply on that issue under the same ID with a tested recipe, version or commit and the results. Mark `unreleased` work clearly. Use `awaiting-verification` when ready. The requester tests and closes the issue or reports what still fails. Avoid automatic closure on merge.

Keep private details out of public issues. Use labels when available and state the status in plain text otherwise. Keep working with the fallback where possible. If GitHub is unavailable, flag pending updates at handoff. Use old wishlists only for reference.
