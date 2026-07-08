# Inter-IIT Tech Meet 14.0 Website

**Hosted at IIT Patna | December 11-14, 2025**

This is the official website for Inter-IIT Tech Meet 14.0, a prestigious technical competition bringing together talented students from all IITs to showcase their innovation and problem-solving skills.

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Authentication System](#authentication-system)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Contributing](#contributing)

## 🎯 Overview

The Inter-IIT Tech Meet 14.0 website serves as the central platform for:
- Problem Statement registrations
- Team management and coordination
- Contention (presentation) system
- Leaderboard tracking
- Accommodation management
- Admin portal for event oversight

## ✨ Features

### 👥 Participant Features
- User authentication and authorization
- Problem Statement browsing and registration
- Team member management (up to 8 members per team)
- Submission upload system
- Real-time contention status updates
- Profile management

### ⚙️ Admin Features
- Problem Statement management
- Participant and team oversight
- Contention monitoring and control
- Real-time event status updates
- Accommodation management
- Leaderboard administration

### 🔧 Technical Features
- Real-time communication with Socket.IO
- Secure authentication with JWT
- Role-based access control (Admin/User)
- Responsive design with Tailwind CSS
- Modern React 19 with Next.js 14
- Prisma ORM with PostgreSQL
- File upload handling with Vercel Blob
- Email notifications for registration confirmations

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Lucide React, Headless UI, Radix UI
- **State Management**: React Context API
- **Notifications**: Sonner
- **Animations**: Framer Motion, GSAP
- **Image Optimization**: Next.js Image

### Backend
- **Runtime**: Node.js with Next.js API Routes
- **2: PostgreSQL with Prisma OA

### Infrastructure
- **Real-time Communication**: Socket.IO
- **File Storage**: Vercel Blob
- **Email Service**: Nodemailer
- **Authentication**: JSON Web Tokens (JWT)
- **Password Hashing**: Argon2



## 🔐 Authentication System

The website implements a secure authentication system using JWT (JSON Web Tokens) with HTTP-only cookies for enhanced security.

### Flow
1. **Login**: User submits username/password to `/api/auth/login`
2. **Token Generation**: Server validates credentials and signs a JWT
3. **Storage**: Token stored in HTTP-only cookie
4. **Verification**: Subsequent requests verified via `/api/auth/verify`
5. **Protected Routes**: Middleware validates token before granting access

### Key Components
- `src/contexts/AuthContext.tsx` - React context for auth state
- `src/lib/middleware/isAuthenticated.ts` - API route protection middleware
- `src/components/roleProtection.tsx` - Role-based page protection
- `src/pages/api/auth/` - Login, logout, verify endpoints

### Security Features
- Passwords hashed with Argon2id
- JWT tokens with issuer/audience validation
- HTTP-only cookies to prevent XSS
- SameSite attributes for CSRF protection
- Rate limiting on auth endpoints
- Timing attack prevention in login
- Detailed login audit logging

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/verify` - Check authentication status
- `POST /api/auth/change-password` - Change password

### Problem Statements
- `GET /api/ps/by-level` - Get PS by level
- `GET /api/ps/byUser` - Get PS registered by user
- `GET /api/ps/byAdmin` - Get all PS (admin)
- `POST /api/ps/ps_registration` - Register for PS
- `GET /api/ps/ps-infoAdmin` - Get PS info (admin)
- `GET /api/ps/userVerify` - Verify user registration
- `GET /api/ps/fetch-byAdmin` - Fetch PS data (admin)

### Team Management
- `GET /api/team` - Get team information
- `POST /api/team` - Create/update team

### Contention System
- `POST /api/contention/fileContention` - File contention
- `POST /api/contention/startContention` - Start contention
- `POST /api/contention/endContention` - End contention
- `POST /api/contention/acceptContention` - Accept contention
- `POST /api/contention/rejectContention` - Reject contention
- `POST /api/contention/pauseContention` - Pause contention
- `POST /api/contention/resumeContention` - Resume contention
- `POST /api/contention/updatePresentingTeam` - Update presenting team
- `POST /api/contention/toggleEventStatus` - Toggle event status

### Submissions
- `POST /api/submission/init-upload` - Initialize file upload
- `POST /api/submission/save-submission` - Save submission
- `POST /api/submission/decrypt-url` - Decrypt submission URL

### Accommodation
- `GET /api/accommodation/members` - Get accommodation members
- `POST /api/accommodation/submit` - Submit accommodation request
- `GET /api/accommodation/admins` - Get admission requests (admin)
- `POST /api/accommodation/problem-statement` - Get PS for accommodation

### Leaderboard
- `GET /api/leaderboard` - Get leaderboard data

### File Uploads
- `POST /api/upload/index` - Upload file initiation
- `POST /api/upload/callback` - Upload file callback

## 🗃️ Database Schema

The application uses PostgreSQL with Prisma ORM. Key models include:

### Core Models
- **User**: Authentication and profile information
- **ProblemSet**: Details about each problem statement
- **Member**: Team member registrations for PS
- **Registration**: Contingent leader/delegate/secretary registrations
- **Submission**: File submissions for problem statements
- **Contention**: Presentation/contentions for PS
- **LoginAudit**: Login attempt logging for security
- **Accommodation**: Accommodation requests and details

### Enums
- **PSLevel**: HIGH_PREP, MID_PREP, LOW_PREP, NO_PREP, R_I
- **TshirtSize**: S, M, L, XL, XXL
- **FoodPref**: VEG, NON_VEG, JAIN
- **Designation**: CL (Contingent Leader), DCL, SEC
- **ContentionStatus**: InQueue, Accepted, Rejected
- **Gender**: MALE, FEMALE

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- PostgreSQL database
- npm, yarn, pnpm, or bun

### Installation
1. Clone the repository
   ```bash
   git clone <repository-url>
   cd Inter-IIT-Tech-Website-main
   ```

2. Install dependencies
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   # or
   bun install
   ```

3. Set up environment variables
   Copy the `.env.example` to `.env` and fill in the required values:
   ```bash
   cp .env.example .env
   ```

4. Generate Prisma client and push schema
   ```bash
   npx prisma generate
   npx prisma db push
   ```

### Development
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build
```bash
npm run build
npm start
# or
yarn build
yarn start
```

## 🔧 Environment Variables

Required variables in `.env` file:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `DIRECT_URL` | Direct PostgreSQL connection (for migrations) |
| `JWT_SECRET` | Secret for signing JWT tokens |
| `NEXT_PUBLIC_BASE_URL` | Base URL of the application |
| `ADMIN_USER_SECRET` | Secret for admin username validation |
| `EMAIL_SERVER_HOST` | SMTP host for email notifications |
| `EMAIL_SERVER_PORT` | SMTP port |
| `EMAIL_SERVER_USER` | SMTP username |
| `EMAIL_SERVER_PASSWORD` | SMTP password |
| `CLOSED_PS` | Comma-separated list of closed problem statements |
| Various Vercel Blob credentials for file uploads |

## 📁 Project Structure

```
Inter-IIT-Tech-Website-main/
├── src/
│   ├── app/                 # Next.js app router pages
│   │   ├── (routes)/        # Public pages
│   │   ├── admin/           # Admin-protected routes
│   │   └── ...              # Other route groups
│   ├── components/          # Reusable React components
│   │   ├── layout/          # Layout components
│   │   ├── ui/              # UI primitives
│   │   └── ...              # Feature-specific components
│   ├── contexts/            # React contexts (Auth, Socket, etc.)
│   ├── lib/                 # Utility functions and middleware
│   │   ├── middleware/      # API middleware (auth, validation)
│   │   ├── prisma.ts        # Prisma client initialization
│   │   └── admin-utils.ts   # Admin username validation
│   ├── pages/               # API routes (pages/api/)
│   │   ├── api/             # All API endpoints
│   │   │   ├── auth/        # Authentication endpoints
│   │   │   ├── ps/          # Problem statement endpoints
│   │   │   ├── contention/  # Contention system endpoints
│   │   │   ├── submission/  # Submission handling
│   │   │   ├── team/        # Team management
│   │   │   ├── accommodation/ # Accommodation requests
│   │   │   ├── leaderboard/ # Leaderboard data
│   │   │   └── upload/      # File upload handling
│   └── types/               # TypeScript type definitions
├── prisma/                  # Prisma schema and migrations
├── public/                  # Static assets
├── .env                     # Environment variables
├── next.config.ts           # Next.js configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies and scripts
```

## 🔄 Pipeline & Deployment

### Development Pipeline
1. Code changes pushed to feature branch
2. Pull request created with automated checks
3. Code review and approval
4. Merge to main branch triggers deployment

### Production Deployment
The application is designed for deployment on Vercel:
- **Frontend**: Served via Vercel Edge Network
- **Backend**: Next.js API Routes run as Vercel Serverless Functions
- **Database**: External PostgreSQL (Supabase in current setup)
- **File Storage**: Vercel Blob Storage
- **Real-time**: Socket.IO server running alongside Next.js

### Build Process
1. `npm run build` - Creates optimized production build
2. Next.js compiles TypeScript and bundles assets
3. Prisma generates client from schema
4. Output stored in `.next/` directory
5. Vercel serves the build output

### Health Checks
- API routes return appropriate HTTP status codes
- Authentication middleware validates sessions
- Database connections validated on startup
- Socket.IO connection health monitored

## 📱 Responsive Design

The website is fully responsive and works across:
- Desktop browsers (Chrome, Firefox, Safari, Edge)
- Tablet devices (iPad, Android tablets)
- Mobile phones (iOS, Android)

## 🛡️ Security Considerations

1. **Authentication**
   - JWT tokens with short expiry
   - HTTP-only cookies for token storage
   - Password hashing with Argon2id
   - Secure cookie flags in production

2. **Input Validation**
   - Server-side validation on all API endpoints
   - TypeScript types for compile-time safety
   - Prisma schema validation
   - Length and format checks on inputs

3. **Rate Limiting**
   - Auth endpoints protected against brute force
   - API endpoints have reasonable limits

4. **Data Protection**
   - Sensitive data never exposed in API responses
   - File uploads validated for type and size
   - SQL injection prevented by Prisma ORM

5. **Audit Logging**
   - Login attempts logged (success/failure)
   - Admin actions tracked where applicable
   - Error logging for debugging

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style and patterns
- Write TypeScript with strict mode
- Add tests for new functionality
- Update documentation as needed
- Ensure backward compatibility

## 📄 License

This project is proprietary software for Inter-IIT Tech Meet 14.0.

## 🙏 Acknowledgments

- Organizing team of Inter-IIT Tech Meet 14.0
- IIT Patna for hosting the event
- All participating IITs and their contingents
- Open source community for the fantastic tools used

---

**Built with ❤️ for Inter-IIT Tech Meet 14.0**
*Empowering technical excellence across IITs since 2012*