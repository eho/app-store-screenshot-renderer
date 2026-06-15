# Renderer Current Design

The renderer reads a JSON manifest, resolves input and output paths relative to that manifest by default, and renders each slide with `sharp`. A caller can pass `--base-dir` to resolve manifest paths from another directory, such as an app repository root.

The render pipeline is:

1. Render the configured background gradient to SVG.
2. Render the phone base and side buttons to SVG.
3. Resize and clip the raw screenshot to the configured phone screen rectangle.
4. Render the phone overlay/bezel to SVG.
5. Render title and subtitle text to SVG.
6. Composite all layers into a PNG.

The project exports both a CLI (`src/cli.ts`) and library functions (`src/index.ts`).
The npm package publishes as `@edwinho/app-store-screenshot-renderer`, exposes
the command as `app-store-screenshot-renderer`, and ships the built `dist/`
files plus the neutral example manifest/assets.

Release packaging is driven by package scripts:

- `prepack` builds `dist/` before pack/publish.
- `release:check` runs tests, typecheck, and `bun pm pack --dry-run`.
- `render:example:dist` smoke-tests the built CLI entrypoint.
