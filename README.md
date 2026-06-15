# App Store Screenshot Renderer

Config-driven CLI for composing App Store Connect marketing screenshots from raw app screenshots.

It renders:

- a fixed App Store canvas, such as `1320 x 2868` for 6.9-inch iPhone portrait screenshots
- a configurable background gradient
- centered title and subtitle text with shadow
- a raw screenshot clipped into a configurable phone frame

The renderer is brand-neutral. Keep product screenshots, app copy, and release-specific manifests in your app repository.

## Install

```bash
bun install
```

## Usage

Render a manifest:

```bash
bun src/cli.ts --config examples/iphone-6-9/manifest.json
```

Render through the package script:

```bash
bun run render:example
```

Render one slide:

```bash
bun src/cli.ts --config examples/iphone-6-9/manifest.json --slide 01.png
```

Preview the render plan without writing files:

```bash
bun src/cli.ts --config examples/iphone-6-9/manifest.json --dry-run
```

Override the output directory:

```bash
bun src/cli.ts --config examples/iphone-6-9/manifest.json --out-dir /tmp/screenshots
```

Resolve manifest paths from a project root instead of the manifest directory:

```bash
bun src/cli.ts --config path/to/app-store-screenshots.json --base-dir /path/to/app
```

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

## Development

```bash
bun run test
bun run typecheck
bun run build
```

## License

MIT
