export type GradientStop = {
  offset: string;
  color: string;
};

export type CanvasConfig = {
  width: number;
  height: number;
};

export type RectConfig = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
};

export type PhoneButtonConfig = RectConfig & {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
};

export type PhoneConfig = {
  outer: RectConfig;
  screen: RectConfig;
  buttons?: PhoneButtonConfig[];
  dropShadow?: {
    dx?: number;
    dy?: number;
    blur?: number;
    color?: string;
    opacity?: number;
  };
};

export type TextConfig = {
  lines?: string[];
  text?: string;
  top: number;
  fontSize: number;
  lineHeight?: number;
  fontWeight?: number;
  color?: string;
  shadowColor?: string;
  shadowOpacity?: number;
  shadowDy?: number;
  shadowBlur?: number;
  fontFamily?: string;
};

export type TemplateConfig = {
  canvas: CanvasConfig;
  background: {
    stops: GradientStop[];
  };
  phone: PhoneConfig;
  title: TextConfig;
};

export type TemplateOverride = Partial<Omit<TemplateConfig, "background" | "phone" | "title">> & {
  background?: Partial<TemplateConfig["background"]>;
  phone?: Partial<Omit<PhoneConfig, "outer" | "screen" | "dropShadow">> & {
    outer?: Partial<RectConfig>;
    screen?: Partial<RectConfig>;
    dropShadow?: Partial<NonNullable<PhoneConfig["dropShadow"]>>;
  };
  title?: Partial<TextConfig>;
};

export type SlideConfig = {
  output: string;
  source: string;
  title: Partial<TextConfig> & {
    lines?: string[];
    text?: string;
  };
  subtitle?: Partial<TextConfig> & {
    text: string;
  };
  template?: TemplateOverride;
};

export type ManifestConfig = {
  outputDir: string;
  template: TemplateConfig;
  slides: SlideConfig[];
};

export type RenderPlan = {
  output: string;
  sourcePath: string;
  outputPath: string;
};

export type RenderOptions = {
  manifestPath: string;
  baseDir?: string;
  outputDir?: string;
  slideOutput?: string;
  dryRun?: boolean;
};
