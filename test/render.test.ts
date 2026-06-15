import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "bun:test";
import { renderFromManifest } from "../src/index.js";
import type { ManifestConfig, TemplateConfig } from "../src/index.js";

const template: TemplateConfig = {
  canvas: {
    width: 1320,
    height: 2868,
  },
  background: {
    stops: [{ offset: "0%", color: "#000000" }],
  },
  phone: {
    outer: {
      x: 0,
      y: 0,
      width: 100,
      height: 200,
      radius: 24,
    },
    screen: {
      x: 8,
      y: 8,
      width: 84,
      height: 184,
      radius: 16,
    },
  },
  title: {
    top: 10,
    fontSize: 48,
    lines: ["Default"],
  },
};

describe("render planning", () => {
  test("resolves manifest paths relative to the manifest by default", async () => {
    const workspace = await mkdtemp(path.join(os.tmpdir(), "app-store-renderer-"));
    const manifestDir = path.join(workspace, "config");
    await mkdir(path.join(manifestDir, "input"), { recursive: true });
    await writeFile(path.join(manifestDir, "input", "raw.png"), "fixture");

    const manifestPath = path.join(manifestDir, "manifest.json");
    await writeManifest(manifestPath, {
      outputDir: "output",
      template,
      slides: [{ output: "01.png", source: "input/raw.png", title: { lines: ["One"] } }],
    });

    const plans = await renderFromManifest({
      manifestPath,
      dryRun: true,
    });

    expect(plans).toEqual([
      {
        output: "01.png",
        sourcePath: path.join(manifestDir, "input", "raw.png"),
        outputPath: path.join(manifestDir, "output", "01.png"),
      },
    ]);
  });

  test("resolves manifest paths from baseDir when provided", async () => {
    const workspace = await mkdtemp(path.join(os.tmpdir(), "app-store-renderer-"));
    await mkdir(path.join(workspace, "assets"), { recursive: true });
    await writeFile(path.join(workspace, "assets", "raw.png"), "fixture");

    const manifestDir = path.join(workspace, "config");
    await mkdir(manifestDir, { recursive: true });
    const manifestPath = path.join(manifestDir, "manifest.json");
    await writeManifest(manifestPath, {
      outputDir: "generated",
      template,
      slides: [{ output: "01.png", source: "assets/raw.png", title: { lines: ["One"] } }],
    });

    const plans = await renderFromManifest({
      manifestPath,
      baseDir: workspace,
      outputDir: "custom-output",
      slideOutput: "01.png",
      dryRun: true,
    });

    expect(plans).toEqual([
      {
        output: "01.png",
        sourcePath: path.join(workspace, "assets", "raw.png"),
        outputPath: path.join(workspace, "custom-output", "01.png"),
      },
    ]);
  });
});

async function writeManifest(manifestPath: string, manifest: ManifestConfig): Promise<void> {
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}
