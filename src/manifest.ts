import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ManifestConfig, TemplateConfig, TemplateOverride, TextConfig } from "./types.js";

export async function loadManifest(manifestPath: string): Promise<ManifestConfig> {
  const raw = await readFile(manifestPath, "utf8");
  const manifest = JSON.parse(raw) as ManifestConfig;
  validateManifest(manifest, manifestPath);
  return manifest;
}

export function manifestBaseDir(manifestPath: string): string {
  return path.dirname(manifestPath);
}

export function validateManifest(manifest: ManifestConfig, manifestPath = "manifest"): void {
  if (!manifest.outputDir) {
    throw new Error(`${manifestPath}: outputDir is required`);
  }

  if (!manifest.template?.canvas?.width || !manifest.template.canvas.height) {
    throw new Error(`${manifestPath}: template.canvas.width and template.canvas.height are required`);
  }

  if (!manifest.template.background?.stops?.length) {
    throw new Error(`${manifestPath}: template.background.stops requires at least one stop`);
  }

  if (!manifest.template.phone?.outer || !manifest.template.phone.screen) {
    throw new Error(`${manifestPath}: template.phone.outer and template.phone.screen are required`);
  }

  if (!manifest.template.title) {
    throw new Error(`${manifestPath}: template.title is required`);
  }

  if (!manifest.slides?.length) {
    throw new Error(`${manifestPath}: slides requires at least one slide`);
  }

  for (const slide of manifest.slides) {
    if (!slide.output) {
      throw new Error(`${manifestPath}: every slide requires output`);
    }
    if (!slide.source) {
      throw new Error(`${manifestPath}: ${slide.output} requires source`);
    }
    const mergedTitle = mergeTextConfig(manifest.template.title, slide.title);
    textLines(mergedTitle);
  }
}

export function mergeTextConfig(base: TextConfig, override: Partial<TextConfig> = {}): TextConfig {
  return {
    ...base,
    ...override,
    lines: override.lines ?? base.lines,
    text: override.text ?? base.text,
  };
}

export function mergeTemplateConfig(base: TemplateConfig, override: TemplateOverride = {}): TemplateConfig {
  return {
    ...base,
    ...override,
    canvas: {
      ...base.canvas,
      ...override.canvas,
    },
    background: {
      ...base.background,
      ...override.background,
      stops: override.background?.stops ?? base.background.stops,
    },
    phone: {
      ...base.phone,
      ...override.phone,
      outer: {
        ...base.phone.outer,
        ...override.phone?.outer,
      },
      screen: {
        ...base.phone.screen,
        ...override.phone?.screen,
      },
      buttons: override.phone?.buttons ?? base.phone.buttons,
      dropShadow: {
        ...base.phone.dropShadow,
        ...override.phone?.dropShadow,
      },
    },
    title: mergeTextConfig(base.title, override.title),
  };
}

export function textLines(config: TextConfig): string[] {
  if (config.lines?.length) {
    return config.lines;
  }

  if (config.text) {
    return config.text.split("\n");
  }

  throw new Error("Text config requires lines or text");
}
