import { createContext, useContext, useState, ReactNode } from "react";

export type Language = "ja" | "en" | "vi";

interface Translations {
  [key: string]: { ja: string; en: string; vi: string };
}

const translations: Translations = {
  // Navbar
  "nav.findRestaurant": { ja: "お店を探す", en: "Find Restaurant", vi: "Tìm nhà hàng" },
  "nav.creator": { ja: "クリエイター", en: "Creator", vi: "Nhà sáng tạo" },
  "nav.restaurant": { ja: "飲食店", en: "Restaurant", vi: "Nhà hàng" },
  // Bottom nav
  "bottom.home": { ja: "HOME", en: "HOME", vi: "TRANG CHỦ" },
  "bottom.genre": { ja: "GENRE", en: "GENRE", vi: "THỂ LOẠI" },
  "bottom.mypage": { ja: "MY PAGE", en: "MY PAGE", vi: "CỦA TÔI" },
  // Reservation modal
  "reservation.title": { ja: "今すぐ予約", en: "Reserve Now", vi: "Đặt chỗ ngay" },
  "reservation.live": { ja: "LIVE", en: "LIVE", vi: "TRỰC TIẾP" },
  "reservation.vacant": { ja: "空き", en: "Vacant", vi: "Trống" },
  "reservation.inUse": { ja: "使用中", en: "In Use", vi: "Đang dùng" },
  "reservation.booked": { ja: "予約済", en: "Booked", vi: "Đã đặt" },
  "reservation.seatMap": { ja: "席マップ", en: "Seat Map", vi: "Sơ đồ chỗ" },
  "reservation.partySize": { ja: "人数", en: "Party Size", vi: "Số người" },
  "reservation.date": { ja: "日付", en: "Date", vi: "Ngày" },
  "reservation.time": { ja: "時間", en: "Time", vi: "Giờ" },
  "reservation.reserve": { ja: "予約", en: "Reserve", vi: "Đặt chỗ" },
  "reservation.capacityError": { ja: "選択した席の定員を超えています", en: "Party size exceeds seat capacity", vi: "Số người vượt quá sức chứa" },
  "reservation.tapSeat": { ja: "予約したい席をタップしてください", en: "Tap a seat to reserve", vi: "Chạm vào chỗ để đặt" },
  "reservation.timeRule": { ja: "1回の予約は2時間制です", en: "Each reservation is 2 hours", vi: "Mỗi lần đặt 2 tiếng" },
  "reservation.confirm": { ja: "予約確認", en: "Confirm Reservation", vi: "Xác nhận đặt chỗ" },
  "reservation.confirmBtn": { ja: "予約を確定する", en: "Confirm Reservation", vi: "Xác nhận đặt chỗ" },
  "reservation.name": { ja: "予約名を入力", en: "Enter name", vi: "Nhập tên" },
  "reservation.done": { ja: "予約が確定しました！", en: "Reservation confirmed!", vi: "Đã xác nhận đặt chỗ!" },
  "reservation.close": { ja: "閉じる", en: "Close", vi: "Đóng" },
  // Detail modal
  "detail.overview": { ja: "概要", en: "Overview", vi: "Tổng quan" },
  "detail.menu": { ja: "メニュー", en: "Menu", vi: "Thực đơn" },
  "detail.reviews": { ja: "レビュー", en: "Reviews", vi: "Đánh giá" },
  "detail.reserveNow": { ja: "今すぐ予約", en: "Reserve Now", vi: "Đặt ngay" },
  // Admin
  "admin.allSeats": { ja: "全体表示", en: "All Seats", vi: "Tất cả" },
  "admin.history": { ja: "履歴", en: "History", vi: "Lịch sử" },
  "admin.historyTimetable": { ja: "タイムテーブル", en: "Timetable", vi: "Bảng thời gian" },
  "admin.historyLayout": { ja: "レイアウト", en: "Layout", vi: "Bố cục" },
  // Generic
  "generic.back": { ja: "戻る", en: "Back", vi: "Quay lại" },
  "generic.storeName": { ja: "店名", en: "Restaurant", vi: "Nhà hàng" },
  "generic.seat": { ja: "席", en: "Seat", vi: "Chỗ" },
  "generic.person": { ja: "名", en: "pax", vi: "người" },
};

const FLAGS: Record<Language, string> = {
  ja: "🇯🇵",
  en: "🇺🇸",
  vi: "🇻🇳",
};

const LANG_LABELS: Record<Language, string> = {
  ja: "日本語",
  en: "English",
  vi: "Tiếng Việt",
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  flags: typeof FLAGS;
  langLabels: typeof LANG_LABELS;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "ja",
  setLanguage: () => {},
  t: (key: string) => key,
  flags: FLAGS,
  langLabels: LANG_LABELS,
});

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem("app_language") as Language | null;
    return saved && ["ja", "en", "vi"].includes(saved) ? saved : "ja";
  });

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("app_language", lang);
  };

  const t = (key: string): string => {
    const entry = translations[key];
    if (!entry) return key;
    return entry[language] || entry["ja"];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t, flags: FLAGS, langLabels: LANG_LABELS }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
