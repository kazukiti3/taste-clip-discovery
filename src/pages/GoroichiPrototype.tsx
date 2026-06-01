import { FormEvent, useMemo, useState } from "react";
import {
  BellRing,
  CalendarClock,
  ChefHat,
  Clock3,
  Flame,
  Languages,
  MapPin,
  Minus,
  Phone,
  Plus,
  QrCode,
  Radio,
  Send,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  GOROICHI_SEAT_ORDER,
  useGoroichiSeatStatus,
} from "@/hooks/useGoroichiSeatStatus";
import {
  GoroichiOrderItem,
  submitGoroichiOrder,
  submitGoroichiReservation,
  submitGoroichiStaffCall,
} from "@/lib/goroichiPrototypeStore";
import heroImage from "@/assets/goroichi-thumbnail.png";
import storyImage from "@/assets/goroichi-story.png";

type Lang = "ja" | "vi" | "en";

type SeatGroup = {
  id: string;
  label: Record<Lang, string>;
  type: "counter" | "table";
  capacity: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

type MenuItem = {
  id: string;
  code: string;
  name: Record<Lang, string>;
  note: Record<Lang, string>;
  tag: Record<Lang, string>;
};

const langLabels: Record<Lang, string> = {
  ja: "日本語",
  vi: "Tiếng Việt",
  en: "English",
};

const copy = {
  ja: {
    navSeats: "空席",
    navMenu: "メニュー",
    navReserve: "予約",
    navOrder: "QR注文",
    navStaff: "店員画面",
    reserve: "予約",
    heroBadge: "炭火焼鳥と博多水炊き",
    heroArea: "Ho Chi Minh",
    heroTitle: "五郎一",
    heroSubTitle: "ホーチミン店",
    heroBody:
      "備長炭で焼く串、手づくりのたれ、鶏の旨みを味わう水炊き。いま空いている席を見て、そのまま予約できます。来店後は席のQRから注文できます。",
    heroReserve: "席を予約する",
    heroSeats: "ライブ空席を見る",
    statSeats: "空席目安",
    statHours: "営業",
    statArea: "場所",
    statUpdated: "更新",
    unknown: "未取得",
    specialityKicker: "Speciality",
    specialityTitle: "九州の焼鳥文化を、ホーチミンの夜に。",
    specialityBody:
      "日本の五郎一が大切にしているのは、素材、炭火、塩、たれ、そして店内での丁寧な仕込み。ホーチミン店では、その魅力を予約と席QR注文の体験に直結させます。",
    liveConnected: "Yoyaku Sense LIVE",
    liveChecking: "接続確認中",
    seatsTitle: "いま座れる席",
    seatsBody: "カウンター3席、テーブル2卓をライブ更新。T01は4名、T02は2名までの席として表示しています。",
    available: "空席",
    occupied: "利用中",
    capacityGuide: "人数目安",
    entrance: "入口",
    checking: "確認中",
    capacity: "定員",
    menuKicker: "Menu",
    menuTitle: "QR注文で頼めるおすすめ",
    menuBody:
      "価格と提供可否は店舗側で最終確認する前提のプロトタイプです。席QRから注文できるメニュー体験を先に作っています。",
    menuPhotosTitle: "実際のメニュー写真",
    menuPhotosBody: "席QRページでは、紙メニューと同じ写真をスマホで見ながら注文できます。",
    flowKicker: "Reserve & QR Order",
    flowTitle: "予約は来店前、注文は席についてから。",
    flowBody:
      "お客様は来店前に席を予約し、来店後に席のQRコードを読み取って注文します。現場テスト後、Supabaseの予約・注文テーブルに接続します。",
    reservationTitle: "来店予約",
    orderTitle: "席QR注文",
    name: "お名前",
    namePlaceholder: "例: Kaz",
    partySize: "人数",
    date: "日付",
    time: "時間",
    request: "要望",
    requestPlaceholder: "例: カウンター希望、ベビーカーあり",
    createReservation: "仮予約リクエストを作成",
    reservationCreated: "仮予約を作成しました",
    prototypeSaved: "このプロトタイプでは端末内に保存しています。次の段階で店舗管理画面とSupabaseへ接続します。",
    seatQrLabel: "席QRコード / 席番号",
    seatQrPlaceholder: "例: C01 または T02",
    orderNote: "注文メモ",
    orderNotePlaceholder: "例: 先にドリンク、辛味なし",
    callStaffTitle: "店員を呼ぶ",
    callStaffMessage: "呼び出し内容",
    callStaffPlaceholder: "例: お水ください、注文を相談したい",
    callStaffButton: "店員を呼ぶ",
    callStaffCreated: "店員呼び出しを送信しました",
    orderItems: "注文内容",
    noOrder: "数量を選ぶとここに入ります",
    createOrder: "注文リクエストを作成",
    orderCreated: "注文リクエストを作成しました",
    itemCount: "品目",
    shopName: "五郎一ホーチミン店",
    address: "44 Me Linh, Binh Thanh, Ho Chi Minh",
    map: "地図を見る",
    phone: "電話",
    staffPage: "店員専用ページ",
  },
  vi: {
    navSeats: "Chỗ trống",
    navMenu: "Thực đơn",
    navReserve: "Đặt bàn",
    navOrder: "Gọi món QR",
    navStaff: "Trang nhân viên",
    reserve: "Đặt bàn",
    heroBadge: "Yakitori than binchotan & mizutaki",
    heroArea: "Ho Chi Minh",
    heroTitle: "Goroichi",
    heroSubTitle: "Chi nhánh HCM",
    heroBody:
      "Xiên gà nướng than, sốt tare thủ công và lẩu gà mizutaki đậm vị. Xem chỗ trống theo thời gian thực, đặt bàn trước, rồi gọi món bằng QR tại bàn.",
    heroReserve: "Đặt bàn ngay",
    heroSeats: "Xem chỗ trống",
    statSeats: "Sức chứa trống",
    statHours: "Giờ mở cửa",
    statArea: "Khu vực",
    statUpdated: "Cập nhật",
    unknown: "Chưa có",
    specialityKicker: "Speciality",
    specialityTitle: "Văn hóa yakitori Kyushu giữa đêm Sài Gòn.",
    specialityBody:
      "Goroichi trân trọng nguyên liệu, than nướng, muối, sốt tare và việc chuẩn bị thủ công trong bếp. Bản HCM kết nối tinh thần đó với đặt bàn và gọi món QR tại bàn.",
    liveConnected: "Yoyaku Sense LIVE",
    liveChecking: "Đang kết nối",
    seatsTitle: "Chỗ có thể ngồi ngay",
    seatsBody: "Cập nhật trực tiếp 3 ghế quầy và 2 bàn. T01 cho 4 khách, T02 cho 2 khách.",
    available: "Trống",
    occupied: "Đang dùng",
    capacityGuide: "Số khách",
    entrance: "Lối vào",
    checking: "Đang kiểm tra",
    capacity: "Sức chứa",
    menuKicker: "Menu",
    menuTitle: "Món gợi ý cho gọi món QR",
    menuBody:
      "Giá và tình trạng món sẽ được nhân viên xác nhận. Prototype này ưu tiên trải nghiệm gọi món từ QR tại bàn.",
    menuPhotosTitle: "Ảnh menu thực tế",
    menuPhotosBody: "Khách có thể xem menu giấy trên điện thoại sau khi quét QR tại bàn.",
    flowKicker: "Reserve & QR Order",
    flowTitle: "Đặt bàn trước, gọi món sau khi ngồi.",
    flowBody:
      "Khách đặt bàn trước khi đến. Khi ngồi vào bàn, khách quét QR của ghế/bàn để gọi món. Sau thử nghiệm, hệ thống sẽ nối với Supabase cho đặt bàn và đơn hàng.",
    reservationTitle: "Đặt bàn",
    orderTitle: "Gọi món tại bàn",
    name: "Tên",
    namePlaceholder: "Ví dụ: Kaz",
    partySize: "Số khách",
    date: "Ngày",
    time: "Giờ",
    request: "Ghi chú",
    requestPlaceholder: "Ví dụ: muốn ngồi quầy, có xe đẩy em bé",
    createReservation: "Tạo yêu cầu đặt bàn",
    reservationCreated: "Đã tạo yêu cầu đặt bàn",
    prototypeSaved: "Prototype hiện lưu trên thiết bị này. Bước tiếp theo sẽ nối vào màn hình quản lý và Supabase.",
    seatQrLabel: "Mã QR / mã ghế",
    seatQrPlaceholder: "Ví dụ: C01 hoặc T02",
    orderNote: "Ghi chú món",
    orderNotePlaceholder: "Ví dụ: đồ uống trước, không cay",
    callStaffTitle: "Gọi nhân viên",
    callStaffMessage: "Nội dung gọi",
    callStaffPlaceholder: "Ví dụ: cho thêm nước, cần tư vấn món",
    callStaffButton: "Gọi nhân viên",
    callStaffCreated: "Đã gửi yêu cầu gọi nhân viên",
    orderItems: "Món đã chọn",
    noOrder: "Chọn số lượng để thêm món",
    createOrder: "Tạo yêu cầu gọi món",
    orderCreated: "Đã tạo yêu cầu gọi món",
    itemCount: "món",
    shopName: "Goroichi Ho Chi Minh",
    address: "44 Mê Linh, Bình Thạnh, TP.HCM",
    map: "Mở bản đồ",
    phone: "Gọi điện",
    staffPage: "Trang nhân viên",
  },
  en: {
    navSeats: "Seats",
    navMenu: "Menu",
    navReserve: "Reserve",
    navOrder: "QR Order",
    navStaff: "Staff",
    reserve: "Reserve",
    heroBadge: "Charcoal yakitori & Hakata mizutaki",
    heroArea: "Ho Chi Minh",
    heroTitle: "Goroichi",
    heroSubTitle: "Ho Chi Minh",
    heroBody:
      "Binchotan-grilled skewers, handmade tare, and rich chicken mizutaki. Check live seating, reserve before arrival, then order from the QR code at your seat.",
    heroReserve: "Reserve a seat",
    heroSeats: "See live seats",
    statSeats: "Open capacity",
    statHours: "Hours",
    statArea: "Area",
    statUpdated: "Updated",
    unknown: "No data",
    specialityKicker: "Speciality",
    specialityTitle: "Kyushu yakitori culture, tuned for Ho Chi Minh nights.",
    specialityBody:
      "Goroichi is built around ingredients, charcoal, salt, tare, and careful in-store preparation. This HCM prototype connects that story to reservations and QR table ordering.",
    liveConnected: "Yoyaku Sense LIVE",
    liveChecking: "Checking connection",
    seatsTitle: "Live seat availability",
    seatsBody: "Live updates for 3 counter seats and 2 tables. T01 seats 4 guests and T02 seats 2 guests.",
    available: "Open",
    occupied: "In use",
    capacityGuide: "Capacity",
    entrance: "Entrance",
    checking: "Checking",
    capacity: "Capacity",
    menuKicker: "Menu",
    menuTitle: "Recommended QR-order items",
    menuBody:
      "Prices and availability will be confirmed by staff. This prototype focuses on the QR-at-seat ordering flow first.",
    menuPhotosTitle: "Real menu photos",
    menuPhotosBody: "After scanning the seat QR, guests can browse the same menu photos on their phone.",
    flowKicker: "Reserve & QR Order",
    flowTitle: "Reserve before arrival. Order after you sit down.",
    flowBody:
      "Guests reserve before visiting. Once seated, they scan the seat QR code to order. After in-store testing, this will connect to Supabase reservations and orders.",
    reservationTitle: "Reservation",
    orderTitle: "Seat QR order",
    name: "Name",
    namePlaceholder: "Example: Kaz",
    partySize: "Guests",
    date: "Date",
    time: "Time",
    request: "Request",
    requestPlaceholder: "Example: counter seat preferred, stroller",
    createReservation: "Create reservation request",
    reservationCreated: "Reservation request created",
    prototypeSaved: "This prototype saves on this device. Next we will connect it to the store dashboard and Supabase.",
    seatQrLabel: "Seat QR code / seat number",
    seatQrPlaceholder: "Example: C01 or T02",
    orderNote: "Order note",
    orderNotePlaceholder: "Example: drinks first, no spicy sauce",
    callStaffTitle: "Call staff",
    callStaffMessage: "Request",
    callStaffPlaceholder: "Example: water please, need menu help",
    callStaffButton: "Call staff",
    callStaffCreated: "Staff call sent",
    orderItems: "Selected items",
    noOrder: "Choose quantities to add items",
    createOrder: "Create order request",
    orderCreated: "Order request created",
    itemCount: "items",
    shopName: "Goroichi Ho Chi Minh",
    address: "44 Me Linh, Binh Thanh, Ho Chi Minh",
    map: "Open map",
    phone: "Call",
    staffPage: "Staff page",
  },
} satisfies Record<Lang, Record<string, string>>;

const specialityCards = [
  {
    title: { ja: "備長炭", vi: "Than binchotan", en: "Binchotan charcoal" },
    body: {
      ja: "外は香ばしく、中はジューシーに焼き上げる火入れ。",
      vi: "Nướng thơm bên ngoài, giữ độ mọng bên trong.",
      en: "A clean, hot charcoal grill for crisp outside and juicy inside.",
    },
    icon: Flame,
  },
  {
    title: { ja: "ゲランドの塩", vi: "Muối Guérande", en: "Guérande salt" },
    body: {
      ja: "焼鳥や野菜の味を引き立てる、風味豊かな塩。",
      vi: "Vị muối giàu khoáng giúp nguyên liệu nổi bật hơn.",
      en: "Mineral-rich salt that brings out the flavor of chicken and vegetables.",
    },
    icon: Sparkles,
  },
  {
    title: { ja: "手づくりのたれ", vi: "Sốt tare thủ công", en: "Handmade tare" },
    body: {
      ja: "甘さを抑えたキレのあるたれで、串にも〆にも合う。",
      vi: "Sốt tare cân bằng, hợp với xiên nướng và món cuối bữa.",
      en: "Balanced tare with a clean finish for skewers and rice dishes.",
    },
    icon: ChefHat,
  },
  {
    title: { ja: "店内串打ち", vi: "Xiên làm tại quán", en: "Skewered in store" },
    body: {
      ja: "一本一本の仕込みを感じられる、カウンターの楽しさ。",
      vi: "Từng xiên được chuẩn bị kỹ, rất hợp để thưởng thức ở quầy.",
      en: "Careful prep, one skewer at a time, made for the counter experience.",
    },
    icon: ShoppingBag,
  },
];

const seatGroups: SeatGroup[] = [
  {
    id: "C03",
    label: { ja: "カウンター3", vi: "Quầy 3", en: "Counter 3" },
    type: "counter",
    capacity: 1,
    x: 47,
    y: 40,
    w: 12,
    h: 17,
  },
  {
    id: "C02",
    label: { ja: "カウンター2", vi: "Quầy 2", en: "Counter 2" },
    type: "counter",
    capacity: 1,
    x: 64,
    y: 40,
    w: 12,
    h: 17,
  },
  {
    id: "C01",
    label: { ja: "カウンター1", vi: "Quầy 1", en: "Counter 1" },
    type: "counter",
    capacity: 1,
    x: 81,
    y: 40,
    w: 12,
    h: 17,
  },
  {
    id: "T02",
    label: { ja: "テーブル2", vi: "Bàn 2", en: "Table 2" },
    type: "table",
    capacity: 2,
    x: 6,
    y: 72,
    w: 24,
    h: 16,
  },
  {
    id: "T01",
    label: { ja: "テーブル1", vi: "Bàn 1", en: "Table 1" },
    type: "table",
    capacity: 4,
    x: 34,
    y: 72,
    w: 26,
    h: 16,
  },
];

const featuredMenu: MenuItem[] = [
  {
    id: "omakase",
    code: "SET",
    name: { ja: "おまかせ串盛り", vi: "Set xiên nướng omakase", en: "Omakase skewer set" },
    note: {
      ja: "炭火で焼き上げる五郎一の入口。人数に合わせて本数調整できます。",
      vi: "Set xiên nướng than dễ gọi cho nhóm, có thể điều chỉnh theo số khách.",
      en: "A charcoal-grilled starter set that can scale to your group size.",
    },
    tag: { ja: "焼鳥", vi: "Yakitori", en: "Yakitori" },
  },
  {
    id: "negima",
    code: "005",
    name: { ja: "ねぎま", vi: "Negima", en: "Negima" },
    note: {
      ja: "香ばしいねぎと鶏の旨み。まず頼みたい定番串。",
      vi: "Hành nướng thơm và thịt gà đậm vị, món xiên kinh điển.",
      en: "A classic skewer with grilled leek and juicy chicken.",
    },
    tag: { ja: "定番", vi: "Cơ bản", en: "Classic" },
  },
  {
    id: "tsukune",
    code: "TKN",
    name: { ja: "手ごね月見つくね", vi: "Tsukune lòng đỏ trứng", en: "Tsukune with egg yolk" },
    note: {
      ja: "ふっくらジューシーなつくね。卵黄と合わせる看板系メニュー。",
      vi: "Chả gà nướng mềm mọng, ăn cùng lòng đỏ trứng.",
      en: "Juicy handmade chicken meatball, finished with rich egg yolk.",
    },
    tag: { ja: "人気", vi: "Phổ biến", en: "Popular" },
  },
  {
    id: "mizutaki",
    code: "MZT",
    name: { ja: "博多水炊き", vi: "Lẩu gà mizutaki", en: "Hakata mizutaki" },
    note: {
      ja: "鶏の旨みを引き出したスープで楽しむ、ゆっくり飲みたい日の一品。",
      vi: "Lẩu gà với nước dùng đậm vị, hợp cho buổi tối thư thả.",
      en: "A slow, comforting chicken hot pot with a deep broth.",
    },
    tag: { ja: "鍋", vi: "Lẩu", en: "Hot pot" },
  },
  {
    id: "yakionigiri",
    code: "RICE",
    name: { ja: "焼きおにぎり", vi: "Cơm nắm nướng", en: "Grilled rice ball" },
    note: {
      ja: "焼鳥の後に食べたい、香ばしい〆。",
      vi: "Món cơm nướng thơm để kết thúc bữa ăn.",
      en: "A crisp, savory rice finish after skewers.",
    },
    tag: { ja: "〆", vi: "Kết bữa", en: "Finish" },
  },
  {
    id: "highball",
    code: "DRK",
    name: { ja: "ハイボール", vi: "Highball", en: "Highball" },
    note: {
      ja: "串ものと合わせやすい一杯。席についたらすぐ注文できます。",
      vi: "Đồ uống hợp với xiên nướng, gọi nhanh sau khi ngồi.",
      en: "An easy pairing with skewers, ready to order from the table.",
    },
    tag: { ja: "ドリンク", vi: "Đồ uống", en: "Drink" },
  },
];

const menuPhotos = [
  "IMG_7117",
  "IMG_7118",
  "IMG_7119",
  "IMG_7120",
  "IMG_7121",
  "IMG_7122",
  "IMG_7123",
  "IMG_7124",
  "IMG_7125",
  "IMG_7126",
  "IMG_7127",
  "IMG_7128",
].map((name, index) => ({
  id: name,
  title: `Menu ${index + 1}`,
  src: `/goroichi-menu/${name}.jpg`,
}));

const todayValue = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const formatTime = (iso: string | null | undefined, emptyLabel: string) => {
  if (!iso) return emptyLabel;
  return new Date(iso).toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const GoroichiPrototype = () => {
  const { data: seatRows, isLoading } = useGoroichiSeatStatus();
  const [lang, setLang] = useState<Lang>("ja");
  const [guestName, setGuestName] = useState("");
  const [partySize, setPartySize] = useState(2);
  const [reservationDate, setReservationDate] = useState(todayValue());
  const [reservationTime, setReservationTime] = useState("18:30");
  const [requestNote, setRequestNote] = useState("");
  const [reservationSubmitted, setReservationSubmitted] = useState<string | null>(null);
  const [seatCode, setSeatCode] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [staffCallMessage, setStaffCallMessage] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderSubmitted, setOrderSubmitted] = useState<string | null>(null);
  const [staffCallSubmitted, setStaffCallSubmitted] = useState<string | null>(null);

  const t = copy[lang];

  const seatMap = useMemo(
    () => new Map((seatRows ?? []).map((row) => [row.seat_id, row])),
    [seatRows],
  );

  const seatSummary = useMemo(() => {
    const latestUpdate = (seatRows ?? []).reduce<string | null>((latest, row) => {
      if (!row.updated_at) return latest;
      if (!latest) return row.updated_at;
      return new Date(row.updated_at) > new Date(latest) ? row.updated_at : latest;
    }, null);

    const occupiedGroups = seatGroups.filter((seat) => {
      const row = seatMap.get(seat.id);
      return row?.is_occupied === true || row?.status === "occupied";
    });
    const availableGroups = seatGroups.filter((seat) => !occupiedGroups.some((s) => s.id === seat.id));
    const availableCapacity = availableGroups.reduce((sum, seat) => sum + seat.capacity, 0);
    const totalCapacity = seatGroups.reduce((sum, seat) => sum + seat.capacity, 0);

    return {
      occupiedGroups,
      availableGroups,
      availableCapacity,
      totalCapacity,
      latestUpdate,
      isLive: !isLoading && (seatRows ?? []).some((row) => row.updated_at),
    };
  }, [isLoading, seatMap, seatRows]);

  const selectedOrderItems: GoroichiOrderItem[] = featuredMenu
    .filter((item) => (cart[item.id] ?? 0) > 0)
    .map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name[lang],
      quantity: cart[item.id],
    }));

  const selectedItems = selectedOrderItems.map((item) => `${item.code} ${item.name} x${item.quantity}`);

  const updateCart = (itemId: string, delta: number) => {
    setCart((current) => {
      const next = Math.max(0, (current[itemId] ?? 0) + delta);
      return { ...current, [itemId]: next };
    });
  };

  const handleReservationSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const row = await submitGoroichiReservation({
      guest_name: guestName,
      party_size: partySize,
      reservation_date: reservationDate,
      reservation_time: reservationTime,
      request_note: requestNote || null,
    });
    setReservationSubmitted(row.id);
  };

  const handleOrderSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const row = await submitGoroichiOrder({
      seat_code: seatCode.trim().toUpperCase(),
      items: selectedOrderItems,
      note: orderNote || null,
    });
    setOrderSubmitted(row.id);
  };

  const handleStaffCallSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const row = await submitGoroichiStaffCall({
      seat_code: seatCode.trim().toUpperCase(),
      message: staffCallMessage || null,
    });
    setStaffCallSubmitted(row.id);
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-950">
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-stone-50/92 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-8">
          <a href="#top" className="flex items-center gap-2 font-black">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-stone-950 text-sm text-amber-300">
              561
            </span>
            <span>Goroichi HCM</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-bold text-stone-700 md:flex">
            <a href="#seats" className="hover:text-stone-950">{t.navSeats}</a>
            <a href="#menu" className="hover:text-stone-950">{t.navMenu}</a>
            <a href="#reserve" className="hover:text-stone-950">{t.navReserve}</a>
            <a href="#order" className="hover:text-stone-950">{t.navOrder}</a>
            <a href="/goroichi/staff" className="hover:text-stone-950">{t.navStaff}</a>
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden items-center rounded-md border border-stone-200 bg-white p-1 sm:flex">
              <Languages className="mx-2 h-4 w-4 text-stone-500" />
              {(["ja", "vi", "en"] as Lang[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setLang(value)}
                  className={`rounded px-2 py-1 text-xs font-black transition-colors ${
                    lang === value ? "bg-stone-950 text-white" : "text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  {value.toUpperCase()}
                </button>
              ))}
            </div>
            <Button asChild className="h-9 bg-amber-400 text-stone-950 hover:bg-amber-300">
              <a href="#reserve">
                <CalendarClock className="h-4 w-4" />
                {t.reserve}
              </a>
            </Button>
          </div>
        </div>
        <div className="flex gap-1 border-t border-stone-200 bg-white px-4 py-2 sm:hidden">
          {(["ja", "vi", "en"] as Lang[]).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setLang(value)}
              className={`flex-1 rounded-md px-2 py-2 text-xs font-black ${
                lang === value ? "bg-stone-950 text-white" : "bg-stone-100 text-stone-700"
              }`}
            >
              {langLabels[value]}
            </button>
          ))}
        </div>
      </header>

      <main id="top">
        <section className="relative min-h-[640px] overflow-hidden bg-stone-950 md:min-h-[700px]">
          <img
            src={heroImage}
            alt="Goroichi Ho Chi Minh"
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/62 via-black/38 to-stone-950" />
          <div className="relative mx-auto flex min-h-[640px] max-w-6xl flex-col justify-end px-4 pb-16 pt-24 text-white md:min-h-[700px] md:px-8 md:pb-20">
            <div className="max-w-3xl">
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <Badge className="border-amber-300/40 bg-amber-300 text-stone-950 hover:bg-amber-300">
                  {t.heroBadge}
                </Badge>
                <Badge className="border-white/25 bg-white/12 text-white hover:bg-white/12">
                  {t.heroArea}
                </Badge>
              </div>
              <h1 className="text-5xl font-black leading-[0.95] tracking-normal md:text-7xl">
                {t.heroTitle}
                <span className="block text-amber-300">{t.heroSubTitle}</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-8 text-stone-100 md:text-lg">
                {t.heroBody}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="bg-amber-300 text-stone-950 hover:bg-amber-200">
                  <a href="#reserve">
                    <Send className="h-4 w-4" />
                    {t.heroReserve}
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white hover:text-stone-950">
                  <a href="#seats">
                    <Radio className="h-4 w-4" />
                    {t.heroSeats}
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-stone-200 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-stone-200 px-0 md:grid-cols-4">
            {[
              { label: t.statSeats, value: `${seatSummary.availableCapacity}/${seatSummary.totalCapacity}`, icon: Users },
              { label: t.statHours, value: "17:00 - 23:00", icon: Clock3 },
              { label: t.statArea, value: "Binh Thanh", icon: MapPin },
              { label: t.statUpdated, value: formatTime(seatSummary.latestUpdate, t.unknown), icon: Radio },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-white px-4 py-5 md:px-8">
                <div className="flex items-center gap-2 text-xs font-black uppercase text-stone-500">
                  <Icon className="h-4 w-4 text-amber-600" />
                  {label}
                </div>
                <div className="mt-2 text-xl font-black text-stone-950">{value}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-stone-50 py-14 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-[0.88fr_1.12fr] md:px-8">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-amber-700">{t.specialityKicker}</p>
              <h2 className="mt-3 text-3xl font-black leading-tight md:text-5xl">{t.specialityTitle}</h2>
              <p className="mt-5 leading-8 text-stone-700">{t.specialityBody}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {specialityCards.map(({ title, body, icon: Icon }) => (
                <Card key={title.en} className="rounded-lg border-stone-200 bg-white shadow-soft">
                  <CardContent className="p-5">
                    <Icon className="h-5 w-5 text-amber-700" />
                    <h3 className="mt-4 text-lg font-black">{title[lang]}</h3>
                    <p className="mt-2 text-sm leading-6 text-stone-600">{body[lang]}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="seats" className="bg-stone-950 py-14 text-white md:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-[0.95fr_1.05fr] md:px-8">
            <div>
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${seatSummary.isLive ? "bg-emerald-400" : "bg-stone-500"}`} />
                <span className="text-sm font-black text-amber-300">
                  {seatSummary.isLive ? t.liveConnected : t.liveChecking}
                </span>
              </div>
              <h2 className="mt-3 text-3xl font-black md:text-5xl">{t.seatsTitle}</h2>
              <p className="mt-4 leading-8 text-stone-300">{t.seatsBody}</p>
              <div className="mt-7 grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-white/10 bg-white/8 p-4">
                  <div className="text-xs font-bold text-stone-400">{t.available}</div>
                  <div className="mt-1 text-3xl font-black text-emerald-300">{seatSummary.availableGroups.length}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/8 p-4">
                  <div className="text-xs font-bold text-stone-400">{t.occupied}</div>
                  <div className="mt-1 text-3xl font-black text-rose-300">{seatSummary.occupiedGroups.length}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/8 p-4">
                  <div className="text-xs font-bold text-stone-400">{t.capacityGuide}</div>
                  <div className="mt-1 text-3xl font-black text-amber-300">{seatSummary.availableCapacity}</div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/8 p-4 md:p-5">
              <div className="relative aspect-[1.35] overflow-hidden rounded-lg bg-stone-900">
                <div className="absolute left-[52%] top-[4%] h-[31%] w-[14%] rounded-md bg-slate-600" />
                <div className="absolute left-[40%] top-[26%] h-[12%] w-[56%] rounded-md bg-slate-600" />
                <div className="absolute left-[41%] top-[27%] flex h-[10%] w-[54%] items-center justify-center text-[10px] font-black uppercase tracking-[0.16em] text-slate-200">
                  Counter
                </div>
                <div className="absolute bottom-[6%] right-[6%] flex h-[12%] w-[26%] items-center justify-center rounded-md bg-slate-600 text-sm font-black">
                  {t.entrance}
                </div>
                {seatGroups.map((seat) => {
                  const row = seatMap.get(seat.id);
                  const occupied = row?.is_occupied === true || row?.status === "occupied";
                  const hasData = !!row;
                  return (
                    <div
                      key={seat.id}
                      className="absolute flex flex-col items-center justify-center rounded-full border text-center font-black transition-colors"
                      style={{
                        left: `${seat.x}%`,
                        top: `${seat.y}%`,
                        width: `${seat.w}%`,
                        height: `${seat.h}%`,
                        background: !hasData
                          ? "hsl(37 18% 35%)"
                          : occupied
                            ? "hsl(8 80% 52%)"
                            : "hsl(52 95% 58%)",
                        borderColor: occupied ? "hsl(8 90% 72%)" : "hsl(52 95% 76%)",
                        color: occupied ? "white" : "hsl(24 50% 13%)",
                      }}
                    >
                      <span className="text-xs md:text-sm">{seat.id}</span>
                      <span className="text-[9px] md:text-[10px]">
                        {occupied ? t.occupied : hasData ? `${seat.capacity}` : t.checking}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {GOROICHI_SEAT_ORDER.map((id) => {
                  const seat = seatGroups.find((s) => s.id === id);
                  const row = seatMap.get(id);
                  const occupied = row?.is_occupied === true || row?.status === "occupied";
                  return (
                    <div key={id} className="flex items-center justify-between rounded-md border border-white/10 bg-black/20 px-3 py-2">
                      <div>
                        <div className="text-sm font-black">{id} {seat?.label[lang]}</div>
                        <div className="text-xs text-stone-400">{t.capacity} {seat?.capacity ?? 1}</div>
                      </div>
                      <span className={`text-sm font-black ${occupied ? "text-rose-300" : "text-emerald-300"}`}>
                        {occupied ? t.occupied : row ? t.available : t.checking}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="menu" className="bg-white py-14 md:py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.18em] text-amber-700">{t.menuKicker}</p>
                <h2 className="mt-3 text-3xl font-black md:text-5xl">{t.menuTitle}</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-stone-600">{t.menuBody}</p>
            </div>
            <div className="mt-8 grid gap-3 md:grid-cols-3">
              {featuredMenu.map((item) => (
                <Card key={item.id} className="rounded-lg border-stone-200">
                  <CardContent className="p-5">
                    <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-800">
                      {item.code} · {item.tag[lang]}
                    </Badge>
                    <h3 className="mt-5 text-xl font-black">{item.name[lang]}</h3>
                    <p className="mt-2 text-sm leading-6 text-stone-600">{item.note[lang]}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-12">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-2xl font-black">{t.menuPhotosTitle}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">{t.menuPhotosBody}</p>
                </div>
                <Button asChild variant="outline" className="border-stone-300">
                  <a href="#order">
                    <QrCode className="h-4 w-4" />
                    {t.navOrder}
                  </a>
                </Button>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {menuPhotos.map((photo) => (
                  <a
                    key={photo.id}
                    href={photo.src}
                    target="_blank"
                    rel="noreferrer"
                    className="group overflow-hidden rounded-lg border border-stone-200 bg-stone-50 shadow-soft"
                  >
                    <img
                      src={photo.src}
                      alt={photo.title}
                      loading="lazy"
                      className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm font-black">{photo.title}</span>
                      <span className="text-xs font-bold text-stone-500">Tap to zoom</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="reserve" className="bg-stone-100 py-14 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-[0.9fr_1.1fr] md:px-8">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-amber-700">{t.flowKicker}</p>
              <h2 className="mt-3 text-3xl font-black md:text-5xl">{t.flowTitle}</h2>
              <p className="mt-5 leading-8 text-stone-700">{t.flowBody}</p>
              <img
                src={storyImage}
                alt="Goroichi atmosphere"
                className="mt-8 hidden max-h-[560px] w-full rounded-lg object-cover shadow-medium md:block"
              />
            </div>

            <div className="grid gap-4">
              <Card className="rounded-lg border-stone-200 bg-white shadow-medium">
                <CardContent className="p-5 md:p-6">
                  <form className="space-y-5" onSubmit={handleReservationSubmit}>
                    <div className="flex items-center gap-2">
                      <CalendarClock className="h-5 w-5 text-amber-700" />
                      <h3 className="text-xl font-black">{t.reservationTitle}</h3>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2">
                        <span className="text-sm font-black">{t.name}</span>
                        <Input value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder={t.namePlaceholder} required />
                      </label>
                      <label className="space-y-2">
                        <span className="text-sm font-black">{t.partySize}</span>
                        <Input
                          type="number"
                          min={1}
                          max={9}
                          value={partySize}
                          onChange={(e) => setPartySize(Number(e.target.value))}
                          required
                        />
                      </label>
                      <label className="space-y-2">
                        <span className="text-sm font-black">{t.date}</span>
                        <Input type="date" value={reservationDate} onChange={(e) => setReservationDate(e.target.value)} required />
                      </label>
                      <label className="space-y-2">
                        <span className="text-sm font-black">{t.time}</span>
                        <Input type="time" value={reservationTime} onChange={(e) => setReservationTime(e.target.value)} required />
                      </label>
                    </div>
                    <label className="space-y-2">
                      <span className="text-sm font-black">{t.request}</span>
                      <Textarea value={requestNote} onChange={(e) => setRequestNote(e.target.value)} placeholder={t.requestPlaceholder} />
                    </label>
                    <Button type="submit" size="lg" className="w-full bg-stone-950 text-white hover:bg-stone-800">
                      <Send className="h-4 w-4" />
                      {t.createReservation}
                    </Button>
                    {reservationSubmitted && (
                      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                        <div className="font-black">{t.reservationCreated}: {reservationSubmitted}</div>
                        <p className="mt-1 leading-6">{t.prototypeSaved}</p>
                      </div>
                    )}
                  </form>
                </CardContent>
              </Card>

              <Card id="order" className="rounded-lg border-stone-200 bg-white shadow-medium">
                <CardContent className="p-5 md:p-6">
                  <form className="space-y-5" onSubmit={handleOrderSubmit}>
                    <div className="flex items-center gap-2">
                      <QrCode className="h-5 w-5 text-amber-700" />
                      <h3 className="text-xl font-black">{t.orderTitle}</h3>
                    </div>
                    <label className="space-y-2">
                      <span className="text-sm font-black">{t.seatQrLabel}</span>
                      <Input
                        value={seatCode}
                        onChange={(e) => setSeatCode(e.target.value)}
                        placeholder={t.seatQrPlaceholder}
                        required
                      />
                    </label>
                    <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-black">{t.menuPhotosTitle}</span>
                        <a href="#menu" className="text-xs font-black text-amber-700">{t.navMenu}</a>
                      </div>
                      <div className="flex gap-3 overflow-x-auto pb-1">
                        {menuPhotos.map((photo) => (
                          <a key={photo.id} href={photo.src} target="_blank" rel="noreferrer" className="shrink-0">
                            <img
                              src={photo.src}
                              alt={photo.title}
                              loading="lazy"
                              className="h-36 w-24 rounded-md border border-stone-200 object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                    <div className="grid gap-3">
                      {featuredMenu.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-3 rounded-md border border-stone-200 p-3">
                          <div>
                            <div className="text-sm font-black">{item.code} {item.name[lang]}</div>
                            <div className="text-xs text-stone-500">{item.tag[lang]}</div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={() => updateCart(item.id, -1)}>
                              <Minus className="h-3.5 w-3.5" />
                            </Button>
                            <span className="w-7 text-center text-sm font-black">{cart[item.id] ?? 0}</span>
                            <Button type="button" size="icon" className="h-8 w-8 bg-stone-950 text-white hover:bg-stone-800" onClick={() => updateCart(item.id, 1)}>
                              <Plus className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Separator />
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-black">{t.orderItems}</span>
                        <span className="text-xs font-bold text-stone-500">{selectedItems.length} {t.itemCount}</span>
                      </div>
                      <div className="mt-3 rounded-md border border-stone-200 bg-stone-50 p-3 text-sm leading-7 text-stone-700">
                        {selectedItems.length > 0 ? selectedItems.join(" / ") : t.noOrder}
                      </div>
                    </div>
                    <label className="space-y-2">
                      <span className="text-sm font-black">{t.orderNote}</span>
                      <Textarea value={orderNote} onChange={(e) => setOrderNote(e.target.value)} placeholder={t.orderNotePlaceholder} />
                    </label>
                    <Button type="submit" size="lg" className="w-full bg-amber-400 text-stone-950 hover:bg-amber-300">
                      <QrCode className="h-4 w-4" />
                      {t.createOrder}
                    </Button>
                    {orderSubmitted && (
                      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                        <div className="font-black">{t.orderCreated}: {orderSubmitted}</div>
                        <p className="mt-1 leading-6">{t.prototypeSaved}</p>
                      </div>
                    )}
                  </form>
                </CardContent>
              </Card>

              <Card className="rounded-lg border-stone-200 bg-white shadow-medium">
                <CardContent className="p-5 md:p-6">
                  <form className="space-y-5" onSubmit={handleStaffCallSubmit}>
                    <div className="flex items-center gap-2">
                      <BellRing className="h-5 w-5 text-amber-700" />
                      <h3 className="text-xl font-black">{t.callStaffTitle}</h3>
                    </div>
                    <label className="space-y-2">
                      <span className="text-sm font-black">{t.seatQrLabel}</span>
                      <Input
                        value={seatCode}
                        onChange={(e) => setSeatCode(e.target.value)}
                        placeholder={t.seatQrPlaceholder}
                        required
                      />
                    </label>
                    <label className="space-y-2">
                      <span className="text-sm font-black">{t.callStaffMessage}</span>
                      <Textarea
                        value={staffCallMessage}
                        onChange={(e) => setStaffCallMessage(e.target.value)}
                        placeholder={t.callStaffPlaceholder}
                      />
                    </label>
                    <Button type="submit" size="lg" className="w-full bg-rose-600 text-white hover:bg-rose-500">
                      <BellRing className="h-4 w-4" />
                      {t.callStaffButton}
                    </Button>
                    {staffCallSubmitted && (
                      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                        <div className="font-black">{t.callStaffCreated}: {staffCallSubmitted}</div>
                        <p className="mt-1 leading-6">{t.prototypeSaved}</p>
                      </div>
                    )}
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="bg-stone-950 px-4 py-12 text-white md:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-black">{t.shopName}</h2>
              <p className="mt-2 text-sm text-stone-400">{t.address}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white hover:text-stone-950">
                <a href="https://www.google.com/maps?q=Goroichi,+44+M%C3%AA+Linh,+B%C3%ACnh+Th%E1%BA%A1nh,+H%E1%BB%93+Ch%C3%AD+Minh" target="_blank" rel="noreferrer">
                  <MapPin className="h-4 w-4" />
                  {t.map}
                </a>
              </Button>
              <Button asChild className="bg-amber-300 text-stone-950 hover:bg-amber-200">
                <a href="tel:+84000000000">
                  <Phone className="h-4 w-4" />
                  {t.phone}
                </a>
              </Button>
              <Button asChild variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white hover:text-stone-950">
                <a href="/goroichi/staff">
                  <ShoppingBag className="h-4 w-4" />
                  {t.staffPage}
                </a>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default GoroichiPrototype;
