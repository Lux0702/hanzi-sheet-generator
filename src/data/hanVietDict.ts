import { pinyin } from 'pinyin-pro';

// Curated Hán-Việt dictionary for common Simplified & Traditional characters
export const HAN_VIET_DICT: Record<string, string> = {
  // Greetings & common
  你: 'Nhĩ', 您: 'Nâm', 好: 'Hảo', 谢: 'Tạ', 謝: 'Tạ', 不: 'Bất', 客: 'Khách', 气: 'Khí', 氣: 'Khí',
  对: 'Đối', 對: 'Đối', 起: 'Khởi', 没: 'Một', 沒: 'Một', 关: 'Quan', 關: 'Quan', 系: 'Hệ', 係: 'Hệ',
  再: 'Tái', 见: 'Kiến', 見: 'Kiến', 早: 'Tảo', 上: 'Thượng', 晚: 'Vãn', 安: 'An', 午: 'Ngọ',
  请: 'Thỉnh', 請: 'Thỉnh', 问: 'Vấn', 問: 'Vấn', 叫: 'Khiếu', 什: 'Thập', 么: 'Ma', 麼: 'Ma',
  名: 'Danh', 字: 'Tự', 我: 'Ngã', 他: 'Tha', 她: 'Tha', 它: 'Tha', 们: 'Môn', 們: 'Môn',
  是: 'Thị', 的: 'Đích', 了: 'Liễu', 吗: 'Ma', 嗎: 'Ma', 呢: 'Ni', 吧: 'Ba', 啊: 'A',
  很: 'Ngận', 太: 'Thái', 都: 'Đô', 也: 'Dã', 还: 'Hoàn', 還: 'Hoàn', 就: 'Tựu', 在: 'Tại',
  有: 'Hữu', 无: 'Vô', 無: 'Vô', 和: 'Hòa', 与: 'Dữ', 與: 'Dữ', 这: 'Giá', 這: 'Giá', 那: 'Na',
  哪: 'Na', 里: 'Lý', 裡: 'Lý', 谁: 'Thùy', 誰: 'Thùy', 几: 'Kỷ', 幾: 'Kỷ', 多: 'Đa', 少: 'Thiểu',
  // New Year & Idioms
  新: 'Tân', 年: 'Niên', 快: 'Khoái', 乐: 'Lạc', 樂: 'Lạc', 马: 'Mã', 馬: 'Mã', 到: 'Đáo',
  成: 'Thành', 功: 'Công', 一: 'Nhất', 帆: 'Phàm', 风: 'Phong', 風: 'Phong', 顺: 'Thuận', 順: 'Thuận',
  学: 'Học', 學: 'Học', 而: 'Nhi', 时: 'Thời', 時: 'Thời', 习: 'Tập', 習: 'Tập', 之: 'Chi',
  心: 'Tâm', 想: 'Tưởng', 事: 'Sự', 身: 'Thân', 体: 'Thể', 體: 'Thể', 健: 'Kiện', 康: 'Khang',
  万: 'Vạn', 萬: 'Vạn', 如: 'Như', 意: 'Ý', 恭: 'Cung', 喜: 'Hỷ', 发: 'Phát', 發: 'Phát', 财: 'Tài', 財: 'Tài',
  福: 'Phúc', 寿: 'Thọ', 壽: 'Thọ', 春: 'Xuân', 夏: 'Hạ', 秋: 'Thu', 冬: 'Đông',
  // Numbers
  二: 'Nhị', 三: 'Tam', 四: 'Tứ', 五: 'Ngũ', 六: 'Lục', 七: 'Thất', 八: 'Bát', 九: 'Cửu', 十: 'Thập',
  百: 'Bách', 千: 'Thiên', 零: 'Linh', 两: 'Lưỡng', 兩: 'Lưỡng',
  // Basic radicals & strokes
  来: 'Lai', 來: 'Lai', 去: 'Khứ', 永: 'Vĩnh', 水: 'Thủy', 火: 'Hỏa', 木: 'Mộc', 金: 'Kim', 土: 'Thổ',
  日: 'Nhật', 月: 'Nguyệt', 山: 'Sơn', 川: 'Xuyên', 田: 'Điền', 人: 'Nhân', 大: 'Đại', 小: 'Tiểu',
  中: 'Trung', 国: 'Quốc', 國: 'Quốc', 天: 'Thiên', 地: 'Địa', 王: 'Vương', 玉: 'Ngọc',
  口: 'Khẩu', 目: 'Mục', 耳: 'Nhĩ', 手: 'Thủ', 足: 'Túc', 门: 'Môn', 門: 'Môn',
  // Family & People
  父: 'Phụ', 母: 'Mẫu', 爸: 'Ba', 妈: 'Ma', 媽: 'Ma', 哥: 'Ca', 姐: 'Tỷ', 弟: 'Đệ', 妹: 'Muội',
  家: 'Gia', 朋: 'Bằng', 友: 'Hữu', 老: 'Lão', 师: 'Sư', 師: 'Sư', 生: 'Sinh', 同: 'Đồng',
  男: 'Nam', 女: 'Nữ', 子: 'Tử', 儿: 'Nhi', 兒: 'Nhi', 孩: 'Hài',
  // Daily life, HSK 1-2
  爱: 'Ái', 愛: 'Ái', 欢: 'Hoan', 歡: 'Hoan', 高: 'Cao', 兴: 'Hưng', 興: 'Hưng',
  工: 'Công', 作: 'Tác', 间: 'Gian', 間: 'Gian', 今: 'Kim', 明: 'Minh', 昨: 'Tạc',
  汉: 'Hán', 漢: 'Hán', 语: 'Ngữ', 語: 'Ngữ', 文: 'Văn', 书: 'Thư', 書: 'Thư', 读: 'Độc', 讀: 'Đọc',
  写: 'Tả', 寫: 'Tả', 听: 'Thính', 聽: 'Thính', 说: 'Thuyết', 說: 'Thuyết', 看: 'Khán',
  吃: 'Ngật', 喝: 'Hát', 茶: 'Trà', 饭: 'Phạn', 飯: 'Phạn', 菜: 'Thái', 果: 'Quả',
  买: 'Mãi', 買: 'Mãi', 卖: 'Mại', 賣: 'Mại', 钱: 'Tiền', 錢: 'Tiền', 块: 'Khối', 塊: 'Khối',
  坐: 'Tọa', 住: 'Trú', 走: 'Tẩu', 回: 'Hồi', 开: 'Khai', 開: 'Khai', 车: 'Xa', 車: 'Xa',
  飞: 'Phi', 飛: 'Phi', 机: 'Cơ', 機: 'Cơ', 电: 'Điện', 電: 'Điện', 话: 'Thoại', 話: 'Thoại',
  影: 'Ảnh', 视: 'Thị', 視: 'Thị', 脑: 'Não', 腦: 'Não', 医: 'Y', 醫: 'Y', 院: 'Viện',
  校: 'Hiệu', 商: 'Thương', 店: 'Điếm', 桌: 'Trác', 椅: 'Ỷ', 猫: 'Miêu', 狗: 'Cẩu',
  冷: 'Lãnh', 热: 'Nhiệt', 熱: 'Nhiệt', 下: 'Hạ', 雨: 'Vũ', 雪: 'Tuyết', 云: 'Vân', 雲: 'Vân',
  花: 'Hoa', 草: 'Thảo', 树: 'Thụ', 樹: 'Thụ', 鸟: 'Điểu', 鳥: 'Điểu', 鱼: 'Ngư', 魚: 'Ngư',
  白: 'Bạch', 黑: 'Hắc', 红: 'Hồng', 紅: 'Hồng', 蓝: 'Lam', 藍: 'Lam', 绿: 'Lục', 綠: 'Lục', 黄: 'Hoàng',
  长: 'Trường', 長: 'Trường', 短: 'Đoản', 远: 'Viễn', 遠: 'Viễn', 近: 'Cận', 前: 'Tiền', 后: 'Hậu', 後: 'Hậu',
  左: 'Tả', 右: 'Hữu', 东: 'Đông', 東: 'Đông', 西: 'Tây', 南: 'Nam', 北: 'Bắc',
  会: 'Hội', 會: 'Hội', 能: 'Năng', 可: 'Khả', 以: 'Dĩ', 要: 'Yếu', 应: 'Ưng', 應: 'Ưng', 该: 'Cai', 該: 'Cai',
  知: 'Tri', 道: 'Đạo', 认: 'Nhận', 認: 'Nhận', 识: 'Thức', 識: 'Thức', 觉: 'Giác', 覺: 'Giác', 得: 'Đắc',
  做: 'Tác', 给: 'Cấp', 給: 'Cấp', 帮: 'Bang', 幫: 'Bang', 助: 'Trợ', 找: 'Trảo', 玩: 'Ngoạn',
  笑: 'Tiếu', 哭: 'Khốc', 睡: 'Thụy', 跑: 'Bào', 游: 'Du', 泳: 'Vịnh', 唱: 'Xướng', 歌: 'Ca',
  舞: 'Vũ', 画: 'Họa', 畫: 'Họa', 诗: 'Thi', 詩: 'Thi', 静: 'Tĩnh', 靜: 'Tĩnh', 夜: 'Dạ', 思: 'Tư',
  床: 'Sàng', 光: 'Quang', 疑: 'Nghi', 霜: 'Sương', 举: 'Cử', 舉: 'Cử', 头: 'Đầu', 頭: 'Đầu',
  望: 'Vọng', 低: 'Đê', 故: 'Cố', 乡: 'Hương', 鄉: 'Hương',
  美: 'Mỹ', 丽: 'Lệ', 麗: 'Lệ', 漂: 'Phiêu', 亮: 'Lượng', 聪: 'Thông', 聰: 'Thông',
  真: 'Chân', 善: 'Thiện', 忍: 'Nhẫn', 德: 'Đức', 仁: 'Nhân', 义: 'Nghĩa', 義: 'Nghĩa', 礼: 'Lễ', 禮: 'Lễ',
  智: 'Trí', 信: 'Tín', 忠: 'Trung', 孝: 'Hiếu', 勇: 'Dũng', 宁: 'Ninh', 寧: 'Ninh',
  平: 'Bình', 越: 'Việt', 河: 'Hà', 内: 'Nội', 內: 'Nội', 海: 'Hải', 江: 'Giang',
};

// Curated Vietnamese meanings for common words, idioms, and single characters
export const MEANING_DICT: Record<string, string> = {
  你好: 'Xin chào',
  您好: 'Xin chào (kính trọng)',
  谢谢: 'Cảm ơn',
  謝謝: 'Cảm ơn',
  不客气: 'Không có gì',
  对不起: 'Xin lỗi',
  没关系: 'Không sao đâu',
  再见: 'Tạm biệt',
  早上好: 'Chào buổi sáng',
  晚安: 'Chúc ngủ ngon',
  新年快乐: 'Chúc mừng năm mới',
  马到成功: 'Mã đáo thành công',
  一帆风顺: 'Thuận buồm xuôi gió',
  学而时习之: 'Học và thường xuyên ôn tập',
  心想事成: 'Vạn sự như ý / Cầu được ước thấy',
  身体健康: 'Sức khỏe dồi dào',
  万事如意: 'Vạn sự như ý',
  恭喜发财: 'Chúc mừng phát tài',
  学习: 'Học tập',
  朋友: 'Bạn bè',
  中国: 'Trung Quốc',
  越南: 'Việt Nam',
  老师: 'Giáo viên',
  学生: 'Học sinh / Sinh viên',
  高兴: 'Vui vẻ',
  工作: 'Công việc',
  时间: 'Thời gian',
  汉语: 'Tiếng Hán',
  写字: 'Viết chữ',
  书法: 'Thư pháp',
  来: 'Đến, tới',
  來: 'Đến, tới',
  永: 'Vĩnh viễn',
  水: 'Nước',
  木: 'Cây, gỗ',
  人: 'Người',
  大: 'To, lớn',
  小: 'Nhỏ, bé',
  学: 'Học',
  爱: 'Yêu thương',
  好: 'Tốt, khỏe',
  福: 'Phúc lành',
  春: 'Mùa xuân',
  心: 'Trái tim, tấm lòng',
  山: 'Núi',
  日: 'Mặt trời, ngày',
  月: 'Mặt trăng, tháng',
};

export function isChineseChar(ch: string): boolean {
  return /[\u4e00-\u9fff\u3400-\u4dbf]/.test(ch);
}

export function getPinyinList(text: string): string[] {
  const chars = Array.from(text);
  return chars.map((ch) => {
    if (!isChineseChar(ch)) return '';
    return pinyin(ch, { toneType: 'symbol', type: 'string' }).trim();
  });
}

export function getHanVietList(text: string): string[] {
  const chars = Array.from(text);
  return chars.map((ch) => {
    if (!isChineseChar(ch)) return '';
    return HAN_VIET_DICT[ch] ?? '';
  });
}

export function getDefaultMeaning(text: string): string {
  const trimmed = text.trim();
  return MEANING_DICT[trimmed] ?? '';
}

/**
 * Parses raw user input lines into structured items.
 * Supports optional inline meaning with `|` separator, e.g.:
 *   你好 | Xin chào
 *   谢谢 | Cảm ơn
 */
export function parseRawInput(
  rawText: string,
  mode: 'single' | 'compound' | 'text' | 'paragraph'
): { text: string; meaning: string }[] {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  if (mode === 'single') {
    const seen = new Set<string>();
    const results: { text: string; meaning: string }[] = [];
    for (const line of cleaned.split('\n')) {
      const [left, customMeaning] = line.split('|').map((s) => s.trim());
      const chars = Array.from(left).filter(isChineseChar);
      if (chars.length === 1 && customMeaning) {
        if (!seen.has(chars[0])) {
          seen.add(chars[0]);
          results.push({ text: chars[0], meaning: customMeaning });
        }
      } else {
        for (const ch of chars) {
          if (!seen.has(ch)) {
            seen.add(ch);
            results.push({ text: ch, meaning: getDefaultMeaning(ch) });
          }
        }
      }
    }
    return results;
  }

  if (mode === 'compound') {
    return cleaned
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [left, customMeaning] = line.split('|').map((s) => s.trim());
        const hanziOnly = Array.from(left).filter(isChineseChar).join('');
        const text = hanziOnly || left;
        return {
          text,
          meaning: customMeaning || getDefaultMeaning(text),
        };
      })
      .filter((item) => item.text.length > 0);
  }

  // For 'text' and 'paragraph', keep lines intact (strip empty lines)
  return cleaned
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({
      text: line,
      meaning: '',
    }));
}
