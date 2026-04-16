# LonelyApp Architecture Documentation

## System Overview

LonelyApp is a **mobile-first video/audio calling platform** that connects users with verified female agents/hosts for friendly conversations.

```
┌─────────────────────────────────────────────────────────────┐
│                     LONELYAPP SYSTEM                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐         ┌──────────────┐                │
│  │ User Mobile  │◄────────┤ Agent Mobile │                │
│  │    (Expo)    │         │    (Expo)    │                │
│  └──────┬───────┘         └──────┬───────┘                │
│         │                        │                          │
│         │  REST API + WebSocket  │                          │
│         └────────┬───────────────┘                          │
│                  │                                          │
│         ┌────────▼─────────┐                               │
│         │   API Gateway    │                               │
│         │   (NestJS)       │                               │
│         └────────┬─────────┘                               │
│                  │                                          │
│         ┌────────┴─────────┐                               │
│         │                  │                                │
│    ┌────▼──────┐    ┌─────▼──────┐                        │
│    │PostgreSQL │    │   Redis    │                         │
│    │  (Data)   │    │  (Cache)   │                         │
│    └───────────┘    └────────────┘                         │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐      │
│  │   Agora     │  │  Razorpay   │  │   AWS S3     │      │
│  │ (Calls)     │  │ (Payments)  │  │  (Storage)   │      │
│  └─────────────┘  └─────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend (Mobile Apps)

**Framework**: Expo React Native
**Language**: TypeScript
**State Management**: Redux Toolkit
**Navigation**: React Navigation 6
**API Client**: Axios
**Real-time**: Socket.io Client

**Key Libraries**:
- `react-native-agora`: Video/audio calling
- `react-native-razorpay`: Payment processing
- `expo-notifications`: Push notifications
- `expo-secure-store`: Secure token storage

### Backend (API Server)

**Framework**: NestJS
**Language**: TypeScript
**API Style**: RESTful + WebSocket
**Authentication**: JWT (Access + Refresh tokens)
**Validation**: class-validator

**Key Modules**:
- Auth, Users, Agents, Calls
- Wallet, Payments, Matching
- Presence, Agora, WebSocket, Notifications

### Database & Caching

**Primary Database**: PostgreSQL 16
**ORM**: TypeORM with migrations
**Cache**: Redis 7
**Queue**: Bull (backed by Redis)

### Third-Party Services

| Service | Purpose | Environment |
|---------|---------|-------------|
| Agora RTC | Video/Audio calls | Free tier → Production |
| Razorpay | Payment processing | Test mode → Production |
| Twilio/MSG91 | SMS for OTP | Mock → Production |
| AWS S3 | File storage | Local → Production |
| Firebase | Push notifications | Development → Production |
| Sentry | Error tracking | Development → Production |

## Application Flow

### User Journey

```
1. App Launch
   ↓
2. Notification Permission
   ↓
3. Onboarding (3 slides)
   ↓
4. Phone Login
   ↓
5. OTP Verification
   ↓
6. Language Selection
   ↓
7. Home Screen (Agent List)
   ↓
8. Select Agent / Auto-Match
   ↓
9. Check Wallet Balance
   ↓
10. Add Credits (if needed)
    ↓
11. Initiate Call
    ↓
12. Video/Audio Call
    ↓
13. Call Ends
    ↓
14. Rate Experience
```

### Call Flow

```
User initiates call
  ↓
Backend checks:
  - User wallet balance ≥ ₹1 (first) or ₹10
  - Agent is online and available
  ↓
Deduct initial charge from wallet
  ↓
Generate Agora token
  ↓
Return call credentials to app
  ↓
User joins Agora channel
  ↓
Agent receives notification
  ↓
Agent accepts call
  ↓
Agent joins Agora channel
  ↓
Call connected! 🎉
  ↓
Every 5 minutes:
  - Check wallet balance
  - Deduct ₹10
  - If insufficient: warn at 30s, disconnect
  ↓
User/Agent ends call
  ↓
Calculate total duration
  ↓
Update call record
  ↓
Show rating screen
```

### Payment Flow

```
User wants to add credits
  ↓
Select amount (₹50, ₹100, ₹200, ₹500)
  ↓
Backend creates Razorpay order
  ↓
Returns order_id to app
  ↓
App opens Razorpay SDK
  ↓
User completes payment (UPI/Card/etc)
  ↓
Razorpay sends webhook to backend
  ↓
Backend verifies payment signature
  ↓
Credit amount to user wallet
  ↓
Create transaction record
  ↓
Notify user via WebSocket
  ↓
Update wallet balance in app
```

## Database Schema

### Core Tables

**users**
- Stores user information
- Phone number (unique identifier)
- Language preferences
- First call flag

**agents**
- Agent/host profiles
- Availability status
- Rating and stats
- Languages supported

**wallets**
- One per user
- Current balance
- Currency (INR)

**wallet_transactions**
- Complete audit trail
- Balance before/after each transaction
- Reference to call or payment

**calls**
- Call records
- User + Agent relationship
- Duration and charges
- Agora channel details
- Rating and feedback

**payments**
- Razorpay order tracking
- Payment status
- Amount and currency

**otp_verifications**
- Temporary OTP storage
- Expiration tracking
- Attempt limiting

## API Endpoints

### Authentication
- `POST /api/v1/auth/send-otp` - Send OTP
- `POST /api/v1/auth/verify-otp` - Verify OTP, get JWT
- `POST /api/v1/auth/refresh` - Refresh access token

### Users
- `GET /api/v1/users/me` - Get current user
- `PATCH /api/v1/users/me` - Update profile
- `PATCH /api/v1/users/me/language` - Update languages

### Agents
- `GET /api/v1/agents` - List agents (filtered, paginated)
- `GET /api/v1/agents/:id` - Get agent details
- `GET /api/v1/agents/match` - Auto-match with agent

### Calls
- `POST /api/v1/calls/initiate` - Start call (deduct balance)
- `POST /api/v1/calls/:id/start` - Get Agora token
- `POST /api/v1/calls/:id/end` - End call
- `POST /api/v1/calls/:id/rate` - Rate call

### Wallet
- `GET /api/v1/wallet` - Get balance
- `GET /api/v1/wallet/transactions` - Transaction history

### Payments
- `POST /api/v1/payments/create-order` - Create Razorpay order
- `POST /api/v1/payments/verify` - Verify payment
- `POST /api/v1/payments/webhook` - Razorpay webhook

### WebSocket Events
- `agent:status` - Agent availability changes
- `call:initiated` - Call request
- `call:accepted` - Call accepted
- `call:ended` - Call ended
- `call:low-balance` - Balance warning

## Security Architecture

### Authentication Flow

```
1. User enters phone number
   ↓
2. Backend generates 6-digit OTP
   ↓
3. Send OTP via SMS (Twilio/MSG91)
   ↓
4. User enters OTP
   ↓
5. Backend verifies OTP
   ↓
6. Generate JWT tokens:
   - Access token (15 min expiry)
   - Refresh token (30 day expiry)
   ↓
7. Store refresh token in database
   ↓
8. Return tokens to app
   ↓
9. App stores tokens securely (expo-secure-store)
   ↓
10. Include access token in all API requests
    ↓
11. When access token expires:
    - Send refresh token to /auth/refresh
    - Get new access token
    - Continue making requests
```

### Security Measures

- **Rate Limiting**: 100 requests/minute per IP
- **Input Validation**: All DTOs validated with class-validator
- **SQL Injection**: Prevented by TypeORM parameterized queries
- **XSS**: Input sanitization
- **CORS**: Whitelist specific origins
- **JWT**: Short-lived access tokens
- **Payment**: Razorpay signature verification
- **HTTPS**: TLS 1.2+ in production

## Scalability Strategy

### Horizontal Scaling

```
┌─────────────┐
│  Load       │
│  Balancer   │
└──────┬──────┘
       │
   ────┴────
   │   │   │
   ▼   ▼   ▼
┌────┐┌────┐┌────┐
│API1││API2││API3│  (Stateless, can add more)
└─┬──┘└─┬──┘└─┬──┘
  │     │     │
  └─────┴─────┘
        │
   ┌────▼─────┐
   │PostgreSQL│  (With read replicas)
   │  Master  │
   └──────────┘
        │
   ┌────▼────┐
   │ Redis   │  (Cluster mode)
   │ Cluster │
   └─────────┘
```

### Performance Optimizations

**Database**:
- Indexes on frequently queried columns
- Connection pooling
- Read replicas for heavy queries
- Partitioning for large tables (calls, transactions)

**Redis**:
- Separate instances for different purposes
- Agent presence data (fast access)
- Session storage
- Queue management (Bull)

**API**:
- Response caching
- Pagination for all list endpoints
- Field filtering (only return needed data)
- Compression (gzip)

## Monitoring & Observability

### Metrics to Track

**Application**:
- API response times
- Error rates
- Request throughput
- WebSocket connections

**Business**:
- Active users (DAU, MAU)
- Call success rate
- Payment success rate
- Average call duration
- Revenue per user

**Infrastructure**:
- Database query performance
- Redis hit rate
- Server CPU/Memory
- Network latency

### Tools

- **Error Tracking**: Sentry
- **Logging**: Winston → CloudWatch
- **APM**: DataDog / New Relic
- **Analytics**: Firebase Analytics

## Development vs Production

| Aspect | Development | Production |
|--------|-------------|------------|
| Database | Docker PostgreSQL | AWS RDS |
| Redis | Docker Redis | AWS ElastiCache |
| Storage | Local disk | AWS S3 + CloudFront |
| SMS | Console.log | Twilio/MSG91 |
| Payments | Razorpay Test | Razorpay Live |
| Agora | Free tier | Paid plan |
| SSL | HTTP | HTTPS |
| Logging | Console | CloudWatch |

---

This architecture is designed to:
- ✅ Scale from 100 to 100,000 users
- ✅ Handle 1,000+ concurrent calls
- ✅ Process payments reliably
- ✅ Maintain 99.9% uptime
- ✅ Support future features easily
