import type { CanvasConfig, PhoneButtonConfig, PhoneConfig, TemplateConfig, TextConfig } from "./types.js";
import { mergeTextConfig, textLines } from "./manifest.js";
import { escapeXml } from "./xml.js";

const DEFAULT_FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';

export function renderBackgroundSvg(template: TemplateConfig): Buffer {
  const stops = template.background.stops
    .map((stop) => `<stop offset="${escapeXml(stop.offset)}" stop-color="${escapeXml(stop.color)}" />`)
    .join("\n");

  return Buffer.from(`
<svg width="${template.canvas.width}" height="${template.canvas.height}" viewBox="0 0 ${template.canvas.width} ${template.canvas.height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="appStoreBackground" x1="0" y1="0" x2="0" y2="1">
      ${stops}
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#appStoreBackground)" />
</svg>`);
}

export function renderPhoneBaseSvg(template: TemplateConfig): Buffer {
  const { canvas, phone } = template;
  const outer = phone.outer;
  const shadow = phone.dropShadow ?? {};
  const buttons = phone.buttons ?? defaultButtons(phone);

  return Buffer.from(`
<svg width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="phoneDropShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="${shadow.dx ?? 0}" dy="${shadow.dy ?? 10}" stdDeviation="${shadow.blur ?? 9}" flood-color="${escapeXml(shadow.color ?? "#173926")}" flood-opacity="${shadow.opacity ?? 0.18}"/>
    </filter>
    <linearGradient id="outerEdge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#6f746f"/>
      <stop offset="20%" stop-color="#111312"/>
      <stop offset="55%" stop-color="#030403"/>
      <stop offset="82%" stop-color="#737873"/>
      <stop offset="100%" stop-color="#0a0c0b"/>
    </linearGradient>
  </defs>

  ${buttons.map(renderButton).join("\n")}

  <rect
    x="${outer.x}"
    y="${outer.y}"
    width="${outer.width}"
    height="${outer.height}"
    rx="${outer.radius}"
    fill="#050605"
    filter="url(#phoneDropShadow)"
  />
  <rect
    x="${outer.x + 6}"
    y="${outer.y + 6}"
    width="${outer.width - 12}"
    height="${outer.height - 12}"
    rx="${outer.radius - 5}"
    fill="none"
    stroke="url(#outerEdge)"
    stroke-width="10"
  />
</svg>`);
}

export function renderPhoneOverlaySvg(template: TemplateConfig): Buffer {
  const { canvas, phone } = template;
  const outer = phone.outer;
  const screen = phone.screen;

  return Buffer.from(`
<svg width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bezelHighlight" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#777c77" stop-opacity="0.75"/>
      <stop offset="10%" stop-color="#050605" stop-opacity="1"/>
      <stop offset="50%" stop-color="#050605" stop-opacity="1"/>
      <stop offset="91%" stop-color="#6e736e" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#080908" stop-opacity="1"/>
    </linearGradient>
  </defs>

  <rect
    x="${screen.x - 8}"
    y="${screen.y - 8}"
    width="${screen.width + 16}"
    height="${screen.height + 16}"
    rx="${screen.radius + 8}"
    fill="none"
    stroke="#040504"
    stroke-width="16"
  />
  <rect
    x="${outer.x + 2}"
    y="${outer.y + 2}"
    width="${outer.width - 4}"
    height="${outer.height - 4}"
    rx="${outer.radius - 2}"
    fill="none"
    stroke="url(#bezelHighlight)"
    stroke-width="9"
  />
  <rect
    x="${outer.x + 17}"
    y="${outer.y + 17}"
    width="${outer.width - 34}"
    height="${outer.height - 34}"
    rx="${outer.radius - 18}"
    fill="none"
    stroke="#171918"
    stroke-width="8"
    opacity="0.9"
  />
  <rect
    x="${screen.x - 4}"
    y="${screen.y - 4}"
    width="${screen.width + 8}"
    height="${screen.height + 8}"
    rx="${screen.radius + 4}"
    fill="none"
    stroke="#111312"
    stroke-width="4"
    opacity="0.75"
  />
</svg>`);
}

export function renderTextSvg(template: TemplateConfig, slideTitle: Partial<TextConfig>, slideSubtitle?: Partial<TextConfig> & { text: string }): Buffer {
  const title = mergeTextConfig(template.title, slideTitle);
  const subtitle = slideSubtitle
    ? mergeTextConfig(
        {
          top: title.top + title.fontSize * (title.lineHeight ?? 1.12) * textLines(title).length + 28,
          fontSize: 58,
          lineHeight: 1,
          fontWeight: 400,
          color: title.color,
          shadowColor: title.shadowColor,
          shadowOpacity: title.shadowOpacity,
          shadowDy: title.shadowDy,
          shadowBlur: title.shadowBlur,
          fontFamily: title.fontFamily,
        },
        slideSubtitle,
      )
    : undefined;

  return Buffer.from(`
<svg width="${template.canvas.width}" height="${template.canvas.height}" viewBox="0 0 ${template.canvas.width} ${template.canvas.height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    ${renderTextFilter("title", title)}
    ${subtitle ? renderTextFilter("subtitle", subtitle) : ""}
  </defs>
  ${renderTextBlock(template.canvas, title, "title")}
  ${subtitle ? renderTextBlock(template.canvas, subtitle, "subtitle") : ""}
</svg>`);
}

function renderTextFilter(id: string, config: TextConfig): string {
  return `
    <filter id="${id}Shadow" x="-20%" y="-35%" width="140%" height="170%">
      <feDropShadow dx="0" dy="${config.shadowDy ?? 8}" stdDeviation="${config.shadowBlur ?? 5}" flood-color="${escapeXml(config.shadowColor ?? "#000000")}" flood-opacity="${config.shadowOpacity ?? 0.35}"/>
    </filter>
  `;
}

function renderTextBlock(canvas: CanvasConfig, config: TextConfig, filterId: string): string {
  const lines = textLines(config);
  const lineHeight = config.lineHeight ?? 1.12;
  const fontWeight = config.fontWeight ?? 700;
  const color = config.color ?? "#ffffff";
  const fontFamily = config.fontFamily ?? DEFAULT_FONT_FAMILY;
  const baselineOffset = config.fontSize * 0.82;

  return lines
    .map((line, index) => {
      const y = config.top + baselineOffset + index * config.fontSize * lineHeight;
      return `
  <text
    x="${canvas.width / 2}"
    y="${y}"
    text-anchor="middle"
    font-family="${escapeXml(fontFamily)}"
    font-size="${config.fontSize}"
    font-weight="${fontWeight}"
    letter-spacing="0"
    fill="${escapeXml(color)}"
    filter="url(#${filterId}Shadow)"
  >${escapeXml(line)}</text>`;
    })
    .join("\n");
}

function renderButton(button: PhoneButtonConfig): string {
  return `<rect x="${button.x}" y="${button.y}" width="${button.width}" height="${button.height}" rx="${button.radius}" fill="${escapeXml(button.fill ?? "#1a1d1b")}" stroke="${escapeXml(button.stroke ?? "#777d77")}" stroke-width="${button.strokeWidth ?? 2}"/>`;
}

function defaultButtons(phone: PhoneConfig): PhoneButtonConfig[] {
  const outer = phone.outer;
  const leftX = outer.x - 12;
  const rightX = outer.x + outer.width - 2;
  return [
    { x: leftX, y: outer.y + 535, width: 20, height: 106, radius: 8 },
    { x: leftX, y: outer.y + 714, width: 20, height: 160, radius: 8 },
    { x: leftX, y: outer.y + 918, width: 20, height: 160, radius: 8 },
    { x: rightX, y: outer.y + 740, width: 20, height: 315, radius: 8 },
  ];
}
