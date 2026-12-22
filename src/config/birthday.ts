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
  /** Tông màu điểm nhấn cho thẻ quà: 'rose' | 'blush' | 'peach' | 'lilac' */
  accent: "rose" | "blush" | "peach" | "lilac";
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
    name: "Nhật Quang",
    nickname: "Ánh sáng",
    birthDate: "2005-12-17T08:30:00+07:00",
    passCode: "THẺ SINH NHẬT · SỐ 1712",
    edition: "PHIÊN BẢN ĐẶC BIỆT",
  },

  /**
   * 2. THÔNG TIN NGƯỜI GỬI
   */
  sender: {
    signature: "- Thủ phạm của bất ngờ này: Dương ^^",
    footerNote: "Một bất ngờ dành riêng cho ngày đặc biệt.",
  },

  /**
   * 3. NỘI DUNG LỜI CHÚC & CÁC NHÃN NHỎ (BƯỚC 3 — BENTO GRID)
   * --------------------------------------------------------------------------
   * Giữ giọng điệu ấm áp, tinh tế, hơi hóm hỉnh, tuyệt đối không sến súa.
   */
  greeting: {
    heroEyebrow: "MỘT CHƯƠNG MỚI BẮT ĐẦU",
    heroPrefix: "Chúc mừng sinh nhật,",
    heroSubtitle:
      "Chúc em một tuổi mới đủ rực rỡ để nhớ mãi, nhưng cũng đủ nhẹ nhàng để ngày nào cũng thấy bình yên.",
    /** Các nhãn nhỏ chuyển động nhẹ ở thẻ Hero */
    floatingTags: [
      "Tuổi mới, vía mới",
      "Mỗi ngày thêm rực rỡ",
      "Chill nhiều, stress ít",
      "Vũ trụ luôn ưu ái",
    ],
    noteTitle: "Không phải AI viết đâu nhé ^_^",
    noteBadge: "THƯ TAY SỐ",
    /** Mỗi phần tử là 1 đoạn văn ngắn gọn, dễ đọc trên điện thoại */
    noteParagraphs: [
      "Sau vài lần trắng đêm trắng hôm tám với nhau, anh thật sự rất vui vì có cơ hội được biết đến một người mang năng lượng dễ chịu và thú vị như em.",
      "Tuổi mới không chúc gì quá lớn lao đâu – chỉ chúc việc học tập và công việc luôn trôi chảy, những cuộc hẹn luôn vui, những món ăn em chọn luôn ngon và mỗi ngày trôi qua đều có ít nhất một lý do để mỉm cười.",
      "Hôm nay cứ thoải mái tận hưởng đặc quyền của nhân vật chính nhé. Còn phần quà nhỏ ở ngay thẻ bên dưới - thử xem nhân phẩm tuổi mới thế nào nha!",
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
        title: "1 ly cà phê / trà sữa bất kỳ giao tận nơi",
        description:
          "Đủ món thêm, ít đường hay nhiều đá đều duyệt ngay lập tức - chỉ cần nhắn tên quán em thích.",
        validity: "Hiệu lực: Bất cứ ngày nào em thèm",
        accent: "rose",
      },
      {
        id: "food-date",
        tag: "QUẺ HỢP VỊ · #02",
        title: "1 kèo ăn ngon tùy chọn quán",
        description:
          "Em toàn quyền chọn món từ nướng, lẩu đến quán ăn vặt - người còn lại phụ trách phần đặt bàn và thanh toán.",
        validity: "Hiệu lực: Một buổi tối rảnh rỗi",
        accent: "peach",
      },
      {
        id: "chill-plan",
        tag: "QUẺ THẢNH THƠI · #03",
        title: "1 vé đi dạo / xem phim không cần nghĩ lịch trình",
        description:
          "Chỉ cần chọn ngày em rảnh, mọi thứ từ vé xem phim đến chỗ uống nước đều đã được sắp xếp gọn gàng.",
        validity: "Hiệu lực: Cuối tuần tùy chọn",
        accent: "lilac",
      },
      {
        id: "double-luck",
        tag: "QUẺ ĐẶC BIỆT · #04",
        title: "Gói may mắn nhân đôi cả năm",
        description:
          "Bao gồm 100% năng lượng tích cực cho cả 365 ngày tới + tặng kèm ngay 1 ly nước bất kỳ em thích.",
        validity: "Hiệu lực: Trọn vẹn tuổi mới",
        accent: "blush",
      },
      {
        id: "sweet-treat",
        tag: "QUẺ NGỌT NGÀO · #05",
        title: "1 phần bánh ngọt & cà phê chiều cuối tuần",
        description:
          "Một buổi chiều chậm rãi ở quán cà phê có ánh nắng đẹp, chuyện trò thoải mái gác lại mọi bộn bề.",
        validity: "Hiệu lực: Khi nào em muốn xả hơi",
        accent: "rose",
      },
    ] as GachaPrize[],
  },

  /**
   * 5. MÀU CHỦ ĐẠO & BẢNG MÀU PHÁO GIẤY
   * --------------------------------------------------------------------------
   * Tông Hồng Phấn Editorial (Soft Rose Quartz & Blush Silk) tinh tế, hiện đại
   */
  theme: {
    /** Màu điểm nhấn chính (hồng thạch anh dịu mắt) */
    accentHex: "#D46A8E",
    /** Màu nền chuyển sắc ở chế độ sáng (Bước 1 & Bước 3) */
    meshColors: {
      base: "#FDF7F9", // Trắng sứ ánh hồng siêu nhẹ
      orb1: "#FAD4E1", // Hồng hoa anh đào phấn
      orb2: "#F5C6D6", // Hồng lụa (Dusty Rose Silk)
      orb3: "#F8DFD8", // Đào hồng nhẹ
      orb4: "#EBD8EC", // Tím lilac dịu tạo chiều sâu
    },
    /** Bảng màu pháo giấy pastel hồng ngọc trai & ánh champagne tinh tế */
    confettiColors: [
      "#E88DAE", // Soft rose pink
      "#F6B8CE", // Petal blush
      "#FDE8EF", // Rose pearl ivory
      "#E5B887", // Subtle champagne gold highlight
      "#DEC6E8", // Soft lavender mist
    ],
  },

  /**
   * 6. NHÃN GIAO DIỆN CÁC BƯỚC TƯƠNG TÁC
   */
  copy: {
    step1: {
      cardLabel: "THIỆP SINH NHẬT",
      sealStatus: "ĐANG NIÊM PHONG",
      headline: "Có món quà nhỏ, mong em sẽ thích",
      subline: "Mở nhẹ nhàng từ từ thôi nhé.",
      holdButtonIdle: "Chạm & giữ để mở quà",
      holdButtonActive: "Đang mở niêm phong...",
      holdHint: "Giữ khoảng 1 giây",
    },
    step2: {
      eyebrow: "ƯỚC MỘT ĐIỀU NHỎ NHÉ",
      headline: "Thổi tắt ngọn nến nào",
      subline:
        "Chạm hoặc vuốt nhẹ qua ngọn lửa - hoặc bật thu âm để thổi nhé ^^.",
      micButtonEnable: "Bật thu âm để thổi thật",
      micButtonListening: "Đang lắng nghe... hãy thổi nhẹ vào điện thoại",
      micNeedsHttps:
        "Trình duyệt điện thoại cần đường dẫn bảo mật để bật thu âm - em chạm hoặc vuốt vào nến để thổi ngay nhé!",
      micDenied:
        "Chưa được cấp quyền thu âm - em cứ chạm hoặc vuốt nhẹ qua ngọn nến nhé!",
      micUnsupported:
        "Trình duyệt này chưa hỗ trợ thu âm - em chạm hoặc vuốt vào nến nhé!",
      tapHint: "Chạm hoặc vuốt để thổi nến",
      wishSentTitle: "Điều ước đã được gửi đi",
      wishSentSub: "Đang mở quà nè...",
    },
    step3: {
      ageCardTitle: "Thời gian hiện diện trên Trái Đất",
      ageCardOrbitLabel: "Vòng quay quanh Mặt Trời thứ",
      replayButton: "Xem lại từ đầu",
    },
    music: {
      offLabel: "Bật nhạc",
      onLabel: "Đang phát",
      ariaEnable: "Bật nhạc nền chúc mừng sinh nhật",
      ariaDisable: "Tắt nhạc nền chúc mừng sinh nhật",
    },
  },

  /**
   * 7. ẢNH & NỘI DUNG XEM TRƯỚC KHI CHIA SẺ LINK (MESSENGER / ZALO / FACEBOOK)
   * --------------------------------------------------------------------------
   * - siteUrl: Tên miền web thật khi bạn đưa lên mạng (VD: "https://quasinhnhat.vercel.app").
   *            Nếu để trống, hệ thống tự động nhận diện theo tên miền Vercel.
   * - customImage: Ảnh xem trước riêng (VD: "/anh-bia.jpg" đặt trong thư mục public/
   *                hoặc link ảnh https://...). Nếu để trống, hệ thống TỰ ĐỘNG TẠO
   *                ảnh thiệp sinh nhật tông hồng phấn 1200×630 theo tên & ngày sinh ở trên.
   * - title: Tiêu đề khi chia sẻ link (để trống sẽ tự lấy "Chúc Mừng Sinh Nhật, [Tên]")
   * - description: Mô tả ngắn hiển thị bên dưới tiêu đề khi gửi link
   * - imageAlt: Văn bản mô tả ảnh chia sẻ (để trống sẽ tự tạo theo tên người nhận)
   */
  share: {
    siteUrl: "",
    customImage: "/share-cover.jpg",
    title: "",
    description:
      "Có một tấm thiệp sinh nhật nhỏ đang niêm phong dành riêng cho em. Chạm & giữ để mở quà nhé!",
    imageAlt: "",
  },

  /**
   * 8. TỰ ĐỘNG KHÓA THẺ SAU KHI QUA NGÀY SINH NHẬT
   * --------------------------------------------------------------------------
   * - enabled: true = tự khóa sau mốc expiresAt; false = luôn mở
   * - expiresAt: Thời điểm bắt đầu khóa chuẩn ISO kèm múi giờ Việt Nam (+07:00).
   *              "2026-12-18T00:00:00+07:00" = hết trọn vẹn 23:59:59 ngày 17/12 sẽ khóa.
   */
  accessLock: {
    enabled: false,
    expiresAt: "2026-12-18T00:00:00+07:00",
    badge: "ĐÃ ĐÓNG NIÊM PHONG",
    headline: "Tấm thiệp ngày 17/12 đã khép lại rồi",
    subline:
      "Món quà nhỏ này chỉ mở dành riêng cho trọn vẹn ngày sinh nhật 17/12 thôi — hẹn gặp em ở một bất ngờ khác nhé.",
    validWindowLabel: "Hiệu lực mở thiệp",
    validWindowValue: "Hết 23:59 · 17/12",
    footerHint: "Cảm ơn em đã ghé qua chiếc thiệp nhỏ này.",
  },
} as const;
