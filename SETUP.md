# ISMS Tool - Setup Anleitung

## 🚀 Schnellstart

### 1. Voraussetzungen installieren

- **Node.js 18+**: [Download](https://nodejs.org/)
- **Docker Desktop**: [Download](https://www.docker.com/products/docker-desktop/)
- **Git**: [Download](https://git-scm.com/)

### 2. Docker Services starten

```bash
docker-compose up -d
```

Dies startet:
- PostgreSQL (Port 5432)
- Redis (Port 6379)
- ClamAV (Port 3310)

### 3. Backend Setup

```bash
cd backend

# Dependencies installieren
npm install

# Environment-Variablen konfigurieren
cp .env.example .env
# Bearbeite .env und füge deine Keys ein:
# - CLERK_SECRET_KEY (von Clerk Dashboard)
# - ANTHROPIC_API_KEY (optional, für AI-Features)

# Prisma Client generieren
npx prisma generate

# Datenbank migrieren
npx prisma migrate dev --name init

# BSI Module seeden (optional)
npx prisma db seed

# Backend starten
npm run start:dev
```

Backend läuft auf: `http://localhost:3001`

### 4. Frontend Setup

```bash
cd frontend

# Dependencies installieren
npm install

# Environment-Variablen konfigurieren
cp .env.local.example .env.local
# Bearbeite .env.local:
# - NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY (von Clerk Dashboard)
# - CLERK_SECRET_KEY (von Clerk Dashboard)

# Frontend starten
npm run dev
```

Frontend läuft auf: `http://localhost:3000`

## 🔐 Clerk Authentication Setup

1. Gehe zu [Clerk Dashboard](https://dashboard.clerk.com/)
2. Erstelle eine neue Application
3. Kopiere die Keys:
   - **Publishable Key** → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - **Secret Key** → `CLERK_SECRET_KEY` (Backend + Frontend)

## 📊 Datenbank

### Prisma Commands

```bash
# Migration erstellen
npx prisma migrate dev --name migration_name

# Prisma Studio öffnen (GUI für DB)
npx prisma studio

# Schema validieren
npx prisma validate

# Client neu generieren
npx prisma generate
```

### Datenbank zurücksetzen

```bash
# Achtung: Löscht alle Daten!
npx prisma migrate reset
```

## 🛠️ Development

### Backend

```bash
cd backend

# Development Mode (mit Hot Reload)
npm run start:dev

# Production Build
npm run build
npm run start:prod

# Tests
npm test
npm run test:watch
```

### Frontend

```bash
cd frontend

# Development Mode
npm run dev

# Production Build
npm run build
npm run start

# Linting
npm run lint
```

## 📁 Projektstruktur

```
isms-tool/
├── backend/                    # NestJS Backend
│   ├── src/
│   │   ├── modules/           # Feature Modules
│   │   │   ├── tenants/
│   │   │   ├── users/
│   │   │   ├── informationsverbaende/
│   │   │   └── assets/
│   │   ├── common/            # Shared Utilities
│   │   │   ├── guards/        # Auth Guards
│   │   │   └── decorators/    # Custom Decorators
│   │   └── prisma/            # Prisma Service
│   └── prisma/
│       ├── schema.prisma      # Database Schema
│       └── seed.ts            # Seed Script
├── frontend/                   # Next.js Frontend
│   ├── app/                   # App Router
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/            # React Components
│   └── lib/                   # Utilities
│       ├── api/               # API Client
│       └── stores/            # Zustand Stores
└── docker-compose.yml         # Docker Services
```

## 🐛 Troubleshooting

### Port bereits belegt

```bash
# PostgreSQL Port ändern (docker-compose.yml)
ports:
  - '5433:5432'  # Statt 5432

# Oder Prozess beenden
# Windows: netstat -ano | findstr :5432
# Linux/Mac: lsof -i :5432
```

### Prisma Fehler

```bash
# Prisma Client neu generieren
npx prisma generate

# Datenbank zurücksetzen
npx prisma migrate reset
```

### Docker Probleme

```bash
# Container neu starten
docker-compose restart

# Logs ansehen
docker-compose logs

# Alles zurücksetzen
docker-compose down -v
docker-compose up -d
```

## 📝 Nächste Schritte

1. ✅ Docker Services starten
2. ✅ Backend konfigurieren und starten
3. ✅ Frontend konfigurieren und starten
4. ✅ Clerk Authentication einrichten
5. 🔄 BSI Module importieren (Super-Admin Backend)
6. 🔄 Erste Assets erstellen
7. 🔄 Informationsverbund anlegen

## 🔗 Wichtige Links

- [NestJS Dokumentation](https://docs.nestjs.com/)
- [Next.js Dokumentation](https://nextjs.org/docs)
- [Prisma Dokumentation](https://www.prisma.io/docs)
- [Clerk Dokumentation](https://clerk.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)

