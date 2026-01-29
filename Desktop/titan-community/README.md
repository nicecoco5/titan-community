# Google Antigravity Web Service Project

이 프로젝트는 **Google Antigravity AI IDE**를 활용하여 구축된 **Monorepo(모노레포)** 기반의 웹 서비스입니다.
Frontend(React)와 Backend(Node.js/Express)가 하나의 저장소에서 관리되며, AI 에이전트를 통한 유기적인 통합 개발을 목표로 합니다.

## 📂 프로젝트 구조 (Directory Structure)

Backend와 Frontend가 분리되어 있으나, 루트에서 통합 관리됩니다.

```text
my-web-service/
├── backend/                # Backend Service
│   ├── src/                # 서버 소스 코드
│   ├── .env                # DB 접속 정보 및 포트 설정 (Port: 4000)
│   └── package.json        # 백엔드 종속성
├── frontend/               # Frontend Client
│   ├── src/                # React 컴포넌트 및 페이지
│   ├── vite.config.js      # Proxy 설정 포함
│   └── package.json        # 프론트엔드 종속성
├── package.json            # 루트 스크립트 (Concurrently 실행)
└── README.md               # 프로젝트 문서