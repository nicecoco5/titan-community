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
