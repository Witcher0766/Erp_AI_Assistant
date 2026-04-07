# ERP AI Assistant

This is a monolithic repository for an ERP AI Assistant application.

## Structure
- \`frontend/\`: Next.js web application with Tailwind CSS, Redux Toolkit, and RTK Query.
- \`backend/\`: Node.js Express server to handle API logic, MongoDB integration, and RAG operations.
- \`ai/\`: Scripts for evaluating and managing Vector DB (ChromaDB) data ingestion.

## Setup Instructions

1. **Database:** Start MongoDB and ChromaDB using Docker.
   \`\`\`bash
   docker-compose up -d
   \`\`\`

2. **Backend:**
   \`\`\`bash
   cd backend
   npm install
   npm run dev
   \`\`\`

3. **Frontend:**
   \`\`\`bash
   cd frontend
   npm install
   npm run dev
   \`\`\`




folder structure 

erp-ai-assistant/
├── ai/
│   ├── ingest-data.ts
│   └── test-query.ts
├── backend/
│   ├── src/
│   │   └── index.ts
│   ├── .env
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
├── frontend/
│   ├── public/
│   │   ├── file.svg
│   │   ├── globe.svg
│   │   ├── next.svg
│   │   ├── vercel.svg
│   │   └── window.svg
│   ├── src/
│   │   ├── app/
│   │   │   ├── favicon.ico
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   └── store/
│   │       ├── api/
│   │       │   └── apiSlice.ts
│   │       ├── index.ts
│   │       └── StoreProvider.tsx
│   ├── .gitignore
│   ├── AGENTS.md
│   ├── CLAUDE.md
│   ├── README.md
│   ├── eslint.config.mjs
│   ├── next-env.d.ts
│   ├── next.config.ts
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.mjs
│   └── tsconfig.json
├── docker-compose.yml
└── README.md



cd ai
npx ts-node ingest-data.ts
