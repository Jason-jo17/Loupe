import React, { useState, useRef, useCallback } from 'react';
import { ChevronsLeftRight } from 'lucide-react';

interface WipeDiffSliderProps {
  baselineUrl: string;
  currentUrl: string;
  baselineLabel?: string;
  currentLabel?: string;
}

export const WipeDiffSlider: React.FC<WipeDiffSliderProps> = ({
  baselineUrl,
  currentUrl,
  baselineLabel = 'BASELINE',
  currentLabel = 'CURRENT',
}) => {
  const [position, setPosition] = useState<number>(50); // percentage 0 - 100
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef<boolean>(false);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const clamped = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setPosition(Math.round(clamped));
  }, []);

  const handleMouseDown = () => {
    isDragging.current = true;
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging.current) {
      updatePosition(e.clientX);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((prev) => Math.max(0, prev - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((prev) => Math.min(100, prev + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(100);
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="relative mx-auto select-none overflow-hidden rounded-xl border border-surface-border bg-black shadow-lg"
      style={{ maxHeight: '600px' }}
    >
      {/* Current (Underneath full background) */}
      <img
        src={currentUrl}
        alt="Current run screenshot"
        className="max-h-[600px] w-full object-contain block mx-auto pointer-events-none"
      />

      {/* Baseline (Clipped overlay) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ width: `${position}%` }}
      >
        <img
          src={baselineUrl}
          alt="Baseline reference screenshot"
          className="max-h-[600px] w-full object-contain block max-w-none pointer-events-none"
          style={{ width: containerRef.current?.clientWidth || '100%' }}
        />
      </div>

      {/* Divider Bar & Handle */}
      <div
        role="slider"
        tabIndex={0}
        aria-valuenow={position}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Image comparison wipe divider. Use left and right arrow keys to slide."
        onKeyDown={handleKeyDown}
        onMouseDown={handleMouseDown}
        style={{ left: `${position}%` }}
        className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize -translate-x-1/2 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 border-2 border-white text-white shadow-xl">
          <ChevronsLeftRight className="h-4 w-4" />
        </div>
      </div>

      {/* Floating Badges */}
      <div className="absolute top-3 left-3 rounded-md bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm pointer-events-none">
        {baselineLabel}
      </div>
      <div className="absolute top-3 right-3 rounded-md bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm pointer-events-none">
        {currentLabel}
      </div>

      {/* Helper tooltip on bottom */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-3 py-1 text-[11px] text-zinc-200 backdrop-blur-sm pointer-events-none">
        Drag or use ← / → keys ({position}%)
      </div>
    </div>
  );
};
