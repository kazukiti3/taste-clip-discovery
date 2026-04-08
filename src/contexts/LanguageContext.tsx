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
  "nav.shopLogin": { ja: "店舗ログイン", en: "Shop Login", vi: "Đăng nhập cửa hàng" },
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
  "reservation.seatMap": { ja: "席マップ・空き状況", en: "Seat Map & Availability", vi: "Sơ đồ chỗ & tình trạng" },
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
  "reservation.outsideHours": { ja: "営業時間外です", en: "Outside business hours", vi: "Ngoài giờ mở cửa" },
  "reservation.outsideHoursDesc": { ja: "現在は営業時間外のためLIVEモードは利用できません。「LATER」で予約できます。", en: "LIVE mode is unavailable outside business hours. Use LATER to make a reservation.", vi: "Chế độ LIVE không khả dụng ngoài giờ mở cửa. Dùng LATER để đặt chỗ." },
  "reservation.liveStatus": { ja: "リアルタイムの空席状況を表示中", en: "Showing real-time seat availability", vi: "Đang hiển thị tình trạng chỗ trống" },
  "reservation.noSeats": { ja: "席データがありません", en: "No seat data available", vi: "Không có dữ liệu chỗ ngồi" },
  "reservation.selectPartySize": { ja: "人数を選択", en: "Select party size", vi: "Chọn số người" },
  "reservation.enterNamePrompt": { ja: "あなたの予約名に名前を付けてください", en: "Enter a name for your reservation", vi: "Nhập tên cho đặt chỗ" },
  "reservation.showAtStore": { ja: "店頭でこのアイコンと予約名をスタッフにお伝えください", en: "Show this icon and reservation name to staff", vi: "Cho nhân viên xem biểu tượng và tên đặt chỗ" },
  "reservation.booking": { ja: "予約中...", en: "Booking...", vi: "Đang đặt..." },
  "reservation.confirmFinal": { ja: "予約確定", en: "Confirm Booking", vi: "Xác nhận đặt chỗ" },
  "reservation.seatLabel": { ja: "席", en: "Seat", vi: "Chỗ" },
  "reservation.pax": { ja: "名", en: "pax", vi: "người" },
  // Detail modal
  "detail.overview": { ja: "概要", en: "Overview", vi: "Tổng quan" },
  "detail.menu": { ja: "メニュー", en: "Menu", vi: "Thực đơn" },
  "detail.reviews": { ja: "レビュー", en: "Reviews", vi: "Đánh giá" },
  "detail.reserveNow": { ja: "今すぐ予約", en: "Reserve Now", vi: "Đặt ngay" },
  "detail.hours": { ja: "営業時間", en: "Hours", vi: "Giờ mở cửa" },
  "detail.budget": { ja: "予算", en: "Budget", vi: "Ngân sách" },
  "detail.seats": { ja: "席数", en: "Seats", vi: "Số chỗ" },
  "detail.seeOnGoogle": { ja: "Google で見る", en: "See on Google", vi: "Xem trên Google" },
  "detail.noReviews": { ja: "まだレビューがありません", en: "No reviews yet", vi: "Chưa có đánh giá" },
  "detail.writeReview": { ja: "レビューを書く", en: "Write a review", vi: "Viết đánh giá" },
  "detail.submit": { ja: "投稿する", en: "Submit", vi: "Gửi" },
  "detail.uploading": { ja: "アップロード中...", en: "Uploading...", vi: "Đang tải lên..." },
  "detail.submitting": { ja: "送信中...", en: "Submitting...", vi: "Đang gửi..." },
  "detail.addPhoto": { ja: "写真を追加", en: "Add photo", vi: "Thêm ảnh" },
  "detail.popularMenu": { ja: "人気メニューランキング", en: "Popular Menu Ranking", vi: "Bảng xếp hạng món phổ biến" },
  "detail.photos": { ja: "お客様の写真", en: "Customer Photos", vi: "Ảnh khách hàng" },
  "detail.uploadPhoto": { ja: "写真を投稿", en: "Upload Photo", vi: "Tải ảnh lên" },
  // Visitor tab
  "visitor.reserveNow": { ja: "今すぐ予約", en: "Reserve Now", vi: "Đặt chỗ ngay" },
  "visitor.locationDateTime": { ja: "場所・日時・人数", en: "Location / Date / Party", vi: "Địa điểm / Ngày / Số người" },
  "visitor.search": { ja: "検索", en: "Search", vi: "Tìm kiếm" },
  "visitor.selectArea": { ja: "場所を選択", en: "Select Area", vi: "Chọn khu vực" },
  "visitor.everyoneHistory": { ja: "みんなの履歴", en: "Everyone's History", vi: "Lịch sử mọi người" },
  "visitor.popular": { ja: "人気ランキング", en: "Popular Ranking", vi: "Bảng xếp hạng phổ biến" },
  "visitor.viewAll": { ja: "もっと見る", en: "View All", vi: "Xem thêm" },
  "visitor.lunch": { ja: "ランチ", en: "Lunch", vi: "Bữa trưa" },
  "visitor.dinner": { ja: "ディナー", en: "Dinner", vi: "Bữa tối" },
  "visitor.favoritesHistory": { ja: "お気に入り・履歴", en: "Favorites & History", vi: "Yêu thích & Lịch sử" },
  "visitor.favorites": { ja: "お気に入り", en: "Favorites", vi: "Yêu thích" },
  "visitor.history": { ja: "履歴", en: "History", vi: "Lịch sử" },
  // Generic
  "generic.back": { ja: "戻る", en: "Back", vi: "Quay lại" },
  "generic.storeName": { ja: "店名", en: "Restaurant", vi: "Nhà hàng" },
  "generic.seat": { ja: "席", en: "Seat", vi: "Chỗ" },
  "generic.person": { ja: "名", en: "pax", vi: "người" },
  "generic.dateTime": { ja: "日時", en: "Date & Time", vi: "Ngày giờ" },
  "generic.reservationName": { ja: "予約名", en: "Reservation Name", vi: "Tên đặt chỗ" },
  "generic.cancel": { ja: "キャンセル", en: "Cancel", vi: "Hủy" },
  "generic.save": { ja: "保存", en: "Save", vi: "Lưu" },
  // Admin
  "admin.allSeats": { ja: "全体表示", en: "All Seats", vi: "Tất cả" },
  "admin.history": { ja: "履歴", en: "History", vi: "Lịch sử" },
  "admin.historyTimetable": { ja: "タイムテーブル", en: "Timetable", vi: "Bảng thời gian" },
  "admin.historyLayout": { ja: "レイアウト", en: "Layout", vi: "Bố cục" },
  // Creator tab
  "creator.projectList": { ja: "動画制作案件一覧", en: "Video Production Projects", vi: "Danh sách dự án video" },
  "creator.applyNow": { ja: "応募する", en: "Apply Now", vi: "Ứng tuyển" },
  "creator.area": { ja: "エリア", en: "Area", vi: "Khu vực" },
  "creator.budget": { ja: "予算帯", en: "Budget Range", vi: "Ngân sách" },
  "creator.videoType": { ja: "動画タイプ", en: "Video Type", vi: "Loại video" },
  "creator.compensation": { ja: "報酬", en: "Compensation", vi: "Thù lao" },
  "creator.deadline": { ja: "締切", en: "Deadline", vi: "Hạn chót" },
  // Restaurant tab
  "restaurant.heroTitle": { ja: "動画で集客、\nはじめませんか？", en: "Attract customers\nwith video?", vi: "Thu hút khách\nbằng video?" },
  "restaurant.forOwners": { ja: "飲食店オーナー向け", en: "For Restaurant Owners", vi: "Dành cho chủ nhà hàng" },
  "restaurant.startFree": { ja: "無料で始める", en: "Start Free", vi: "Bắt đầu miễn phí" },
  "restaurant.shopLogin": { ja: "店舗ログイン", en: "Shop Login", vi: "Đăng nhập cửa hàng" },
  // Footer
  "footer.terms": { ja: "利用規約", en: "Terms", vi: "Điều khoản" },
  "footer.privacy": { ja: "プライバシー", en: "Privacy", vi: "Quyền riêng tư" },
  "footer.contact": { ja: "お問い合わせ", en: "Contact", vi: "Liên hệ" },
  // Quick reservation
  "quick.selectLocation": { ja: "場所を選択", en: "Select Location", vi: "Chọn địa điểm" },
  // MyPage
  "mypage.title": { ja: "マイページ", en: "My Page", vi: "Trang của tôi" },
  "mypage.login": { ja: "ログイン", en: "Login", vi: "Đăng nhập" },
  "mypage.signup": { ja: "新規登録", en: "Sign Up", vi: "Đăng ký" },
  "mypage.logout": { ja: "ログアウト", en: "Logout", vi: "Đăng xuất" },
  "mypage.favorites": { ja: "お気に入り", en: "Favorites", vi: "Yêu thích" },
  "mypage.browsingHistory": { ja: "閲覧履歴", en: "Browsing History", vi: "Lịch sử duyệt" },
  "mypage.reservationHistory": { ja: "予約履歴", en: "Reservation History", vi: "Lịch sử đặt chỗ" },
  // Genre page
  "genre.title": { ja: "ジャンルから探す", en: "Browse by Genre", vi: "Tìm theo thể loại" },
  // Rankings
  "ranking.availableNow": { ja: "今すぐ入れるお店 🔥", en: "Available Now 🔥", vi: "Đang mở cửa 🔥" },
  "ranking.bestValue": { ja: "コスパ最強 💰", en: "Best Value 💰", vi: "Giá tốt nhất 💰" },
  "ranking.popular": { ja: "人気ランキング 👑", en: "Popular Ranking 👑", vi: "Phổ biến nhất 👑" },
  "ranking.charging": { ja: "充電コンセント 🔌", en: "Power Outlets 🔌", vi: "Ổ cắm sạc 🔌" },
  "ranking.couple": { ja: "カップルに人気 💑", en: "Popular for Couples 💑", vi: "Phổ biến cho cặp đôi 💑" },
  "ranking.privateRoom": { ja: "個室あり 🚪", en: "Private Room 🚪", vi: "Phòng riêng 🚪" },
  "ranking.budget3000": { ja: "3,000円で満足 🍽️", en: "Under ¥3,000 🍽️", vi: "Dưới ¥3,000 🍽️" },
  "ranking.family": { ja: "家族に人気 👨‍👩‍👧‍👦", en: "Family Friendly 👨‍👩‍👧‍👦", vi: "Thân thiện gia đình 👨‍👩‍👧‍👦" },
  "ranking.staffRich": { ja: "安心の\"店員多め\" 🧑‍🍳", en: "Well-Staffed 🧑‍🍳", vi: "Nhiều nhân viên 🧑‍🍳" },
  // Options/Filters
  "filter.privateRoom": { ja: "個室", en: "Private Room", vi: "Phòng riêng" },
  "filter.solo": { ja: "1人", en: "Solo", vi: "1 người" },
  "filter.banquet": { ja: "会食", en: "Banquet", vi: "Tiệc" },
  "filter.family": { ja: "家族", en: "Family", vi: "Gia đình" },
  "filter.couple": { ja: "カップル", en: "Couple", vi: "Cặp đôi" },
  "filter.charging": { ja: "充電", en: "Charging", vi: "Sạc" },
  "filter.popular": { ja: "人気", en: "Popular", vi: "Phổ biến" },
  "filter.cospa": { ja: "コスパ", en: "Value", vi: "Giá tốt" },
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
