import React from 'react';
import type { StrokeData } from '../types';

interface StrokeOrderBarProps {
  char: string;
  strokeData?: StrokeData | null;
  size?: number;
  borderColor?: string;
  maxBoxes?: number;
}

/**
 * Renders step-by-step stroke order boxes for a Chinese character:
 * - Completed previous strokes in dark charcoal (#1e293b)
 * - Current stroke highlighted in crisp red (#dc2626)
 */
export const StrokeOrderBar: React.FC<StrokeOrderBarProps> = ({
  char,
  strokeData,
  size = 28,
  borderColor = '#cbd5e1',
  maxBoxes = 22,
}) => {
  if (!strokeData || !strokeData.strokes || strokeData.strokes.length === 0) {
    return null;
  }

  const strokes = strokeData.strokes.slice(0, maxBoxes);
  const total = strokeData.strokes.length;

  return (
    <div className="flex flex-wrap items-center gap-[3px]" title={`Thứ tự nét chữ ${char} (${total} nét)`}>
      {strokes.map((_, stepIdx) => (
        <div
          key={stepIdx}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            border: `1px solid ${borderColor}`,
            backgroundColor: '#ffffff',
            flexShrink: 0,
          }}
          className="relative flex items-center justify-center rounded-[2px]"
        >
          <svg
            viewBox="0 0 1024 1024"
            width={size - 3}
            height={size - 3}
            style={{ display: 'block' }}
          >
            <g transform="scale(1, -1) translate(0, -900)">
              {strokeData.strokes.slice(0, stepIdx + 1).map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  fill={idx === stepIdx ? '#dc2626' : '#1e293b'}
                />
              ))}
            </g>
          </svg>
        </div>
      ))}
      {total > maxBoxes && (
        <span className="text-[10px] text-slate-400 pl-0.5">+{total - maxBoxes}</span>
      )}
    </div>
  );
};
