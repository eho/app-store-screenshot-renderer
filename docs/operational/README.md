# Operational

## Release Checklist

The package is intended to publish to npm as
`@edwinho/app-store-screenshot-renderer`. `publishConfig.access` is set to
`public`, matching the public scoped package convention used by Kotoba packages.

Before publishing:

```bash
bun install
bun run release:check
npm publish --dry-run --access public
```

Publish:

```bash
npm publish --access public
```

Use npm for the final publish path. Bun can pack the package, but npm publish is
the more reliable first-publish path for new public scoped packages on npmjs.

`release:check` runs tests, typecheck, a dry-run package pack, and an npm publish
dry run. `prepack` builds `dist/` so the npm payload contains the generated CLI,
library entrypoint, and declarations.
