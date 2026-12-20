import React, { useMemo } from 'react';
import {
  COLOR_THEMES,
  FONT_OPTIONS,
  type PracticeItem,
  type SheetSettings,
  type StrokeData,
} from '../types';
import { HanziGridCell } from './HanziGridCell';
import { StrokeOrderBar } from './StrokeOrderBar';
import { isChineseChar } from '../data/hanVietDict';

interface A4SheetPreviewProps {
  items: PracticeItem[];
  settings: SheetSettings;
  strokeMap: Record<string, StrokeData | null>;
  zoom: number;
  pageRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  onPageCountChange?: (count: number) => void;
}

interface RenderBlock {
  key: string;
  estimatedHeight: number;
  render: () => React.ReactNode;
}

const PAGE_WIDTH = 794;
const PAGE_HEIGHT = 1123;
const PAD_X = 36;
const PAD_TOP = 32;
const PAD_BOTTOM = 38;
const CONTENT_WIDTH = PAGE_WIDTH - PAD_X * 2; // 722px
const CONTENT_HEIGHT = PAGE_HEIGHT - PAD_TOP - PAD_BOTTOM; // 1053px
const TITLE_BLOCK_HEIGHT = 58;

export const A4SheetPreview: React.FC<A4SheetPreviewProps> = ({
  items,
  settings,
  strokeMap,
  zoom,
  pageRefs,
  onPageCountChange,
}) => {
  const theme = COLOR_THEMES[settings.colorTheme];
  const fontObj = FONT_OPTIONS[settings.font];
  const useStrokeSvg = settings.font === 'biaokai';
  const cols = settings.columns;
  const cellSize = Math.floor((CONTENT_WIDTH + cols - 1) / cols);

  const topCellHeight =
    settings.showPinyin && settings.showHanViet
      ? 24
      : settings.showPinyin || settings.showHanViet
        ? 15
        : 0;

  const blocks = useMemo<RenderBlock[]>(() => {
    const result: RenderBlock[] = [];

    if (settings.mode === 'single') {
      items.forEach((item, idx) => {
        const ch = Array.from(item.text)[0] ?? '';
        const py = item.pinyinList[0] ?? '';
        const hv = item.hanVietList[0] ?? '';
        const sData = strokeMap[ch] ?? null;
        const strokeCount = sData?.strokes.length ?? 0;
        const strokeBoxSize = 24;
        // Available width for stroke boxes beside label (~560px)
        const boxesPerLine = Math.floor(560 / (strokeBoxSize + 3));
        const strokeLines =
          settings.showStrokeOrder && strokeCount > 0
            ? Math.ceil(Math.min(strokeCount, 22) / Math.max(1, boxesPerLine))
            : 0;

        const headerHeight = Math.max(26, strokeLines * (strokeBoxSize + 4) + 6);
        const estimatedHeight = headerHeight + cellSize + 18;

        result.push({
          key: `single-${item.id}-${idx}`,
          estimatedHeight,
          render: () => (
            <div className="mb-3.5">
              {/* Top row: Pinyin / Hán-Việt / Meaning + Step-by-step Stroke Order Bar */}
              <div className="flex items-center justify-between gap-3 mb-1.5 min-h-[26px]">
                <div className="flex items-baseline gap-2 shrink-0">
                  {settings.showPinyin && py && (
                    <span
                      style={{ color: theme.titleColor }}
                      className="text-[15px] font-semibold tracking-tight"
                    >
                      {py}
                    </span>
                  )}
                  {settings.showHanViet && hv && (
                    <span className="text-[11px] font-medium text-slate-500">
                      [{hv}]
                    </span>
                  )}
                  {settings.showMeaning && item.meaning && (
                    <span className="text-[11px] text-slate-500 max-w-[140px] truncate">
                      {item.meaning}
                    </span>
                  )}
                </div>

                {settings.showStrokeOrder && sData && (
                  <div className="flex-1 flex justify-start">
                    <StrokeOrderBar
                      char={ch}
                      strokeData={sData}
                      size={strokeBoxSize}
                      borderColor={theme.headerBorder}
                    />
                  </div>
                )}
              </div>

              {/* Grid Row */}
              <div className="flex items-end">
                {Array.from({ length: cols }).map((_, cIdx) => {
                  const isSample = cIdx === 0;
                  const isTrace = cIdx > 0 && cIdx <= settings.traceCount;
                  return (
                    <HanziGridCell
                      key={cIdx}
                      char={isSample || isTrace ? ch : ''}
                      strokeData={isSample || isTrace ? sData : null}
                      useStrokeSvg={useStrokeSvg}
                      isSample={isSample}
                      isTrace={isTrace}
                      traceOpacity={settings.traceOpacity}
                      showTopCell={false}
                      size={cellSize}
                      gridType={settings.gridType}
                      theme={theme}
                      fontFamily={fontObj.family}
                      isFirstInRow={cIdx === 0}
                    />
                  );
                })}
              </div>
            </div>
          ),
        });
      });
    } else if (settings.mode === 'compound') {
      items.forEach((item, idx) => {
        const chars = Array.from(item.text);
        const len = chars.length;
        if (len === 0) return;

        // Build cells for the row: 1 sample + traceCount faded repetitions + empty padding
        const cellData: {
          char: string;
          pinyin: string;
          hanViet: string;
          isSample: boolean;
          isTrace: boolean;
        }[] = [];

        // 1st copy: bold sample
        for (let i = 0; i < len && cellData.length < cols; i++) {
          cellData.push({
            char: chars[i],
            pinyin: item.pinyinList[i] ?? '',
            hanViet: item.hanVietList[i] ?? '',
            isSample: true,
            isTrace: false,
          });
        }

        // Subsequent trace copies
        for (let rep = 0; rep < settings.traceCount; rep++) {
          if (cellData.length + len > cols) break;
          for (let i = 0; i < len && cellData.length < cols; i++) {
            cellData.push({
              char: chars[i],
              pinyin: item.pinyinList[i] ?? '',
              hanViet: item.hanVietList[i] ?? '',
              isSample: false,
              isTrace: true,
            });
          }
        }

        // Pad remaining empty boxes
        while (cellData.length < cols) {
          cellData.push({
            char: '',
            pinyin: '',
            hanViet: '',
            isSample: false,
            isTrace: false,
          });
        }

        // Unique Chinese chars in this compound for optional stroke order strip
        const uniqueChars = settings.showStrokeOrder
          ? Array.from(new Set(chars.filter((c) => isChineseChar(c) && strokeMap[c])))
          : [];

        const strokeStripHeight = uniqueChars.length > 0 ? uniqueChars.length * 24 + 4 : 0;
        const pyJoined = item.pinyinList.filter(Boolean).join(' ');
        const hvJoined = item.hanVietList.filter(Boolean).join(' ');
        const showRowMeta =
          settings.showPinyin || settings.showHanViet || settings.showMeaning;
        const estimatedHeight =
          22 + topCellHeight + cellSize + strokeStripHeight + 16;

        result.push({
          key: `compound-${item.id}-${idx}`,
          estimatedHeight,
          render: () => (
            <div className="mb-3.5">
              {/* Row header: "2. 谢谢 [ xiè xiè • Tạ Tạ ] : Cảm ơn" */}
              <div className="flex items-baseline flex-wrap gap-x-1.5 mb-1 text-[11.5px] leading-snug">
                <span className="font-bold text-slate-700">{idx + 1}.</span>
                <span
                  style={{ fontFamily: fontObj.family, color: theme.titleColor }}
                  className="text-[14px] font-semibold"
                >
                  {item.text}
                </span>
                {showRowMeta && (pyJoined || hvJoined) && (
                  <span className="text-slate-500 text-[10.5px]">
                    [{' '}
                    {settings.showPinyin && pyJoined ? pyJoined : ''}
                    {settings.showPinyin && pyJoined && settings.showHanViet && hvJoined
                      ? ' • '
                      : ''}
                    {settings.showHanViet && hvJoined ? hvJoined : ''}{' '}
                    ]
                  </span>
                )}
                {settings.showMeaning && item.meaning && (
                  <span className="text-slate-600 text-[11px]">: {item.meaning}</span>
                )}
              </div>

              {/* Optional step-by-step stroke order per character in compound */}
              {uniqueChars.length > 0 && (
                <div className="mb-1.5 space-y-1 pl-1">
                  {uniqueChars.map((ch) => (
                    <div key={ch} className="flex items-center gap-1.5">
                      <span
                        style={{ fontFamily: fontObj.family, color: theme.sampleChar }}
                        className="text-[12px] font-bold w-4 text-center shrink-0"
                      >
                        {ch}
                      </span>
                      <StrokeOrderBar
                        char={ch}
                        strokeData={strokeMap[ch]}
                        size={19}
                        borderColor={theme.headerBorder}
                        maxBoxes={28}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Grid Row */}
              <div className="flex items-end">
                {cellData.map((cell, cIdx) => (
                  <HanziGridCell
                    key={cIdx}
                    char={cell.char}
                    strokeData={cell.char ? strokeMap[cell.char] ?? null : null}
                    useStrokeSvg={useStrokeSvg}
                    isSample={cell.isSample}
                    isTrace={cell.isTrace}
                    traceOpacity={settings.traceOpacity}
                    pinyin={cell.pinyin}
                    hanViet={cell.hanViet}
                    showTopCell={topCellHeight > 0}
                    showPinyin={settings.showPinyin}
                    showHanViet={settings.showHanViet}
                    size={cellSize}
                    gridType={settings.gridType}
                    theme={theme}
                    fontFamily={fontObj.family}
                    isFirstInRow={cIdx === 0}
                  />
                ))}
              </div>
            </div>
          ),
        });
      });
    } else if (settings.mode === 'text') {
      // Text mode: each line rendered as a sample row + a traceable practice row underneath
      items.forEach((item, lineIdx) => {
        const chars = Array.from(item.text);
        for (let start = 0; start < chars.length; start += cols) {
          const chunkChars = chars.slice(start, start + cols);
          const chunkPy = item.pinyinList.slice(start, start + cols);
          const chunkHv = item.hanVietList.slice(start, start + cols);
          const hasTraceRow = settings.traceCount > 0;
          const estimatedHeight =
            topCellHeight + cellSize + (hasTraceRow ? cellSize + 4 : 0) + 14;

          result.push({
            key: `text-${item.id}-${lineIdx}-${start}`,
            estimatedHeight,
            render: () => (
              <div className="mb-3">
                {/* Sample Row */}
                <div className="flex items-end">
                  {Array.from({ length: cols }).map((_, cIdx) => (
                    <HanziGridCell
                      key={`s-${cIdx}`}
                      char={chunkChars[cIdx] ?? ''}
                      strokeData={chunkChars[cIdx] ? strokeMap[chunkChars[cIdx]] ?? null : null}
                      useStrokeSvg={useStrokeSvg}
                      isSample={true}
                      pinyin={chunkPy[cIdx] ?? ''}
                      hanViet={chunkHv[cIdx] ?? ''}
                      showTopCell={topCellHeight > 0}
                      showPinyin={settings.showPinyin}
                      showHanViet={settings.showHanViet}
                      size={cellSize}
                      gridType={settings.gridType}
                      theme={theme}
                      fontFamily={fontObj.family}
                      isFirstInRow={cIdx === 0}
                    />
                  ))}
                </div>
                {/* Traceable Copy Row right underneath */}
                {hasTraceRow && (
                  <div className="flex items-end -mt-[1px]">
                    {Array.from({ length: cols }).map((_, cIdx) => (
                      <HanziGridCell
                        key={`t-${cIdx}`}
                        char={chunkChars[cIdx] ?? ''}
                        strokeData={chunkChars[cIdx] ? strokeMap[chunkChars[cIdx]] ?? null : null}
                        useStrokeSvg={useStrokeSvg}
                        isSample={false}
                        isTrace={true}
                        traceOpacity={settings.traceOpacity}
                        showTopCell={false}
                        size={cellSize}
                        gridType={settings.gridType}
                        theme={theme}
                        fontFamily={fontObj.family}
                        isFirstInRow={cIdx === 0}
                      />
                    ))}
                  </div>
                )}
              </div>
            ),
          });
        }
      });
    } else {
      // Paragraph mode: continuous copybook sheet (all chars flowed across rows, traceable)
      const allChars: { ch: string; py: string; hv: string }[] = [];
      items.forEach((item) => {
        const chars = Array.from(item.text);
        chars.forEach((ch, idx) => {
          allChars.push({
            ch,
            py: item.pinyinList[idx] ?? '',
            hv: item.hanVietList[idx] ?? '',
          });
        });
      });

      for (let start = 0; start < allChars.length; start += cols) {
        const chunk = allChars.slice(start, start + cols);
        const estimatedHeight = topCellHeight + cellSize + 8;

        result.push({
          key: `para-${start}`,
          estimatedHeight,
          render: () => (
            <div className="mb-2">
              <div className="flex items-end">
                {Array.from({ length: cols }).map((_, cIdx) => {
                  const entry = chunk[cIdx];
                  return (
                    <HanziGridCell
                      key={cIdx}
                      char={entry?.ch ?? ''}
                      strokeData={entry?.ch ? strokeMap[entry.ch] ?? null : null}
                      useStrokeSvg={useStrokeSvg}
                      isSample={false}
                      isTrace={true}
                      traceOpacity={Math.max(settings.traceOpacity, 0.28)}
                      pinyin={entry?.py ?? ''}
                      hanViet={entry?.hv ?? ''}
                      showTopCell={topCellHeight > 0}
                      showPinyin={settings.showPinyin}
                      showHanViet={settings.showHanViet}
                      size={cellSize}
                      gridType={settings.gridType}
                      theme={theme}
                      fontFamily={fontObj.family}
                      isFirstInRow={cIdx === 0}
                    />
                  );
                })}
              </div>
            </div>
          ),
        });
      }
    }

    return result;
  }, [items, settings, strokeMap, theme, fontObj, cols, cellSize, topCellHeight]);

  // Paginate blocks onto A4 pages cleanly
  const pages = useMemo<RenderBlock[][]>(() => {
    if (blocks.length === 0) return [[]];
    const paged: RenderBlock[][] = [];
    let currentPage: RenderBlock[] = [];
    let usedHeight = settings.showSheetTitle ? TITLE_BLOCK_HEIGHT : 0;

    for (const block of blocks) {
      if (
        currentPage.length > 0 &&
        usedHeight + block.estimatedHeight > CONTENT_HEIGHT
      ) {
        paged.push(currentPage);
        currentPage = [block];
        usedHeight = block.estimatedHeight;
      } else {
        currentPage.push(block);
        usedHeight += block.estimatedHeight;
      }
    }

    if (currentPage.length > 0) {
      paged.push(currentPage);
    }

    return paged;
  }, [blocks, settings.showSheetTitle]);

  React.useEffect(() => {
    onPageCountChange?.(pages.length);
  }, [pages.length, onPageCountChange]);

  // Reset refs array length
  pageRefs.current = pageRefs.current.slice(0, pages.length);

  return (
    <div className="print-only-container flex flex-col items-center gap-6 py-5">
      {pages.map((pageBlocks, pageIdx) => (
        <div
          key={pageIdx}
          className="a4-zoom-wrapper"
          style={{
            width: `${PAGE_WIDTH * zoom}px`,
            height: `${PAGE_HEIGHT * zoom}px`,
          }}
        >
          <div
            ref={(el) => {
              pageRefs.current[pageIdx] = el;
            }}
            className="a4-page shadow-[0_6px_28px_rgba(15,23,42,0.10)] border border-slate-200/80 rounded-[2px]"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              padding: `${PAD_TOP}px ${PAD_X}px ${PAD_BOTTOM}px ${PAD_X}px`,
            }}
          >
            {/* Optional Header on Page 1 */}
            {pageIdx === 0 && settings.showSheetTitle && (
              <div
                style={{ borderBottom: `1.5px solid ${theme.border}` }}
                className="flex items-end justify-between pb-2.5 mb-4"
              >
                <div>
                  <h1
                    style={{ color: theme.titleColor }}
                    className="text-[17px] font-bold tracking-tight"
                  >
                    {settings.sheetTitle || 'Vở Luyện Viết Chữ Hán'}
                  </h1>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-slate-500">
                  <span>Họ tên: ______________________</span>
                  <span>Ngày: ____ / ____ / ______</span>
                </div>
              </div>
            )}

            {/* Page Content */}
            {pageBlocks.length === 0 ? (
              <div className="h-[880px] flex flex-col items-center justify-center text-slate-400">
                <p className="text-base font-medium">Chưa có nội dung chữ Hán</p>
                <p className="text-xs mt-1">
                  Hãy nhập chữ Hán hoặc chọn Mẫu nhanh ở bảng bên trái
                </p>
              </div>
            ) : (
              <div>{pageBlocks.map((b) => <React.Fragment key={b.key}>{b.render()}</React.Fragment>)}</div>
            )}

            {/* Subtle Page Footer */}
            <div className="absolute bottom-3 left-9 right-9 flex items-center justify-between text-[10px] text-slate-400">
              <span>Vở luyện viết chữ Hán • Chuẩn A4</span>
              <span>
                Trang {pageIdx + 1} / {pages.length}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
