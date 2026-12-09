/**
 * ============================================================================
 * CẤU HÌNH CÁ NHÂN HÓA SINH NHẬT — CHỈ CẦN SỬA DUY NHẤT FILE NÀY (30 GIÂY)
 * ============================================================================
 * Mọi nội dung chữ, tên, ngày sinh, lời chúc, danh sách quà Gacha và màu sắc
 * trên toàn bộ ứng dụng đều đọc trực tiếp từ file này.
 */

export interface GachaPrize {
  /** Mã định danh duy nhất của món quà */
  id: string;
  /** Nhãn ngắn hiển thị trên đầu phiếu quà (VD: "COUPON #01") */
  tag: string;
  /** Tên món quà / kèo hẹn hiển thị nổi bật */
  title: string;
  /** Mô tả ngắn gọn, hóm hỉnh và không gây áp lực */
  description: string;
  /** Nhãn nhỏ ghi chú hiệu lực */
  validity: string;
  /** Tông màu điểm nhấn cho thẻ quà: 'gold' | 'peach' | 'sage' | 'blush' */
  accent: "gold" | "peach" | "sage" | "blush";
}

export const birthdayConfig = {
  /**
   * 1. THÔNG TIN NGƯỜI NHẬN
   * --------------------------------------------------------------------------
   * - name: Tên gọi thân thiện (hiển thị ở "Happy Birthday, [name]")
   * - nickname: Biệt danh nhỏ hoặc cụm từ vui vẻ (hiển thị trên Birthday Pass)
   * - birthDate: Ngày giờ sinh chuẩn ISO (YYYY-MM-DDTHH:mm:ss+07:00)
   *              Dùng để tự tính cung hoàng đạo và đếm tuổi theo thời gian thực.
   * - passCode: Mã thẻ sinh nhật mang cảm giác tấm vé đặc biệt
   * - edition: Dòng nhãn nhỏ kiểu bìa tạp chí
   */
  recipient: {
    name: "Minh Anh",
    nickname: "Người bạn mới thú vị",
    birthDate: "2001-12-09T08:30:00+07:00",
    passCode: "BD-PASS · NO. 0912",
    edition: "PHIÊN BẢN ĐẶC BIỆT",
  },

  /**
   * 2. THÔNG TIN NGƯỜI GỬI
   */
  sender: {
    signature: "— Gửi từ một người bạn mới quen",
    footerNote: "Được gói ghém cẩn thận cho riêng ngày hôm nay.",
  },

  /**
   * 3. NỘI DUNG LỜI CHÚC & CÁC NHÃN NHỎ (BƯỚC 3 — BENTO GRID)
   * --------------------------------------------------------------------------
   * Giữ giọng điệu ấm áp, tinh tế, hơi hóm hỉnh, tuyệt đối không sến súa.
   */
  greeting: {
    heroEyebrow: "MỘT CHƯƠNG MỚI BẮT ĐẦU",
    heroPrefix: "Happy Birthday,",
    heroSubtitle:
      "Chúc bạn một tuổi mới đủ rực rỡ để nhớ mãi, nhưng cũng đủ nhẹ nhàng để ngày nào cũng thấy bình yên.",
    /** Các nhãn nhỏ chuyển động nhẹ ở thẻ Hero */
    floatingTags: [
      "Tuổi mới rực rỡ",
      "Ít deadline · Nhiều niềm vui",
      "Cà phê luôn sẵn sàng",
      "May mắn x2",
    ],
    noteTitle: "Đôi dòng gửi bạn",
    noteBadge: "THƯ TAY SỐ",
    /** Mỗi phần tử là 1 đoạn văn ngắn gọn, dễ đọc trên điện thoại */
    noteParagraphs: [
      "Dù chúng mình mới quen nhau chưa lâu, nhưng rất vui vì đã có dịp trò chuyện với một người có năng lượng dễ chịu và thú vị như bạn.",
      "Tuổi mới không chúc gì quá lớn lao đâu — chỉ chúc công việc luôn trôi chảy, những cuộc hẹn luôn vui, những món ăn bạn chọn luôn ngon và mỗi ngày trôi qua đều có ít nhất một lý do để mỉm cười.",
      "Hôm nay cứ thoải mái tận hưởng đặc quyền của nhân vật chính nhé. Còn phần quà nhỏ ở ngay thẻ bên dưới — thử xem nhân phẩm tuổi mới thế nào nha!",
    ],
  },

  /**
   * 4. QUẺ SINH NHẬT / GACHA QUÀ TẶNG ("Quẻ Sinh Nhật Hôm Nay")
   * --------------------------------------------------------------------------
   * Các món quà vui vẻ, tinh tế, hoàn toàn không gây áp lực cho bạn mới quen.
   */
  gacha: {
    badge: "NHÂN PHẨM TUỔI MỚI",
    title: "Quẻ Sinh Nhật Hôm Nay",
    subtitle: "Chạm để rút ngẫu nhiên một món quà nhỏ không hạn sử dụng.",
    spinButtonLabel: "Rút quẻ sinh nhật",
    spinningLabel: "Đang xin tín hiệu vũ trụ...",
    redrawButtonLabel: "Thử vận may lần nữa",
    redeemHint: "Chụp màn hình để đổi quà",
    /** Có cho phép quay thử lại nhiều lần không (true = được quay lại cho vui) */
    allowRedraw: true,
    prizes: [
      {
        id: "coffee-ship",
        tag: "QUẺ THƯỢNG THƯỢNG · #01",
        title: "1 ly cà phê / trà sữa bất kỳ ship tận nơi",
        description:
          "Full topping, ít đường hay nhiều đá đều duyệt ngay lập tức — chỉ cần nhắn tên quán bạn thích.",
        validity: "Hiệu lực: Bất cứ ngày nào bạn thèm",
        accent: "gold",
      },
      {
        id: "food-date",
        tag: "QUẺ HỢP VỊ · #02",
        title: "1 kèo ăn ngon tùy chọn quán",
        description:
          "Bạn toàn quyền chọn món từ nướng, lẩu đến quán ăn vặt — người còn lại phụ trách phần đặt bàn và thanh toán.",
        validity: "Hiệu lực: Một buổi tối rảnh rỗi",
        accent: "peach",
      },
      {
        id: "chill-plan",
        tag: "QUẺ THẢNH THƠI · #03",
        title: "1 vé đi dạo / xem phim không cần nghĩ lịch trình",
        description:
          "Chỉ cần chọn ngày bạn rảnh, mọi thứ từ vé xem phim đến chỗ uống nước đều đã được sắp xếp gọn gàng.",
        validity: "Hiệu lực: Cuối tuần tùy chọn",
        accent: "sage",
      },
      {
        id: "double-luck",
        tag: "QUẺ ĐẶC BIỆT · #04",
        title: "Combo may mắn nhân đôi cả năm",
        description:
          "Bao gồm 100% năng lượng tích cực cho cả 365 ngày tới + tặng kèm ngay 1 ly nước bất kỳ bạn thích.",
        validity: "Hiệu lực: Trọn vẹn tuổi mới",
        accent: "blush",
      },
      {
        id: "sweet-treat",
        tag: "QUẺ NGỌT NGÀO · #05",
        title: "1 phần bánh ngọt & cà phê chiều cuối tuần",
        description:
          "Một buổi chiều chậm rãi ở quán cà phê có ánh nắng đẹp, chuyện trò thoải mái không nhắc tới deadline.",
        validity: "Hiệu lực: Khi nào bạn muốn xả hơi",
        accent: "gold",
      },
    ] as GachaPrize[],
  },

  /**
   * 5. MÀU CHỦ ĐẠO & BẢNG MÀU PHÁO GIẤY
   * --------------------------------------------------------------------------
   * Tinh chỉnh tông màu tổng thể (mặc định: Champagne Gold & Soft Peach Editorial)
   */
  theme: {
    /** Màu điểm nhấn chính (vàng champagne / hổ phách trầm) */
    accentHex: "#C58F56",
    /** Màu nền chuyển sắc ở chế độ sáng (Bước 1 & Bước 3) */
    meshColors: {
      base: "#FAF7F2",
      orb1: "#F4D5B8", // Đào phấn ấm
      orb2: "#EAD3A8", // Vàng champagne
      orb3: "#E7CFCB", // Hồng đất dịu
      orb4: "#D8E2DC", // Xanh xô thơm nhẹ
    },
    /** Bảng màu pháo giấy pastel & vàng kim tinh tế (tuyệt đối không màu neon) */
    confettiColors: [
      "#DFB977", // Champagne gold
      "#F0BFA4", // Soft peach
      "#FBF3E4", // Warm ivory
      "#E3B1B1", // Muted rose clay
      "#C5D6CC", // Soft sage
    ],
  },

  /**
   * 6. NHÃN GIAO DIỆN CÁC BƯỚC TƯƠNG TÁC
   */
  copy: {
    step1: {
      cardLabel: "BIRTHDAY PASS",
      sealStatus: "ĐANG NIÊM PHONG",
      headline: "Có một tấm thiệp nhỏ dành riêng cho bạn",
      subline: "Mở nhẹ nhàng thôi, bên trong không có gì bất ngờ quá đâu.",
      holdButtonIdle: "Chạm & giữ để mở quà",
      holdButtonActive: "Đang mở niêm phong...",
      holdHint: "Giữ khoảng 1 giây",
    },
    step2: {
      eyebrow: "ƯỚC MỘT ĐIỀU NHỎ NHÉ",
      headline: "Thổi tắt ngọn nến nào",
      subline: "Chạm hoặc vuốt nhẹ qua ngọn lửa — hoặc bật micro để thổi thật.",
      micButtonEnable: "Bật micro để thổi thật",
      micButtonListening: "Đang lắng nghe... hãy thổi nhẹ vào điện thoại",
      micUnsupported: "Không bật được micro — bạn chạm hoặc vuốt vào nến nhé!",
      tapHint: "Chạm hoặc vuốt ngang ngọn lửa",
      wishSentTitle: "Điều ước đã được gửi đi",
      wishSentSub: "Đang mở món quà dành cho bạn...",
    },
    step3: {
      ageCardTitle: "Thời gian hiện diện trên Trái Đất",
      ageCardOrbitLabel: "Vòng quay quanh Mặt Trời thứ",
      replayButton: "Xem lại từ đầu",
    },
    music: {
      offLabel: "Nhạc nhẹ",
      onLabel: "Đang phát",
      ariaEnable: "Bật nhạc nền chúc mừng sinh nhật",
      ariaDisable: "Tắt nhạc nền chúc mừng sinh nhật",
    },
  },
} as const;
