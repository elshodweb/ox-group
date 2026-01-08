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
- npm or yarn (my option is npm)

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

## Notes

- OTP expires after 10 minutes
- JWT tokens expire after 24 hours
- Default user role is `MANAGER`
- Users become `ADMIN` when they create a new company
- Users become `MANAGER` when joining an existing company
- Only admins can delete companies they created
- Products endpoint requires manager role and company association
