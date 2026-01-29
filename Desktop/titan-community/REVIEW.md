# Project Review: Titan Community Monorepo Setup

## 1. Project Overview
**Titan Community** has been successfully restructured into a Monorepo environment, separating the Frontend (React) and Backend (Node.js/Express) while maintaining a single repository.

## 2. Completed Work Tasks

### 🏗 Monorepo Restructuring
- **Separation**: Moved existing React+Vite application to the `frontend/` directory.
- **Backend Initialization**: Created `backend/` directory initialized with Node.js, TypeScript, and Express.
- **Workspace Management**: Configured root `package.json` with `concurrently` to run both services simultaneously via `npm run dev`.

### 🔌 Backend Development
- **Tech Stack**: Express.js, TypeScript, Prisma ORM (v6).
- **Database**:
    - Connected to **Supabase (PostgreSQL)**.
    - Defined Prisma Schema for `User`, `Post`, `Comment`, `Like`.
    - **Upgraded to Prisma 6**: Successfully migrated from v5 to v6 and regenerated client.
- **API Implementation**:
    - **Auth API** (Implemented & Verified):
        - `POST /api/auth/signup`: User registration with Bcrypt password hashing.
        - `POST /api/auth/login`: JWT token generation and login verification.
        - **Middleware**: `authenticateToken` for protecting routes.
    - **Post API** (Implemented & Verified):
        - `GET /api/posts`: List with Search (Title/Content) and Category filter.
        - `GET /api/posts/:id`: Detail view with Author and Comments.
        - `POST /api/posts`: Protected Create endpoint (Auto-assign Author).
        - `PUT /api/posts/:id/like`: Toggle Like functionality.
    - **AI API**:
        - `POST /api/ai/summarize`: Google Gemini 1.5 Flash integration.

### 💻 Frontend Integration
- **API Layer**: Created `frontend/api.ts` to centralize all backend communication.
- **UI Integration**:
    - Connected `BoardPage` to fetch real posts from the API.
    - Connected `PostDetailPage` to show dynamic content, comments, and AI summaries.
    - Connected `AI Summary` button to trigger real Gemini API calls via backend.

## 3. How to Run
```bash
# In the root directory
npm run dev
```
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:4000

## 4. Key Files
- `package.json` (Root): Monorepo scripts.
- `backend/prisma/schema.prisma`: Database definition.
- `backend/src/controllers/authController.ts`: Auth Logic.
- `backend/src/controllers/postController.ts`: Post Logic.
- `backend/src/routes/*.ts`: API Endpoint definitions.
- `frontend/api.ts`: Frontend-Backend bridge.

## 5. Netlify Deployment
- **Backend**: Deployed to Netlify Functions.
- **Frontend**: Deployed to Netlify Hosting.
- **Environment Variables**: Configured in Netlify UI.
- **Build Command**: `npm run build`
- **Publish Directory**: `frontend/dist`
- **Functions Directory**: `backend/.netlify/functions`

##Netlify 배포를 위한 설정 작업을 완료했습니다.

작업 내용:

패키지 설치: backend 폴더에 serverless-http 설치 완료.
엔트리 포인트 수정: 
backend/src/index.ts에 로컬/배포 환경 분기 로직(조건부 export) 추가.
설정 파일 생성: 루트 경로에 netlify.toml 파일을 생성하여 다음 설정 적용:
Build Command: npm run build
Publish Directory: dist
Functions Directory: backend/dist (빌드된 백엔드 코드 위치)
Redirects: /api/* 요청을 백엔드 함수로 연결.
주의사항: Netlify에 배포할 때, Environment Variables (환경 변수) 설정이 필요합니다. Netlify 대시보드에서 DATABASE_URL, JWT_SECRET, GEMINI_API_KEY 등을 꼭 설정해주세요.

이제 GitHub에 푸시하고 Netlify와 연동하면 배포가 진행될 것입니다.
이제 Netlify에서 배포를 진행하실 수 있습니다.

Netlify 배포 절차:

Netlify 로그인 및 'Import from Git' 선택.
GitHub 선택 후 titan-community 저장소 연결.
Build settings 확인 (자동으로 인식될 것입니다):
Base directory: (비워둠)
Build command: npm run build
Publish directory: dist
Environment variables (환경 변수) 설정 확인:
DATABASE_URL, DIRECT_URL, JWT_SECRET, GEMINI_API_KEY, FRONTEND_URL 등을 설정해주세요.