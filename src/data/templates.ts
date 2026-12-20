import type { SheetMode } from '../types';

export interface QuickTemplate {
  id: string;
  label: string;
  recommendedMode: SheetMode;
  content: string;
}

export const QUICK_TEMPLATES: QuickTemplate[] = [
  {
    id: 'greetings',
    label: 'Chào Hỏi',
    recommendedMode: 'compound',
    content: ['你好', '谢谢', '不客气', '对不起', '没关系', '再见'].join('\n'),
  },
  {
    id: 'idioms',
    label: 'Thành Ngữ',
    recommendedMode: 'compound',
    content: ['你好', '谢谢', '新年快乐', '马到成功', '一帆风顺', '学而时习之'].join('\n'),
  },
  {
    id: 'hsk',
    label: 'Từ Ghép HSK',
    recommendedMode: 'compound',
    content: ['学习', '朋友', '中国', '老师', '学生', '高兴', '工作', '时间'].join('\n'),
  },
  {
    id: 'single-basic',
    label: 'Từng Chữ (Nét)',
    recommendedMode: 'single',
    content: '來永水木人大好学',
  },
  {
    id: 'poem',
    label: 'Thơ Đường',
    recommendedMode: 'text',
    content: ['床前明月光', '疑是地上霜', '举头望明月', '低头思故乡'].join('\n'),
  },
];
