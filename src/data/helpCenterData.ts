import type { Language } from '../core/i18n';
import type { LegalDocId } from './legalPolicies';

export type HelpCategoryId = 'featured' | 'account' | 'billing' | 'gameplay';

export type SelfServiceActionId = 'feedback' | 'report-player' | 'order-sync' | 'account';

export interface LocalizedText {
  en: string;
  vi: string;
}

export interface HelpArticleCta {
  kind: 'self-service' | 'route' | 'legal' | 'counsel';
  target: string;
  label: LocalizedText;
  prefill?: LocalizedText;
}

export interface HelpArticle {
  id: string;
  categoryId: HelpCategoryId;
  isHot?: boolean;
  title: LocalizedText;
  summary: LocalizedText;
  keywords: string[];
  steps: {
    en: string[];
    vi: string[];
  };
  note?: LocalizedText;
  cta?: HelpArticleCta;
}

export interface HelpCategoryMeta {
  id: HelpCategoryId;
  title: LocalizedText;
  subtitle: LocalizedText;
}

export const HELP_CATEGORIES: HelpCategoryMeta[] = [
  {
    id: 'featured',
    title: {
      en: 'Recommended for You',
      vi: 'Đề Xuất Cho Bạn',
    },
    subtitle: {
      en: 'Most requested fixes for Top-Up, Reconnect, and PC Setup',
      vi: 'Hướng dẫn xử lý nhanh về Nạp Gem, Mất kết nối và Cài đặt PC',
    },
  },
  {
    id: 'account',
    title: {
      en: 'Account & Access',
      vi: 'Tài Khoản & Đăng Nhập',
    },
    subtitle: {
      en: 'Google OAuth, Steam sign-in, Player UID, and account security',
      vi: 'Đăng nhập Google, Steam PC, tra cứu UID và bảo mật tài khoản',
    },
  },
  {
    id: 'billing',
    title: {
      en: 'Top-Up & Billing',
      vi: 'Thanh Toán & Nạp Gem',
    },
    subtitle: {
      en: 'PayOS VietQR, X2 First Top-Up event, bundles, and receipts',
      vi: 'PayOS VietQR, sự kiện X2 Nạp đầu, gói vật phẩm và biên lai',
    },
  },
  {
    id: 'gameplay',
    title: {
      en: 'Gameplay & Fair Play',
      vi: 'Lối Chơi & Công Bằng',
    },
    subtitle: {
      en: 'Instant Timeline PvP, Gacha pity, Story Chapters, and Anti-Cheat',
      vi: 'Đấu hạng Instant Timeline, bảo hiểm Gacha, Cốt truyện và Anti-Cheat',
    },
  },
];

export const HELP_ARTICLES: HelpArticle[] = [
  // =========================================================================
  // 1. RECOMMENDED FOR YOU
  // =========================================================================
  {
    id: 'x2-first-topup-rules',
    categoryId: 'featured',
    isHot: true,
    title: {
      en: 'How does the X2 First Top-Up Bonus work per Gem package?',
      vi: 'Sự kiện X2 Nạp Lần Đầu áp dụng theo từng gói Gem như thế nào?',
    },
    summary: {
      en: 'Each eligible pure-Gem package grants double Gems on its first completed purchase during an active event cycle.',
      vi: 'Mỗi gói Gem thuần đủ điều kiện sẽ nhận gấp đôi số Gem trong lần mua thành công đầu tiên của chu kỳ sự kiện.',
    },
    keywords: [
      'x2',
      'first top-up',
      'bonus',
      'double gems',
      'nap dau',
      'gap doi',
      'su kien',
      'event',
    ],
    steps: {
      en: [
        'Open the Top-Up Store while signed in so the portal can sync your live per-package eligibility from the server.',
        'Eligible pure-Gem packs display an active X2 First Top-Up badge with the doubled Gem total shown on both the storefront card and the Checkout summary.',
        'Once an order for a specific Gem pack is confirmed via PayOS, that pack switches to standard rate while your other unused Gem packs keep their X2 eligibility for the current cycle.',
        'Hero, Weapon, and Trinket bundles follow their listed bundle contents and are excluded from pure-Gem X2 doubling.',
      ],
      vi: [
        'Đăng nhập vào trang Nạp Gem để hệ thống đồng bộ chính xác trạng thái đủ điều kiện X2 cho từng gói trực tiếp từ máy chủ.',
        'Các gói Gem thuần còn lượt sẽ hiển thị huy hiệu X2 Nạp Đầu kèm tổng số Gem nhân đôi ngay trên thẻ gói và trang Xác nhận thanh toán.',
        'Sau khi thanh toán thành công một gói qua PayOS, gói đó chuyển về định mức thường; các gói Gem thuần khác chưa mua vẫn giữ nguyên ưu đãi X2 trong chu kỳ hiện tại.',
        'Các gói Combo kèm Tướng, Vũ khí hoặc Phụ kiện nhận đúng vật phẩm niêm yết và không áp dụng nhân đôi X2.',
      ],
    },
    note: {
      en: 'If an admin starts a new X2 event cycle, eligibility resets automatically across the portal and in-game client.',
      vi: 'Khi máy chủ mở chu kỳ sự kiện X2 mới, lượt ưu đãi sẽ tự động làm mới đồng bộ giữa Web SDK và trong game.',
    },
    cta: {
      kind: 'route',
      target: '/profile/topup',
      label: { en: 'Open Top-Up Store', vi: 'Đi tới Cửa Hàng Nạp Gem' },
    },
  },
  {
    id: 'missing-gems-after-payos',
    categoryId: 'featured',
    isHot: true,
    title: {
      en: 'I completed a PayOS transfer but have not received my Gems yet',
      vi: 'Tôi đã chuyển khoản PayOS nhưng chưa nhận được Gem, phải làm sao?',
    },
    summary: {
      en: 'Most orders credit within seconds. If your bank processed slightly later, run instant PayOS reconciliation or share your TXN code with Support.',
      vi: 'Phần lớn đơn hàng cộng Gem chỉ sau vài giây. Nếu ngân hàng xử lý chậm, bạn có thể tự đối soát ngay hoặc gửi mã đơn TXN cho CSKH.',
    },
    keywords: [
      'missing gems',
      'payos',
      'vietqr',
      'pending',
      'not received',
      'chua nhan duoc',
      'doi soat',
      'nap tien',
      'order',
    ],
    steps: {
      en: [
        'Wait 15–30 seconds and check your Notifications (Missives) or refresh the Top-Up page — SignalR updates your Gem balance automatically when the PayOS webhook arrives.',
        'Open Self-Service → Order Reconciliation (or go to Order History) and run Sync with PayOS on your pending order.',
        'Verify that you transferred the exact VND amount and transfer memo shown on the PayOS VietQR screen before the 15-minute window expired.',
        'If money was deducted from your bank account but the order shows CANCELLED or stays PENDING, click Contact Support and attach both the TXN order code and your bank receipt screenshot.',
      ],
      vi: [
        'Chờ 15–30 giây và kiểm tra Hộp thư Thông báo hoặc tải lại trang Nạp Gem — SignalR sẽ tự cập nhật số dư Gem ngay khi nhận webhook từ PayOS.',
        'Mở mục Dịch Vụ Tự Động → Đối Soát Đơn PayOS (hoặc vào Lịch Sử Đơn Hàng) và nhấn Đồng bộ trạng thái với PayOS.',
        'Đảm bảo bạn đã chuyển đúng số tiền VND và nội dung chuyển khoản trên mã VietQR trước khi hết thời hạn 15 phút.',
        'Nếu tài khoản ngân hàng đã bị trừ tiền nhưng đơn vẫn ở trạng thái Đang chờ hoặc Đã hủy, hãy mở Hỗ Trợ Trực Tuyến và đính kèm mã đơn TXN cùng ảnh biên lai chuyển khoản.',
      ],
    },
    cta: {
      kind: 'self-service',
      target: 'order-sync',
      label: { en: 'Open Order Reconciliation', vi: 'Mở Công Cụ Đối Soát Đơn' },
    },
  },
  {
    id: 'pvp-reconnect-window',
    categoryId: 'featured',
    title: {
      en: 'What happens if my internet disconnects during a PvP match?',
      vi: 'Mạng bị ngắt kết nối giữa trận đấu PvP thì có bị xử thua ngay không?',
    },
    summary: {
      en: 'Pactkeeper holds your authoritative match state on the server with a 60-second reconnect window so you can resume without losing the battle.',
      vi: 'Máy chủ Pactkeeper giữ nguyên trạng thái bàn cờ với cửa sổ kết nối lại 60 giây để bạn quay lại trận đấu.',
    },
    keywords: [
      'disconnect',
      'reconnect',
      '60s',
      'pvp',
      'crash',
      'mat mang',
      'rot mang',
      'ket noi lai',
    ],
    steps: {
      en: [
        'Stay calm — every Pactkeeper match runs on a dedicated server-authoritative Unity combat instance backed by MongoDB snapshots.',
        'Relaunch the Pactkeeper Windows PC client and sign in with the same account within 60 seconds.',
        'The client automatically detects your active match session and restores the exact 9×7 grid state, unit positions, and Instant Timeline.',
        'Avoid intentionally force-closing the game during Ranked PvP; repeated intentional disconnect abuse is logged under Fair Play moderation.',
      ],
      vi: [
        'Mỗi trận đấu Pactkeeper vận hành trên máy chủ chiến đấu độc lập (server-authoritative) và lưu ảnh chụp trạng thái trên MongoDB.',
        'Khởi động lại game Pactkeeper trên Windows PC và đăng nhập đúng tài khoản đó trong vòng 60 giây.',
        'Client sẽ tự động phát hiện phiên trận đang diễn ra và khôi phục nguyên vẹn bàn cờ 9×7, vị trí đơn vị và thanh Instant Timeline.',
        'Lưu ý không cố tình tắt game hoặc lợi dụng cơ chế ngắt kết nối trong Đấu Hạng vì hệ thống chống gian lận sẽ ghi nhận vi phạm.',
      ],
    },
    cta: {
      kind: 'self-service',
      target: 'feedback',
      label: { en: 'Report a Connection Bug', vi: 'Báo Lỗi Kết Nối / Trận Đấu' },
    },
  },
  {
    id: 'pc-requirements-download',
    categoryId: 'featured',
    title: {
      en: 'Windows PC requirements, install size, and supported platforms',
      vi: 'Cấu hình Windows PC, dung lượng cài đặt và các nền tảng hỗ trợ',
    },
    summary: {
      en: 'Pactkeeper is built on Unity 6 as a lightweight Windows 10/11 (64-bit) PC client under 150 MB.',
      vi: 'Pactkeeper được xây dựng trên Unity 6 dành cho Windows 10/11 (64-bit) với bộ cài gọn nhẹ dưới 150 MB.',
    },
    keywords: [
      'download',
      'specs',
      'windows',
      'pc',
      'mobile',
      'macos',
      'cau hinh',
      'tai game',
      'dung luong',
    ],
    steps: {
      en: [
        'Operating System: Windows 10 or Windows 11 (64-bit).',
        'Install Size: ~128 MB (target under 150 MB, packaged as a lightweight Unity 6 2D build).',
        'Controls: Mouse Left-Click for movement/action commands and Right-Click to inspect units, ranges, and skills.',
        'Network: Stable broadband internet is required for Story sync, Ranked 1v1 PvP, Gacha rolls, and Top-Up sync.',
        'Platform note: Mobile and macOS builds are not available yet during the current Capstone release; use Windows PC to play and this Web Portal on any browser to manage Top-Up and Support.',
      ],
      vi: [
        'Hệ điều hành: Windows 10 hoặc Windows 11 (64-bit).',
        'Dung lượng cài đặt: Khoảng 128 MB (tối ưu dưới 150 MB trên nền Unity 6 2D).',
        'Điều khiển: Chuột trái để di chuyển / ra lệnh kỹ năng, Chuột phải để soi chỉ số tướng và tầm đánh.',
        'Kết nối mạng: Cần Internet ổn định để đồng bộ Cốt truyện, Đấu hạng 1v1 PvP, Gacha và Nạp Gem.',
        'Lưu ý nền tảng: Hiện tại game hỗ trợ chính thức Windows PC; chưa có bản Mobile/macOS. Bạn vẫn có thể mở Web Portal này trên mọi trình duyệt để Nạp Gem và nhắn Hỗ trợ.',
      ],
    },
  },

  // =========================================================================
  // 2. ACCOUNT & ACCESS
  // =========================================================================
  {
    id: 'google-oauth-signin-guide',
    categoryId: 'account',
    isHot: true,
    title: {
      en: 'How to sign in with Google on the Web Portal and PC Client',
      vi: 'Cách đăng nhập bằng Google trên Web Portal và Game Client PC',
    },
    summary: {
      en: 'Use the exact same Google account on both Windows PC and the Web SDK Portal so your Player UID and Gems always stay synced.',
      vi: 'Dùng cùng một tài khoản Google giữa bản game PC và Web Portal để UID và số dư Gem luôn đồng bộ tức thì.',
    },
    keywords: [
      'google',
      'oauth',
      'login',
      'sign in',
      'dang nhap',
      'tai khoan',
      'popup',
      'blocked',
    ],
    steps: {
      en: [
        'On the Web Portal, open the Sign In page and select Sign in with Google to authenticate via Google OAuth 2.0.',
        'On the Windows PC game client, click Sign in with Google — your default browser opens, authenticates securely, and returns a one-time login code back to the game.',
        'If the Google button does not appear or the popup closes immediately in your browser, allow third-party sign-in popups for pactkeeper-web.vercel.app or disable strict tracker-blocking extensions temporarily.',
        'Always verify the UID shown in the Top-Up header matches the UID in your PC game profile before purchasing.',
      ],
      vi: [
        'Trên Web Portal, vào trang Đăng nhập và bấm nút Đăng nhập bằng Google để xác thực qua Google OAuth 2.0.',
        'Trong game Windows PC, bấm Đăng nhập Google — trình duyệt mặc định sẽ mở ra xác thực an toàn rồi trả mã đăng nhập một lần về lại game.',
        'Nếu nút Google không hiển thị hoặc cửa sổ bật lên bị chặn, hãy cho phép popup với tên miền pactkeeper-web.vercel.app hoặc tạm tắt tiện ích chặn quảng cáo/script.',
        'Luôn đối chiếu UID hiển thị trên thanh đầu trang Web Nạp khớp với UID trong hồ sơ game PC trước khi thanh toán.',
      ],
    },
    cta: {
      kind: 'counsel',
      target: '/profile/support',
      label: { en: 'Need Login Help? Chat with GM', vi: 'Gặp lỗi đăng nhập? Nhắn GM ngay' },
      prefill: {
        en: '[ACCOUNT-LOGIN] I need assistance signing in with my Google account: ',
        vi: '[TAI-KHOAN] Mình gặp sự cố khi đăng nhập tài khoản Google: ',
      },
    },
  },
  {
    id: 'steam-vs-google-account',
    categoryId: 'account',
    title: {
      en: 'Difference between Google Sign-In, Steam Login, and Game Credentials',
      vi: 'Phân biệt đăng nhập Google, Steam (PC) và tài khoản mật khẩu',
    },
    summary: {
      en: 'Understand which login methods work on PC versus Web Portal and how to keep your account identity consistent.',
      vi: 'Hiểu rõ phương thức đăng nhập nào dùng được trên PC / Web và cách giữ nhất quán danh tính tài khoản.',
    },
    keywords: ['steam', 'google', 'password', 'credentials', 'link', 'lien ket', 'mat khau'],
    steps: {
      en: [
        'Google OAuth 2.0 works seamlessly on both the Windows PC game client and this Web Top-Up Portal.',
        'Steam Login is supported inside the PC game build when launched with Steam active.',
        'Username & Password login is available for registered credential accounts on the Web Portal.',
        'Note: Each sign-in provider creates or binds to its respective Player ID unless linked by backend account configuration. Always verify your Player UID before topping up.',
      ],
      vi: [
        'Google OAuth 2.0 hoạt động đồng bộ trên cả bản game Windows PC lẫn Cổng Nạp Web SDK này.',
        'Đăng nhập Steam được hỗ trợ trực tiếp trong bản game PC khi khởi chạy cùng ứng dụng Steam.',
        'Đăng nhập Tên tài khoản & Mật khẩu áp dụng cho các tài khoản có mật khẩu đăng ký trên hệ thống.',
        'Lưu ý: Mỗi phương thức đăng nhập gắn với một UID riêng nếu chưa được liên kết. Luôn kiểm tra kỹ UID hiển thị trên Web Portal trước khi mua gói Gem.',
      ],
    },
  },
  {
    id: 'change-username-and-password',
    categoryId: 'account',
    title: {
      en: 'How to find my Player UID, change display name, or update password',
      vi: 'Cách xem UID, đổi tên hiển thị hoặc đổi mật khẩu tài khoản',
    },
    summary: {
      en: 'Copy your full UID in one click and update your display name or password directly through Self-Service.',
      vi: 'Sao chép nhanh mã UID và tự đổi tên hiển thị hoặc mật khẩu trực tiếp tại mục Dịch Vụ Tự Động.',
    },
    keywords: ['uid', 'username', 'rename', 'password', 'doi ten', 'doi mat khau', 'ho so'],
    steps: {
      en: [
        'Your Player UID appears in the Account menu at the top-right corner and inside the Identity card on the Help Center sidebar — click Copy to grab the full ID.',
        'To change your in-game display name, open Self-Service → Account Management → Change Display Name (uses the official PATCH /api/auth/username endpoint).',
        'If your account uses a local password, switch to the Change Password tab to update it securely via POST /api/auth/change-password.',
        'Google OAuth accounts manage their login password directly inside Google Account Security settings.',
      ],
      vi: [
        'Mã UID hiển thị ở menu Tài khoản góc trên bên phải và trong thẻ Hồ sơ bên phải Trung Tâm Dịch Vụ — bấm Sao chép để lấy đầy đủ UID.',
        'Để đổi tên hiển thị trong game, mở Dịch Vụ Tự Động → Quản Lý Tài Khoản → Đổi tên hiển thị (cập nhật trực tiếp lên máy chủ).',
        'Nếu tài khoản có mật khẩu đăng nhập cục bộ, chuyển sang tab Đổi mật khẩu để cập nhật an toàn.',
        'Với tài khoản đăng nhập bằng Google OAuth, bạn quản lý mật khẩu đăng nhập trực tiếp tại trang Bảo mật tài khoản Google.',
      ],
    },
    cta: {
      kind: 'self-service',
      target: 'account',
      label: { en: 'Open Account Self-Service', vi: 'Mở Quản Lý Tài Khoản' },
    },
  },
  {
    id: 'restricted-account-appeal',
    categoryId: 'account',
    title: {
      en: 'My account is restricted or suspended — how do I appeal?',
      vi: 'Tài khoản bị hạn chế hoặc khóa — quy trình gửi khiếu nại như thế nào?',
    },
    summary: {
      en: 'Review the Fair Play enforcement tiers and submit an Account Appeal with your UID and context for Game Master review.',
      vi: 'Xem các mức xử phạt Fair Play và gửi đơn Khiếu nại tài khoản kèm UID để Game Master kiểm tra lại log.',
    },
    keywords: ['ban', 'suspended', 'restricted', '403', 'appeal', 'khoa tai khoan', 'khieu nai'],
    steps: {
      en: [
        'If login returns a restricted-access notice (HTTP 403), your account has an active moderation warning, temporary suspension, or permanent ban.',
        'Review Pactkeeper’s Fair Play & Anti-Cheat Policy to understand the violation categories and enforcement levels.',
        'Use Self-Service → Report Player / Account Appeal (or Live Support if you can sign in) and provide your exact UID, approximate date/time, and explanation.',
        'Permanent bans confirmed for memory tampering, hacking, or account hijacking are not eligible for reversal.',
      ],
      vi: [
        'Nếu hệ thống báo tài khoản bị hạn chế truy cập (mã 403), tài khoản đang chịu cảnh cáo, tạm khóa hoặc khóa vĩnh viễn.',
        'Đọc kỹ Chính sách Công bằng & Chống gian lận để nắm rõ các hành vi bị cấm và khung xử phạt.',
        'Sử dụng Dịch Vụ Tự Động → Báo cáo & Khiếu nại (hoặc Hỗ Trợ Trực Tuyến) và cung cấp chính xác UID, thời điểm xảy ra và lý do cần xem xét lại.',
        'Lưu ý: Các án phạt khóa vĩnh viễn đã xác minh chắc chắn hành vi hack, can thiệp bộ nhớ hoặc chiếm đoạt tài khoản sẽ không được gỡ bỏ.',
      ],
    },
    cta: {
      kind: 'legal',
      target: 'fair-play' as LegalDocId,
      label: { en: 'Read Fair Play Policy', vi: 'Xem Chính Sách Chống Gian Lận' },
    },
  },

  // =========================================================================
  // 3. TOP-UP & BILLING
  // =========================================================================
  {
    id: 'how-to-topup-payos',
    categoryId: 'billing',
    isHot: true,
    title: {
      en: 'Step-by-step guide to topping up Gems via PayOS VietQR',
      vi: 'Hướng dẫn nạp Gem từng bước qua cổng PayOS VietQR',
    },
    summary: {
      en: 'Select a package, verify your UID and legal consent at Checkout, and scan the VietQR code with any Vietnamese banking app.',
      vi: 'Chọn gói nạp, kiểm tra UID và đồng ý điều khoản tại bước Thanh toán, sau đó quét mã VietQR bằng ứng dụng ngân hàng.',
    },
    keywords: ['topup', 'payos', 'vietqr', 'bank', 'qr', 'nap gem', 'chuyen khoan', 'thanh toan'],
    steps: {
      en: [
        'Sign in with the same account you use in the Pactkeeper PC game and open the Top-Up tab.',
        'Choose a pure-Gem pack or Hero/Gear bundle and click Top Up Now to open Checkout.',
        'Verify your Player UID, final Gem amount (including any active X2 First Top-Up bonus), tick the Terms & Privacy consent checkbox, and proceed to PayOS.',
        'Scan the VietQR code in your banking app without modifying the amount or transfer description. You will be redirected back to Payment Result automatically.',
      ],
      vi: [
        'Đăng nhập bằng đúng tài khoản chơi game Pactkeeper trên PC rồi mở tab Nạp Gem.',
        'Chọn gói Gem hoặc gói Combo Tướng/Trang bị phù hợp và nhấn Nạp Ngay để sang trang Xác nhận đơn.',
        'Kiểm tra kỹ UID nhận quà, số Gem thực nhận (bao gồm ưu đãi X2 nếu còn lượt), đánh dấu đồng ý Điều khoản & Chính sách rồi tiếp tục sang PayOS.',
        'Quét mã VietQR bằng app ngân hàng (giữ nguyên số tiền và nội dung chuyển khoản). Sau khi thành công, trình duyệt tự quay về trang Kết quả thanh toán.',
      ],
    },
    cta: {
      kind: 'route',
      target: '/profile/topup',
      label: { en: 'Go to Top-Up Catalog', vi: 'Xem Danh Mục Gói Nạp' },
    },
  },
  {
    id: 'pending-order-15m-window',
    categoryId: 'billing',
    title: {
      en: '15-minute payment window: how to resume or cancel a pending order',
      vi: 'Thời hạn thanh toán 15 phút: cách thanh toán tiếp hoặc hủy đơn đang chờ',
    },
    summary: {
      en: 'Every PayOS payment link stays active for 15 minutes. Resume payment or cancel immediately from Order History.',
      vi: 'Mỗi liên kết thanh toán PayOS có hiệu lực 15 phút. Bạn có thể thanh toán tiếp hoặc hủy ngay trong Lịch Sử Đơn.',
    },
    keywords: ['15 minutes', 'expired', 'cancel', 'resume', 'pending', '15 phut', 'het han', 'huy don'],
    steps: {
      en: [
        'Open Order History (/profile/history) to see all PENDING orders with a live 15-minute countdown timer.',
        'Click Pay Now on any active pending order to reopen its saved PayOS checkout page.',
        'If you changed your mind, click Cancel Order to cancel it on both PayOS and Pactkeeper immediately.',
        'After 15 minutes without payment, the server automatically cancels and marks the order as expired during reconciliation.',
      ],
      vi: [
        'Mở Lịch Sử Đơn Hàng (/profile/history) để xem các đơn Đang chờ kèm đồng hồ đếm ngược 15 phút.',
        'Nhấn Thanh toán ngay trên đơn còn hiệu lực để mở lại trang quét mã PayOS đã tạo.',
        'Nếu đổi ý, nhấn Hủy đơn để hệ thống hủy đồng thời trên PayOS và Pactkeeper ngay lập tức.',
        'Quá 15 phút chưa thanh toán, hệ thống sẽ tự động hủy đơn hết hạn trong quá trình đối soát.',
      ],
    },
    cta: {
      kind: 'route',
      target: '/profile/history',
      label: { en: 'Open Order History', vi: 'Mở Lịch Sử Đơn Hàng' },
    },
  },
  {
    id: 'bundle-items-delivery',
    categoryId: 'billing',
    title: {
      en: 'Where do bundled Heroes, Weapons, and Trinkets appear after purchase?',
      vi: 'Tướng, Vũ khí và Phụ kiện đi kèm gói nạp được chuyển vào đâu?',
    },
    summary: {
      en: 'Gems and all included bundle items are credited directly to your server-side inventory and confirmed by an in-portal Notification.',
      vi: 'Gem và toàn bộ vật phẩm kèm gói được cộng trực tiếp vào kho đồ trên máy chủ kèm biên lai trong Hộp thư Thông báo.',
    },
    keywords: ['bundle', 'hero', 'unit', 'weapon', 'trinket', 'inventory', 'combo', 'tuong', 'vu khi', 'phu kien'],
    steps: {
      en: [
        'When PayOS confirms payment, the backend credits your Gems and grants the bundle’s Units, Weapons, and Trinkets directly to your Player Inventory.',
        'A receipt notification is sent immediately to your Notifications (Missives) tab on the Web Portal.',
        'If your PC game client was already open, switch tabs or restart/re-sync your inventory screen to see the new items immediately.',
      ],
      vi: [
        'Ngay khi PayOS xác nhận thanh toán, máy chủ tự động cộng Gem và cấp thẳng Tướng, Vũ khí, Phụ kiện của gói vào Kho đồ tài khoản.',
        'Biên lai xác nhận cũng xuất hiện ngay lập tức trong tab Hộp Thư Thông Báo trên Web Portal.',
        'Nếu bạn đang mở sẵn game trên PC, hãy chuyển tab kho đồ hoặc khởi động lại game để đồng bộ hiển thị vật phẩm mới.',
      ],
    },
    cta: {
      kind: 'route',
      target: '/profile/missives',
      label: { en: 'Check Notifications', vi: 'Xem Hộp Thư Thông Báo' },
    },
  },
  {
    id: 'refund-and-dispute-policy',
    categoryId: 'billing',
    title: {
      en: 'Refund policy, accidental purchases, and duplicate charge support',
      vi: 'Chính sách hoàn tiền, mua nhầm gói và xử lý trừ tiền hai lần',
    },
    summary: {
      en: 'Digital Gems delivered instantly are generally non-refundable, except verified duplicate charges or technical delivery failures.',
      vi: 'Vật phẩm số đã giao tức thì không hỗ trợ hoàn tiền ngoại trừ lỗi trừ tiền trùng hoặc lỗi kỹ thuật đã xác minh.',
    },
    keywords: ['refund', 'duplicate', 'charge', 'hoan tien', 'mua nham', 'tru tien', 'chinh sach'],
    steps: {
      en: [
        'Please double-check your Player UID, package selection, and total VND price before confirming payment on PayOS.',
        'If you experienced a duplicate bank charge or a confirmed payment whose items never arrived, do not spend any disputed Gems and contact Support immediately.',
        'Provide your TXN order code(s), bank transfer reference, and timestamp screenshot in Live Support so our team can inspect the payment logs.',
      ],
      vi: [
        'Vui lòng kiểm tra kỹ UID nhận quà, tên gói và tổng tiền VND trước khi quét mã thanh toán trên PayOS.',
        'Nếu gặp lỗi bị trừ tiền 2 lần hoặc đã thanh toán nhưng không nhận được vật phẩm, hãy giữ nguyên số dư và liên hệ CSKH ngay.',
        'Cung cấp mã đơn TXN, mã giao dịch ngân hàng và ảnh chụp biên lai trong Hỗ Trợ Trực Tuyến để đội ngũ kỹ thuật đối chiếu log.',
      ],
    },
    cta: {
      kind: 'legal',
      target: 'terms' as LegalDocId,
      label: { en: 'Read Terms of Service', vi: 'Đọc Điều Khoản Dịch Vụ' },
    },
  },

  // =========================================================================
  // 4. GAMEPLAY & FAIR PLAY
  // =========================================================================
  {
    id: 'free-to-play-and-timeline-combat',
    categoryId: 'gameplay',
    title: {
      en: 'Is Pactkeeper free-to-play? How does Instant Timeline 9×7 combat work?',
      vi: 'Pactkeeper có miễn phí không? Cơ chế chiến đấu Instant Timeline 9×7 hoạt động ra sao?',
    },
    summary: {
      en: 'Story Campaign (Ch.0–Ch.4) and Ranked 1v1 PvP are 100% free-to-play with equal server-authoritative combat rules.',
      vi: 'Cốt truyện (Ch.0–Ch.4) và Đấu Hạng 1v1 PvP hoàn toàn miễn phí với luật chiến đấu công bằng xác thực trên máy chủ.',
    },
    keywords: ['free to play', 'f2p', 'p2w', 'instant timeline', '9x7', 'pvp', 'story', 'mien phi'],
    steps: {
      en: [
        'Every new account starts free with 5 starter units, 6 weapons, and 3 trinkets — no payment ever alters combat rules or damage formulas.',
        'Instead of slow alternating turns, units count down Speed-driven Steps along the Instant Timeline. Whenever any unit reaches Step 0, time pauses so you can inspect ranges and chain combos.',
        'A typical Ranked 1v1 PvP match lasts 15–30 minutes (15s per unit turn plus a 200s overtime bank), while the Chapter 0 tutorial takes 2–5 minutes.',
      ],
      vi: [
        'Mọi tài khoản mới đều nhận miễn phí 5 tướng khởi đầu, 6 vũ khí và 3 phụ kiện — nạp tiền không bao giờ làm thay đổi luật chiến đấu hay công thức sát thương.',
        'Thay vì chờ hết lượt cả đội, mỗi tướng đếm ngược chỉ số Step theo Tốc độ trên thanh Instant Timeline. Khi tướng chạm Step 0, thời gian tạm dừng để bạn soi tầm đánh và phối hợp combo.',
        'Một trận Đấu Hạng 1v1 PvP kéo dài khoảng 15–30 phút (15 giây mỗi lượt tướng + quỹ bù giờ 200 giây); Chương 0 hướng dẫn chỉ mất 2–5 phút.',
      ],
    },
  },
  {
    id: 'gacha-pity-and-rewards',
    categoryId: 'gameplay',
    isHot: true,
    title: {
      en: 'Gacha drop transparency, 80-pull pity, and milestone rewards',
      vi: 'Cơ chế Triệu hồi Gacha, bảo hiểm 80 lần (Pity) và phần thưởng mốc',
    },
    summary: {
      en: 'All Gacha rolls run server-side with 80-pull pity protection, duplicate Gem conversion, and free Gems/units from milestone quests.',
      vi: 'Mọi lượt quay Gacha đều tính trên máy chủ với bảo hiểm 80 lần, hoàn Gem khi trùng và thưởng mốc miễn phí.',
    },
    keywords: ['gacha', 'pity', '80', 'summon', 'druid', 'slayer', 'milestone', 'trieu hoi', 'bao hiem'],
    steps: {
      en: [
        'All summons execute server-side with public drop rates and an 80-pull pity safeguard so every roll counts toward guaranteed high-tier rewards.',
        'Duplicate pulls automatically convert into bonus Gems according to server conversion rules.',
        'Players can also earn Gems and units simply by playing: milestone rewards include 500 Gems for 3 wins and unlocking the Druid unit at 10 wins.',
      ],
      vi: [
        'Toàn bộ lượt Triệu hồi Gacha được xử lý trên máy chủ với tỷ lệ công khai và cơ chế bảo hiểm 80 lần (Pity).',
        'Vật phẩm/tướng quay trùng sẽ tự động quy đổi thành Gem thưởng theo quy tắc máy chủ.',
        'Người chơi miễn phí có thể kiếm Gem và tướng qua nhiệm vụ mốc: ví dụ thắng 3 trận nhận 500 Gem, thắng 10 trận mở khóa tướng Druid.',
      ],
    },
  },
  {
    id: 'anticheat-and-report-player',
    categoryId: 'gameplay',
    title: {
      en: 'How to report a suspected cheater, match thrower, or gameplay bug',
      vi: 'Cách báo cáo người chơi gian lận, phá trận hoặc lỗi trong game',
    },
    summary: {
      en: 'Submit structured Bug Reports or Player Reports with screenshots directly from Self-Service straight to our Game Masters.',
      vi: 'Gửi phiếu Báo lỗi game hoặc Báo cáo vi phạm kèm ảnh bằng chứng ngay từ Dịch Vụ Tự Động tới Game Master.',
    },
    keywords: ['cheat', 'hack', 'report', 'bug', 'fair play', 'gian lan', 'bao cao', 'bao loi'],
    steps: {
      en: [
        'Every match is validated on a headless server, and suspicious anomalies are logged automatically for Security Governance review.',
        'To report a player for cheating, match manipulation, or ranking abuse, open Self-Service → Report Player / Appeal and include the suspect’s Username/UID, match time, and screenshot evidence.',
        'To report a client bug, visual glitch, or skill interaction issue, open Self-Service → Bug Report & Feedback with clear reproduction steps.',
        'False or mass spam reporting against innocent players violates Pactkeeper’s Fair Play Policy.',
      ],
      vi: [
        'Mọi trận đấu đều được xác thực trên máy chủ chiến đấu độc lập và tự động ghi log bất thường cho bộ phận quản trị.',
        'Để báo cáo người chơi gian lận, cố tình thua hoặc trục lợi xếp hạng, mở Dịch Vụ Tự Động → Báo Cáo Vi Phạm và cung cấp Tên/UID đối tượng, thời gian trận và ảnh chụp.',
        'Để báo lỗi game, lỗi hiển thị hoặc lỗi kỹ năng, mở Dịch Vụ Tự Động → Phản Hồi & Báo Lỗi kèm các bước tái hiện lỗi.',
        'Lưu ý: Hành vi cố tình báo cáo sai sự thật hoặc spam báo cáo người chơi vô tội cũng vi phạm Chính sách Công bằng.',
      ],
    },
    cta: {
      kind: 'self-service',
      target: 'report-player',
      label: { en: 'Submit Player Report', vi: 'Gửi Báo Cáo Vi Phạm' },
    },
  },
  {
    id: 'friends-and-friendly-matches',
    categoryId: 'gameplay',
    title: {
      en: 'Playing with friends: Social list, real-time chat, and Friendly Matches',
      vi: 'Chơi cùng bạn bè: Danh sách bạn bè, chat trực tuyến và Trận Giao Hữu',
    },
    summary: {
      en: 'Add friends in-game, track their online presence, chat in real time, and challenge them to Friendly 1v1 matches.',
      vi: 'Kết bạn trong game, xem trạng thái online, trò chuyện trực tiếp và mời đấu Giao Hữu 1v1.',
    },
    keywords: ['friends', 'friendly', 'invite', 'chat', 'story', 'ban be', 'giao huu', 'cot truyen'],
    steps: {
      en: [
        'Open the Social menu in the PC game client to add friends by Username/UID and see who is currently Online or In Battle.',
        'Send Friendly Match invites to practice custom team loadouts without risking Ranked Rating points.',
        'You can check whether Ranked Queue and Friendly Matches are currently active at any time in the live Server Status panel on this Help Center.',
      ],
      vi: [
        'Mở mục Bạn bè (Social) trong game PC để kết bạn theo tên/UID và xem ai đang Online hoặc Trong trận.',
        'Gửi lời mời Đấu Giao Hữu để thử nghiệm đội hình chiến thuật mà không ảnh hưởng điểm Xếp hạng.',
        'Bạn có thể theo dõi trạng thái mở/đóng của Đấu Hạng và Đấu Giao Hữu bất kỳ lúc nào tại bảng Trạng Thái Hệ Thống bên phải Trung Tâm Dịch Vụ.',
      ],
    },
  },
];

export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

export function searchHelpArticles(
  query: string,
  language: Language,
  categoryFilter: HelpCategoryId | 'all' = 'all'
): HelpArticle[] {
  const normalizedQuery = normalizeSearchText(query);

  return HELP_ARTICLES.filter((article) => {
    if (categoryFilter !== 'all' && article.categoryId !== categoryFilter) {
      return false;
    }
    if (!normalizedQuery) return true;

    const haystack = normalizeSearchText(
      [
        article.title[language],
        article.title.en,
        article.title.vi,
        article.summary[language],
        article.steps[language].join(' '),
        article.keywords.join(' '),
      ].join(' ')
    );

    const terms = normalizedQuery.split(/\s+/).filter(Boolean);
    return terms.every((term) => haystack.includes(term));
  });
}
