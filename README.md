# App Store Screenshot Renderer

Config-driven CLI for composing App Store Connect marketing screenshots from raw app screenshots.

It renders a fixed App Store canvas with a gradient background, centered title/subtitle text, and a raw app screenshot clipped into an iPhone-like frame. The renderer is brand-neutral: keep product screenshots, app copy, and release-specific manifests in your app repository.

## Requirements

- Node.js 20 or newer for the published CLI
- Bun for this repository's development and release workflow

The package uses `sharp` for image composition.

## Quick Start

Run the published CLI without adding it to your project:

```bash
bunx @edwinho/app-store-screenshot-renderer --config app-store-screenshots.json
```

Or add it to your app repo and expose a local script:

```bash
bun add -d @edwinho/app-store-screenshot-renderer
```

```json
{
  "scripts": {
    "screenshots:app-store": "app-store-screenshot-renderer --config docs/app-store-screenshots/app-store-screenshots.json --base-dir ."
  }
}
```

```bash
bun run screenshots:app-store
```

## Usage

Render a manifest:

```bash
app-store-screenshot-renderer --config app-store-screenshots.json
```

Resolve manifest paths from a project root instead of the manifest directory:

```bash
app-store-screenshot-renderer --config docs/app-store-screenshots/app-store-screenshots.json --base-dir .
```

Render one slide:

```bash
app-store-screenshot-renderer --config app-store-screenshots.json --slide 01.png
```

Preview the render plan without writing files:

```bash
app-store-screenshot-renderer --config app-store-screenshots.json --dry-run
```

Override the output directory:

```bash
app-store-screenshot-renderer --config app-store-screenshots.json --out-dir /tmp/screenshots
```

CLI options:

```bash
app-store-screenshot-renderer --help
```

## Repository Example

Clone this repository and render the neutral example:

```bash
bun install
bun run render:example
```

The example manifest lives at [`examples/iphone-6-9/manifest.json`](examples/iphone-6-9/manifest.json).

Example output:

<img src="assets/example-iphone-6-9.png" alt="Example App Store screenshot rendered with a green gradient background, title text, and an iPhone frame" width="360" />

## Manifest

```json
{
  "outputDir": "output",
  "template": {
    "canvas": {
      "width": 1320,
      "height": 2868
    },
    "background": {
      "stops": [
        { "offset": "0%", "color": "#82a876" },
        { "offset": "100%", "color": "#c1ddb4" }
      ]
    },
    "phone": {
      "outer": {
        "x": 113,
        "y": 500,
        "width": 1094,
        "height": 2250,
        "radius": 170
      },
      "screen": {
        "x": 162,
        "y": 534,
        "width": 999,
        "height": 2172,
        "radius": 126
      }
    },
    "title": {
      "top": 132,
      "fontSize": 106,
      "lineHeight": 1.12,
      "fontWeight": 800,
      "color": "#ffffff"
    }
  },
  "slides": [
    {
      "output": "01.png",
      "source": "input/raw-screenshot.png",
      "title": {
        "lines": ["Understand Every", "Word"]
      }
    }
  ]
}
```

Paths in the manifest are resolved relative to the manifest file by default.
Use `--base-dir` when a downstream repository keeps manifest paths relative to
its project root.

### Manifest Fields

Required top-level fields:

- `outputDir`: directory where rendered PNGs are written
- `template`: shared canvas, background, phone, and title styling
- `slides`: ordered list of screenshots to render

Template fields:

- `template.canvas.width` and `template.canvas.height`: output PNG size
- `template.background.stops`: SVG linear-gradient stops
- `template.phone.outer`: phone frame rectangle
- `template.phone.screen`: screenshot clipping rectangle
- `template.phone.buttons`: optional custom side buttons
- `template.phone.dropShadow`: optional phone shadow values
- `template.title`: default title text style

Slide fields:

- `output`: rendered PNG filename
- `source`: raw screenshot path
- `title`: slide title text or lines, merged over `template.title`
- `subtitle`: optional subtitle text style
- `template`: optional per-slide template overrides

## Library API

The package also exports rendering helpers for custom tooling:

```ts
import { renderFromManifest } from "@edwinho/app-store-screenshot-renderer";

await renderFromManifest({
  manifestPath: "docs/app-store-screenshots/app-store-screenshots.json",
  baseDir: ".",
});
```

## Development

```bash
bun install
bun run test
bun run typecheck
bun run build
```

Smoke-test the built CLI:

```bash
bun run render:example:dist
```

## Publishing

The package publishes to npm as `@edwinho/app-store-screenshot-renderer`.
`publishConfig.access` is set to `public` so it follows the same public scoped
package convention as the Kotoba packages.

Before publishing, verify tests, types, build output, and package contents:

```bash
bun run release:check
```

Preview the npm publish payload:

```bash
npm publish --dry-run --access public
```

Publish to npm:

```bash
npm publish --access public
```

Use npm for the final publish path. Bun can pack the package, but npm publish is
the more reliable first-publish path for new public scoped packages on npmjs.

## License

MIT
