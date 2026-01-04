# ISMS SaaS Platform

Professional multi-tenant SaaS platform for Information Security Management Systems (ISMS) based on BSI IT-Grundschutz.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### Setup

1. **Clone and navigate**
```bash
cd isms-tool
```

2. **Start Docker services**
```bash
docker-compose up -d
```

3. **Backend Setup**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials

npx prisma generate
npx prisma migrate dev
npm run start:dev
```

4. **Frontend Setup**
```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local with your Clerk keys

npm run dev
```

## 📁 Project Structure

```
isms-tool/
├── backend/              # NestJS Backend
│   ├── src/
│   │   ├── modules/      # Feature modules
│   │   ├── common/       # Shared utilities
│   │   └── prisma/       # Prisma service
│   └── prisma/
│       └── schema.prisma # Database schema
├── frontend/             # Next.js Frontend
│   ├── app/              # App Router pages
│   ├── components/      # React components
│   └── lib/              # Utilities & stores
└── docker-compose.yml    # Docker services
```

## 🛠️ Tech Stack

**Backend:**
- NestJS 10.x
- Prisma 5.x
- PostgreSQL 15+
- Redis (BullMQ)
- Clerk (Auth)

**Frontend:**
- Next.js 14+ (App Router)
- TypeScript 5.x
- Tailwind CSS + shadcn/ui
- TanStack Query
- Zustand

## 📝 Environment Variables

See `.env.example` files in backend and frontend directories.

## 🗄️ Database

The Prisma schema includes:
- Multi-tenant architecture
- Multi-Informationsverbund support
- Asset management (IT Systems, Information, Business Processes)
- BSI IT-Grundschutz modules
- Protection needs (CIA)
- Audit logging

## 🔐 Authentication

Uses Clerk for authentication. Configure your Clerk keys in:
- `backend/.env` (CLERK_SECRET_KEY)
- `frontend/.env.local` (NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

## 📚 Documentation

See `Lovable Super Prompt for ISMS-Tool.txt` for complete specification.

## 🎯 Next Steps

1. Configure Clerk authentication
2. Run database migrations
3. Seed BSI modules
4. Implement remaining features from MVP checklist

## 📄 License

Private - All rights reserved

