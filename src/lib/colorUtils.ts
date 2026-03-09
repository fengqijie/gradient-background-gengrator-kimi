export interface HSLColor {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export type HarmonyType = 
  | 'complementary' 
  | 'analogous' 
  | 'triadic' 
  | 'splitComplementary' 
  | 'tetradic' 
  | 'monochromatic';

export interface HarmonyScheme {
  type: HarmonyType;
  name: string;
  description: string;
  colors: string[];
}

// HEX to HSL conversion
export function hexToHsl(hex: string): HSLColor {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return { h: 0, s: 0, l: 0 };
  }

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

// HSL to HEX conversion
export function hslToHex(hsl: HSLColor): string {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

// Normalize hue to 0-360 range
export function normalizeHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

// Generate complementary color scheme (180° apart)
export function generateComplementary(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  const complementary = {
    ...hsl,
    h: normalizeHue(hsl.h + 180),
  };
  return [baseColor, hslToHex(complementary)];
}

// Generate analogous color scheme (±30°)
export function generateAnalogous(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex({ ...hsl, h: normalizeHue(hsl.h - 30) }),
    baseColor,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 30) }),
  ];
}

// Generate triadic color scheme (120° apart)
export function generateTriadic(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 120) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 240) }),
  ];
}

// Generate split complementary color scheme
export function generateSplitComplementary(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 150) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 210) }),
  ];
}

// Generate tetradic (rectangle) color scheme
export function generateTetradic(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 60) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 180) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 240) }),
  ];
}

// Generate monochromatic color scheme
export function generateMonochromatic(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex({ ...hsl, l: Math.max(10, hsl.l - 30) }),
    hslToHex({ ...hsl, l: Math.max(20, hsl.l - 15) }),
    baseColor,
    hslToHex({ ...hsl, l: Math.min(90, hsl.l + 15) }),
  ];
}

// Generate all harmony schemes for a base color
export function generateAllHarmonies(baseColor: string): HarmonyScheme[] {
  return [
    {
      type: 'complementary',
      name: '互补色',
      description: '色轮上相对的颜色，对比强烈',
      colors: generateComplementary(baseColor),
    },
    {
      type: 'analogous',
      name: '类似色',
      description: '色轮上相邻的颜色，和谐统一',
      colors: generateAnalogous(baseColor),
    },
    {
      type: 'triadic',
      name: '三角色',
      description: '色轮上等距的三种颜色，平衡鲜明',
      colors: generateTriadic(baseColor),
    },
    {
      type: 'splitComplementary',
      name: '分裂互补',
      description: '一种颜色与其互补色两侧的颜色',
      colors: generateSplitComplementary(baseColor),
    },
    {
      type: 'tetradic',
      name: '四角色',
      description: '两组互补色，丰富多彩',
      colors: generateTetradic(baseColor),
    },
    {
      type: 'monochromatic',
      name: '单色系',
      description: '同一色相的不同明度',
      colors: generateMonochromatic(baseColor),
    },
  ];
}

// Get color at specific angle on color wheel
export function getColorAtAngle(angle: number, saturation: number = 85, lightness: number = 50): string {
  return hslToHex({
    h: normalizeHue(angle),
    s: saturation,
    l: lightness,
  });
}

// Calculate angle from center point for color wheel interaction
export function getAngleFromPoint(centerX: number, centerY: number, x: number, y: number): number {
  const dx = x - centerX;
  const dy = y - centerY;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  angle = angle + 90; // Adjust so 0 is at top
  return normalizeHue(angle);
}

// Check if a point is within the color wheel
export function isPointInWheel(centerX: number, centerY: number, radius: number, x: number, y: number): boolean {
  const dx = x - centerX;
  const dy = y - centerY;
  return Math.sqrt(dx * dx + dy * dy) <= radius;
}

// Generate gradient colors for color wheel background
export function generateWheelGradient(): string {
  const colors: string[] = [];
  for (let i = 0; i <= 360; i += 10) {
    colors.push(hslToHex({ h: i, s: 100, l: 50 }));
  }
  return `conic-gradient(${colors.map((c, i) => `${c} ${i * (360 / colors.length)}deg`).join(', ')})`;
}
