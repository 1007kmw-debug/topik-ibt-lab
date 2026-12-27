<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# MARU 개발 지침 · Codex / Antigravity

## 작업 환경
- Next.js 16 App Router와 TypeScript, Tailwind CSS v4를 사용한다.
- Cloudflare Workers에 `@opennextjs/cloudflare`로 배포한다.
- Windows PowerShell에서는 `npm.cmd`와 `npx.cmd`를 사용한다.
- 검증 스크립트는 Node.js 22.24 이상에서 실행한다. `fnm` 사용 시 버전을 먼저 확인한다.
- 작업 전에 `git status --short --branch`로 사용자 변경을 확인하고 보존한다.
- Next.js 코드를 수정하기 전에 위의 로컬 가이드와 관련 API 문서를 읽는다.

## 반드시 지킬 사항
- Cloudflare 1101 오류 방지를 위해 `next.config.ts`의 `cacheComponents: false`를 유지한다.
- `.env.local`, API 키, 웹훅 URL과 토큰을 절대 커밋하거나 로그에 출력하지 않는다.
- `GEMINI_API_KEY`와 `WAITLIST_WEBHOOK_URL`은 서버 환경 변수로만 사용한다.
- 사용자 이메일, 답안, 원본 녹음은 로그와 테스트 픽스처에 남기지 않는다.
- 승인 없이 응답 JSON 키, 타입, 배점, 오류 형식 등 클라이언트 계약을 변경하지 않는다.
- UI 수정은 요청 범위를 따른다. 백엔드 작업 중 화면과 디자인을 임의로 바꾸지 않는다.

## Warm Editorial Paper
- 배경은 `#F5F3EE`, 카드 표면은 `#FFFFFF`, 경계선은 `#E4E2DC`를 사용한다.
- 기본 글자는 `#141413`, 보조 글자는 `#575550`을 사용한다.
- 제목과 강조에는 Syne과 Instrument Serif, 본문에는 Inter와 Noto Sans KR을 사용한다.
- 기존 폰트 변수와 타이포그래피 위계를 유지하고 모바일 줄바꿈을 점검한다.

## 채점과 번역
- 공식 NIIED 루브릭을 바탕으로 연습 점수를 산출한다. 실제 공식 성적과 구분한다.
- Q53은 과제 수행 7점, 글의 구성 7점, 언어 사용 16점으로 총 30점이다.
- Speaking은 발음 65점, 유창성 65점, 내용 및 문법 70점으로 총 200점이다.
- Task 6은 준비 70초, 발화 80초다. 오디오 크기와 형식을 모델 호출 전에 검사한다.
- 문제 원본은 `data/mockQuestion.ts`, `data/mockSpeaking.ts`에 둔다.
- 기존 Set 1 ID와 기본값을 지원하고 문제별 캐시 키에 정규화한 ID를 포함한다.
- 채점 프롬프트에는 선택한 문제만 넣고 샘플과 데모 답변은 제외한다.
- Q53은 제출문에서 조사기관, 연도, 비율, 두 원인과 전망의 근거를 확인한다.
- 분량은 앞뒤 공백을 제거한 뒤 내부 공백을 포함한다. 200~300자는 감점하지 않는다.
- 영어 기준으로 한 번 채점하고 비영어 요청은 2단계에서 설명만 번역한다.
- `lib/grading.ts`의 `temperature: 0`을 유지한다. 점수와 원문은 번역하지 않는다.
- 한글과 수치를 마스킹하고 누락이나 번역 실패는 한 번만 재시도한다.
- 불완전한 번역은 성공으로 캐시하지 않는다.

## 운영과 검증
- 대기자 등록은 IP당 10분에 10회다. 메모리 한도는 Worker 인스턴스별로 적용된다.
- 검색 대상은 홈과 `/practice`다. `/api/`는 크롤링에서 제외한다.
- 마이크 권한은 같은 출처에만 허용한다. 응답 보안 헤더를 유지한다.
- 변경 후 `npm.cmd run verify`로 실제 API 핸들러를 오프라인에서 검증한다.
- 새 세트나 채점 정책 변경 시 정상 사례와 경계값을 검증 스크립트에 추가한다.
- 커밋 전에 `npx.cmd tsc --noEmit`, `npm.cmd run lint`, `npm.cmd run build`를 실행한다.
- `git diff --check`와 `git status`로 변경 범위를 확인하고 의도한 파일만 스테이징한다.
- 푸시와 배포는 사용자 요청 범위에서 수행하고 원격 반영 결과를 확인한다.
