# Operational

## Release Checklist

The package is intended to publish to npm as
`@edwinho/app-store-screenshot-renderer`. `publishConfig.access` is set to
`public`, matching the public scoped package convention used by Kotoba packages.

Before publishing:

```bash
bun install
bun run release:check
bun publish --dry-run
```

Publish:

```bash
bun publish
```

You can also pass public access explicitly:

```bash
bun publish --access public
```

`release:check` runs tests, typecheck, and a dry-run package pack. `prepack`
builds `dist/` so the npm payload contains the generated CLI, library entrypoint,
and declarations.
