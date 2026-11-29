import type { Language } from '../core/i18n';

export type LegalDocId = 'terms' | 'privacy' | 'fair-play';

export type EnforcementSeverity = 'warning' | 'suspension' | 'ban' | 'competitive';

export interface LegalEnforcementRow {
  violation: string;
  action: string;
  severity: EnforcementSeverity;
}

export interface LegalNamedItem {
  name: string;
  desc: string;
}

export interface LegalDataGroup {
  heading: string;
  bullets: string[];
  note?: string;
}

export interface LegalSection {
  id: string;
  title: string;
  highlight?: boolean;
  lead?: string;
  paragraphs?: string[];
  bullets?: string[];
  namedItems?: LegalNamedItem[];
  dataGroups?: LegalDataGroup[];
  enforcementRows?: LegalEnforcementRow[];
  closing?: string;
}

export interface LegalDocumentContent {
  title: string;
  shortTitle: string;
  subtitle: string;
  scope: string;
  effectiveDate: string;
  lastUpdated: string;
  operator: string;
  sections: LegalSection[];
}

export interface LegalDocumentBundle {
  id: LegalDocId;
  hash: `#legal/${LegalDocId}`;
  en: LegalDocumentContent;
  vi: LegalDocumentContent;
}

export const LEGAL_EFFECTIVE_DATE: Record<Language, string> = {
  en: 'November 29, 2026',
  vi: '29/11/2026',
};

export function getSupportContact(): string {
  const configured =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_SUPPORT_EMAIL === 'string'
      ? import.meta.env.VITE_SUPPORT_EMAIL.trim()
      : '';
  return configured || 'Game Support';
}

export function getLegalDocuments(
  supportContact = getSupportContact()
): Record<LegalDocId, LegalDocumentBundle> {
  return {
    terms: {
      id: 'terms',
      hash: '#legal/terms',
      en: {
        title: 'Pactkeeper — Terms of Service',
        shortTitle: 'Terms of Service',
        subtitle:
          'Player agreement covering the Game Client, Official Landing Page, and Official Web Top-Up Portal.',
        scope: 'Pactkeeper Game Client, Official Landing Page, and Official Web Top-Up Portal',
        effectiveDate: LEGAL_EFFECTIVE_DATE.en,
        lastUpdated: LEGAL_EFFECTIVE_DATE.en,
        operator: 'Studio Game Pactkeeper',
        sections: [
          {
            id: 'tos-core',
            title: '1. Core Player Rules',
            highlight: true,
            lead: 'By playing Pactkeeper, you agree to the following:',
            bullets: [
              'Do not use cheats, hacks, or exploits.',
              'Do not modify or interfere with client or game files.',
              'Do not use third-party software to gain an unfair advantage.',
              'Do not exploit bugs for personal gain.',
              'Do not intentionally abuse matchmaking, gacha, ranking, or inventory systems.',
              "Do not impersonate or hijack another player's account.",
              'Do not engage in fraudulent behavior during PvP.',
              'Do not intentionally disconnect or abuse disconnect-detection systems.',
              'Do not spam or abuse the Report feature.',
            ],
            closing:
              'Pactkeeper reserves the right to investigate suspected violations and take appropriate action against accounts that violate these rules, up to and including permanent suspension.',
          },
          {
            id: 'tos-virtual-topup',
            title: '2. Virtual Content & Web Top-Up Terms (PayOS / VietQR)',
            highlight: true,
            bullets: [
              'Limited License: All in-game currencies (Gems), units, equipment, gacha summons, and virtual items ("Virtual Content") remain the property of Pactkeeper. You are granted a limited, personal, revocable, non-exclusive, non-transferable license to use Virtual Content solely within Pactkeeper.',
              'No Cash Value & No RMT (Vietnam Decree 147/2024/ND-CP & Global Standard): Virtual Content has zero real-world monetary value, cannot be redeemed or exchanged back for cash, bank credit, mobile top-up cards, gift cards, or physical goods, and may never be bought, sold, or traded between players outside the game.',
              'Official Channels Only: Top-up purchases must only be made through our Official Web Top-Up Portal (via verified gateways such as PayOS / VietQR) or authorized in-game channels. Unauthorized third-party resellers are prohibited and may lead to item revocation or account suspension.',
              'Verification Before Payment: Double-check your Player ID / Username and selected package prior to completing payment. Confirmed orders are delivered automatically to the designated account.',
              'Refund & Chargeback Policy: Because Virtual Content is digital and delivered immediately, completed top-up transactions are generally non-refundable, except in verified cases of duplicate payment due to a system/gateway error, confirmed non-delivery past the stated processing window, or where required by applicable consumer protection law. Fraudulent chargebacks after item delivery will result in item revocation and account suspension.',
            ],
          },
          {
            id: 'tos-scope',
            title: '3. Acceptance & Scope',
            paragraphs: [
              'By downloading, installing, accessing, or playing Pactkeeper, browsing our Official Landing Page, or making purchases through our Official Web Top-Up Portal (collectively, the "Services"), you agree to be bound by these Terms of Service, our Privacy Policy, and our Fair Play & Anti-Cheat Policy. If you do not agree, please discontinue use of the Services.',
            ],
          },
          {
            id: 'tos-age',
            title: '4. Eligibility, Age Rating (12+) & Healthy Play',
            bullets: [
              'Age Rating (12+): Pactkeeper is classified for players aged 12 and above (12+) in accordance with applicable digital game content classifications.',
              'Minors: Players under 16 years old (or the age of legal consent in their jurisdiction) must obtain permission and supervision from a parent or legal guardian before creating an account or making any top-up purchase.',
              'Healthy Gaming Notice: Playing games for more than 180 minutes per day may negatively affect your health. We encourage balanced play habits and regular breaks.',
            ],
          },
          {
            id: 'tos-account',
            title: '5. Accounts & Security',
            bullets: [
              'You are responsible for maintaining the confidentiality of your login credentials (including linked Google accounts) and for all activities occurring under your account.',
              'Accounts are strictly personal and non-transferable. Buying, selling, renting, trading, or sharing accounts is prohibited and may result in permanent suspension without refund.',
              'You must provide accurate account information and notify us promptly if you suspect unauthorized access.',
            ],
          },
          {
            id: 'tos-gacha',
            title: '6. Summon (Gacha) Transparency',
            bullets: [
              'Drop probabilities and pity thresholds (such as guaranteed 80-pull pity counters where applicable) are disclosed transparently in-game and on official event pages.',
              'All summon results are generated server-side; Pactkeeper does not guarantee specific units or items outside published pity rules.',
            ],
          },
          {
            id: 'tos-availability',
            title: '7. Intellectual Property, Updates & Governing Law',
            bullets: [
              'All game code, artwork, sprites, audio, lore, trademarks, and website content are owned by or licensed to Studio Game Pactkeeper.',
              'We may patch, rebalance, perform maintenance on, or update features of Pactkeeper to preserve gameplay integrity and server stability.',
              'Accounts permanently terminated for violating these Terms or the Fair Play & Anti-Cheat Policy forfeit access to associated Virtual Content without refund or compensation.',
              'These Terms are governed by the laws of the Socialist Republic of Vietnam, without prejudice to mandatory consumer rights applicable in your jurisdiction.',
              `Support & Inquiries: ${supportContact}`,
            ],
          },
        ],
      },
      vi: {
        title: 'Pactkeeper — Điều Khoản Sử Dụng',
        shortTitle: 'Điều Khoản Sử Dụng',
        subtitle:
          'Thỏa thuận người chơi áp dụng cho Game Client, Trang chủ (Landing Page) và Cổng Nạp Web Top-Up.',
        scope: 'Game Client Pactkeeper, Trang chủ (Landing Page) và Cổng Nạp Chính Thức (Web Top-Up)',
        effectiveDate: LEGAL_EFFECTIVE_DATE.vi,
        lastUpdated: LEGAL_EFFECTIVE_DATE.vi,
        operator: 'Studio Game Pactkeeper',
        sections: [
          {
            id: 'tos-core',
            title: '1. Quy Tắc Cốt Lõi Dành Cho Người Chơi',
            highlight: true,
            lead: 'Khi chơi Pactkeeper, bạn đồng ý tuân thủ các quy định sau:',
            bullets: [
              'Không sử dụng cheat, hack hoặc khai thác lỗi (exploit).',
              'Không chỉnh sửa hoặc can thiệp vào client hay tệp dữ liệu trò chơi.',
              'Không sử dụng phần mềm bên thứ ba để tạo lợi thế không công bằng.',
              'Không lợi dụng lỗi game (bug) để trục lợi cá nhân.',
              'Không cố tình lạm dụng hệ thống ghép trận (matchmaking), gacha, xếp hạng (ranking) hoặc kho đồ (inventory).',
              'Không mạo danh hoặc chiếm đoạt tài khoản của người chơi khác.',
              'Không thực hiện hành vi gian lận trong quá trình đấu PvP.',
              'Không cố tình ngắt kết nối hoặc lạm dụng hệ thống phát hiện mất kết nối.',
              'Không spam hoặc lạm dụng tính năng Tố cáo (Report).',
            ],
            closing:
              'Pactkeeper bảo lưu quyền điều tra các hành vi nghi ngờ vi phạm và áp dụng biện pháp xử lý phù hợp đối với tài khoản vi phạm, bao gồm cả hình thức khóa tài khoản vĩnh viễn.',
          },
          {
            id: 'tos-virtual-topup',
            title: '2. Vật Phẩm Ảo & Quy Định Nạp Tiền (PayOS / VietQR)',
            highlight: true,
            bullets: [
              'Quyền sử dụng có giới hạn: Toàn bộ tiền tệ ảo (Gem), tướng, trang bị, lượt triệu hồi và vật phẩm trong game ("Nội dung Ảo") thuộc quyền quản lý của Pactkeeper. Bạn chỉ được cấp quyền sử dụng có giới hạn, không độc quyền và không chuyển nhượng trong phạm vi trò chơi.',
              'Không quy đổi tiền mặt & Cấm mua bán giữa người chơi (Nghị định 147/2024/NĐ-CP): Nội dung Ảo không có giá trị tiền tệ ngoài đời thực, tuyệt đối không được quy đổi ngược thành tiền mặt, thẻ cào, thẻ ngân hàng hay hiện vật, và nghiêm cấm mua bán, trao đổi giữa người chơi với nhau.',
              'Kênh nạp chính thức: Chỉ thực hiện nạp qua Cổng Web Top-Up chính thức của Pactkeeper (qua cổng thanh toán hợp lệ như PayOS / VietQR). Giao dịch qua trung gian không chính thức đều bị cấm và có thể dẫn tới thu hồi vật phẩm hoặc khóa tài khoản.',
              'Kiểm tra trước khi thanh toán: Vui lòng đối chiếu chính xác Player ID / Username và gói nạp trước khi quét mã thanh toán. Gói nạp được cộng tự động sau khi cổng thanh toán xác nhận thành công.',
              'Hoàn tiền & Chống gian lận Chargeback: Do Nội dung Ảo là sản phẩm số được giao tức thì, giao dịch hoàn tất không áp dụng hoàn tiền, ngoại trừ các trường hợp đã xác minh: trừ tiền trùng lặp do lỗi hệ thống/cổng thanh toán, đã trừ tiền nhưng quá hạn xử lý vẫn chưa nhận được gói nạp, hoặc theo quy định bắt buộc của pháp luật bảo vệ người tiêu dùng. Hành vi khiếu nại hoàn tiền/chargeback gian lận sau khi đã nhận vật phẩm sẽ bị thu hồi vật phẩm và khóa tài khoản.',
            ],
          },
          {
            id: 'tos-scope',
            title: '3. Chấp Nhận Điều Khoản & Phạm Vi Áp Dụng',
            paragraphs: [
              'Bằng việc tải, cài đặt, truy cập hoặc chơi Pactkeeper, truy cập Trang chủ hoặc thực hiện giao dịch trên Cổng Nạp Web Top-Up (gọi chung là "Dịch vụ"), bạn đồng ý chịu sự ràng buộc của Điều khoản Sử dụng này, Chính sách Bảo mật và Chính sách Chơi Công Bằng & Chống Gian Lận. Nếu không đồng ý, vui lòng ngừng sử dụng Dịch vụ.',
            ],
          },
          {
            id: 'tos-age',
            title: '4. Độ Tuổi (12+) & Khuyến Cáo Sức Khỏe',
            bullets: [
              'Phân loại độ tuổi (12+): Pactkeeper dành cho người chơi từ 12 tuổi trở lên (12+) theo tiêu chuẩn phân loại nội dung trò chơi điện tử.',
              'Người chơi dưới 16 tuổi: Cần có sự đồng ý và giám sát của cha, mẹ hoặc người giám hộ hợp pháp trước khi đăng ký tài khoản hoặc thực hiện bất kỳ giao dịch nạp tiền nào.',
              'Khuyến cáo sức khỏe: Chơi quá 180 phút một ngày sẽ ảnh hưởng xấu đến sức khỏe. Chúng tôi khuyến khích phân bổ thời gian giải trí và nghỉ ngơi hợp lý.',
            ],
          },
          {
            id: 'tos-account',
            title: '5. Tài Khoản & Bảo Mật',
            bullets: [
              'Bạn chịu trách nhiệm bảo mật thông tin đăng nhập (bao gồm tài khoản Google liên kết) và mọi hoạt động phát sinh từ tài khoản của mình.',
              'Tài khoản mang tính cá nhân và không được chuyển nhượng. Nghiêm cấm mua bán, cho thuê, trao đổi hoặc chia sẻ tài khoản; vi phạm có thể dẫn tới khóa tài khoản vĩnh viễn không hoàn tiền.',
              'Bạn cần cung cấp thông tin tài khoản chính xác và thông báo ngay cho chúng tôi khi nghi ngờ có truy cập trái phép.',
            ],
          },
          {
            id: 'tos-gacha',
            title: '6. Minh Bạch Hệ Thống Triệu Hồi (Gacha)',
            bullets: [
              'Tỷ lệ rơi vật phẩm và ngưỡng bảo hiểm (ví dụ mốc Pity 80 lượt nếu áp dụng) được công bố công khai trong game và trên trang sự kiện chính thức.',
              'Mọi kết quả triệu hồi đều được xử lý trực tiếp trên máy chủ (server-side); Pactkeeper không cam kết kết quả cụ thể ngoài quy tắc bảo hiểm đã công bố.',
            ],
          },
          {
            id: 'tos-availability',
            title: '7. Sở Hữu Trí Tuệ, Cập Nhật & Luật Áp Dụng',
            bullets: [
              'Toàn bộ mã nguồn, hình ảnh, sprite, âm thanh, cốt truyện, nhãn hiệu và nội dung website thuộc quyền sở hữu của Studio Game Pactkeeper.',
              'Chúng tôi có quyền cập nhật, cân bằng lối chơi, bảo trì định kỳ hoặc điều chỉnh tính năng nhằm bảo đảm tính ổn định và công bằng của máy chủ.',
              'Tài khoản bị khóa vĩnh viễn do vi phạm Điều khoản hoặc Chính sách Chống Gian Lận sẽ mất quyền truy cập toàn bộ Nội dung Ảo liên quan và không được bồi hoàn.',
              'Điều khoản này được điều chỉnh theo pháp luật nước Cộng hòa Xã hội Chủ nghĩa Việt Nam.',
              `Kênh hỗ trợ: ${supportContact}`,
            ],
          },
        ],
      },
    },

    privacy: {
      id: 'privacy',
      hash: '#legal/privacy',
      en: {
        title: 'Pactkeeper — Privacy Policy',
        shortTitle: 'Privacy Policy',
        subtitle:
          'Transparent disclosure of data collected across gameplay, authentication, moderation, and PayOS Web Top-Up.',
        scope: 'Pactkeeper Game Client, Official Landing Page, and Official Web Top-Up Portal',
        effectiveDate: LEGAL_EFFECTIVE_DATE.en,
        lastUpdated: LEGAL_EFFECTIVE_DATE.en,
        operator: 'Studio Game Pactkeeper',
        sections: [
          {
            id: 'privacy-collected',
            title: '1. Data We Collect',
            highlight: true,
            dataGroups: [
              {
                heading: 'Account & Identity',
                bullets: [
                  'Account ID, Username, Email address',
                  'Google linked ID (if applicable)',
                ],
              },
              {
                heading: 'Session & Network',
                bullets: [
                  'IP address and login timestamps',
                  'Device information (OS, hardware model)',
                ],
              },
              {
                heading: 'Gameplay',
                bullets: [
                  'Match history and results',
                  'Ranking and progression data',
                  'Gacha and inventory records',
                ],
              },
              {
                heading: 'Moderation',
                bullets: [
                  'Report history (submitted and received)',
                  'Anti-cheat logs and detected anomalies',
                ],
              },
              {
                heading: 'Payments & Web Top-Up (PayOS / VietQR)',
                bullets: [
                  'Order ID, selected package, amount, currency, timestamp, and payment status',
                  'Payment gateway confirmation references (PayOS / VietQR transaction IDs)',
                ],
                note: 'Pactkeeper does not store your full bank card numbers, CVV codes, or banking passwords. Payment credentials are handled directly by licensed payment gateway partners.',
              },
            ],
            closing:
              'Your data is used solely to operate, maintain, and improve Pactkeeper. We do not sell your personal information to third parties. Data may be retained for moderation purposes after account deletion.',
          },
          {
            id: 'privacy-use',
            title: '2. How We Use Your Data',
            bullets: [
              'Authenticate accounts, synchronize progression across sessions, and deliver official client updates.',
              'Process, verify, and fulfill Web Top-Up orders and resolve duplicate-payment or delivery disputes.',
              'Operate matchmaking, leaderboards, server-authoritative combat verification, and gacha pity counters.',
              'Detect cheating, exploits, account hijacking, and payment fraud to enforce our Fair Play & Anti-Cheat Policy.',
              'Respond to player support requests, appeals, and applicable legal obligations.',
            ],
          },
          {
            id: 'privacy-cookies',
            title: '3. Cookies & Local Storage',
            paragraphs: [
              'Our Landing Page and Web Top-Up Portal use essential cookies and browser local storage solely to remember preferences (such as EN/VI language and theme selection), maintain authenticated top-up sessions, and protect against CSRF or abuse. We do not run invasive cross-site advertising trackers.',
            ],
          },
          {
            id: 'privacy-sharing',
            title: '4. Trusted Third-Party Processors',
            bullets: [
              'Authentication: Google OAuth (only when you sign in or link via Google).',
              'Payment Processing: Licensed payment gateways (PayOS / VietQR banking rails) strictly to verify top-up orders.',
              'Infrastructure: Cloud and server hosting providers operating our game servers, databases, and websites.',
              'Legal Authorities: Disclosed only when strictly required by valid legal process under applicable law.',
            ],
          },
          {
            id: 'privacy-retention',
            title: '5. Data Retention & Post-Deletion Policy',
            bullets: [
              'Active account and gameplay records are retained while your account remains active.',
              'Upon verified account deletion, personal profile identifiers are deleted or anonymized within a reasonable period (typically within 30 days).',
              'Exceptions: Moderation records, anti-cheat logs, and statutory payment transaction records may be retained in restricted storage after account deletion to prevent ban evasion, combat fraud, or satisfy accounting/legal obligations.',
            ],
          },
          {
            id: 'privacy-rights',
            title: '6. Your Rights as a Data Subject',
            lead: "Under Vietnam's Personal Data Protection Law 2025 (Law No. 91/2025/QH15, effective January 1, 2026) and international privacy standards, you have the right to:",
            bullets: [
              'Be Informed about how and why your personal data is collected and processed.',
              'Consent or Withdraw Consent to data processing (withdrawing consent for essential account data may require closing your account).',
              'Access & Rectify your personal data when inaccurate or outdated.',
              'Request Provision, Deletion, Restriction, or Object to non-essential processing (subject to Section 5 legal and moderation retention exceptions).',
              'Complain & Seek Remedies if your personal data protection rights are violated.',
              'Request Protection Measures to safeguard your personal data.',
            ],
          },
          {
            id: 'privacy-minors',
            title: "7. Minors' Privacy (12+ / Under 16) & Security",
            bullets: [
              'Pactkeeper is rated 12+. Players under 16 years old require parent or legal guardian consent before registering or submitting personal data.',
              'We protect data in transit via HTTPS/TLS, hash credentials, enforce access controls, and validate critical game state server-side.',
              `Privacy & Data Requests: ${supportContact}`,
            ],
          },
        ],
      },
      vi: {
        title: 'Pactkeeper — Chính Sách Bảo Mật',
        shortTitle: 'Chính Sách Bảo Mật',
        subtitle:
          'Minh bạch về các nhóm dữ liệu thu thập khi chơi game, xác thực tài khoản, chống gian lận và nạp Web Top-Up.',
        scope: 'Game Client Pactkeeper, Trang chủ (Landing Page) và Cổng Nạp Chính Thức (Web Top-Up)',
        effectiveDate: LEGAL_EFFECTIVE_DATE.vi,
        lastUpdated: LEGAL_EFFECTIVE_DATE.vi,
        operator: 'Studio Game Pactkeeper',
        sections: [
          {
            id: 'privacy-collected',
            title: '1. Dữ Liệu Chúng Tôi Thu Thập',
            highlight: true,
            dataGroups: [
              {
                heading: 'Tài khoản & Định danh (Account & Identity)',
                bullets: [
                  'Account ID, Tên người dùng (Username), Địa chỉ Email',
                  'Google linked ID (nếu người chơi liên kết tài khoản Google)',
                ],
              },
              {
                heading: 'Phiên đăng nhập & Mạng (Session & Network)',
                bullets: [
                  'Địa chỉ IP và mốc thời gian đăng nhập',
                  'Thông tin thiết bị (Hệ điều hành, dòng phần cứng)',
                ],
              },
              {
                heading: 'Quá trình chơi game (Gameplay)',
                bullets: [
                  'Lịch sử và kết quả trận đấu',
                  'Dữ liệu xếp hạng (Ranking) và tiến trình tài khoản',
                  'Lịch sử triệu hồi (Gacha) và kho đồ (Inventory)',
                ],
              },
              {
                heading: 'Kiểm duyệt & Chống gian lận (Moderation)',
                bullets: [
                  'Lịch sử tố cáo (đã gửi và bị tố cáo)',
                  'Nhật ký chống gian lận (Anti-cheat logs) và bất thường được phát hiện',
                ],
              },
              {
                heading: 'Thanh toán & Nạp tiền (PayOS / VietQR)',
                bullets: [
                  'Mã đơn hàng, gói vật phẩm đã chọn, số tiền, thời gian và trạng thái giao dịch',
                  'Mã đối soát từ cổng thanh toán (PayOS / VietQR)',
                ],
                note: 'Pactkeeper không lưu trữ số thẻ ngân hàng đầy đủ, mã CVV hay mật khẩu ngân hàng của bạn. Thông tin thanh toán được xử lý trực tiếp bởi đối tác cổng thanh toán được cấp phép.',
              },
            ],
            closing:
              'Dữ liệu của bạn chỉ được sử dụng nhằm mục đích vận hành, duy trì và cải thiện Pactkeeper. Chúng tôi không bán thông tin cá nhân của bạn cho bên thứ ba. Một số dữ liệu có thể tiếp tục được lưu giữ cho mục đích kiểm duyệt sau khi tài khoản bị xóa.',
          },
          {
            id: 'privacy-use',
            title: '2. Mục Đích Sử Dụng Dữ Liệu',
            bullets: [
              'Xác thực tài khoản, đồng bộ tiến trình chơi và phân phối bản cập nhật chính thức.',
              'Xử lý, đối soát giao dịch nạp Web Top-Up và giải quyết khiếu nại lỗi thanh toán.',
              'Vận hành ghép trận, bảng xếp hạng, xác thực trận đấu phía máy chủ và theo dõi mốc bảo hiểm Gacha.',
              'Phát hiện gian lận, khai thác lỗi, chiếm đoạt tài khoản và gian lận thanh toán để thực thi Chính sách Chơi Công Bằng.',
              'Hỗ trợ người chơi, xử lý kháng cáo và tuân thủ nghĩa vụ pháp lý liên quan.',
            ],
          },
          {
            id: 'privacy-cookies',
            title: '3. Cookie & Bộ Nhớ Trình Duyệt',
            paragraphs: [
              'Trang chủ và Cổng Web Top-Up chỉ sử dụng cookie và bộ nhớ trình duyệt thiết yếu để lưu tùy chọn ngôn ngữ (EN/VI), giao diện Sáng/Tối, duy trì phiên đăng nhập nạp tiền và chống giả mạo yêu cầu (CSRF). Chúng tôi không sử dụng trình theo dõi quảng cáo xâm phạm quyền riêng tư.',
            ],
          },
          {
            id: 'privacy-sharing',
            title: '4. Chia Sẻ Dữ Liệu Với Đối Tác Tin Cậy',
            bullets: [
              'Xác thực: Google OAuth (chỉ khi bạn chọn đăng nhập/liên kết bằng Google).',
              'Cổng thanh toán: Đối tác thanh toán hợp lệ (PayOS / VietQR) chỉ để xác nhận giao dịch nạp gói.',
              'Hạ tầng kỹ thuật: Nhà cung cấp máy chủ và cơ sở dữ liệu vận hành game và website.',
              'Cơ quan nhà nước có thẩm quyền: Chỉ cung cấp khi có yêu cầu hợp pháp theo quy định pháp luật.',
            ],
          },
          {
            id: 'privacy-retention',
            title: '5. Thời Gian Lưu Trữ & Chính Sách Sau Khi Xóa Tài Khoản',
            bullets: [
              'Dữ liệu tài khoản và gameplay được lưu trong suốt thời gian tài khoản còn hoạt động.',
              'Khi nhận yêu cầu xóa tài khoản hợp lệ, thông tin định danh cá nhân sẽ được xóa hoặc ẩn danh trong thời gian hợp lý (thông thường trong vòng 30 ngày).',
              'Ngoại lệ: Nhật ký kiểm duyệt, anti-cheat logs và lịch sử giao dịch thanh toán theo quy định có thể được lưu trữ hạn chế sau khi xóa tài khoản để ngăn hành vi né án phạt, chống gian lận hoặc phục vụ nghĩa vụ đối soát/pháp luật.',
            ],
          },
          {
            id: 'privacy-rights',
            title: '6. Quyền Của Chủ Thể Dữ Liệu',
            lead: 'Theo Luật Bảo vệ dữ liệu cá nhân năm 2025 (Luật số 91/2025/QH15, hiệu lực từ 01/01/2026) và thông lệ bảo mật quốc tế, bạn có 6 nhóm quyền:',
            bullets: [
              'Quyền được biết về hoạt động thu thập và xử lý dữ liệu cá nhân.',
              'Quyền đồng ý, không đồng ý hoặc rút lại sự đồng ý (rút lại sự đồng ý với dữ liệu cốt lõi có thể yêu cầu đóng tài khoản game).',
              'Quyền truy cập, xem và yêu cầu chỉnh sửa dữ liệu chưa chính xác.',
              'Quyền yêu cầu cung cấp bản sao, xóa dữ liệu, hạn chế hoặc phản đối xử lý dữ liệu không thiết yếu (trừ các ngoại lệ bắt buộc tại Mục 5).',
              'Quyền khiếu nại, tố cáo, khởi kiện và yêu cầu bồi thường thiệt hại theo quy định pháp luật.',
              'Quyền yêu cầu áp dụng các biện pháp bảo vệ dữ liệu cá nhân.',
            ],
          },
          {
            id: 'privacy-minors',
            title: '7. Quyền Riêng Tư Người Chơi Nhỏ Tuổi (12+ / Dưới 16 tuổi) & Bảo Mật',
            bullets: [
              'Pactkeeper phân loại độ tuổi 12+. Người chơi dưới 16 tuổi cần có sự đồng ý của cha mẹ hoặc người giám hộ hợp pháp trước khi đăng ký và cung cấp dữ liệu cá nhân.',
              'Chúng tôi bảo vệ dữ liệu bằng mã hóa HTTPS/TLS, băm thông tin nhạy cảm, phân quyền truy cập và xác thực trạng thái trận đấu phía server.',
              `Liên hệ về quyền riêng tư & xóa dữ liệu: ${supportContact}`,
            ],
          },
        ],
      },
    },

    'fair-play': {
      id: 'fair-play',
      hash: '#legal/fair-play',
      en: {
        title: 'Pactkeeper — Fair Play & Anti-Cheat Policy',
        shortTitle: 'Fair Play & Anti-Cheat',
        subtitle:
          'Competitive integrity rules, prohibited behaviors, progressive enforcement tiers, and appeal process.',
        scope:
          'All PvP Modes (Ranked, Unranked, Friendly), Story Campaign, Leaderboards, Gacha, and Economy Systems',
        effectiveDate: LEGAL_EFFECTIVE_DATE.en,
        lastUpdated: LEGAL_EFFECTIVE_DATE.en,
        operator: 'Studio Game Pactkeeper',
        sections: [
          {
            id: 'fp-prohibited',
            title: '1. Prohibited Behaviors',
            highlight: true,
            namedItems: [
              {
                name: 'Cheating',
                desc: 'Speed hacks, damage modification, or any client-side manipulation.',
              },
              {
                name: 'Exploiting',
                desc: 'Intentionally triggering known bugs for personal gain.',
              },
              {
                name: 'Unauthorized Software',
                desc: 'Any tool that reads, writes, or interferes with game memory or network traffic.',
              },
              {
                name: 'Account Abuse',
                desc: 'Sharing, selling, or hijacking accounts.',
              },
              {
                name: 'Match Manipulation',
                desc: 'Intentionally throwing matches or colluding with opponents.',
              },
              {
                name: 'Ranking Abuse',
                desc: 'Exploiting bugs or loopholes to gain ranking points unfairly.',
              },
              {
                name: 'Report Abuse',
                desc: 'Submitting false or mass reports against innocent players.',
              },
            ],
          },
          {
            id: 'fp-enforcement',
            title: '2. Enforcement',
            enforcementRows: [
              {
                violation: 'Minor violation',
                action: 'Written warning',
                severity: 'warning',
              },
              {
                violation: 'Repeated violation',
                action: 'Temporary suspension',
                severity: 'suspension',
              },
              {
                violation: 'Serious cheating / hack',
                action: 'Permanent ban',
                severity: 'ban',
              },
              {
                violation: 'Competitive / ranking abuse',
                action: 'Ranking points removed, match results invalidated, temporary ban',
                severity: 'competitive',
              },
            ],
          },
          {
            id: 'fp-integrity',
            title: '3. Server-Authoritative Integrity & Anti-Fraud',
            bullets: [
              'Server-Authoritative Validation: Combat calculations, timeline steps, gacha rolls, and Elo/LP updates are validated on isolated headless Pactkeeper servers to prevent client tampering.',
              'Cross-Checked Review: Automated anomaly detection, disconnect logs, and player reports are cross-checked before severe or permanent penalties are applied.',
              'Top-Up & Economy Integrity: Unauthorized third-party top-ups, black-market item/account trading, or fraudulent chargebacks are treated as integrity violations resulting in item revocation and account suspension.',
            ],
          },
          {
            id: 'fp-bug-report',
            title: '4. Responsible Bug Reporting',
            paragraphs: [
              `If you accidentally encounter a gameplay, ranking, gacha, or top-up bug, stop reproducing it immediately and report it to ${supportContact}. Players who report vulnerabilities in good faith without exploiting them will not be penalized.`,
            ],
          },
          {
            id: 'fp-appeal',
            title: '5. Appeal Process (Right to Review)',
            bullets: [
              `If you believe an enforcement action was applied in error, submit an appeal within 14 days to ${supportContact} with your Account ID, Username, and relevant match details.`,
              'Our moderation team will manually review server logs, match telemetry, and anti-cheat evidence and reply in writing.',
              'Permanent bans confirmed for memory tampering, hacking, or account hijacking are final.',
            ],
          },
        ],
      },
      vi: {
        title: 'Pactkeeper — Chính Sách Chơi Công Bằng & Chống Gian Lận',
        shortTitle: 'Chơi Công Bằng & Anti-Cheat',
        subtitle:
          'Quy chuẩn thi đấu minh bạch, các hành vi bị cấm, khung xử phạt phân bậc và quy trình kháng cáo.',
        scope:
          'Mọi chế độ PvP (Ranked, Unranked, Friendly), Cốt truyện, Bảng xếp hạng, Gacha và Hệ thống kinh tế',
        effectiveDate: LEGAL_EFFECTIVE_DATE.vi,
        lastUpdated: LEGAL_EFFECTIVE_DATE.vi,
        operator: 'Studio Game Pactkeeper',
        sections: [
          {
            id: 'fp-prohibited',
            title: '1. Các Hành Vi Bị Nghiêm Cấm',
            highlight: true,
            namedItems: [
              {
                name: 'Gian lận (Cheating)',
                desc: 'Hack tốc độ, chỉnh sửa sát thương hoặc bất kỳ hành vi can thiệp nào ở phía client.',
              },
              {
                name: 'Khai thác lỗi (Exploiting)',
                desc: 'Cố tình kích hoạt các lỗi game đã biết để trục lợi cá nhân.',
              },
              {
                name: 'Phần mềm trái phép (Unauthorized Software)',
                desc: 'Mọi công cụ đọc, ghi hoặc can thiệp vào bộ nhớ trò chơi hay lưu lượng mạng.',
              },
              {
                name: 'Lạm dụng tài khoản (Account Abuse)',
                desc: 'Chia sẻ, mua bán hoặc chiếm đoạt tài khoản.',
              },
              {
                name: 'Dàn xếp trận đấu (Match Manipulation)',
                desc: 'Cố tình thua trận (ném trận) hoặc thông đồng với đối thủ.',
              },
              {
                name: 'Gian lận xếp hạng (Ranking Abuse)',
                desc: 'Lợi dụng lỗi hoặc lỗ hổng hệ thống để kiếm điểm xếp hạng một cách không công bằng.',
              },
              {
                name: 'Lạm dụng tố cáo (Report Abuse)',
                desc: 'Gửi tố cáo sai sự thật hoặc tố cáo hàng loạt nhắm vào người chơi vô tội.',
              },
            ],
          },
          {
            id: 'fp-enforcement',
            title: '2. Khung Xử Phạt (Enforcement)',
            enforcementRows: [
              {
                violation: 'Vi phạm nhẹ (Minor violation)',
                action: 'Cảnh cáo bằng văn bản',
                severity: 'warning',
              },
              {
                violation: 'Vi phạm lặp lại (Repeated violation)',
                action: 'Khóa tài khoản tạm thời',
                severity: 'suspension',
              },
              {
                violation: 'Gian lận nghiêm trọng / Hack',
                action: 'Khóa tài khoản vĩnh viễn',
                severity: 'ban',
              },
              {
                violation: 'Gian lận thi đấu / Xếp hạng',
                action: 'Thu hồi điểm xếp hạng, hủy kết quả trận đấu, khóa tạm thời',
                severity: 'competitive',
              },
            ],
          },
          {
            id: 'fp-integrity',
            title: '3. Bảo Vệ Công Bằng Phía Máy Chủ & Chống Gian Lận Giao Dịch',
            bullets: [
              'Kiến trúc Server-Authoritative: Mọi phép tính chiến đấu, bước Timeline, lượt Gacha và cập nhật điểm Elo/LP đều được xác thực trên máy chủ độc lập để ngăn can thiệp từ client.',
              'Đối chiếu Tự động & Thủ công: Nhật ký bất thường, lịch sử ngắt kết nối và tố cáo của người chơi được kiểm tra chéo trước khi áp dụng án phạt nặng hoặc khóa vĩnh viễn.',
              'Toàn vẹn giao dịch: Nạp lậu qua trung gian trái phép, mua bán tài khoản/vật phẩm chợ đen hoặc gian lận hoàn tiền (chargeback) đều bị xử lý như vi phạm công bằng — thu hồi vật phẩm và khóa tài khoản.',
            ],
          },
          {
            id: 'fp-bug-report',
            title: '4. Báo Lỗi Có Trách Nhiệm',
            paragraphs: [
              `Nếu bạn vô tình phát hiện lỗi gameplay, xếp hạng, gacha hoặc nạp tiền, hãy ngừng tái hiện ngay lập tức và báo về ${supportContact}. Người chơi báo lỗi thiện chí và không trục lợi sẽ không bị xử phạt.`,
            ],
          },
          {
            id: 'fp-appeal',
            title: '5. Quy Trình Khiếu Nại & Xem Xét Lại (Appeal)',
            bullets: [
              `Nếu cho rằng tài khoản bị xử phạt do nhầm lẫn, bạn có thể gửi khiếu nại trong vòng 14 ngày tới ${supportContact} kèm Account ID, Username và thông tin trận đấu liên quan.`,
              'Đội ngũ kiểm duyệt sẽ rà soát thủ công nhật ký máy chủ, dữ liệu trận đấu và bằng chứng anti-cheat rồi phản hồi bằng văn bản.',
              'Án phạt khóa vĩnh viễn đã xác minh chắc chắn hành vi hack, can thiệp bộ nhớ hoặc chiếm đoạt tài khoản là quyết định cuối cùng.',
            ],
          },
        ],
      },
    },
  };
}

export const LEGAL_DOC_ORDER: LegalDocId[] = ['terms', 'privacy', 'fair-play'];

export function parseLegalHash(hash: string): LegalDocId | null {
  const normalized = hash.trim().toLowerCase();
  if (normalized === '#legal/terms' || normalized === '#terms') return 'terms';
  if (normalized === '#legal/privacy' || normalized === '#privacy') return 'privacy';
  if (normalized === '#legal/fair-play' || normalized === '#fair-play') return 'fair-play';
  return null;
}
