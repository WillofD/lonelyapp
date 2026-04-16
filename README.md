# LonelyApp - Video/Audio Calling Platform

A production-ready mobile-first platform connecting users with verified female agents/hosts for friendly video/audio conversations.

## 🚀 Features

- **User Authentication**: Phone number + OTP verification
- **Multi-language Support**: Hindi, English, Tamil, Telugu, Kannada, Malayalam, Marathi, Bengali
- **Video/Audio Calling**: High-quality calls powered by Agora RTC
- **Smart Matching**: AI-powered agent matching based on language and availability
- **Wallet System**: Secure wallet with Razorpay payment integration
- **Pricing**: ₹1 for first 5 minutes, ₹10 per 5 minutes thereafter
- **Real-time Presence**: Live agent availability tracking
- **Agent Management**: Separate mobile app for agents
- **Admin Dashboard**: Web-based admin panel

## 📋 Tech Stack

### Frontend
- **Mobile Apps**: Expo React Native (TypeScript)
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation 6
- **API Client**: Axios

### Backend
- **Framework**: NestJS (Node.js, TypeScript)
- **API**: RESTful + WebSocket (Socket.io)
- **Authentication**: JWT
- **Validation**: class-validator

### Database & Caching
- **Database**: PostgreSQL with TypeORM
- **Cache**: Redis
- **Queue**: Bull Queue

### Third-Party Services
- **Video/Audio**: Agora RTC
- **Payments**: Razorpay
- **SMS**: Twilio / MSG91
- **Storage**: AWS S3 / Cloudflare R2
- **Push Notifications**: Firebase Cloud Messaging
- **Analytics**: Firebase Analytics / Mixpanel
- **Error Tracking**: Sentry

## 🛠️ Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **Docker**: >= 20.0.0 (for local PostgreSQL and Redis)
- **Expo CLI**: `npm install -g expo-cli`

## 📦 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd lonelyapp
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env
# Edit .env with your actual values
```

### 4. Start Docker services (PostgreSQL & Redis)

```bash
npm run docker:up
```

This will start:
- PostgreSQL on `localhost:5432`
- Redis on `localhost:6379`
- pgAdmin on `localhost:5050` (optional GUI)
- Redis Commander on `localhost:8081` (optional GUI)

### 5. Run database migrations

```bash
cd packages/api
npm run migration:run
```

### 6. Seed database with test data

```bash
npm run seed
```

## 🏃 Running the Application

### Development Mode

```bash
# Run all services in development mode
npm run dev
```

This will start:
- **Backend API**: http://localhost:3000
- **WebSocket Server**: ws://localhost:3001
- **User Mobile App**: Expo Dev Server
- **Agent Mobile App**: Expo Dev Server

### Individual Services

```bash
# Backend API only
cd packages/api
npm run dev

# User Mobile App only
cd apps/user-mobile
npm start

# Agent Mobile App only
cd apps/agent-mobile
npm start
```

## 📱 Mobile App Development

### Start Metro bundler

```bash
cd apps/user-mobile
npm start
```

### Run on Android

```bash
npm run android
```

### Run on iOS (macOS only)

```bash
npm run ios
```

### Build APK (Android)

```bash
npm run build:android
```

## 🗄️ Database Management

### Create a new migration

```bash
cd packages/api
npm run migration:create -- MigrationName
```

### Run migrations

```bash
npm run migration:run
```

### Revert migration

```bash
npm run migration:revert
```

### Access pgAdmin (Database GUI)

1. Open http://localhost:5050
2. Login with:
   - Email: `admin@lonelyapp.local`
   - Password: `admin`
3. Add server:
   - Host: `lonelyapp_postgres`
   - Port: `5432`
   - Database: `lonelyapp_dev`
   - Username: `lonelyapp`
   - Password: `lonelyapp_dev_password`

## 🔧 Redis Management

### Access Redis Commander (Redis GUI)

Open http://localhost:8081

### Redis CLI

```bash
docker exec -it lonelyapp_redis redis-cli -a lonelyapp_redis_password
```

## 🧪 Testing

### Run all tests

```bash
npm run test
```

### Backend tests

```bash
cd packages/api
npm run test
npm run test:watch
npm run test:cov
```

### E2E tests

```bash
cd packages/api
npm run test:e2e
```

## 🚀 Deployment

### Build for production

```bash
npm run build
```

### Deploy backend

```bash
cd packages/api
npm run build
npm run start:prod
```

### Deploy mobile apps

See deployment guides in:
- `apps/user-mobile/DEPLOYMENT.md`
- `apps/agent-mobile/DEPLOYMENT.md`

## 📚 Project Structure

```
lonelyapp/
├── apps/
│   ├── user-mobile/        # User mobile app (Expo)
│   ├── agent-mobile/       # Agent mobile app (Expo)
│   └── admin-dashboard/    # Admin web panel (React)
├── packages/
│   ├── api/                # NestJS backend
│   └── shared/             # Shared types and utilities
├── infrastructure/         # Deployment configs
├── docs/                   # Documentation
├── docker-compose.yml      # Local development services
├── turbo.json             # Turborepo configuration
└── package.json           # Root package.json
```

## 🔑 Environment Variables

See [.env.example](.env.example) for all required environment variables.

### Critical Variables

- `JWT_ACCESS_SECRET`: Secret key for access tokens
- `JWT_REFRESH_SECRET`: Secret key for refresh tokens
- `AGORA_APP_ID`: Agora application ID
- `AGORA_APP_CERTIFICATE`: Agora app certificate
- `RAZORPAY_KEY_ID`: Razorpay API key
- `RAZORPAY_KEY_SECRET`: Razorpay API secret

## 📖 API Documentation

When running in development mode, API documentation is available at:

http://localhost:3000/api/docs

## 🔐 Security

- All API endpoints are protected with JWT authentication
- Rate limiting enabled (100 requests/minute)
- Input validation on all endpoints
- SQL injection prevention via TypeORM
- XSS prevention
- CORS configured
- Payment signature verification

## 📊 Monitoring

- **Error Tracking**: Sentry
- **Logging**: Winston (console in dev, CloudWatch in prod)
- **Analytics**: Firebase Analytics
- **APM**: DataDog / New Relic (optional)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is proprietary and confidential.

## 👥 Team

- **Product Manager**: TBD
- **Lead Developer**: TBD
- **UI/UX Designer**: TBD

## 📞 Support

For issues and questions:
- Create an issue in the repository
- Email: support@lonelyapp.com
- Slack: #lonelyapp-dev

## 🗺️ Roadmap

See [ROADMAP.md](./docs/ROADMAP.md) for future plans and features.

## 📅 Development Timeline

- **Week 1-2**: Foundation & Infrastructure ✅
- **Week 3**: Authentication & User Onboarding
- **Week 4**: Agent Management & Presence
- **Week 5**: WebSocket & Real-time Features
- **Week 6**: Matching & Agent Selection
- **Week 7**: Payment Integration
- **Week 8-9**: Video/Audio Calling
- **Week 10**: Agent Mobile App
- **Week 11**: Testing & Bug Fixes
- **Week 12**: Production Deployment

## ⚡ Quick Start Guide

```bash
# 1. Install dependencies
npm install

# 2. Start Docker services
npm run docker:up

# 3. Copy environment file
cp .env.example .env

# 4. Start development
npm run dev

# 5. Access applications:
# - API: http://localhost:3000
# - API Docs: http://localhost:3000/api/docs
# - pgAdmin: http://localhost:5050
# - Redis Commander: http://localhost:8081
# - Mobile App: Scan QR code in Expo
```

---

**Built with ❤️ by the LonelyApp Team**
