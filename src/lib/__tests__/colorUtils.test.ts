import {
  hexToHsl,
  hslToHex,
  normalizeHue,
  generateComplementary,
  generateAnalogous,
  generateTriadic,
  generateSplitComplementary,
  generateTetradic,
  generateMonochromatic,
  generateAllHarmonies,
  getAngleFromPoint,
  isPointInWheel,
} from '../colorUtils';

describe('Color Utils', () => {
  describe('hexToHsl', () => {
    it('should convert red hex to HSL correctly', () => {
      const result = hexToHsl('#FF0000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert green hex to HSL correctly', () => {
      const result = hexToHsl('#00FF00');
      expect(result.h).toBe(120);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert blue hex to HSL correctly', () => {
      const result = hexToHsl('#0000FF');
      expect(result.h).toBe(240);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert white hex to HSL correctly', () => {
      const result = hexToHsl('#FFFFFF');
      expect(result.s).toBe(0);
      expect(result.l).toBe(100);
    });

    it('should convert black hex to HSL correctly', () => {
      const result = hexToHsl('#000000');
      expect(result.s).toBe(0);
      expect(result.l).toBe(0);
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to red hex correctly', () => {
      const result = hslToHex({ h: 0, s: 100, l: 50 });
      expect(result).toBe('#FF0000');
    });

    it('should convert HSL to green hex correctly', () => {
      const result = hslToHex({ h: 120, s: 100, l: 50 });
      expect(result).toBe('#00FF00');
    });

    it('should convert HSL to blue hex correctly', () => {
      const result = hslToHex({ h: 240, s: 100, l: 50 });
      expect(result).toBe('#0000FF');
    });

    it('should convert HSL to white hex correctly', () => {
      const result = hslToHex({ h: 0, s: 0, l: 100 });
      expect(result).toBe('#FFFFFF');
    });

    it('should convert HSL to black hex correctly', () => {
      const result = hslToHex({ h: 0, s: 0, l: 0 });
      expect(result).toBe('#000000');
    });
  });

  describe('normalizeHue', () => {
    it('should return same value for valid hue', () => {
      expect(normalizeHue(180)).toBe(180);
      expect(normalizeHue(0)).toBe(0);
      expect(normalizeHue(360)).toBe(0);
    });

    it('should wrap around for values > 360', () => {
      expect(normalizeHue(450)).toBe(90);
      expect(normalizeHue(720)).toBe(0);
    });

    it('should wrap around for negative values', () => {
      expect(normalizeHue(-90)).toBe(270);
      expect(normalizeHue(-360)).toBe(0);
    });
  });

  describe('generateComplementary', () => {
    it('should generate complementary colors', () => {
      const result = generateComplementary('#FF0000');
      expect(result).toHaveLength(2);
      expect(result[0]).toBe('#FF0000');
      // Complementary of red (0°) is cyan (~180°)
      expect(result[1]).toMatch(/^#[0-9A-F]{6}$/);
    });
  });

  describe('generateAnalogous', () => {
    it('should generate analogous colors', () => {
      const result = generateAnalogous('#FF0000');
      expect(result).toHaveLength(3);
      expect(result[1]).toBe('#FF0000'); // Base color in middle
      expect(result[0]).toMatch(/^#[0-9A-F]{6}$/);
      expect(result[2]).toMatch(/^#[0-9A-F]{6}$/);
    });
  });

  describe('generateTriadic', () => {
    it('should generate triadic colors', () => {
      const result = generateTriadic('#FF0000');
      expect(result).toHaveLength(3);
      expect(result[0]).toBe('#FF0000');
      expect(result[1]).toMatch(/^#[0-9A-F]{6}$/);
      expect(result[2]).toMatch(/^#[0-9A-F]{6}$/);
    });
  });

  describe('generateSplitComplementary', () => {
    it('should generate split complementary colors', () => {
      const result = generateSplitComplementary('#FF0000');
      expect(result).toHaveLength(3);
      expect(result[0]).toBe('#FF0000');
      expect(result[1]).toMatch(/^#[0-9A-F]{6}$/);
      expect(result[2]).toMatch(/^#[0-9A-F]{6}$/);
    });
  });

  describe('generateTetradic', () => {
    it('should generate tetradic colors', () => {
      const result = generateTetradic('#FF0000');
      expect(result).toHaveLength(4);
      expect(result[0]).toBe('#FF0000');
      expect(result[1]).toMatch(/^#[0-9A-F]{6}$/);
      expect(result[2]).toMatch(/^#[0-9A-F]{6}$/);
      expect(result[3]).toMatch(/^#[0-9A-F]{6}$/);
    });
  });

  describe('generateMonochromatic', () => {
    it('should generate monochromatic colors', () => {
      const result = generateMonochromatic('#FF0000');
      expect(result).toHaveLength(4);
      expect(result[2]).toBe('#FF0000'); // Base color
      expect(result[0]).toMatch(/^#[0-9A-F]{6}$/);
      expect(result[1]).toMatch(/^#[0-9A-F]{6}$/);
      expect(result[3]).toMatch(/^#[0-9A-F]{6}$/);
    });

    it('should keep hue constant for all monochromatic colors', () => {
      const baseColor = '#5135FF';
      const result = generateMonochromatic(baseColor);
      
      const baseHsl = hexToHsl(baseColor);
      result.forEach(color => {
        const hsl = hexToHsl(color);
        expect(hsl.h).toBe(baseHsl.h);
      });
    });
  });

  describe('generateAllHarmonies', () => {
    it('should generate all harmony schemes', () => {
      const result = generateAllHarmonies('#FF0000');
      expect(result).toHaveLength(6);
      
      const types = result.map(r => r.type);
      expect(types).toContain('complementary');
      expect(types).toContain('analogous');
      expect(types).toContain('triadic');
      expect(types).toContain('splitComplementary');
      expect(types).toContain('tetradic');
      expect(types).toContain('monochromatic');
    });

    it('should include name and description for each scheme', () => {
      const result = generateAllHarmonies('#FF0000');
      result.forEach(scheme => {
        expect(scheme.name).toBeDefined();
        expect(scheme.description).toBeDefined();
        expect(scheme.colors).toBeDefined();
        expect(scheme.colors.length).toBeGreaterThan(0);
      });
    });
  });

  describe('getAngleFromPoint', () => {
    it('should calculate correct angle for top point', () => {
      const angle = getAngleFromPoint(100, 100, 100, 0);
      expect(angle).toBe(0);
    });

    it('should calculate correct angle for right point', () => {
      const angle = getAngleFromPoint(100, 100, 200, 100);
      expect(angle).toBe(90);
    });

    it('should calculate correct angle for bottom point', () => {
      const angle = getAngleFromPoint(100, 100, 100, 200);
      expect(angle).toBe(180);
    });

    it('should calculate correct angle for left point', () => {
      const angle = getAngleFromPoint(100, 100, 0, 100);
      expect(angle).toBe(270);
    });
  });

  describe('isPointInWheel', () => {
    it('should return true for point inside wheel', () => {
      expect(isPointInWheel(100, 100, 50, 100, 100)).toBe(true);
      expect(isPointInWheel(100, 100, 50, 120, 100)).toBe(true);
    });

    it('should return false for point outside wheel', () => {
      expect(isPointInWheel(100, 100, 50, 200, 100)).toBe(false);
      expect(isPointInWheel(100, 100, 50, 100, 200)).toBe(false);
    });

    it('should return true for point on edge', () => {
      expect(isPointInWheel(100, 100, 50, 150, 100)).toBe(true);
    });
  });
});
