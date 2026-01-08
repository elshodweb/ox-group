# OX Group Backend API

NestJS backend API for OX Group test task.

## Features

- JWT Authentication with OTP verification
- Role-based access control (Admin, Manager)
- Company management with OX API integration
- Products listing from OX API
- Custom decorators: `@AdminOnly()`, `@ManagerOnly()`
- DTO validation with class-validator
- Swagger API documentation

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ox-group
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` file with your configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/ox_group?schema=public"
JWT_SECRET="your-secret-key-change-in-production"
PORT=3000
```

4. Set up the database:
```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init
```

5. Start the development server:
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`
Swagger documentation: `http://localhost:3000/api/docs`

## API Endpoints

### Authentication

- `POST /auth/login` - Login and get OTP
  - Body: `{ "email": "user@example.com" }`
  - Returns: `{ "otp": "123456" }`

- `POST /auth/verify` - Verify OTP and get JWT token
  - Body: `{ "email": "user@example.com", "otp": "123456" }`
  - Returns: `{ "access_token": "jwt-token" }`

### Company Management

- `POST /register-company` - Register a company with OX API (requires JWT)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ "token": "Bearer xyz", "subdomain": "demo" }`
  - Returns company info and role assignment

- `DELETE /company/:id` - Delete a company (Admin only)
  - Headers: `Authorization: Bearer <token>`
  - Only admins can delete their own company

### Products

- `GET /products?page=1&size=10` - Get products list (Manager only)
  - Headers: `Authorization: Bearer <token>`
  - Query params:
    - `page`: Page number (default: 1)
    - `size`: Items per page (default: 10, max: 20)
  - Returns products from OX API `/variations` endpoint

## Project Structure

```
src/
├── auth/              # Authentication module
│   ├── decorators/    # Custom decorators (@AdminOnly, @ManagerOnly)
│   ├── guards/        # JWT and Roles guards
│   ├── strategies/    # JWT strategy
│   └── dto/           # DTOs for validation
├── company/           # Company management module
├── products/          # Products module
├── ox-api/            # OX API integration service
├── prisma/            # Prisma service
└── main.ts            # Application entry point
```

## Technologies

- **NestJS** - Progressive Node.js framework
- **Prisma** - Next-generation ORM
- **PostgreSQL** - Database
- **JWT** - Authentication
- **class-validator** - DTO validation
- **Swagger** - API documentation
- **axios** - HTTP client for OX API

## Development

```bash
# Development mode with watch
npm run start:dev

# Build for production
npm run build

# Run production build
npm run start:prod

# Run tests
npm run test

# Run e2e tests
npm run test:e2e

# Lint code
npm run lint

# Format code
npm run format
```

## Database Migrations

```bash
# Create a new migration
npx prisma migrate dev --name migration-name

# Apply migrations in production
npx prisma migrate deploy

# View database in Prisma Studio
npx prisma studio
```

## Notes

- OTP expires after 10 minutes
- JWT tokens expire after 24 hours
- Default user role is `MANAGER`
- Users become `ADMIN` when they create a new company
- Users become `MANAGER` when joining an existing company
- Only admins can delete companies they created
- Products endpoint requires manager role and company association

## License

UNLICENSED
