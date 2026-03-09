'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  generateAllHarmonies,
  HarmonyScheme,
  HarmonyType,
} from '@/lib/colorUtils';
import {
  Palette,
  Sparkles,
  Trash2,
  Plus,
  Check,
  RefreshCw,
} from 'lucide-react';

type SelectionMode = 'free' | 'recommend';

interface ColorPickerProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
  className?: string;
}

const HARMONY_TYPE_LABELS: Record<HarmonyType, string> = {
  complementary: '互补色',
  analogous: '类似色',
  triadic: '三角色',
  splitComplementary: '分裂互补',
  tetradic: '四角色',
  monochromatic: '单色系',
};

export function ColorPicker({
  colors,
  onColorsChange,
  maxColors = 8,
  className,
}: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [baseColor, setBaseColor] = useState<string>('#5135FF');
  const [selectedHarmony, setSelectedHarmony] = useState<HarmonyType | null>(null);
  const [newColorInput, setNewColorInput] = useState('');

  // Generate harmony schemes based on base color
  const harmonySchemes = useMemo(() => {
    return generateAllHarmonies(baseColor);
  }, [baseColor]);

  // Apply harmony scheme
  const applyHarmony = useCallback(
    (scheme: HarmonyScheme) => {
      setSelectedHarmony(scheme.type);
      onColorsChange(scheme.colors.slice(0, maxColors));
    },
    [maxColors, onColorsChange]
  );

  // Handle color removal
  const removeColor = useCallback(
    (index: number) => {
      if (colors.length > 1) {
        const newColors = colors.filter((_, i) => i !== index);
        onColorsChange(newColors);
      }
    },
    [colors, onColorsChange]
  );

  // Handle color update from input
  const updateColor = useCallback(
    (index: number, newColor: string) => {
      const newColors = [...colors];
      newColors[index] = newColor;
      onColorsChange(newColors);
    },
    [colors, onColorsChange]
  );

  // Add color from input
  const addColorFromInput = useCallback(() => {
    if (newColorInput && colors.length < maxColors) {
      let color = newColorInput;
      if (!color.startsWith('#')) {
        color = '#' + color;
      }
      onColorsChange([...colors, color]);
      setNewColorInput('');
    }
  }, [newColorInput, colors, maxColors, onColorsChange]);

  // Randomize colors
  const randomizeColors = useCallback(() => {
    const randomColors = Array.from({ length: Math.min(4, maxColors) }, () => {
      const hue = Math.floor(Math.random() * 360);
      const saturation = 60 + Math.floor(Math.random() * 40);
      const lightness = 40 + Math.floor(Math.random() * 30);
      return `#${Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, '0')}`;
    });
    onColorsChange(randomColors);
    setSelectedHarmony(null);
  }, [maxColors, onColorsChange]);

  return (
    <Card className={cn('p-6 space-y-6', className)}>
      {/* Mode Selection */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">色彩选择</h2>
        </div>
        <div className="flex bg-muted rounded-lg p-1">
          <button
            onClick={() => setMode('free')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-md transition-all',
              mode === 'free'
                ? 'bg-background shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            自由选择
          </button>
          <button
            onClick={() => setMode('recommend')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-md transition-all',
              mode === 'recommend'
                ? 'bg-background shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            推荐配色
          </button>
        </div>
      </div>

      {/* Color Count */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">当前颜色</span>
        <span className="font-mono bg-muted px-2 py-1 rounded-md">
          {colors.length}/{maxColors}
        </span>
      </div>

      {mode === 'free' ? (
        /* Free Selection Mode */
        <div className="space-y-4">
          <ColorWheel
            selectedColors={colors}
            onColorsChange={onColorsChange}
            maxColors={maxColors}
            className="mx-auto"
          />

          {/* Color List */}
          <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
            {colors.map((color, index) => (
              <div key={index} className="flex items-center gap-2 group">
                <div
                  className="w-8 h-8 rounded-lg border-2 border-border shadow-sm flex-shrink-0"
                  style={{ backgroundColor: color }}
                />
                <Input
                  type="text"
                  value={color.toUpperCase()}
                  onChange={(e) => updateColor(index, e.target.value)}
                  className="font-mono text-sm h-9"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeColor(index)}
                  disabled={colors.length <= 1}
                  className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Add Color Input */}
          {colors.length < maxColors && (
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={newColorInput || '#000000'}
                onChange={(e) => setNewColorInput(e.target.value)}
                className="w-10 h-10 p-1 rounded-lg cursor-pointer flex-shrink-0"
              />
              <Input
                type="text"
                placeholder="#000000"
                value={newColorInput.toUpperCase()}
                onChange={(e) => setNewColorInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addColorFromInput()}
                className="font-mono text-sm h-10"
              />
              <Button
                onClick={addColorFromInput}
                disabled={!newColorInput}
                size="icon"
                className="h-10 w-10"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          )}

          <Button
            variant="outline"
            onClick={randomizeColors}
            className="w-full"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            随机颜色
          </Button>
        </div>
      ) : (
        /* Recommend Mode */
        <div className="space-y-4">
          {/* Base Color Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              选择基础颜色
            </label>
            <div className="flex items-center gap-3">
              <Input
                type="color"
                value={baseColor}
                onChange={(e) => setBaseColor(e.target.value)}
                className="w-14 h-14 p-1 rounded-xl cursor-pointer"
              />
              <div className="flex-1">
                <Input
                  type="text"
                  value={baseColor.toUpperCase()}
                  onChange={(e) => setBaseColor(e.target.value)}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  系统将根据此颜色推荐最佳配色方案
                </p>
              </div>
            </div>
          </div>

          {/* Harmony Schemes */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              推荐配色方案
            </label>
            <div className="grid grid-cols-1 gap-2 max-h-[280px] overflow-y-auto pr-1">
              {harmonySchemes.map((scheme) => (
                <button
                  key={scheme.type}
                  onClick={() => applyHarmony(scheme)}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left',
                    selectedHarmony === scheme.type
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  )}
                >
                  {/* Color Preview */}
                  <div className="flex -space-x-1">
                    {scheme.colors.map((color, i) => (
                      <div
                        key={i}
                        className="w-6 h-6 rounded-full border-2 border-background shadow-sm"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">
                        {scheme.name}
                      </span>
                      {selectedHarmony === scheme.type && (
                        <Check className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {scheme.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Current Colors Preview */}
          <div className="pt-2 border-t border-border">
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              当前配色
            </label>
            <div className="flex flex-wrap gap-2">
              {colors.map((color, index) => (
                <div
                  key={index}
                  className="w-10 h-10 rounded-lg border-2 border-border shadow-sm"
                  style={{ backgroundColor: color }}
                  title={color.toUpperCase()}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
