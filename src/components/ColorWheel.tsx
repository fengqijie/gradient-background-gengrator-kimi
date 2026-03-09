'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { getAngleFromPoint, isPointInWheel, hslToHex, hexToHsl, normalizeHue } from '@/lib/colorUtils';

interface ColorWheelProps {
  selectedColors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
  className?: string;
}

const WHEEL_SIZE = 280;
const WHEEL_RADIUS = 120;
const CENTER = WHEEL_SIZE / 2;

export function ColorWheel({
  selectedColors,
  onColorsChange,
  maxColors = 8,
  className,
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState<number | null>(null);
  const [hoveredAngle, setHoveredAngle] = useState<number | null>(null);

  // Draw the color wheel
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);

    // Draw color wheel
    const imageData = ctx.createImageData(WHEEL_SIZE, WHEEL_SIZE);
    const data = imageData.data;

    for (let y = 0; y < WHEEL_SIZE; y++) {
      for (let x = 0; x < WHEEL_SIZE; x++) {
        const dx = x - CENTER;
        const dy = y - CENTER;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= WHEEL_RADIUS) {
          const angle = (Math.atan2(dy, dx) * 180 / Math.PI + 90 + 360) % 360;
          const saturation = Math.min(100, (distance / WHEEL_RADIUS) * 100);
          
          const rgb = hslToRgb(angle, saturation, 50);
          const index = (y * WHEEL_SIZE + x) * 4;
          
          data[index] = rgb.r;
          data[index + 1] = rgb.g;
          data[index + 2] = rgb.b;
          data[index + 3] = 255;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Draw white center (for desaturation)
    const gradient = ctx.createRadialGradient(CENTER, CENTER, 0, CENTER, CENTER, WHEEL_RADIUS * 0.15);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, WHEEL_RADIUS * 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Draw outer border
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, WHEEL_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
  }, []);

  // Helper function to convert HSL to RGB
  const hslToRgb = (h: number, s: number, l: number) => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return {
      r: Math.round(f(0) * 255),
      g: Math.round(f(8) * 255),
      b: Math.round(f(4) * 255),
    };
  };

  // Get color from position on wheel
  const getColorFromPosition = (clientX: number, clientY: number): { color: string; angle: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (!isPointInWheel(CENTER, CENTER, WHEEL_RADIUS, x, y)) {
      return null;
    }

    const angle = getAngleFromPoint(CENTER, CENTER, x, y);
    const dx = x - CENTER;
    const dy = y - CENTER;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const saturation = Math.min(100, (distance / WHEEL_RADIUS) * 100);

    return {
      color: hslToHex({ h: angle, s: saturation, l: 50 }),
      angle,
    };
  };

  // Handle mouse/touch events
  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const result = getColorFromPosition(clientX, clientY);
    if (!result) return;

    // Check if clicking on existing color
    const clickedIndex = selectedColors.findIndex((color) => {
      const hsl = hexToHsl(color);
      const angleDiff = Math.abs(normalizeHue(hsl.h) - result.angle);
      return angleDiff < 15 || angleDiff > 345;
    });

    if (clickedIndex !== -1) {
      setIsDragging(clickedIndex);
    } else if (selectedColors.length < maxColors) {
      // Add new color
      const newColors = [...selectedColors, result.color];
      onColorsChange(newColors);
      setIsDragging(newColors.length - 1);
    }
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const result = getColorFromPosition(clientX, clientY);
    if (result) {
      setHoveredAngle(result.angle);
    }

    if (isDragging !== null && result) {
      const newColors = [...selectedColors];
      newColors[isDragging] = result.color;
      onColorsChange(newColors);
    }
  };

  const handleEnd = () => {
    setIsDragging(null);
    setHoveredAngle(null);
  };

  // Draw selected colors indicators
  const drawIndicators = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Redraw wheel first
    drawWheel();

    // Draw selected color indicators
    selectedColors.forEach((color, index) => {
      const hsl = hexToHsl(color);
      const angleRad = ((hsl.h - 90) * Math.PI) / 180;
      const distance = (hsl.s / 100) * WHEEL_RADIUS;
      
      const x = CENTER + Math.cos(angleRad) * distance;
      const y = CENTER + Math.sin(angleRad) * distance;

      // Draw indicator circle
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw index number
      ctx.fillStyle = hsl.l > 50 ? 'black' : 'white';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((index + 1).toString(), x, y);
    });

    // Draw hover indicator
    if (hoveredAngle !== null && isDragging === null) {
      const angleRad = ((hoveredAngle - 90) * Math.PI) / 180;
      const x = CENTER + Math.cos(angleRad) * (WHEEL_RADIUS + 15);
      const y = CENTER + Math.sin(angleRad) * (WHEEL_RADIUS + 15);

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = hslToHex({ h: hoveredAngle, s: 100, l: 50 });
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, [selectedColors, hoveredAngle, isDragging, drawWheel]);

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  useEffect(() => {
    drawIndicators();
  }, [drawIndicators]);

  return (
    <div className={cn('relative select-none', className)}>
      <canvas
        ref={canvasRef}
        width={WHEEL_SIZE}
        height={WHEEL_SIZE}
        className="cursor-crosshair touch-none"
        onMouseDown={handleStart}
        onMouseMove={handleMove}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={handleStart}
        onTouchMove={handleMove}
        onTouchEnd={handleEnd}
      />
      
      {/* Color count indicator */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-muted px-3 py-1 rounded-full text-xs font-medium">
        {selectedColors.length}/{maxColors} 颜色
      </div>
    </div>
  );
}
