# Monorepo Foundation

A modern, full-stack monorepo built with Turborepo and pnpm, featuring Next.js, Expo, and Express applications with shared packages for consistent development experience.

## 🏗️ Architecture

### Applications

- **apps/web** - Next.js 14 web application (App Router)
- **apps/mobile** - Expo/React Native mobile application
- **apps/server** - Express API server

### Shared Packages

- **packages/ui** - Shared React UI components
- **packages/api-client** - API client library (Axios-based)
- **packages/config** - Shared configuration utilities and environment loaders
- **packages/tsconfig** - TypeScript configurations (base, Next.js, React, Node.js)
- **packages/eslint-config** - ESLint configurations (base, Next.js, React)

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker and Docker Compose (for local services)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd <repository-name>
```

2. Install dependencies:

```bash
pnpm install
```

3. Set up environment variables:

```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env
cp apps/server/.env.example apps/server/.env
cp apps/mobile/.env.example apps/mobile/.env
```

4. Start Docker services (PostgreSQL, Redis, LocalStack):

```bash
docker-compose up -d
```

## 🛠️ Development

### Run all applications

```bash
pnpm dev
```

### Run individual applications

```bash
# Web app (Next.js)
pnpm dev:web

# Mobile app (Expo)
pnpm dev:mobile

# Server (Express)
pnpm dev:server
```

### Build all applications

```bash
pnpm build
```

### Run linting

```bash
pnpm lint
```

### Run tests

```bash
pnpm test
```

### Format code

```bash
pnpm format
```

## 📦 Package Management

This monorepo uses pnpm workspaces. To add dependencies:

```bash
# Add to root (dev dependencies only)
pnpm add -D <package> -w

# Add to specific app/package
pnpm add <package> --filter @monorepo/web
pnpm add <package> --filter @monorepo/server
pnpm add <package> --filter @monorepo/mobile

# Add workspace dependency
pnpm add @monorepo/ui --filter @monorepo/web
```

## 🐳 Docker Services

The `docker-compose.yml` provides the following services:

### PostgreSQL

- **Primary**: `localhost:5432`
- **Read Replica**: `localhost:5433`
- Database: `monorepo_db`
- User: `postgres`
- Password: `postgres`

### Redis Cluster

- **Node 1**: `localhost:6379`
- **Node 2**: `localhost:6380`
- **Node 3**: `localhost:6381`

### LocalStack (AWS S3 Emulator)

- **Endpoint**: `http://localhost:4566`
- **S3 Console**: `http://localhost:4571`
- Access Key: `test`
- Secret Key: `test`

### Managing Docker Services

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Reset all data
docker-compose down -v
```

## 🔧 Environment Variables

Each application has its own `.env.example` file. Key variables include:

### Global Variables (root `.env`)

- `NODE_ENV` - Environment (development/production)
- `DATABASE_URL` - PostgreSQL primary connection string
- `DATABASE_READ_REPLICA_URL` - PostgreSQL replica connection string
- `REDIS_HOST`, `REDIS_PORT` - Redis configuration
- `JWT_SECRET` - Secret key for JWT tokens
- `AWS_*` - AWS/S3 configuration

### Web App (`apps/web/.env`)

- `NEXT_PUBLIC_API_URL` - API server URL

### Server (`apps/server/.env`)

- `PORT` - Server port (default: 3001)
- All database, Redis, JWT, and S3 configuration

### Mobile App (`apps/mobile/.env`)

- `EXPO_PUBLIC_API_URL` - API server URL

## 🧪 Testing

Each package and app includes Vitest or Jest for testing:

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm test --filter @monorepo/ui
pnpm test --filter @monorepo/server
```

## 📝 Code Quality

### Linting

ESLint is configured with TypeScript support and custom rules:

```bash
pnpm lint
```

### Formatting

Prettier is configured for consistent code formatting:

```bash
# Check formatting
pnpm format:check

# Fix formatting
pnpm format
```

### Git Hooks

Husky and lint-staged ensure code quality before commits:

- Pre-commit: Runs linting and formatting on staged files
- Pre-push: Runs tests

## 🏗️ TypeScript Project References

TypeScript project references are configured for faster builds and better IDE support. Each app references its dependencies:

- `apps/web` → `packages/ui`, `packages/api-client`, `packages/config`
- `apps/server` → `packages/config`

## 📚 Scripts Reference

### Root Scripts

- `pnpm dev` - Start all apps in dev mode
- `pnpm dev:web` - Start web app only
- `pnpm dev:server` - Start server only
- `pnpm dev:mobile` - Start mobile app only
- `pnpm build` - Build all apps and packages
- `pnpm lint` - Lint all code
- `pnpm test` - Run all tests
- `pnpm format` - Format all code
- `pnpm format:check` - Check formatting

### App-Specific Scripts

#### Web (Next.js)

```bash
cd apps/web
pnpm dev      # Start dev server
pnpm build    # Build for production
pnpm start    # Start production server
pnpm lint     # Run ESLint
```

#### Server (Express)

```bash
cd apps/server
pnpm dev      # Start with hot reload
pnpm build    # Build TypeScript
pnpm start    # Start production server
pnpm lint     # Run ESLint
```

#### Mobile (Expo)

```bash
cd apps/mobile
pnpm dev      # Start Expo dev server
pnpm android  # Start on Android
pnpm ios      # Start on iOS
pnpm web      # Start on web
```

## 🚢 Continuous Integration

GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push and PR:

1. Install dependencies
2. Run linting
3. Run tests
4. Build all applications

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Ensure tests pass: `pnpm test`
4. Ensure linting passes: `pnpm lint`
5. Ensure builds succeed: `pnpm build`
6. Submit a pull request

## 📄 License

See [LICENSE](./LICENSE) file.
