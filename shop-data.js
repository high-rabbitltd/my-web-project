/**
 * 하이래빗 공식 음악 USB 상품 카탈로그 (확장형 데이터 모듈)
 * - 신곡 발매 시 아래 HIRABBIT_PRODUCTS 배열에 새 객체를 추가하면
 *   스토어 목록, 카테고리 필터, 상세 페이지, 미리듣기, 결제창이 자동 생성됩니다.
 */
window.HIRABBIT_STORE_CONFIG = {
  brandName: '하이래빗 음악 USB 스토어',
  naverStoreHomeUrl: 'https://smartstore.naver.com/highrabbit',
  csEmail: 'ceokim@high-rabbitltd.com',
  // 무통장입금 계좌 안내 (실제 입금 계좌 확정 시 아래 값만 수정하면 결제창에 즉시 반영됩니다)
  bankTransfer: {
    bankName: '입금 계좌 안내',
    accountNumber: '주문 확인 후 문자·이메일로 전용 입금 계좌를 안내해 드립니다.',
    accountHolder: '유한회사 하이래빗'
  }
};

window.HIRABBIT_PRODUCTS = [
  {
    id: 'hr-drv-001',
    sku: 'HR-DRV-001',
    vol: 'Vol.01',
    releaseDate: '2026.12 발매',
    category: 'driving',
    categoryLabel: '드라이빙 음악 USB',
    badges: [
      { text: 'BEST · 50곡', tone: 'gold' },
      { text: '무료배송', tone: 'green' },
      { text: 'USB-A·C 듀얼 일체형', tone: 'navy' }
    ],
    title: '알고리듬 드라이빙 음악 USB Vol.01 (50곡)',
    shortTitle: '드라이빙 음악 USB Vol.01 (50곡)',
    subtitle: '50곡 3시간 동안 끊김 없이 연속 재생 · 반복 재생 가능! 광고·인터넷·요금 없이 차에 꽂고 바로 들으세요.',
    trackCount: 50,
    price: 28900,
    origPrice: 39000,
    shipping: '무료배송 · 당일/익일 출고',
    thumb: 'assets/usb_engraved_thumb.jpg',
    detailImages: [
      {
        src: 'assets/usb_drive_detail1.jpg',
        alt: '알고리듬 드라이빙 음악 USB Vol.01 핵심 혜택 및 구성 안내'
      },
      {
        src: 'assets/usb_drive_detail2.jpg',
        alt: '알고리듬 드라이빙 음악 USB Vol.01 50곡 전체 트랙리스트 및 필독 안내'
      }
    ],
    naverProductUrl: 'https://smartstore.naver.com/highrabbit/products/13952320297',
    youtubeChannelUrl: 'https://www.youtube.com/@Algorhythm_Music3',
    youtubeChannelLabel: '유튜브 [알고리듬] 채널에서 전체 감상',
    bullets: [
      { strong: '3시간 논스톱 재생', text: '50곡 3시간 동안 끊김 없이 연속 재생 · 무한 반복 재생 가능 (광고·인터넷·요금 X)' },
      { strong: '1단계 간편 폴더', text: '신나는 드라이브 트로트 31곡 + 감성 발라드 19곡 (총 50곡)' },
      { strong: '방송급 마스터링', text: '전곡 -14 LUFS 볼륨 평준화 · MP3 320kbps 고음질' },
      { strong: '차량 화면 표시', text: 'ID3 곡 제목 · 하이래빗 정식 앨범 커버 내장' },
      { strong: '전 차종 100% 호환', text: 'FAT32 포맷 · KC인증 정품 16GB USB-A·C 듀얼 메탈 일체형 (별도 젠더 불필요)' },
      { strong: '안심 1:1 A/S', text: '차량 인식 오류 시 1:1 점검 후 새 제품 무료 교환' }
    ],
    folders: [
      { name: '01_신나는 드라이브 트로트', count: '31곡', desc: '고속도로·장거리 운전 중 졸음을 확 깨워주는 경쾌한 창작 트로트' },
      { name: '02_감성 드라이브 발라드', count: '19곡', desc: '퇴근길·야간 드라이브에 어울리는 서정적인 창작 발라드' }
    ],
    previews: [
      {
        title: '013. 고민은 휴게소에 두고 가세요',
        tag: '01_신나는 드라이브 트로트 · 수록곡',
        src: 'assets/previews/drive_preview_01.mp3?v=2'
      },
      {
        title: '008. 낭만가득 여수',
        tag: '01_신나는 드라이브 트로트 · 수록곡',
        src: 'assets/previews/drive_preview_02.mp3?v=2'
      },
      {
        title: '022. 가을 타지 말고 썸 타',
        tag: '01_신나는 드라이브 트로트 · 수록곡',
        src: 'assets/previews/drive_preview_03.mp3?v=2'
      },
      {
        title: '001. 차마 하지 못한 말, 사랑했다',
        tag: '02_감성 발라드 · 수록곡',
        src: 'assets/previews/drive_preview_04.mp3?v=2'
      },
      {
        title: '017. 겨울밤의 막차',
        tag: '02_감성 발라드 · 수록곡',
        src: 'assets/previews/drive_preview_05.mp3?v=2'
      }
    ]
  },
  {
    id: 'hr-caf-001',
    sku: 'HR-CAF-001',
    vol: 'Vol.01',
    releaseDate: '2026.12 발매',
    category: 'cafe',
    categoryLabel: '카페·매장 음악 USB',
    badges: [
      { text: '대용량 · 237곡', tone: 'gold' },
      { text: '저작권 안심', tone: 'green' },
      { text: '매장·드라이브 겸용', tone: 'navy' }
    ],
    title: '알고리듬 카페·매장 BGM 음악 USB Vol.01 (237곡)',
    shortTitle: '카페·매장 BGM USB Vol.01 (237곡)',
    subtitle: '유튜브 [알고리듬 카페]의 237곡을 저작권 걱정 없이 매장·차량에서 논스톱 재생',
    trackCount: 237,
    price: 0,
    priceLabel: '별도 문의 / 예약',
    origPrice: 0,
    shipping: '무료배송 · 맞춤 상담 지원',
    thumb: 'assets/algorhythm_cafe.png',
    detailImages: [],
    naverProductUrl: 'https://smartstore.naver.com/highrabbit/products/13952320297',
    youtubeChannelUrl: 'https://www.youtube.com/channel/UCZXLtN4TpRFKhObOzaxytZw',
    youtubeChannelLabel: '유튜브 [알고리듬 카페] 채널에서 전체 감상',
    bullets: [
      { strong: '초대용량 237곡', text: '01_경쾌한 모닝·라운지(77곡) + 02_잔잔한 힐링·카페(160곡)' },
      { strong: '매장 저작권 안심', text: '100% 하이래빗 자체 제작 음원으로 카페·음식점·라운지 안심 재생' },
      { strong: '방송급 마스터링', text: '전곡 -14 LUFS 볼륨 평준화로 하루 종일 편안한 매장 사운드' },
      { strong: '전 기기 호환', text: 'FAT32 포맷 · 매장 오디오, 블루투스 스피커, 차량 USB 모두 지원' }
    ],
    folders: [
      { name: '01_경쾌한 모닝 · 라운지', count: '77곡', desc: '오전 오픈 시간과 브런치 타임에 활기를 주는 산뜻한 카페 사운드' },
      { name: '02_잔잔한 힐링 · 카페', count: '160곡', desc: '오후·저녁 대화와 휴식에 자연스럽게 녹아드는 감성 연주곡' }
    ],
    previews: [
      {
        title: '003. Refreshing Afternoon Full of Mango Scent',
        tag: '01_경쾌한 모닝·라운지 · 수록곡',
        src: 'assets/previews/cafe_preview_01.mp3?v=2'
      },
      {
        title: '001. Focus in the Quiet Rain',
        tag: '02_잔잔한 힐링·카페 · 수록곡',
        src: 'assets/previews/cafe_preview_02.mp3?v=2'
      }
    ]
  }
];
