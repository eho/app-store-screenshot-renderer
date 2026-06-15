import { describe, expect, test } from "bun:test";
import { mergeTemplateConfig, mergeTextConfig, selectSlides, textLines, validateManifest } from "../src/index.js";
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

describe("manifest helpers", () => {
  test("merges text while preserving base lines when override omits them", () => {
    expect(mergeTextConfig(template.title, { fontSize: 60 })).toEqual({
      top: 10,
      fontSize: 60,
      lines: ["Default"],
    });
  });

  test("splits newline text into renderable lines", () => {
    expect(textLines({ top: 0, fontSize: 12, text: "One\nTwo" })).toEqual(["One", "Two"]);
  });

  test("merges nested template overrides", () => {
    const merged = mergeTemplateConfig(template, {
      phone: {
        screen: {
          x: 10,
          y: 11,
          width: 90,
          height: 190,
          radius: 18,
        },
      },
    });

    expect(merged.phone.outer).toEqual(template.phone.outer);
    expect(merged.phone.screen.x).toBe(10);
  });

  test("selects one slide by output", () => {
    const manifest: ManifestConfig = {
      outputDir: "output",
      template,
      slides: [
        { output: "01.png", source: "one.png", title: { lines: ["One"] } },
        { output: "02.png", source: "two.png", title: { lines: ["Two"] } },
      ],
    };

    expect(selectSlides(manifest, "02.png")).toEqual([manifest.slides[1]]);
  });

  test("validates required fields", () => {
    const manifest: ManifestConfig = {
      outputDir: "output",
      template,
      slides: [{ output: "01.png", source: "one.png", title: { lines: ["One"] } }],
    };

    expect(() => validateManifest(manifest)).not.toThrow();
    expect(() => selectSlides(manifest, "missing.png")).toThrow("No slide found");
  });
});
