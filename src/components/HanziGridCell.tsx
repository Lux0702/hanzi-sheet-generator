import React from 'react';
import type { ColorTheme, GridType, StrokeData } from '../types';

interface HanziGridCellProps {
  char?: string;
  strokeData?: StrokeData | null;
  useStrokeSvg?: boolean;
  isSample?: boolean;
  isTrace?: boolean;
  traceOpacity?: number;
  pinyin?: string;
  hanViet?: string;
  showTopCell?: boolean;
  showPinyin?: boolean;
  showHanViet?: boolean;
  size: number;
  gridType: GridType;
  theme: ColorTheme;
  fontFamily: string;
  isFirstInRow?: boolean;
}

export const HanziGridCell: React.FC<HanziGridCellProps> = ({
  char = '',
  strokeData = null,
  useStrokeSvg = false,
  isSample = false,
  isTrace = false,
  traceOpacity = 0.24,
  pinyin = '',
  hanViet = '',
  showTopCell = false,
  showPinyin = true,
  showHanViet = true,
  size,
  gridType,
  theme,
  fontFamily,
  isFirstInRow = false,
}) => {
  const topHeight = showTopCell
    ? showPinyin && showHanViet
      ? 24
      : showPinyin || showHanViet
        ? 15
        : 0
    : 0;

  const fontSize = Math.round(size * 0.74);

  return (
    <div
      style={{
        width: `${size}px`,
        flexShrink: 0,
        marginLeft: isFirstInRow ? 0 : '-1px',
      }}
      className="flex flex-col"
    >
      {/* Optional Pinyin + Hán-Việt header box above cell */}
      {topHeight > 0 && (
        <div
          style={{
            height: `${topHeight}px`,
            borderTop: `1px solid ${theme.headerBorder}`,
            borderRight: `1px solid ${theme.headerBorder}`,
            borderLeft: `1px solid ${theme.headerBorder}`,
            backgroundColor: char ? theme.headerBg : '#ffffff',
          }}
          className="flex flex-col items-center justify-center leading-none overflow-hidden px-0.5"
        >
          {showPinyin && (
            <span
              style={{
                color: theme.pinyinColor,
                fontSize: size >= 52 ? '9.5px' : '8.5px',
              }}
              className="font-medium truncate max-w-full leading-[1.15]"
            >
              {pinyin || '\u00A0'}
            </span>
          )}
          {showHanViet && (
            <span
              style={{
                color: theme.hanVietColor,
                fontSize: size >= 52 ? '8px' : '7.5px',
              }}
              className="truncate max-w-full leading-[1.1]"
            >
              {hanViet || '\u00A0'}
            </span>
          )}
        </div>
      )}

      {/* Square practice box */}
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          border: `1.2px solid ${theme.border}`,
          backgroundColor: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
        }}
        className="flex items-center justify-center"
      >
        {/* SVG Grid guide lines (razor sharp in PDF & print) */}
        {gridType !== 'empty' && (
          <svg
            viewBox="0 0 100 100"
            width="100%"
            height="100%"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
            }}
          >
            {(gridType === 'tian' || gridType === 'mi') && (
              <>
                <line
                  x1="50"
                  y1="0"
                  x2="50"
                  y2="100"
                  stroke={theme.guide}
                  strokeWidth="1.2"
                  strokeDasharray="3.5 3"
                />
                <line
                  x1="0"
                  y1="50"
                  x2="100"
                  y2="50"
                  stroke={theme.guide}
                  strokeWidth="1.2"
                  strokeDasharray="3.5 3"
                />
              </>
            )}
            {gridType === 'mi' && (
              <>
                <line
                  x1="0"
                  y1="0"
                  x2="100"
                  y2="100"
                  stroke={theme.guide}
                  strokeWidth="1"
                  strokeDasharray="3.5 3.5"
                />
                <line
                  x1="100"
                  y1="0"
                  x2="0"
                  y2="100"
                  stroke={theme.guide}
                  strokeWidth="1"
                  strokeDasharray="3.5 3.5"
                />
              </>
            )}
            {gridType === 'hui' && (
              <rect
                x="18"
                y="18"
                width="64"
                height="64"
                fill="none"
                stroke={theme.guide}
                strokeWidth="1.2"
                strokeDasharray="3.5 3"
              />
            )}
          </svg>
        )}

        {/* Character glyph (vector UKai brush strokes for Tiêu Khải, or font glyph) */}
        {char &&
          (useStrokeSvg && strokeData && strokeData.strokes.length > 0 ? (
            <svg
              viewBox="0 0 1024 1024"
              width={Math.round(size * 0.84)}
              height={Math.round(size * 0.84)}
              style={{
                position: 'relative',
                zIndex: 1,
                opacity: isSample ? 1 : isTrace ? traceOpacity : 1,
                userSelect: 'none',
                display: 'block',
              }}
            >
              <g transform="scale(1, -1) translate(0, -900)">
                {strokeData.strokes.map((d, idx) => (
                  <path
                    key={idx}
                    d={d}
                    fill={isSample ? theme.sampleChar : theme.traceChar}
                  />
                ))}
              </g>
            </svg>
          ) : (
            <span
              style={{
                fontFamily,
                fontSize: `${fontSize}px`,
                lineHeight: 1,
                color: isSample ? theme.sampleChar : theme.traceChar,
                opacity: isSample ? 1 : isTrace ? traceOpacity : 1,
                position: 'relative',
                zIndex: 1,
                userSelect: 'none',
              }}
            >
              {char}
            </span>
          ))}
      </div>
    </div>
  );
};
