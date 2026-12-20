# 랜덤픽 — 랜덤 룰렛·사다리타기·로또 번호 생성기·제비뽑기

무료 랜덤 도구 4종을 한 페이지에 담은 정적 웹 앱입니다. 설치·회원가입·서버 전송이 없으며 모든 추첨은 브라우저의 보안 난수(crypto.getRandomValues)로 처리됩니다.

**라이브 주소:** https://pick.rttp.kr/

## 주요 기능

1. **랜덤 돌림판(룰렛)** — Canvas 기반 부드러운 감속 회전 애니메이션, 항목 자유 입력(2~24개), 프리셋(점심 메뉴·회식 메뉴·간식·벌칙·오늘 할 일), 당첨 이력 기록(localStorage)
2. **사다리타기** — 인원 수 2~12명, 참가자/결과 입력, 자동 가로선 생성, 한 명씩 또는 전체 결과 애니메이션, 결과 목록
3. **로또 6/45 번호 생성기** — 1~5게임 한 번에 생성, 고정수(포함)·제외수 설정, 번호대별 색상 공(1~10 노랑·11~20 파랑·21~30 빨강·31~40 회색·41~45 초록), 생성 기록 저장 및 복사
4. **제비뽑기 / 팀 나누기** — 참가자 목록을 N개 팀(2~10팀)으로 무작위 배정(팀 인원 차이 최대 1명) 또는 제비뽑기 순서 뽑기, 결과 복사

## 콘텐츠·SEO

- 확률·이용 가이드(`guide.html`): 룰렛 공정성과 항목 수별 확률, 사다리타기 순열, 로또 6/45 등수별 확률과 세금 기초, 팀 나누기 원리, 활용 팁과 주의사항
- FAQ 7개(화면 표시 + FAQPage JSON-LD), WebApplication JSON-LD
- `about.html`, `privacy.html`, `sitemap.xml`, `robots.txt`, `ads.txt`, `favicon.svg`, `CNAME`

## AdSense

- 메타 태그 `google-adsense-account` = `ca-pub-4256517596046842`
- `ads.txt` = `google.com, pub-4256517596046842, DIRECT, f08c47fec0942fa0`
- 로더 스크립트와 광고 슬롯은 승인 후 주석을 해제하여 활성화합니다.

## 파일 구성

- `index.html` — 4개 도구 탭 화면·기능 요약·FAQ
- `styles.css` — 공통 스타일 (모바일 반응형)
- `app.js` — 돌림판 Canvas, 사다리 Canvas 애니메이션, 로또 생성, 팀 나누기 (100% 클라이언트)
- `guide.html`, `about.html`, `privacy.html`
- `sitemap.xml`, `robots.txt`, `ads.txt`, `favicon.svg`, `CNAME`

## 라이선스

자유롭게 사용·수정할 수 있습니다.
