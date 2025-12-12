# Backend Server

A production-ready Express.js API server with TypeScript, featuring modular architecture, PostgreSQL/Prisma, Redis caching, Socket.IO, S3 uploads, and JWT authentication.

## Features

- **Modular Architecture**: Organized routes, controllers, services, and repositories
- **Database**: Prisma ORM with PostgreSQL and migrations
- **Authentication**: JWT access tokens + refresh tokens stored in Redis
- **Authorization**: Role-based middleware support
- **S3 Integration**: AWS SDK v3 with signed URL generation for secure uploads
- **Real-time**: Socket.IO with Redis adapter for horizontal scaling
- **Health Checks**: Database, Redis, and Socket.IO readiness endpoints
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Logging**: Request/response logging middleware

## Project Structure

```
src/
├── config/              # Configuration clients (database, redis, s3)
├── controllers/         # Request handlers
├── middleware/          # Express middleware (auth, error, logger)
├── repositories/        # Data access layer
├── routes/              # API route definitions
├── services/            # Business logic
├── socket/              # Socket.IO setup
├── types/               # TypeScript interfaces
├── utils/               # Utility functions (JWT, password hashing)
├── __tests__/           # Test files
└── index.ts             # Server entry point
```

## Setup

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- PostgreSQL 16
- Redis 7
- LocalStack (for S3 emulation)

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
PORT=3001
NODE_ENV=development

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/monorepo_db
REDIS_HOST=localhost
REDIS_PORT=6379

JWT_SECRET=your-secret-key
JWT_ACCESS_TOKEN_EXPIRES_IN=1h
JWT_REFRESH_TOKEN_EXPIRES_IN=7d

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test
AWS_S3_BUCKET=monorepo-bucket
AWS_S3_ENDPOINT=http://localhost:4566
```

### Installation

```bash
# Install dependencies
pnpm install

# Generate Prisma client
pnpm prisma generate

# Create and run migrations
pnpm db:migrate:dev

# Seed the database
pnpm db:seed
```

## Running

### Development Mode

```bash
# From root
pnpm dev:server

# Or from apps/server
pnpm dev
```

The server will start on `http://localhost:3001`
Socket.IO will be available on `ws://localhost:3001/socket.io`

### Production Build

```bash
pnpm build
pnpm start
```

## Database

### Migrations

Create a new migration:

```bash
pnpm db:migrate:dev --name add_user_field
```

Deploy migrations:

```bash
pnpm db:migrate
```

### Seeding

Run the seed script to populate the database:

```bash
pnpm db:seed
```

## API Endpoints

### Authentication

#### Register

```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure_password"
}
```

Response:

```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "firstName": null,
    "lastName": null,
    "role": "user"
  }
}
```

#### Login

```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure_password"
}
```

Response: Same as register

#### Refresh Token

```
POST /api/auth/refresh
Content-Type: application/json

{
  "userId": "user_id",
  "refreshToken": "eyJhbGc..."
}
```

Response:

```json
{
  "accessToken": "eyJhbGc..."
}
```

#### Get Profile

```
GET /api/auth/profile
Authorization: Bearer <accessToken>
```

Response:

```json
{
  "id": "user_id",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "avatar": "https://...",
  "role": "user"
}
```

#### Logout

```
POST /api/auth/logout
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

### Uploads

#### Get Signed URL for Upload

```
GET /api/uploads/signed-url?fileType=avatar&contentType=image/jpeg
Authorization: Bearer <accessToken>
```

Response:

```json
{
  "signedUrl": "https://localhost:4566/...",
  "key": "user_id/avatar-1234567890"
}
```

File types: `avatar` | `resume`

### Health Check

```
GET /health
```

Response (healthy):

```json
{
  "status": "healthy",
  "timestamp": "2024-12-01T10:30:00.000Z",
  "database": {
    "status": "connected"
  },
  "redis": {
    "status": "connected"
  },
  "socketIo": {
    "status": "running"
  }
}
```

Status code: `200` if healthy, `503` if unhealthy

## Authentication Flow

### Registration & Login Flow

1. User registers with email/password
2. Server hashes password with bcrypt
3. Server generates:
   - Access Token (1h expiry) - sent to client
   - Refresh Token (7d expiry) - stored in Redis and sent to client
4. Client stores tokens (access in memory, refresh in secure storage)

### Token Refresh Flow

1. When access token expires, client sends refresh token to `/api/auth/refresh`
2. Server validates refresh token exists in Redis
3. Server generates new access token
4. Client updates access token

### Logout Flow

1. Client sends refresh token to `/api/auth/logout`
2. Server deletes refresh token from Redis
3. Token cannot be used again

## Socket.IO Events

The Socket.IO server shares the HTTP server and uses Redis adapter for scaling.

### Connection

```javascript
// Client-side
const socket = io('http://localhost:3001');

socket.on('connect', () => {
  console.log('Connected:', socket.id);
});
```

### Messages

```javascript
// Send a message
socket.emit('message', { text: 'Hello' });

// Listen for messages
socket.on('message', (msg) => {
  console.log('Received:', msg);
});
```

## S3 Integration

### LocalStack Setup

LocalStack is included in docker-compose.yml for local development.

### Creating a Bucket

```bash
# Run in LocalStack container
aws --endpoint-url=http://localhost:4566 s3 mb s3://monorepo-bucket
```

### Getting Signed URL

1. User authenticates with JWT token
2. Requests signed URL for upload
3. Uses signed URL to upload file directly to S3
4. Server updates user profile with file URL

## Testing

### Run All Tests

```bash
pnpm test
```

### Run Tests in Watch Mode

```bash
pnpm vitest
```

### Test Files

- `src/__tests__/index.test.ts` - Basic tests
- `src/__tests__/auth.test.ts` - Auth service tests

## Troubleshooting

### Database Connection Failed

- Ensure PostgreSQL is running: `docker compose up postgres-primary`
- Check DATABASE_URL in .env
- Verify credentials

### Redis Connection Failed

- Ensure Redis is running: `docker compose up redis-node-1`
- Check REDIS_HOST and REDIS_PORT in .env

### S3 Signed URLs Not Working

- Ensure LocalStack is running: `docker compose up localstack`
- Verify AWS_S3_ENDPOINT in .env
- Create bucket: `aws --endpoint-url=http://localhost:4566 s3 mb s3://monorepo-bucket`

### Socket.IO Not Connecting

- Ensure Redis is running (required for adapter)
- Check browser console for WebSocket errors
- Verify PORT in .env

## Development Tips

### Adding a New Endpoint

1. Create controller in `src/controllers/`
2. Create service in `src/services/` (if needed)
3. Add route in `src/routes/`
4. Mount route in `src/index.ts`
5. Add tests in `src/__tests__/`

### Database Migrations

```bash
# Create new migration from schema changes
pnpm db:migrate:dev --name meaningful_name

# Reset database (dev only)
pnpm prisma migrate reset
```

### Logging

All requests are logged with:

- HTTP method
- Path
- Status code
- Response time

Check console output for request logs.

## Performance Considerations

- **Database**: Prisma with connection pooling via PostgreSQL
- **Caching**: Redis for tokens and session data
- **Scaling**: Socket.IO with Redis adapter for multiple instances
- **S3**: Signed URLs reduce server load
- **Compression**: Helmet headers configured

## Security

- Passwords hashed with bcryptjs (10 salt rounds)
- JWT secrets stored in environment variables
- CORS enabled for specified origins
- Helmet middleware for security headers
- Rate limiting recommended for production (not implemented)

## Production Checklist

- [ ] Update JWT_SECRET and JWT_REFRESH_TOKEN_SECRET
- [ ] Configure CORS origins
- [ ] Set NODE_ENV=production
- [ ] Use strong DATABASE_URL credentials
- [ ] Use strong Redis password
- [ ] Configure AWS credentials with proper permissions
- [ ] Set up SSL/TLS for HTTPS
- [ ] Enable request rate limiting
- [ ] Configure logging/monitoring
- [ ] Set up automated backups
