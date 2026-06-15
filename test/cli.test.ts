import { symlink, unlink } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "bun:test";
import { isCliEntrypoint, parseArgs } from "../src/cli.js";

describe("CLI argument parsing", () => {
  test("uses a conventional default manifest path", () => {
    expect(parseArgs([])).toEqual({
      configPath: "app-store-screenshots.json",
      dryRun: false,
    });
  });

  test("parses render options", () => {
    expect(
      parseArgs([
        "--config",
        "docs/app-store-screenshots/app-store-screenshots.json",
        "--base-dir",
        ".",
        "--out-dir",
        "generated",
        "--slide",
        "03.png",
        "--dry-run",
      ]),
    ).toEqual({
      configPath: "docs/app-store-screenshots/app-store-screenshots.json",
      baseDir: ".",
      outputDir: "generated",
      slideOutput: "03.png",
      dryRun: true,
    });
  });

  test("rejects unknown arguments and missing values", () => {
    expect(() => parseArgs(["--unknown"])).toThrow("Unknown argument");
    expect(() => parseArgs(["--config"])).toThrow("--config requires a value");
  });

  test("recognizes symlinked package bin entrypoints", async () => {
    const symlinkPath = path.join(os.tmpdir(), `app-store-renderer-cli-${Date.now()}.ts`);
    const cliPath = path.join(process.cwd(), "src", "cli.ts");

    await symlink(cliPath, symlinkPath);
    try {
      expect(isCliEntrypoint(symlinkPath)).toBe(true);
    } finally {
      await unlink(symlinkPath);
    }
  });
});
