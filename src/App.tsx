import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignLeft,
  BookOpen,
  Copy,
  Download,
  Edit3,
  FileText,
  Grid,
  Image as ImageIcon,
  Layers,
  Loader2,
  PenTool,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  COLOR_THEMES,
  FONT_OPTIONS,
  type ColorThemeId,
  type FontId,
  type GridType,
  type PracticeItem,
  type SheetMode,
  type SheetSettings,
  type StrokeData,
} from './types';
import {
  getHanVietList,
  getPinyinList,
  isChineseChar,
  parseRawInput,
} from './data/hanVietDict';
import { QUICK_TEMPLATES } from './data/templates';
import { prefetchStrokes } from './services/strokeData';
import { A4SheetPreview } from './components/A4SheetPreview';
import { exportPagesToPdf, exportPagesToPng } from './utils/exportUtils';

const DEFAULT_RAW_TEXT = ['你好', '谢谢', '新年快乐', '马到成功', '一帆风顺', '学而时习之'].join(
  '\n'
);

const DEFAULT_SETTINGS: SheetSettings = {
  mode: 'compound',
  font: 'kaiti',
  gridType: 'tian',
  colorTheme: 'blue',
  showStrokeOrder: true,
  showPinyin: true,
  showHanViet: true,
  showMeaning: true,
  columns: 12,
  traceCount: 2,
  traceOpacity: 0.24,
  repeatPages: 1,
  sheetTitle: 'Vở Luyện Viết Chữ Hán',
  showSheetTitle: false,
};

function buildItemsFromRaw(
  rawText: string,
  mode: SheetMode,
  previousItems: PracticeItem[]
): PracticeItem[] {
  const parsed = parseRawInput(rawText, mode);
  const prevByText = new Map(previousItems.map((it) => [it.text, it]));

  return parsed.map((entry, idx) => {
    const existing = prevByText.get(entry.text);
    if (existing) {
      return {
        ...existing,
        id: `${mode}-${idx}-${entry.text}`,
        meaning: entry.meaning || existing.meaning,
      };
    }
    return {
      id: `${mode}-${idx}-${entry.text}`,
      text: entry.text,
      pinyinList: getPinyinList(entry.text),
      hanVietList: getHanVietList(entry.text),
      meaning: entry.meaning,
    };
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'settings' | 'edit'>('settings');
  const [rawText, setRawText] = useState<string>(DEFAULT_RAW_TEXT);
  const [settings, setSettings] = useState<SheetSettings>(DEFAULT_SETTINGS);
  const [items, setItems] = useState<PracticeItem[]>(() =>
    buildItemsFromRaw(DEFAULT_RAW_TEXT, DEFAULT_SETTINGS.mode, [])
  );
  const [strokeMap, setStrokeMap] = useState<Record<string, StrokeData | null>>({});
  const [loadingStrokes, setLoadingStrokes] = useState(false);
  const [zoom, setZoom] = useState(0.85);
  const [pageCount, setPageCount] = useState(1);
  const [exporting, setExporting] = useState<'pdf' | 'png' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Automatically sync items when rawText or mode changes
  useEffect(() => {
    setItems((prev) => buildItemsFromRaw(rawText, settings.mode, prev));
  }, [rawText, settings.mode]);

  // Prefetch stroke order data for all unique Chinese characters
  const allUniqueChars = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      for (const ch of Array.from(item.text)) {
        if (isChineseChar(ch)) set.add(ch);
      }
    });
    return Array.from(set);
  }, [items]);

  useEffect(() => {
    const needsStrokes = settings.showStrokeOrder || settings.font === 'biaokai';
    if (!needsStrokes || allUniqueChars.length === 0) return;
    let cancelled = false;
    setLoadingStrokes(true);
    prefetchStrokes(allUniqueChars).then((result) => {
      if (!cancelled) {
        setStrokeMap((prev) => ({ ...prev, ...result }));
        setLoadingStrokes(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [allUniqueChars, settings.showStrokeOrder, settings.font]);

  const handleModeChange = (mode: SheetMode) => {
    setSettings((prev) => ({
      ...prev,
      mode,
      traceCount: mode === 'single' ? 3 : mode === 'compound' ? 2 : 1,
    }));
  };

  const handleApplyTemplate = (templateId: string) => {
    const tpl = QUICK_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setRawText(tpl.content);
    setSettings((prev) => ({
      ...prev,
      mode: tpl.recommendedMode,
      traceCount: tpl.recommendedMode === 'single' ? 3 : tpl.recommendedMode === 'compound' ? 2 : 1,
    }));
  };

  const handleUpdateItem = (
    index: number,
    field: 'pinyin' | 'hanViet' | 'meaning',
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        if (field === 'meaning') return { ...item, meaning: value };
        const parts = value.trim().split(/\s+/);
        if (field === 'pinyin') return { ...item, pinyinList: parts };
        return { ...item, hanVietList: parts };
      })
    );
  };

  const handleExportPdf = async () => {
    const els = pageRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (els.length === 0) return;
    setExporting('pdf');
    try {
      const totalPdfPages = els.length * settings.repeatPages;
      const suffix = settings.repeatPages > 1 ? `-x${settings.repeatPages}` : '';
      await exportPagesToPdf(
        els,
        `vo-luyen-chu-han-A4${suffix}.pdf`,
        settings.repeatPages
      );
      showToast(`Đã tải xuống file PDF A4 (${totalPdfPages} trang) thành công!`);
    } catch (err) {
      console.error(err);
      showToast('Có lỗi khi tạo PDF. Bạn có thể dùng nút "In ngay" -> Lưu dưới dạng PDF.');
    } finally {
      setExporting(null);
    }
  };

  const handleExportPng = async () => {
    const els = pageRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (els.length === 0) return;
    setExporting('png');
    try {
      await exportPagesToPng(els, 'vo-luyen-chu-han');
      showToast('Đã tải ảnh PNG sắc nét!');
    } catch (err) {
      console.error(err);
      showToast('Có lỗi khi xuất ảnh PNG.');
    } finally {
      setExporting(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const charCount = Array.from(rawText.replace(/\s+/g, '')).length;

  return (
    <div className="min-h-screen bg-[#f3f6f9] flex flex-col">
      {/* Main 2-column workspace */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto p-3 md:p-5 grid grid-cols-1 lg:grid-cols-[390px_1fr] gap-5 items-start">
        {/* LEFT PANEL: Settings & Content Editor */}
        <aside className="no-print bg-white rounded-2xl border border-slate-200/90 shadow-sm flex flex-col lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] overflow-hidden">
          {/* Top Tabs */}
          <div className="grid grid-cols-2 p-1.5 bg-slate-100/80 border-b border-slate-200/70 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Cài đặt & Văn bản
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                activeTab === 'edit'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              Sửa nội dung
              <span className="ml-0.5 px-1.5 py-0.5 text-[11px] rounded-full bg-emerald-100 text-emerald-700 font-bold">
                {items.length}
              </span>
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {activeTab === 'settings' ? (
              <>
                {/* 1. CHẾ ĐỘ TẠO VỞ */}
                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Chế độ tạo vở
                  </label>
                  <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl">
                    {(
                      [
                        { id: 'single', label: 'Từng chữ', icon: PenTool },
                        { id: 'compound', label: 'Từ ghép', icon: AlignLeft },
                        { id: 'text', label: 'Văn bản', icon: FileText },
                        { id: 'paragraph', label: 'Đoạn văn', icon: BookOpen },
                      ] as const
                    ).map(({ id, label, icon: Icon }) => {
                      const active = settings.mode === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleModeChange(id)}
                          className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-[11.5px] font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-emerald-500 text-white shadow-xs'
                              : 'text-slate-600 hover:bg-white/70'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. INPUT TEXTAREA */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[12.5px] font-semibold text-slate-700">
                      {settings.mode === 'single'
                        ? 'Danh sách chữ Hán (mỗi chữ 1 dòng mẫu)'
                        : settings.mode === 'compound'
                          ? 'Danh sách cụm từ (mỗi dòng 1 cụm)'
                          : 'Nhập văn bản tiếng Trung'}
                    </label>
                    <span className="text-[11px] font-medium text-slate-400">
                      {charCount} / 600
                    </span>
                  </div>
                  <textarea
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    rows={5}
                    placeholder="Nhập chữ Hán... (Có thể thêm nghĩa sau dấu |, VD: 你好 | Xin chào)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-[14px] text-slate-800 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-y leading-relaxed"
                  />

                  {/* Quick Templates */}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-400 mr-0.5">Mẫu nhanh:</span>
                    {QUICK_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleApplyTemplate(tpl.id)}
                        className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-[11px] font-medium text-slate-600 transition-colors cursor-pointer"
                      >
                        {tpl.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setRawText('')}
                      className="ml-auto flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Xóa hết
                    </button>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* 3. TÙY CHỈNH KIỂU VỞ */}
                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-emerald-700">
                    <Sparkles className="w-3.5 h-3.5" />
                    Tùy chỉnh kiểu vở
                  </div>

                  {/* Phông chữ Hán */}
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600 mb-2">
                      Phông chữ Hán
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(Object.keys(FONT_OPTIONS) as FontId[]).map((fId) => {
                        const opt = FONT_OPTIONS[fId];
                        const active = settings.font === fId;
                        return (
                          <button
                            key={fId}
                            type="button"
                            onClick={() => setSettings((p) => ({ ...p, font: fId }))}
                            className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                              active
                                ? 'border-emerald-500 bg-emerald-50/60 ring-1 ring-emerald-500/30'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <span
                              style={{ fontFamily: opt.family }}
                              className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xl text-slate-800 shrink-0"
                            >
                              {opt.sample}
                            </span>
                            <div className="min-w-0">
                              <div className="text-[12px] font-bold text-slate-800 leading-tight">
                                {opt.name}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                {opt.sub}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Màu ô lưới (Đen / Xanh dương / Xanh lá / Đỏ) */}
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600 mb-2">
                      Màu ô lưới & chữ mẫu
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {(Object.keys(COLOR_THEMES) as ColorThemeId[]).map((cId) => {
                        const t = COLOR_THEMES[cId];
                        const active = settings.colorTheme === cId;
                        return (
                          <button
                            key={cId}
                            type="button"
                            onClick={() => setSettings((p) => ({ ...p, colorTheme: cId }))}
                            className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer ${
                              active
                                ? 'border-emerald-500 bg-emerald-50/50 text-emerald-800'
                                : 'border-slate-200 hover:border-slate-300 text-slate-600'
                            }`}
                          >
                            <span
                              style={{ backgroundColor: t.swatch }}
                              className="w-5 h-5 rounded-full ring-2 ring-white shadow-xs"
                            />
                            <span>{t.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Kiểu ô lưới */}
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600 mb-2">
                      Kiểu ô lưới
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {(
                        [
                          { id: 'tian', label: 'Ô điền (田)' },
                          { id: 'mi', label: 'Ô mễ (米)' },
                          { id: 'hui', label: 'Ô hồi (回)' },
                          { id: 'empty', label: 'Ô trống' },
                        ] as { id: GridType; label: string }[]
                      ).map((g) => {
                        const active = settings.gridType === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setSettings((p) => ({ ...p, gridType: g.id }))}
                            className={`py-1.5 px-2 rounded-lg border text-[11.5px] font-medium transition-all cursor-pointer ${
                              active
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-semibold'
                                : 'border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tùy chọn hiển thị (Hướng dẫn nét, Pinyin, Hán-Việt, Nghĩa, Tiêu đề) */}
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600 mb-2">
                      Thông tin hiển thị
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { key: 'showStrokeOrder', label: 'Hướng dẫn nét viết' },
                          { key: 'showPinyin', label: 'Phiên âm Pinyin' },
                          { key: 'showHanViet', label: 'Âm Hán-Việt' },
                          { key: 'showMeaning', label: 'Nghĩa tiếng Việt' },
                          { key: 'showSheetTitle', label: 'Tiêu đề & Họ tên' },
                        ] as const
                      ).map(({ key, label }) => {
                        const checked = settings[key];
                        return (
                          <label
                            key={key}
                            className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[12px] font-medium cursor-pointer transition-all select-none ${
                              checked
                                ? 'border-emerald-200 bg-emerald-50/40 text-slate-800'
                                : 'border-slate-200 bg-white text-slate-500'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setSettings((p) => ({ ...p, [key]: e.target.checked }))
                              }
                              className="accent-emerald-600 w-3.5 h-3.5 rounded"
                            />
                            <span className="truncate">{label}</span>
                          </label>
                        );
                      })}
                    </div>

                    {settings.showSheetTitle && (
                      <input
                        type="text"
                        value={settings.sheetTitle}
                        onChange={(e) =>
                          setSettings((p) => ({ ...p, sheetTitle: e.target.value }))
                        }
                        placeholder="Nhập tiêu đề vở luyện viết..."
                        className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-[12.5px] focus:border-emerald-500 outline-none"
                      />
                    )}
                  </div>

                  {/* Số ô / dòng & Số chữ tô mờ & Độ mờ */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="flex items-center gap-1 text-[11.5px] font-semibold text-slate-600 mb-1.5">
                        <Grid className="w-3.5 h-3.5 text-slate-400" />
                        Số ô mỗi dòng
                      </label>
                      <div className="grid grid-cols-3 gap-1">
                        {[10, 12, 14].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setSettings((p) => ({ ...p, columns: n }))}
                            className={`py-1 rounded-lg border text-[12px] font-semibold cursor-pointer ${
                              settings.columns === n
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 text-slate-600'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="flex items-center gap-1 text-[11.5px] font-semibold text-slate-600 mb-1.5">
                        <Layers className="w-3.5 h-3.5 text-slate-400" />
                        Lần tô mờ: <span className="text-emerald-600">{settings.traceCount}</span>
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={6}
                        value={settings.traceCount}
                        onChange={(e) =>
                          setSettings((p) => ({ ...p, traceCount: Number(e.target.value) }))
                        }
                        className="w-full accent-emerald-600 mt-1.5"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11.5px] font-semibold text-slate-600 mb-1">
                      <span className="flex items-center gap-1">
                        <Type className="w-3.5 h-3.5 text-slate-400" />
                        Độ đậm chữ mờ để tô
                      </span>
                      <span className="text-emerald-600">
                        {Math.round(settings.traceOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={50}
                      value={Math.round(settings.traceOpacity * 100)}
                      onChange={(e) =>
                        setSettings((p) => ({
                          ...p,
                          traceOpacity: Number(e.target.value) / 100,
                        }))
                      }
                      className="w-full accent-emerald-600"
                    />
                  </div>

                  {/* Lặp lại trang khi xuất PDF */}
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-[11.5px] font-semibold text-slate-600 mb-1.5">
                      <span className="flex items-center gap-1">
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        Lặp lại trang (xuất PDF)
                      </span>
                      <span className="text-emerald-600">
                        {pageCount * settings.repeatPages} trang PDF
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 5, 10].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setSettings((p) => ({ ...p, repeatPages: n }))}
                          className={`flex-1 py-1.5 rounded-lg border text-[12px] font-semibold transition-all cursor-pointer ${
                            settings.repeatPages === n
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {n}x
                        </button>
                      ))}
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={settings.repeatPages}
                        onChange={(e) => {
                          const val = Math.max(1, Math.min(20, Number(e.target.value) || 1));
                          setSettings((p) => ({ ...p, repeatPages: val }));
                        }}
                        title="Số lần lặp tùy chỉnh (1 - 20)"
                        className="w-14 py-1.5 px-2 rounded-lg border border-slate-200 text-center text-[12px] font-semibold text-slate-700 focus:border-emerald-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* TAB 2: SỬA NỘI DUNG (Chỉnh Pinyin, Hán-Việt, Nghĩa cho từng dòng) */
              <div className="space-y-3">
                <p className="text-[12px] text-slate-500">
                  Chỉnh sửa nhanh Pinyin, âm Hán-Việt hoặc nghĩa tiếng Việt cho từng dòng mẫu
                  (các chữ cách nhau bằng dấu cách).
                </p>
                {items.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-sm">
                    Chưa có dòng mẫu nào.
                  </div>
                ) : (
                  items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-700 text-[11px] font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span
                            style={{ fontFamily: FONT_OPTIONS[settings.font].family }}
                            className="text-lg font-bold text-slate-800"
                          >
                            {item.text}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-0.5">
                            Pinyin
                          </label>
                          <input
                            type="text"
                            value={item.pinyinList.join(' ')}
                            onChange={(e) => handleUpdateItem(idx, 'pinyin', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[12px] focus:border-emerald-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-0.5">
                            Hán-Việt
                          </label>
                          <input
                            type="text"
                            value={item.hanVietList.join(' ')}
                            onChange={(e) => handleUpdateItem(idx, 'hanViet', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[12px] focus:border-emerald-500 outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-0.5">
                          Nghĩa tiếng Việt
                        </label>
                        <input
                          type="text"
                          value={item.meaning}
                          onChange={(e) => handleUpdateItem(idx, 'meaning', e.target.value)}
                          placeholder="Nhập nghĩa tiếng Việt..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[12px] focus:border-emerald-500 outline-none"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Bottom primary action */}
          <div className="p-3.5 border-t border-slate-100 bg-white">
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={exporting !== null || items.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-600 hover:to-sky-600 disabled:opacity-50 text-white font-semibold text-[14px] shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {exporting === 'pdf' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang xuất file PDF A4...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Xuất PDF A4 ({pageCount * settings.repeatPages} trang)
                </>
              )}
            </button>
          </div>
        </aside>

        {/* RIGHT PANEL: A4 Live Preview & Export Toolbar */}
        <main className="bg-white rounded-2xl border border-slate-200/90 shadow-sm flex flex-col overflow-hidden min-h-[calc(100vh-2.5rem)]">
          {/* Top Header Bar */}
          <div className="no-print px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[14px] text-slate-800">Xem trước A4</span>
                  <span className="text-[12px] text-slate-400">
                    ({pageCount} trang mẫu
                    {settings.repeatPages > 1
                      ? ` × ${settings.repeatPages} = ${pageCount * settings.repeatPages} trang PDF`
                      : ''}{' '}
                    • {items.length} dòng mẫu)
                  </span>
                  {loadingStrokes && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Đang tải nét...
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-xl px-1.5 py-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
                className="p-1 rounded-lg hover:bg-white text-slate-600 transition-colors cursor-pointer"
                title="Thu nhỏ"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[12px] font-semibold text-slate-700 w-11 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                className="p-1 rounded-lg hover:bg-white text-slate-600 transition-colors cursor-pointer"
                title="Phóng to"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(0.85)}
                className="p-1 rounded-lg hover:bg-white text-slate-500 transition-colors cursor-pointer"
                title="Đặt lại 85%"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Action Buttons Bar */}
          <div className="no-print px-4 py-2.5 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[12px] font-medium text-slate-600">
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              Không giới hạn lượt tải
            </span>

            <button
              type="button"
              onClick={handlePrint}
              disabled={items.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-[12.5px] font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              In ngay
            </button>

            <button
              type="button"
              onClick={handleExportPng}
              disabled={exporting !== null || items.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-[12.5px] font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              {exporting === 'png' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              ) : (
                <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
              )}
              Tải ảnh
            </button>

            {/* Quick PDF Repeat Selector */}
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[12px] text-slate-600">
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-medium">Lặp PDF:</span>
              <select
                value={settings.repeatPages}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, repeatPages: Number(e.target.value) }))
                }
                className="bg-transparent font-bold text-emerald-700 outline-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 8, 10, 15, 20].map((n) => (
                  <option key={n} value={n}>
                    {n}x ({pageCount * n} trang)
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportPdf}
              disabled={exporting !== null || items.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white text-[12.5px] font-semibold shadow-xs transition-all cursor-pointer"
            >
              {exporting === 'pdf' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              Tải PDF A4{settings.repeatPages > 1 ? ` (${pageCount * settings.repeatPages} trang)` : ''}
            </button>
          </div>

          {/* A4 Canvas Viewport */}
          <div className="flex-1 overflow-auto bg-[#e9eef4] px-4">
            <A4SheetPreview
              items={items}
              settings={settings}
              strokeMap={strokeMap}
              zoom={zoom}
              pageRefs={pageRefs}
              onPageCountChange={setPageCount}
            />
          </div>
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-[13px] font-medium">
          {toast}
        </div>
      )}
    </div>
  );
}
