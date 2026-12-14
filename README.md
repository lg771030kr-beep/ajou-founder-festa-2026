# 2026 아주 창업인 페스타 · 온라인 전시

> **이 전시는 START 홈페이지로 옮겼어요: https://homepage.stud-start.workers.dev/festa/**
> 예전 주소(https://ajou-founder-festa-2026.vercel.app)로 들어오면 `vercel.json` 설정으로 새 주소로 넘어가요. 부스 주소(`#booth-06` 등)도 그대로 이어져요.
> GitHub Pages 사본(github.io)은 서버에서 넘길 수 없어서, 각 HTML 맨 위의 짧은 스크립트가 새 주소로 넘겨요.
> 앞으로 전시장은 이 저장소가 아니라 START 홈페이지 저장소의 `festa/` 폴더에서 고쳐요. 이 저장소의 파일은 옮기기 전 마지막 모습(8c201cf)이에요.

AJOU START가 준비한 2026 아주 창업인 페스타의 온라인 전시입니다. 스크롤 없이 한 화면씩 보는 구성이에요.

- **로비**에서 `전시장 입장`을 누르면 문이 열리면서 전시장으로 들어가요.
- 전시장에서는 좌우로 넘기며 19개 부스를 둘러봐요.
- **포스터**를 누르면 크게 볼 수 있어요 (두 손가락 확대, 두 번 탭, 좌우로 넘기기).
- **모니터**를 누르면 팀의 MVP QR이 떠요.
- **엽서**를 누르면 앞·뒷면을 뒤집어 보고 크게 볼 수 있어요.

- `전시장 입장` 아래 버튼으로 **31개 언어** 중 하나를 고를 수 있어요(영어 이름 알파벳순). 처음 들어오면 휴대폰 언어를 따라가고, 고른 언어는 그 기기에 기억돼요.

주소: https://ajou-founder-festa-2026.vercel.app · 바로가기: `…/#hall` (전시장), `…/#booth-06` (특정 부스, 01–19)

## 언어

- 화면 문구: `js/i18n.js` (언어 목록과 언어별 문구). 빠진 문구는 English → 한국어 순으로 대신 나와요.
- 팀 소개 한 줄(배너): `js/taglines.js`. 디자인의 "피드 5 · 다국어" 게시물에서 18개 언어를 가져왔고, 나머지 언어는 English로 보여줘요.
- 포스터·엽서 속 글자: 이미지에서 한국어 글자와 위치를 읽어(`assets/i18n/blocks.json`), 언어별 번역(`assets/i18n/<언어코드>.json`)을 같은 자리에 덮어 보여줘요. 확대 보기와 엽서 창의 `원문 보기` 버튼으로 원본을 볼 수 있어요.
- 15–18번 부스(이거노!!! 캘린더, 딸깍 공모전, SNS 워커, 클럽하우스)는 제목·본문 위주로 옮겼고, 휴대폰 화면 속 작은 글자는 원문 그대로예요. 블록 끝에 `r`을 적으면 오른쪽 정렬 글자예요.
- 번역은 기계 번역이라 원어민 확인을 권해요.

## MVP QR

부스에 붙인 MVP QR 이미지는 `assets/qr/`에 있고, 주소와 함께 `booth-qr/qr_manifest.json`에서 가져왔어요. 모니터를 누르면 이 이미지가 그대로 떠요(04·05·07·08·09·10·14번). 나머지 팀은 주소로 QR을 만들어요. 좌석 메이트(03)는 부스 QR 주소가 더 이상 열리지 않아 새 MVP 주소(seatmate.site.aiapp.help)로 바꿨어요.
경험스택(06)은 **랜딩페이지**(exstack.kocolabs.kr)를 보여 줘요. 예전 예시 페이지 주소는 닫혀서 뺐어요.
PROJECT READER(02)는 **랜딩페이지**(projectreader.kr)를 보여 줘요.
이거노!!! 캘린더(15)는 **랜딩페이지**(igeonocal.kocolabs.kr)와 이 사이트 안의 체험판(`igeono/demo.html`)을 탭으로 보여 줘요. 엽서 자리에는 A4 팜플렛 두 쪽이 들어가요(`card: [210, 297]`).
딸깍 공모전(16, 예전 이름 공모전 워커)은 **랜딩페이지**(dkcontest.kocolabs.kr)와 이 사이트 안의 화면 소개(`contestworker/demo.html`)를 탭으로 보여 줘요. 포스터와 팜플렛은 바뀐 이름으로 다시 만든 디자인이에요. 번역 글자에서는 이름을 `Ddalkkak Contest`로 적어요. 엽서 자리에는 가로 팜플렛 두 쪽이 들어가요(`card: [16, 9]`).
SNS 워커(17)는 `snsworker/` 폴더에 랜딩페이지(`index.html`)와 화면 소개(`demo.html`)를 두고 탭으로 보여 줘요. 엽서 자리에는 A4 팜플렛 두 쪽이 들어가요.
클럽하우스(18)는 `clubhouse/` 폴더에 랜딩페이지(`index.html`)와 예시 버전(`demo.html`)을 두고 탭으로 보여 줘요. 엽서 자리에는 가로 팜플렛 두 쪽이 들어가요(`card: [160, 90]`). 가로 엽서는 책상 위에서 위아래로 조금 어긋나게 겹쳐 놓여요.
리틀디투어(01)는 **웹사이트**(littledetour.imweb.me)를 보여 줘요. 구해방(사이트)은 엽서에 인쇄된 QR 주소를 쓰고, 샵코(11)는 새 MVP 주소(Netlify)로 만든 QR을 보여 줘요.
Suppy(19, 이상준)는 나중에 더해진 부스예요. 포스터와 MVP(suppy-five.vercel.app)만 있고 엽서가 없어서 `cards: false`로 두었어요(책상에 모니터만 놓여요). 받은 포스터(960px)는 A1 비율에 맞게 위아래를 조금 자르고 MetalFX로 키웠고, 번역 글자는 제목·추가하기 표시·아래 설명만 덮어요(약병 라벨은 원문 그대로).
일단(12)은 링크 대신 **제품 사진**(상자, 스틱)을 보여 줘요. 모니터를 누르면 사진 보기 화면이 열려요. 받은 사진이 작아서 맥에 들어 있는 MetalFX로 2~3배 키웠어요.

## MVP 링크 추가하기

`js/data.js`에서 해당 팀의 `link`를 바꾸면 QR이 자동으로 만들어져요.

```js
link: { url: 'https://example.com', qr: 'assets/qr/팀.png' }   // qr은 선택, 없으면 주소로 QR을 만들어요
```

인스타그램은 `kind: 'instagram'`, 브랜드 웹사이트·쇼핑몰은 `kind: 'site'`를 함께 적어요(안내 문구와 버튼이 "인스타그램 열기", "웹사이트 열기"로 바뀌어요). 링크가 없으면 `link: null`로 두면 "링크 준비 중" 화면이 떠요. 링크 없이 제품 사진을 보여 주려면 `photos: [{ src: 'ildan-box', alt: '…' }]`처럼 적고 `assets/photos/ildan-box.jpg`, `ildan-box-sm.jpg`를 넣어요.

링크가 여러 개면 `link` 대신 `links`를 써요. QR 창 위에 탭이 생기고, 탭마다 QR·주소·버튼이 바뀌어요.

```js
links: [
  { label: 'landingV2', url: 'https://…/landing/' },
  { label: 'examplePage', url: 'https://…/example/' }
]
```

`label`은 `js/i18n.js`의 문구 이름이라 탭 이름이 31개 언어로 나와요. 새 탭 이름이 필요하면 i18n.js에 문구를 더해 주세요.

## 구조

```
index.html        페이지
css/style.css     스타일
js/data.js        행사·팀 정보 (여기만 고치면 돼요)
js/i18n.js        언어 목록과 화면 문구 번역
js/taglines.js    팀 소개 한 줄의 언어별 번역
js/app.js         화면 전환(문 열림), 부스 렌더링, 확대 보기, QR, 엽서 뒤집기
assets/posters/   A1 포스터 (원본 크기 / -sm 부스용 / -xs 로비용)
assets/cards/     엽서 앞·뒷면 (원본 크기 / -sm 썸네일)
assets/photos/    링크 대신 보여 주는 제품 사진 (원본 크기 / -sm)
assets/img/       배너 하늘, 페스타 포스터
igeono/           15번 이거노!!! 캘린더 랜딩페이지·체험판
contestworker/    16번 딸깍 공모전 화면 소개(예전 랜딩페이지 포함)
snsworker/        17번 SNS 워커 랜딩페이지·화면 소개
clubhouse/        18번 클럽하우스 랜딩페이지·예시 버전
```

## 배포

빌드 과정 없는 정적 사이트라 파일을 그대로 올려요.

- **Vercel**: https://ajou-founder-festa-2026.vercel.app — GitHub 저장소와 연결돼 있어서 `main`에 push하면 자동으로 다시 배포돼요.
- **GitHub Pages**: `main` 브랜치 루트에서 바로 서비스돼요.
