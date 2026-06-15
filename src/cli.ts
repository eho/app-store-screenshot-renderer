#!/usr/bin/env node
import path from "node:path";
import { formatRenderPlan, renderFromManifest } from "./render.js";

type CliOptions = {
  configPath: string;
  baseDir?: string;
  outputDir?: string;
  slideOutput?: string;
  dryRun: boolean;
};

const DEFAULT_CONFIG_PATH = "app-store-screenshots.json";

export function usage(): string {
  return [
    "Render App Store screenshot marketing images.",
    "",
    "Usage:",
    "  app-store-screenshot-renderer --config app-store-screenshots.json",
    "  app-store-screenshot-renderer --config screenshots.json --out-dir output",
    "  app-store-screenshot-renderer --config screenshots.json --base-dir /path/to/app",
    "  app-store-screenshot-renderer --config screenshots.json --slide 03.png",
    "",
    "Options:",
    "  --config <path>   Manifest JSON path. Defaults to app-store-screenshots.json",
    "  --base-dir <path> Resolve manifest source/output paths from this directory",
    "  --out-dir <path>  Override manifest outputDir",
    "  --slide <output>  Render one slide by its output filename",
    "  --dry-run         Print render plan without writing files",
    "  --help            Show this help",
  ].join("\n");
}

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    configPath: DEFAULT_CONFIG_PATH,
    dryRun: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--help" || arg === "-h") {
      console.log(usage());
      process.exit(0);
    }

    if (arg === "--dry-run") {
      options.dryRun = true;
      continue;
    }

    if (arg === "--config") {
      options.configPath = readRequiredArg(argv, index, arg);
      index += 1;
      continue;
    }

    if (arg === "--out-dir") {
      options.outputDir = readRequiredArg(argv, index, arg);
      index += 1;
      continue;
    }

    if (arg === "--base-dir") {
      options.baseDir = readRequiredArg(argv, index, arg);
      index += 1;
      continue;
    }

    if (arg === "--slide") {
      options.slideOutput = readRequiredArg(argv, index, arg);
      index += 1;
      continue;
    }

    throw new Error(`Unknown argument: ${arg}\n\n${usage()}`);
  }

  return options;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const manifestPath = path.resolve(options.configPath);
  const plans = await renderFromManifest({
    manifestPath,
    baseDir: options.baseDir,
    outputDir: options.outputDir,
    slideOutput: options.slideOutput,
    dryRun: options.dryRun,
  });
  const baseDir = path.dirname(manifestPath);

  for (const plan of plans) {
    if (options.dryRun) {
      console.log(formatRenderPlan(baseDir, plan));
    } else {
      console.log(`Rendered ${path.relative(process.cwd(), plan.outputPath)}`);
    }
  }
}

function readRequiredArg(argv: string[], index: number, flag: string): string {
  const value = argv[index + 1];
  if (!value || value.startsWith("--")) {
    throw new Error(`${flag} requires a value`);
  }
  return value;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  });
}
