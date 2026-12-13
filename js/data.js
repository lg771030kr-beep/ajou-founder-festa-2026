/*
  2026 아주 창업인 페스타 · 온라인 전시 데이터
  ------------------------------------------------------------
  부스 순서(no)는 페스타 피드의 참여 팀 목록 순서를 따릅니다.
  sky   : 부스 배너 배경 (day = 낮 하늘, night = 밤하늘)
  link  : 모니터를 눌렀을 때 QR로 보여줄 주소.
          아직 MVP 주소가 없는 팀은 null 로 두면 "준비 중" 화면이 뜹니다.
          주소가 생기면 { url: 'https://…' } 만 넣으면 QR이 자동으로 만들어져요.
          kind  : 'mvp'(기본), 'site'(웹사이트·쇼핑몰) 또는 'instagram'
          note  : 안내 문구에 덧붙일 말 (선택). js/i18n.js 의 문구 이름을 적어요. 예: 'pcNote'
          qr    : 부스에 붙인 QR 이미지 (선택, assets/qr/). 없으면 url로 QR을 만들어 보여줘요.
  links : 링크가 여러 개일 때 link 대신 씁니다. QR 창 위에 탭으로 나와요.
          [{ label: 'landingV2', url: 'https://…' }, { label: 'examplePage', url: 'https://…' }]
          label 은 js/i18n.js 의 문구 이름이에요 (탭에 그 언어로 나와요).
  QR 이미지와 주소 출처: booth-qr/qr_manifest.json (2026 아주 창업인 페스타 부스 MVP QR)
  card  : 엽서 비율. 기본 100×148mm, 일부 팀은 100×150mm
  cards : 엽서가 없으면 false (책상에 모니터만 놓여요)
  photos: 링크가 없는 팀의 제품 사진 (선택). 모니터를 누르면 사진을 크게 보여 줘요.
          [{ src: 'ildan-box', alt: '…' }] → assets/photos/ildan-box.jpg 와 -sm.jpg
*/
window.FESTA = {
  event: {
    title: '2026 아주 창업인 페스타',
    titleEn: '2026 Ajou Founder Festa',
    date: '11.30(월) – 12.1(화)',
    dateEn: 'Mon, Nov 30 – Tue, Dec 1',
    venue: '다산관 1층 로비 및 지하 1층',
    venueEn: 'Dasan Hall, 1F Lobby & B1',
    host: 'AJOU START',
    hostKo: '아주대학교 경영대학 창업 실전 소학회',
    instagram: 'https://www.instagram.com/ajou_start'
  },
  teams: [
    {
      no: '01', slug: 'littledetour', name: '리틀디투어', sub: '', owner: '김민정', sky: 'day',
      tagline: '예상치 못한 즐거움을 전하는 디자인 & 잡화 스튜디오',
      posterAlt: 'Little Detour 포스터: 로고와 폰케이스 제품 사진',
      link: { url: 'https://littledetour.imweb.me/', kind: 'site' }
    },
    {
      no: '02', slug: 'projectreader', name: 'PROJECT READER', sub: '프로젝트 리더', owner: '김태헌', sky: 'night',
      tagline: 'AI 증빙서류 검토 서비스 : 지원사업 담당자들의 업무 비효율 해소',
      posterAlt: 'PROJECT READER 포스터: 증빙은 한곳에. 검토는 한눈에.',
      link: { url: 'https://projectreader.kr/', kind: 'site' }
    },
    {
      no: '03', slug: 'seatmate', name: '좌석 메이트', sub: '', owner: '신승훈', sky: 'night',
      tagline: '관람객 간 자율적인 좌석 교환을 지원하는 좌석 매칭 플랫폼',
      posterAlt: '좌석 메이트 포스터: 관람객 좌석 교환 플랫폼 소개',
      link: { url: 'https://seatmate.site.aiapp.help/' }
    },
    {
      no: '04', slug: 'sorieum', name: '소리이음', sub: '', owner: '신영초', sky: 'night',
      tagline: '시니어의 목소리로 세상과 이어지다',
      posterAlt: '소리이음 포스터: 대화하는 두 어르신과 새싹 캐릭터',
      link: { url: 'https://radi-beta-production.up.railway.app/signin?next=%2F%23%2Fradi', qr: 'assets/qr/sorieum.png' }, card: [100, 150]
    },
    {
      no: '05', slug: 'proteinfact', name: 'ProteinFact', sub: '프로틴팩트', owner: '유도희', sky: 'day',
      tagline: '성분표를 몰라도, 나에게 맞는 단백질을 고르는 서비스',
      posterAlt: 'ProteinFact 포스터: 수많은 단백질 제품 중 나에게 맞는 것만 골라 드려요',
      link: { url: 'https://proteinfact.vercel.app', qr: 'assets/qr/proteinfact.png' }
    },
    {
      no: '06', slug: 'exstack', name: '경험스택', sub: '', owner: '이건호', sky: 'day',
      tagline: '취업을 위한 파일첨부 AI대화로 끝내는 경험정리',
      posterAlt: '경험스택 포스터: 취준생의 네 컷 사진과 흩어진 경험, 이제 하나씩 쌓아 저장해요',
      // 랜딩페이지(exstack.kocolabs.kr). 예전 예시 페이지 주소(experiencestack.kocolabs.kr)는 닫혀서 뺐어요
      link: { url: 'https://exstack.kocolabs.kr/', kind: 'site' }
    },
    {
      no: '07', slug: 'lumi', name: 'Lumi', sub: '루미', owner: '이상준', sky: 'night',
      tagline: '놓치고 있던 혜택을 찾아 주는 체리피킹 서비스',
      posterAlt: 'Lumi 포스터: 같은 소비, 다른 결과. 최대 5.5배의 차이.',
      link: { url: 'https://lumi-beta-dusky.vercel.app', qr: 'assets/qr/lumi.png' }, card: [100, 150]
    },
    {
      no: '08', slug: 'aubeanous', name: 'Aube à Nous', sub: '오브 아 누', owner: '이서연', sky: 'day',
      tagline: '모바일 청첩장 : 입력만 하면 완성되는 우리만의 초대장',
      posterAlt: 'Aube à Nous 모바일 청첩장 포스터',
      link: { url: 'https://aubeanousforajou.netlify.app', qr: 'assets/qr/aubeanous.png' }
    },
    {
      no: '09', slug: 'poiema', name: 'POIEMA', sub: '포이에마', owner: '이유건', sky: 'night',
      tagline: '사진 한 장으로 받는 점수와 3문장 가이드',
      posterAlt: 'POIEMA 포스터: 내 구도는 몇 점일까? 사진 구도 점수 85점 예시 화면',
      link: { url: 'https://m.site.naver.com/2m0Z7', qr: 'assets/qr/poiema.png' }
    },
    {
      no: '10', slug: 'mureumgil', name: '물음길', sub: '', owner: '이태진', sky: 'night',
      tagline: 'AI 역사 지도 학습 서비스 : 역사를 공부하는 학생들의 자료 탐색 불편 해소',
      posterAlt: '물음길 AI 역사 지도 학습 서비스 포스터',
      link: { url: 'https://www.mapandanswer.com', note: 'pcNote', qr: 'assets/qr/mureumgil.png' }
    },
    {
      no: '11', slug: 'shopinkorea', name: '샵코', sub: 'SHOP IN KOREA', owner: '임지호', sky: 'night',
      tagline: '외국인 학생의 쇼핑 장벽 해소 : 본인인증 부담을 줄인 한국 온라인 쇼핑 플랫폼',
      posterAlt: '샵코 포스터: 외국인등록증 없이도, 한국 쇼핑을 내 손으로.',
      link: { url: 'https://delightful-biscochitos-7a5d10.netlify.app/' }
    },
    {
      no: '12', slug: 'ildan', name: '일단', sub: 'ILDAN', owner: '장민서', sky: 'day',
      tagline: '얼음골 사과로 만든 스포츠 에너지젤',
      posterAlt: '1LDAN 포스터: 사과는 넣고, 향료는 빼고. 일단, 뛰어.',
      link: null,
      // 링크 대신 모니터를 누르면 제품 사진을 보여 줘요
      photos: [
        { src: 'ildan-box', alt: '1LDAN 일단 허슬 에너지젤 상자. 일단 - 뛰어' },
        { src: 'ildan-stick', alt: '1LDAN 일단 허슬 에너지젤 스틱. Korean Apples 40g (100 kcal)' }
      ]
    },
    {
      no: '13', slug: 'guhaebang', name: '구해방', sub: '', owner: '진서은', sky: 'day',
      tagline: '서로를 알아야, 안심할 수 있으니까.',
      posterAlt: '구해방 포스터: 이럴 줄 알았으면, 계약 안 했지.',
      link: { url: 'https://m.site.naver.com/2lvmX' }
    },
    {
      no: '14', slug: 'localbridge', name: 'Local Bridge', sub: '로컬 브릿지', owner: 'Team EQ Labs', sky: 'day',
      tagline: 'AI 기반 외국인 노동자 정보제공 : 노동권익 보호 플랫폼',
      posterAlt: 'Local Bridge 포스터: AI 기반 외국인 노동자 정보제공 및 노동권익 보호 플랫폼',
      link: { url: 'https://google-ajou-capstonedesign.github.io/Local_Bridge_Frontend/', qr: 'assets/qr/localbridge.png' }
    },
    {
      no: '15', slug: 'igeono', name: '이거노!!! 캘린더', sub: '', owner: '이건호', sky: 'night',
      tagline: '일정, 할 일, 루틴을 한 장에 모아 보는 일정관리 앱',
      posterAlt: '이거노!!! 캘린더 포스터: 그래서 오늘, 뭘 하면 되는데? 일정, 할 일, 루틴을 한 화면에. 지금 일정과 남은 할 일이 잠금화면에 먼저 보입니다.',
      // 랜딩페이지와 체험판은 이 사이트 안의 igeono/ 폴더에 있어요
      links: [
        { label: 'landingPage', url: 'https://igeonocal.kocolabs.kr/', kind: 'site' },
        { label: 'examplePage', url: 'https://ajou-founder-festa-2026.vercel.app/igeono/demo.html' }
      ],
      card: [210, 297]
    },
    {
      no: '16', slug: 'contestworker', name: '딸깍 공모전', sub: '', owner: '이건호', sky: 'day',
      tagline: '공모전을 찾고, 읽고, 쓰는 AI : 나는 비판만 하면 제안서 완성',
      posterAlt: '딸깍 공모전 포스터: 공모전도 결국 딸깍? 내가 비판만 하면 하나 뚝딱. 충청북도 빅데이터 창업 아이디어 경진대회 본선 진출.',
      // 랜딩페이지는 dkcontest.kocolabs.kr, 화면 소개는 이 사이트 안의 contestworker/ 폴더에 있어요
      links: [
        { label: 'landingPage', url: 'https://dkcontest.kocolabs.kr/', kind: 'site' },
        { label: 'examplePage', url: 'https://ajou-founder-festa-2026.vercel.app/contestworker/demo.html' }
      ],
      card: [16, 9]
    },
    {
      no: '17', slug: 'snsworker', name: 'SNS 워커', sub: '', owner: 'SNS Studio', sky: 'night',
      tagline: '발견한 기사를 나만의 콘텐츠로 바꾸는 콘텐츠 작업실',
      posterAlt: 'SNS 워커 포스터: 뭐 찾으려 보다가 인스타에 빠져나오지 못해? 유익한 콘텐츠만 있는 SNS.',
      // 랜딩페이지와 화면 소개는 이 사이트 안의 snsworker/ 폴더에 있어요
      links: [
        { label: 'landingPage', url: 'https://ajou-founder-festa-2026.vercel.app/snsworker/', kind: 'site' },
        { label: 'examplePage', url: 'https://ajou-founder-festa-2026.vercel.app/snsworker/demo.html' }
      ],
      card: [210, 297]
    },
    {
      no: '18', slug: 'clubhouse', name: '클럽하우스', sub: '', owner: '이건호', sky: 'night',
      tagline: '출석, 일정, 과제, 회비를 한곳에서 하는 동아리 운영 플랫폼',
      posterAlt: '클럽하우스 포스터: 아직도 출석 부르세요? QR 한 번이면 끝.',
      // 랜딩페이지와 예시 버전은 이 사이트 안의 clubhouse/ 폴더에 있어요
      links: [
        { label: 'landingPage', url: 'https://ajou-founder-festa-2026.vercel.app/clubhouse/', kind: 'site' },
        { label: 'examplePage', url: 'https://ajou-founder-festa-2026.vercel.app/clubhouse/demo.html' }
      ],
      // 팜플렛이 가로형(16:9)이라 엽서 비율을 가로로 적었어요
      card: [160, 90]
    },
    {
      no: '19', slug: 'suppy', name: 'Suppy', sub: '', owner: '이상준', sky: 'day',
      tagline: '먹는 영양제의 겹침·과다·약과의 충돌을 계산해 주는 서비스',
      posterAlt: 'Suppy 포스터: 그 영양제들, 같이 먹어도 돼요? 먹는 영양제를 탁자에 올리면 겹침·과다·약과의 충돌을 계산해 드려요.',
      link: { url: 'https://suppy-five.vercel.app/' },
      // 엽서가 없어서 책상에는 모니터만 놓여요
      cards: false
    }
  ]
};
