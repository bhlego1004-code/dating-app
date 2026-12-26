# 두근두근 스와이프 배포용

클로드 계정이 없는 사람도 플레이할 수 있는 버전입니다. AI 비용은 **운영자(키 주인)**가 냅니다.

## 1. 내 컴퓨터에서 먼저 실행
1. Node.js 18 이상을 설치합니다.
2. https://console.anthropic.com 에서 API 키를 만듭니다. (유료, 사용 한도를 꼭 설정하세요)
3. 이 폴더에서 실행합니다.
   - Mac/Linux: `ANTHROPIC_API_KEY=내키 node server.js`
   - Windows PowerShell: `$env:ANTHROPIC_API_KEY="내키"; node server.js`
4. 브라우저에서 http://localhost:3000 을 엽니다.

## 2. 다른 사람도 쓰게 하기
Node 서버를 올릴 수 있는 호스팅(Render, Railway, Fly.io 등)에 이 폴더를 올립니다.
- 시작 명령: `node server.js`
- 환경변수: `ANTHROPIC_API_KEY` (코드나 파일에 키를 적지 마세요), `TRUST_PROXY=1`
- HTTPS 주소가 나오면 휴대폰에서 열고 **홈 화면에 추가**하면 앱처럼 설치됩니다.

## 조절할 수 있는 값 (환경변수)
| 이름 | 기본값 | 뜻 |
|---|---|---|
| MODEL | claude-haiku-5-5 | 대화 품질을 높이려면 claude-sonnet-5-6 (더 비쌈) |
| PER_MIN / PER_DAY | 20 / 300 | 접속 주소 하나당 호출 제한 |
| TOTAL_DAY | 3000 | 서비스 전체 하루 호출 제한 |

## 공개 전에 꼭 할 것
- 지금은 로그인과 본인 인증이 없습니다. 나이 확인은 직접 입력뿐입니다.
- 플레이어의 글과 사진이 AI 회사로 전송된다는 개인정보 안내가 필요합니다.
- 사용 제한이 있어도 남이 서버를 악용할 수 있으니 처음에는 지인끼리만 테스트하세요.
- 대화 기록과 인연은 각자의 브라우저에만 저장됩니다.
