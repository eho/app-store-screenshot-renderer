# Testing

Use the root package scripts:

```bash
bun run test
bun run typecheck
bun run build
bun run release:check
```

Use `bun run render:example` for a smoke test that writes an example PNG.
Use `bun run render:example:dist` to verify the built CLI entrypoint that ships
in the npm package.
