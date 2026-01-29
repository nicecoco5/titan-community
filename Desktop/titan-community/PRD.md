[PRD] 타이탄 커뮤니티 (TITAN Community) 제품 요구사항 정의서
1. 프로젝트 개요
제품명: TITAN Community (타이탄 커뮤니티)
목표: 비즈니스 리더와 전문가를 위한 프리미엄 인사이트 공유 플랫폼 구축. AI 기반 요약 기능을 통해 정보 습득 시간을 단축하고, 미니멀하고 고급스러운 UI로 사용자 경험을 극대화함.
핵심 가치: 전문성(Expertise), 속도(Speed via AI), 미니멀리즘(Minimalism).
타겟 유저: 금융 전문가, 기업 임원, 스타트업 창업자 등 고관여 비즈니스 종사자.

2. 기술 스택 (제안)
기존 MVP의 코드를 유지하면서 백엔드를 붙이기 가장 적합한 스택입니다.
Frontend: React v19, Vite, Tailwind CSS, Lucide React (기존 코드 유지)
Backend: Node.js, Express (REST API 구축)
Database: PostgreSQL (Supabase 활용 권장)
ORM: Prisma (DB 스키마 관리 및 쿼리)
AI: Google Gemini API (gemini-3-flash-preview 모델)

3. 정보 구조 (IA) 및 사이트맵
홈 (Landing): 서비스 가치 제안, 주요 지표, CTA.
커뮤니티 (Board): 인사이트 리스트(검색/필터 포함).
상세 페이지 (Post Detail): 게시글 본문, AI 요약, 댓글, 좋아요.
글쓰기 (Write): 카테고리 선택, 제목/본문 작성 (회원 전용).
서비스 소개 (Services): 구독 플랜(Standard, Pro, Enterprise) 소개.
회사 소개 (About): 팀 미션, 통계.
인증 (Auth): 로그인, 회원가입, 비밀번호 찾기.

4. 상세 기능 요구사항 (Functional Requirements)
4.1. 인증 시스템 (Authentication)
회원가입: 이름, 이메일, 비밀번호 입력을 통한 계정 생성. (이메일 중복 체크 필수)
로그인: 이메일/비밀번호 인증 (JWT Access/Refresh Token 발급 방식 권장).
소셜 로그인 (Optional): Google, Kakao 로그인 (MVP 코드 내 UI 존재).
권한 관리:
비로그인: 게시글 열람 가능, 댓글 작성/좋아요/글쓰기 불가.
로그인 회원: 모든 기능 이용 가능.
4.2. 커뮤니티 (Board & Post)
게시글 목록:
최신순 정렬.
카테고리 뱃지 표시 (인사이트, 보고서, 전략).
작성자, 날짜, 좋아요 수, 댓글 수 표시.
검색 기능 (제목 + 내용).
게시글 상세:
본문 렌더링 (줄바꿈 및 기본 포맷팅).
AI 요약 버튼: 클릭 시 백엔드(혹은 클라이언트)에서 Gemini API를 호출하여 3줄 요약 생성 및 표시.
게시글 작성:
카테고리 선택 (Dropdown).
제목 및 본문 입력.
DB 저장 시 작성자 ID 자동 매핑.
상호작용:
좋아요: 토글 방식 (이미 누른 경우 취소).
댓글: 댓글 작성, 삭제 (본인 댓글만).
4.3. AI 인텔리전스 (AI Features)
기능 정의: 게시글 본문을 분석하여 핵심 내용을 3개의 불렛 포인트로 요약.
모델: Google Gemini 1.5 Flash (속도와 비용 효율성 고려).
프로세스:
사용자가 'AI 요약 생성하기' 버튼 클릭.
프롬프트: "다음 비즈니스 게시물을 전문적인 어조로 3개의 불렛 포인트로 요약해줘: {본문내용}" 전송.
결과값을 UI 하단 'AI 인사이트 요약' 섹션에 출력.
(고도화 시) 요약 내용을 DB에 캐싱하여 중복 호출 방지 고려.
4.4. 서비스 및 기타 페이지
랜딩 페이지: 스크롤 애니메이션 및 반응형 레이아웃 유지.
서비스 페이지: 플랜 카드 UI 구현 (실제 결제 연동은 추후 단계로 보류).
UI/UX:
Glassmorphism Nav: 스크롤 시 상단 네비게이션 블러 처리.
Micro-interactions: 버튼 호버 효과, 로딩 인디케이터.

5. 데이터베이스 스키마 설계 (Prisma 6기준)
백엔드 구축을 위해 필요한 핵심 테이블 구조입니다.
코드 스니펫
// schema.prisma 예시  model User { id        Int       @id @default(autoincrement()) email     String    @unique password  String    // 해싱된 비밀번호 name      String createdAt DateTime  @default(now()) posts     Post[] comments  Comment[] likes     Like[] }  model Post { id        Int       @id @default(autoincrement()) title     String content   String    @db.Text category  String    // '인사이트', '보고서', '전략' createdAt DateTime  @default(now()) authorId  Int author    User      @relation(fields: [authorId], references: [id]) comments  Comment[] likes     Like[] aiSummary String?   // AI 요약 캐싱용 (선택사항) }  model Comment { id        Int      @id @default(autoincrement()) content   String createdAt DateTime @default(now()) postId    Int post      Post     @relation(fields: [postId], references: [id]) authorId  Int author    User     @relation(fields: [authorId], references: [id]) }  model Like { id        Int      @id @default(autoincrement()) postId    Int userId    Int post      Post     @relation(fields: [postId], references: [id]) user      User     @relation(fields: [userId], references: [id])  @@unique([postId, userId]) // 한 유저가 한 게시글에 중복 좋아요 불가 }

6. API 명세서 (간략)
MethodEndpoint설명인증 필요AUTHPOST/api/auth/signup회원가입XPOST/api/auth/login로그인 (Token 발급)XPOSTSGET/api/posts게시글 목록 조회 (검색/필터)XGET/api/posts/:id게시글 상세 조회XPOST/api/posts게시글 작성OPUT/api/posts/:id/like좋아요 토글OCOMMENTSPOST/api/comments댓글 작성OAIPOST/api/ai/summarizeAI 요약 요청 (API Key 보호를 위해 서버 경유 권장)O

7. 디자인 시스템 (Style Guide)
첨부된 코드(index.html, index.css)의 스타일을 준수합니다.
Font: Inter (Google Fonts)
Colors:
Primary: Black (#000000)
Background: White (#ffffff), Slate-50 (#f8fafc)
Text: Slate-500 ~ Slate-900
Accent: Amber-700 (New 뱃지 등), Red-500 (좋아요)
Components: Rounded-full Buttons, Glass Effect Navbar, Minimal Cards.
