import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { loadManifest, manifestBaseDir, mergeTemplateConfig } from "./manifest.js";
import { resolveFromBase, relativePath } from "./path-utils.js";
import {
  renderBackgroundSvg,
  renderPhoneBaseSvg,
  renderPhoneOverlaySvg,
  renderTextSvg,
} from "./svg.js";
import type { ManifestConfig, PhoneConfig, RenderOptions, RenderPlan, SlideConfig, TemplateConfig } from "./types.js";

export async function renderFromManifest(options: RenderOptions): Promise<RenderPlan[]> {
  const manifestPath = path.resolve(options.manifestPath);
  const manifest = await loadManifest(manifestPath);
  const baseDir = options.baseDir ? path.resolve(options.baseDir) : manifestBaseDir(manifestPath);
  const outputDir = resolveFromBase(baseDir, options.outputDir ?? manifest.outputDir);
  const slides = selectSlides(manifest, options.slideOutput);
  const plans = slides.map((slide) => buildRenderPlan(baseDir, outputDir, slide));

  for (const plan of plans) {
    assertFileExists(plan.sourcePath, `Source for ${plan.output}`);
  }

  if (options.dryRun) {
    return plans;
  }

  for (const slide of slides) {
    await renderSlide({
      baseDir,
      outputDir,
      manifestTemplate: manifest.template,
      slide,
    });
  }

  return plans;
}

export async function renderSlide(params: {
  baseDir: string;
  outputDir: string;
  manifestTemplate: TemplateConfig;
  slide: SlideConfig;
}): Promise<string> {
  const template = mergeTemplateConfig(params.manifestTemplate, params.slide.template);
  const sourcePath = resolveFromBase(params.baseDir, params.slide.source);
  const outputPath = path.resolve(params.outputDir, params.slide.output);

  assertFileExists(sourcePath, `Source for ${params.slide.output}`);
  await mkdir(path.dirname(outputPath), { recursive: true });

  const screenshot = await renderClippedScreenshot(sourcePath, template.phone);

  await sharp(renderBackgroundSvg(template))
    .composite([
      {
        input: renderPhoneBaseSvg(template),
        left: 0,
        top: 0,
      },
      {
        input: screenshot,
        left: template.phone.screen.x,
        top: template.phone.screen.y,
      },
      {
        input: renderPhoneOverlaySvg(template),
        left: 0,
        top: 0,
      },
      {
        input: renderTextSvg(template, params.slide.title, params.slide.subtitle),
        left: 0,
        top: 0,
      },
    ])
    .png({
      compressionLevel: 9,
      adaptiveFiltering: true,
    })
    .toFile(outputPath);

  return outputPath;
}

export function selectSlides(manifest: ManifestConfig, slideOutput?: string): SlideConfig[] {
  if (!slideOutput) {
    return manifest.slides;
  }

  const slides = manifest.slides.filter((slide) => slide.output === slideOutput);
  if (slides.length === 0) {
    throw new Error(`No slide found with output "${slideOutput}"`);
  }

  return slides;
}

export function buildRenderPlan(baseDir: string, outputDir: string, slide: SlideConfig): RenderPlan {
  return {
    output: slide.output,
    sourcePath: resolveFromBase(baseDir, slide.source),
    outputPath: path.resolve(outputDir, slide.output),
  };
}

export function assertFileExists(filePath: string, label: string): void {
  if (!existsSync(filePath)) {
    throw new Error(`${label} does not exist: ${filePath}`);
  }
}

export function formatRenderPlan(baseDir: string, plan: RenderPlan): string {
  return `${plan.output}: ${relativePath(baseDir, plan.sourcePath)} -> ${relativePath(baseDir, plan.outputPath)}`;
}

async function renderClippedScreenshot(sourcePath: string, phone: PhoneConfig): Promise<Buffer> {
  const screen = phone.screen;
  const screenshot = await sharp(sourcePath)
    .resize({
      width: screen.width,
      height: screen.height,
      fit: "cover",
      position: "top",
      kernel: sharp.kernel.lanczos3,
    })
    .png()
    .toBuffer();

  const mask = Buffer.from(`
<svg width="${screen.width}" height="${screen.height}" viewBox="0 0 ${screen.width} ${screen.height}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="${screen.width}" height="${screen.height}" rx="${screen.radius}" fill="#ffffff" />
</svg>`);

  return sharp(screenshot)
    .ensureAlpha()
    .composite([
      {
        input: mask,
        blend: "dest-in",
      },
    ])
    .png()
    .toBuffer();
}
