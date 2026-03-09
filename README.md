# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Visual color selection with an intuitive circular color picker
- **Dual Selection Modes**:
  - **Free Selection Mode**: Click anywhere on the color wheel to add colors, drag to adjust
  - **Recommendation Mode**: AI-powered color harmony suggestions based on color theory
- **Color Harmony Algorithms**: Professional color schemes including:
  - Complementary (互补色)
  - Analogous (类似色)
  - Triadic (三角色)
  - Split Complementary (分裂互补)
  - Tetradic (四角色)
  - Monochromatic (单色系)
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Theory & Algorithms

This application implements professional color harmony algorithms based on the HSL color wheel:

### Color Harmony Schemes

1. **Complementary (互补色)**: Colors opposite on the color wheel (180° apart) - creates high contrast
2. **Analogous (类似色)**: Colors adjacent on the color wheel (±30°) - creates harmonious blends
3. **Triadic (三角色)**: Three colors equally spaced on the color wheel (120° apart) - balanced and vibrant
4. **Split Complementary (分裂互补)**: One color plus the two adjacent to its complement - high contrast with less tension
5. **Tetradic (四角色)**: Two complementary color pairs (rectangle on color wheel) - rich and complex
6. **Monochromatic (单色系)**: Variations in lightness and saturation of a single hue - elegant and cohesive

### Algorithm Implementation

The color recommendation system uses HSL (Hue, Saturation, Lightness) color space for intuitive manipulation:

```typescript
// Example: Generate complementary colors
function generateComplementary(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  const complementary = {
    ...hsl,
    h: normalizeHue(hsl.h + 180), // 180° opposite
  };
  return [baseColor, hslToHex(complementary)];
}
```

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
# or
yarn install
```

## Develop

Run the Next.js development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Testing

Run the test suite to verify color utility functions:

```bash
npm test
# or
npm run test:watch  # Run in watch mode
```

The test suite covers:
- HEX to HSL color conversion
- HSL to HEX color conversion
- All color harmony algorithms (complementary, analogous, triadic, etc.)
- Color wheel geometry calculations

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or
yarn preview
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or
yarn deploy
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

### Example API Call:

```bash
# Generate a gradient with recommended complementary colors
curl "https://gbg.nuclearrockstone.xyz/api?colors=hex_5135FF&colors=hex_B2FF00&width=1200&height=800"
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for gradient generation
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main page with color picker
├── components/
│   ├── ui/                   # UI components (Button, Card, Input)
│   ├── ColorWheel.tsx        # Interactive color wheel component
│   └── ColorPicker.tsx       # Main color picker with dual modes
├── hooks/
│   └── useGradientGenerator.tsx  # Hook for gradient generation
├── lib/
│   ├── services/
│   │   └── gradientGenerator.ts  # SVG gradient generation logic
│   ├── __tests__/
│   │   └── colorUtils.test.ts    # Unit tests for color utilities
│   ├── colorUtils.ts         # Color theory algorithms & conversions
│   ├── constants.ts          # Color presets
│   └── utils.ts              # Utility functions
```

## Color Picker Usage Guide

### Free Selection Mode (自由选择)

1. Click anywhere on the color wheel to add a new color
2. Drag existing color indicators to adjust their hue and saturation
3. Click the trash icon to remove a color
4. Use the input field to enter exact HEX values
5. Maximum 8 colors supported

### Recommendation Mode (推荐配色)

1. Select a base color using the color picker
2. Choose from 6 professionally designed harmony schemes:
   - **互补色**: High contrast, great for call-to-action elements
   - **类似色**: Smooth transitions, ideal for backgrounds
   - **三角色**: Balanced and vibrant, perfect for playful designs
   - **分裂互补**: Dynamic yet balanced
   - **四角色**: Rich and diverse color palettes
   - **单色系**: Sophisticated and elegant

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Color Theory References

- [Color Wheel Theory](https://htmlcolorcodes.com/color-wheel/)
- [HSL Color Space](https://en.wikipedia.org/wiki/HSL_and_HSV)
- [Color Harmony](https://en.wikipedia.org/wiki/Harmony_(color))
