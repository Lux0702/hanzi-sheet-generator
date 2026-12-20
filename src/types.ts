export type SheetMode = 'single' | 'compound' | 'text' | 'paragraph';

export type FontId = 'kaiti' | 'biaokai' | 'xingkai' | 'xingshu';

export type GridType = 'tian' | 'mi' | 'hui' | 'empty';

export type ColorThemeId = 'blue' | 'black' | 'green' | 'red';

export interface ColorTheme {
  id: ColorThemeId;
  label: string;
  swatch: string;
  border: string;
  guide: string;
  headerBg: string;
  headerBorder: string;
  sampleChar: string;
  traceChar: string;
  pinyinColor: string;
  hanVietColor: string;
  titleColor: string;
}

export interface PracticeItem {
  id: string;
  text: string;
  pinyinList: string[];
  hanVietList: string[];
  meaning: string;
}

export interface SheetSettings {
  mode: SheetMode;
  font: FontId;
  gridType: GridType;
  colorTheme: ColorThemeId;
  showStrokeOrder: boolean;
  showPinyin: boolean;
  showHanViet: boolean;
  showMeaning: boolean;
  columns: number;
  traceCount: number;
  traceOpacity: number;
  repeatPages: number;
  sheetTitle: string;
  showSheetTitle: boolean;
}

export interface StrokeData {
  strokes: string[];
  medians: number[][][];
}

export const COLOR_THEMES: Record<ColorThemeId, ColorTheme> = {
  blue: {
    id: 'blue',
    label: 'Xanh dương',
    swatch: '#1d84b5',
    border: '#2b8cb8',
    guide: '#8cc7e2',
    headerBg: '#f4fafd',
    headerBorder: '#9ecde3',
    sampleChar: '#0f6a96',
    traceChar: '#475569',
    pinyinColor: '#334155',
    hanVietColor: '#64748b',
    titleColor: '#0f172a',
  },
  black: {
    id: 'black',
    label: 'Đen xám',
    swatch: '#1e293b',
    border: '#52525b',
    guide: '#cbd5e1',
    headerBg: '#f8fafc',
    headerBorder: '#cbd5e1',
    sampleChar: '#0f172a',
    traceChar: '#334155',
    pinyinColor: '#334155',
    hanVietColor: '#64748b',
    titleColor: '#0f172a',
  },
  green: {
    id: 'green',
    label: 'Xanh lá',
    swatch: '#15803d',
    border: '#2e8b57',
    guide: '#9bd5b4',
    headerBg: '#f2fbf6',
    headerBorder: '#a3d9b8',
    sampleChar: '#14532d',
    traceChar: '#3f624d',
    pinyinColor: '#1e3a29',
    hanVietColor: '#4b715a',
    titleColor: '#0f172a',
  },
  red: {
    id: 'red',
    label: 'Đỏ son',
    swatch: '#c83e3b',
    border: '#c85a53',
    guide: '#eab5b1',
    headerBg: '#fdf6f6',
    headerBorder: '#e8b4b0',
    sampleChar: '#1e293b',
    traceChar: '#475569',
    pinyinColor: '#475569',
    hanVietColor: '#78716c',
    titleColor: '#0f172a',
  },
};

export const FONT_OPTIONS: Record<
  FontId,
  { id: FontId; name: string; sub: string; sample: string; family: string }
> = {
  kaiti: {
    id: 'kaiti',
    name: 'Khải thư',
    sub: '楷体 (KaiTi)',
    sample: '永',
    family: "'KaiTi', 'STKaiti', 'LXGW WenKai TC', 'Noto Serif SC', serif",
  },
  biaokai: {
    id: 'biaokai',
    name: 'Tiêu Khải',
    sub: '標楷體 (Nét bút lông)',
    sample: '歡',
    family: "'DFKai-SB', 'BiauKai', 'TW-Kai', 'KaiTi', 'LXGW WenKai TC', serif",
  },
  xingkai: {
    id: 'xingkai',
    name: 'Hành Khải',
    sub: '行楷 (Ma Shan)',
    sample: '今',
    family: "'Ma Shan Zheng', 'KaiTi', 'LXGW WenKai TC', cursive",
  },
  xingshu: {
    id: 'xingshu',
    name: 'Hành thư',
    sub: '行书 (Thư pháp)',
    sample: '永',
    family: "'Zhi Mang Xing', 'Ma Shan Zheng', 'KaiTi', cursive",
  },
};
