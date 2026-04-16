# LonelyApp - Production-Ready Video/Audio Calling Platform
## Implementation Plan (10-12 Weeks)

---

## Context

**Problem**: Users seeking companionship and conversation face barriers in finding available chat partners. Existing solutions are either too expensive or lack quality user experience.

**Solution**: A mobile-first video/audio calling platform connecting users with verified female agents/hosts for friendly conversations, with transparent pricing (₹1 for first 5 minutes, ₹10 per 5 minutes thereafter).

**Why This Approach**: Incremental development with test mode integration allows us to validate each feature before moving forward, ensuring production-readiness by week 12.

---

## Improved Requirements

### Original Requirements Issues Fixed:
1. ✅ Added agent-side mobile application for hosts
2. ✅ Clarified payment flow (wallet-based instead of direct pay-per-call)
3. ✅ Added call quality monitoring and feedback system
4. ✅ Specified notification types and triggers
5. ✅ Added admin dashboard for agent management
6. ✅ Included security and compliance requirements
7. ✅ Added analytics and monitoring

### Enhanced User Flow:

#### **1. App Launch & Onboarding**
- Splash screen (2 seconds) with app logo
- Request notification permissions (mandatory for call notifications)
- 3-slide onboarding carousel:
  - **Slide 1**: "Bored? Lonely? Not anymore!" + Image of girls on phone calls
  - **Slide 2**: "Starting at just ₹1" + Image of attractive girl with "Call me" gesture
  - **Slide 3**: "Make calls, make new friends" + Image of girl with call buttons
- "Get Started" button at bottom (visible on all slides)

#### **2. Authentication Flow**
- **Phone Number Screen**:
  - Auto-detect country code based on device locale (default: +91 India)
  - Manual phone number entry OR Google Phone Picker integration
  - Validation: 10 digits for India
  - "Send OTP" button

- **OTP Verification Screen**:
  - Auto-read SMS OTP (Android SMS Retriever API)
  - 6-digit OTP input with 60-second resend timer
  - Manual entry fallback
  - "Verify" button

- **Language Selection Screen**:
  - Multi-select language preference
  - Languages: Hindi, English, Tamil, Telugu, Kannada, Malayalam, Marathi, Bengali
  - "Continue" button (require at least 1 language selection)

#### **3. Main Dashboard**
- **Header**:
  - Wallet balance (top-right)
  - Settings icon (top-left)

- **Hero Section**:
  - Text: "Bored or lonely? Call a friend now"
  - Subtext: "Talk to friendly agents, starting at ₹1"

- **Agent List** (Vertical scroll):
  - Each card shows:
    - Profile photo (circular with online indicator)
    - Name + Age (e.g., "Priya, 24")
    - Languages (chip badges)
    - Rating (stars out of 5)
    - Video call button (₹10/5min or ₹1 for first call)
    - Audio call button (₹10/5min or ₹1 for first call)
  - Pagination: Load 10 agents at a time, infinite scroll

- **Floating Action Button** (Bottom-right):
  - "Find a Friend" button (disappears on scroll down)
  - Clicking triggers auto-matching algorithm

#### **4. Auto-Matching Flow**
- **Loading Screen**:
  - Animated loading indicator with text
  - "Finding a friend just for you..."
  - Shows 3-5 random agent cards flipping/loading
  - Average matching time: 2-5 seconds

- **Match Found**:
  - Agent profile displayed full-screen
  - For first-time users: Celebration animation (confetti/fireworks)
  - Banner: "Talk for first 5 minutes at ₹1 only!" (cancel ₹19 discount)
  - Agent details: Photo, name, age, bio, languages
  - "Video Call" and "Audio Call" buttons

#### **5. Pre-Call Payment Flow**
- **Balance Check**:
  - If balance ≥ ₹1 (first call) OR ≥ ₹10 (regular): Proceed to call
  - If insufficient: Show "Add Credits" modal

- **Add Credits Modal**:
  - Quick amount options: ₹50, ₹100, ₹200, ₹500
  - Custom amount input
  - Payment methods (Razorpay):
    - UPI (Google Pay, PhonePe, Paytm, Amazon Pay)
    - Credit/Debit Card
    - Net Banking
    - Wallets
  - "Proceed to Pay" button → Razorpay SDK

- **Payment Success**:
  - Success animation
  - Credits added to wallet
  - Auto-return to agent profile

#### **6. Call Screen**
- **Video Call UI**:
  - Remote video (full-screen)
  - Local video (PiP, bottom-right, draggable)
  - Top overlay: Agent name, call timer, connection status
  - Bottom controls:
    - Mute/Unmute mic
    - Enable/Disable camera
    - Switch camera (front/back)
    - End call (red button)
  - Balance warning: Shows at 30 seconds before next deduction

- **Audio Call UI**:
  - Agent profile photo (center, large, circular)
  - Animated audio wave visualization
  - Call timer (center-top)
  - Bottom controls: Mute, Speaker, End call

- **Call Billing**:
  - First call: Deduct ₹1 upfront, valid for 5 minutes
  - Regular calls: Deduct ₹10 upfront, valid for 5 minutes
  - Auto-deduct ₹10 every 5 minutes during active call
  - Show notification 30 seconds before next deduction
  - If balance < ₹10: Show "Add Credits" overlay, disconnect after 30 seconds if not added

#### **7. Post-Call Flow**
- **Call Ended Screen**:
  - Call summary: Duration, total cost
  - Updated wallet balance
  - "Rate your experience" (1-5 stars)
  - Optional feedback text
  - "Submit" button → Returns to home

- **Rating System**:
  - User can rate agent (1-5 stars)
  - Ratings affect agent visibility in list (higher rated = shown first)
  - Feedback stored for admin review

#### **8. Wallet & Transactions**
- **Wallet Screen**:
  - Current balance (large, top)
  - "Add Credits" button
  - Transaction history:
    - Date & time
    - Type (credit/debit)
    - Amount (+₹100 or -₹10)
    - Description ("Added credits" or "Call with Priya")
    - Balance after transaction
  - Filter: All, Credits Added, Calls

#### **9. User Profile & Settings**
- **Profile**:
  - Phone number (masked, e.g., +91 ****1234)
  - Selected languages (editable)
  - Account created date
  - Total calls made
  - Total minutes

- **Settings**:
  - Notifications (toggle)
  - Language preferences (edit)
  - Privacy policy
  - Terms of service
  - Logout
  - Delete account

---

## Agent-Side Mobile App (Separate Application)

### **Agent App User Flow**:

#### **1. Agent Authentication**
- Admin provides credentials (phone + password)
- Login screen with OTP verification
- Profile completion (if first login)

#### **2. Agent Dashboard**
- **Status Toggle**:
  - Online/Offline switch (top)
  - Availability: Available / Busy / Break

- **Today's Stats**:
  - Total calls today
  - Total minutes
  - Estimated earnings (for tracking)

- **Incoming Call Notifications**:
  - Push notification when user initiates call
  - Full-screen incoming call screen:
    - User's basic info (if available)
    - Call type (video/audio)
    - "Accept" / "Reject" buttons
    - 30-second timeout (auto-reject)

#### **3. Agent Call Screen**
- Same UI as user call screen
- Agent can end call anytime
- Call quality monitoring

#### **4. Agent History**
- List of completed calls
- Ratings received
- User feedback (anonymized)

---

## System Architecture

### Tech Stack (Confirmed):

**Frontend**:
- Mobile Apps: Expo React Native (TypeScript)
- State Management: Redux Toolkit
- Navigation: React Navigation 6
- UI Library: React Native Paper / Custom components
- API Client: Axios with interceptors

**Backend**:
- Framework: NestJS (Node.js, TypeScript)
- API: RESTful + WebSocket (Socket.io)
- Authentication: JWT (access + refresh tokens)
- Validation: class-validator, class-transformer

**Database**:
- Primary: PostgreSQL (user data, transactions, calls)
- ORM: TypeORM with migrations
- Indexing: Optimized for frequent queries

**Caching & Real-time**:
- Redis: Agent presence, session storage, queue management
- Bull Queue: Recurring billing jobs, notifications

**Storage**:
- AWS S3: Agent profile images, app assets
- CloudFront CDN: Fast image delivery

**Third-Party Services**:
- Video/Audio: Agora RTC (free tier → production)
- Payments: Razorpay (test mode → production)
- SMS: Twilio / MSG91 (test → production)
- Push Notifications: Firebase Cloud Messaging (FCM)
- Analytics: Firebase Analytics / Mixpanel
- Error Tracking: Sentry
- Monitoring: DataDog / New Relic (optional)

**DevOps**:
- Version Control: Git (GitHub/GitLab)
- CI/CD: GitHub Actions / GitLab CI
- Deployment: AWS (EC2/ECS) or DigitalOcean
- Containers: Docker + Docker Compose
- Orchestration: Kubernetes (optional, for scale)

---

## Project Structure (Monorepo with Turborepo)

```
lonelyapp/
├── package.json                    # Root workspace
├── turbo.json                      # Turborepo config
├── docker-compose.yml              # Local development
├── .env.example                    # Environment template
├── .gitignore
├── README.md
│
├── apps/
│   ├── user-mobile/               # User mobile app (Expo)
│   │   ├── package.json
│   │   ├── app.json
│   │   ├── App.tsx
│   │   ├── src/
│   │   │   ├── screens/
│   │   │   ├── components/
│   │   │   ├── navigation/
│   │   │   ├── services/
│   │   │   ├── store/
│   │   │   ├── hooks/
│   │   │   ├── types/
│   │   │   ├── utils/
│   │   │   └── constants/
│   │   └── assets/
│   │
│   ├── agent-mobile/              # Agent mobile app (Expo)
│   │   ├── package.json
│   │   ├── app.json
│   │   ├── App.tsx
│   │   └── src/
│   │
│   └── admin-dashboard/           # Admin web panel (React)
│       ├── package.json
│       └── src/
│
├── packages/
│   ├── api/                       # NestJS Backend
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── nest-cli.json
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   ├── users/
│   │   │   │   ├── agents/
│   │   │   │   ├── calls/
│   │   │   │   ├── wallet/
│   │   │   │   ├── payments/
│   │   │   │   ├── matching/
│   │   │   │   ├── presence/
│   │   │   │   ├── agora/
│   │   │   │   └── websocket/
│   │   │   ├── common/
│   │   │   ├── database/
│   │   │   └── config/
│   │   └── test/
│   │
│   └── shared/                    # Shared types, utils
│       ├── package.json
│       └── src/
│
├── infrastructure/
│   ├── kubernetes/
│   ├── terraform/
│   └── scripts/
│
└── docs/
    ├── API.md
    ├── SETUP.md
    └── DEPLOYMENT.md
```

---

## Database Schema (PostgreSQL)

### Core Tables:

**users**:
- id (UUID, PK)
- phone_number (VARCHAR, UNIQUE)
- country_code (VARCHAR, default '+91')
- language (VARCHAR, default 'en')
- is_first_call_used (BOOLEAN, default false)
- status (ENUM: active, suspended, deleted)
- device_tokens (TEXT[])
- created_at, updated_at, last_seen_at (TIMESTAMP)

**agents**:
- id (UUID, PK)
- name, display_name (VARCHAR)
- age (INTEGER)
- profile_images (TEXT[])
- bio (TEXT)
- languages (TEXT[])
- is_online (BOOLEAN)
- availability_status (ENUM: available, busy, offline)
- rating (DECIMAL, default 5.0)
- total_calls, total_minutes (INTEGER)
- video_call_enabled, audio_call_enabled (BOOLEAN)
- status (ENUM: active, inactive, suspended)
- created_at, updated_at, last_online_at (TIMESTAMP)

**wallets**:
- id (UUID, PK)
- user_id (UUID, FK → users, UNIQUE)
- balance (DECIMAL, default 0.00)
- currency (VARCHAR, default 'INR')
- created_at, updated_at (TIMESTAMP)

**wallet_transactions**:
- id (UUID, PK)
- wallet_id (UUID, FK → wallets)
- type (ENUM: credit, debit)
- amount (DECIMAL)
- balance_before, balance_after (DECIMAL)
- description (TEXT)
- reference_type (ENUM: payment, call, refund, bonus)
- reference_id (UUID)
- metadata (JSONB)
- created_at (TIMESTAMP)

**payments**:
- id (UUID, PK)
- user_id (UUID, FK → users)
- razorpay_order_id, razorpay_payment_id, razorpay_signature (VARCHAR)
- amount (DECIMAL)
- currency (VARCHAR, default 'INR')
- status (ENUM: created, pending, completed, failed, refunded)
- metadata (JSONB)
- created_at, updated_at, completed_at (TIMESTAMP)

**calls**:
- id (UUID, PK)
- user_id (UUID, FK → users)
- agent_id (UUID, FK → agents)
- call_type (ENUM: video, audio)
- channel_name (VARCHAR)
- agora_token (TEXT)
- status (ENUM: initiated, connecting, active, ended, failed)
- started_at, ended_at (TIMESTAMP)
- duration (INTEGER, seconds)
- charged_amount (DECIMAL)
- is_first_call (BOOLEAN)
- rating_by_user (INTEGER, 1-5)
- feedback_by_user (TEXT)
- created_at, updated_at (TIMESTAMP)

**otp_verifications**:
- id (UUID, PK)
- phone_number, country_code (VARCHAR)
- otp_code (VARCHAR)
- expires_at (TIMESTAMP)
- verified (BOOLEAN)
- attempts (INTEGER)
- created_at (TIMESTAMP)

**notifications**:
- id (UUID, PK)
- user_id, agent_id (UUID, FK)
- title, message (VARCHAR/TEXT)
- type (VARCHAR)
- data (JSONB)
- is_read (BOOLEAN)
- created_at (TIMESTAMP)

---

## API Endpoints Structure

### Base URL: `/api/v1`

**Authentication**:
- `POST /auth/send-otp` - Send OTP to phone
- `POST /auth/verify-otp` - Verify OTP, get tokens
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout

**Users**:
- `GET /users/me` - Get current user
- `PATCH /users/me` - Update profile
- `PATCH /users/me/language` - Update languages
- `DELETE /users/me` - Delete account

**Agents**:
- `GET /agents` - List available agents (paginated, filtered)
- `GET /agents/:id` - Get agent details
- `GET /agents/online` - Get online agents
- `GET /agents/match` - Auto-match with agent

**Wallet**:
- `GET /wallet` - Get balance
- `GET /wallet/transactions` - Transaction history

**Payments**:
- `POST /payments/create-order` - Create Razorpay order
- `POST /payments/verify` - Verify payment, credit wallet
- `POST /payments/webhook` - Razorpay webhook
- `GET /payments/history` - Payment history

**Calls**:
- `POST /calls/initiate` - Initiate call (balance check, deduct)
- `POST /calls/:id/start` - Start call (Agora token)
- `POST /calls/:id/end` - End call, calculate charges
- `GET /calls/history` - Call history
- `POST /calls/:id/rate` - Rate call
- `GET /calls/:id/details` - Call details

**WebSocket Events** (`/ws`):
- `agent:status` - Agent online/offline/busy status changes
- `call:initiated` - Call request
- `call:accepted` - Call accepted by agent
- `call:rejected` - Call rejected
- `call:ended` - Call ended
- `call:low-balance` - Balance low warning
- `presence:heartbeat` - Keep-alive heartbeat

---

## Critical Files (Priority Order)

### Backend (packages/api/src/modules/):

1. **calls/calls.service.ts** (CRITICAL)
   - Call initiation with balance validation
   - First call (₹1) vs regular (₹10) logic
   - Recurring billing every 5 minutes
   - Auto-disconnect on insufficient balance
   - Call duration tracking and charge calculation

2. **wallet/wallet.service.ts** (CRITICAL)
   - Atomic balance operations (debit/credit)
   - Transaction logging with rollback support
   - Balance validation before operations
   - Integration with payments and calls modules

3. **presence/presence.service.ts** (CRITICAL)
   - Redis-based agent online/offline tracking
   - Heartbeat mechanism (30-second intervals)
   - Auto-offline on timeout (60 seconds)
   - Real-time status broadcasting via WebSocket

4. **matching/matching.service.ts** (CRITICAL)
   - Load-balanced agent matching algorithm
   - Language-based filtering
   - Priority matching for first-time users
   - Queue management for high demand

5. **agora/agora.service.ts** (CRITICAL)
   - Agora RTC token generation
   - Channel name creation
   - Token expiration management
   - Integration with call lifecycle

6. **auth/auth.service.ts**
   - OTP generation and SMS sending
   - JWT token generation (access + refresh)
   - Phone number validation
   - Session management

7. **payments/razorpay.service.ts**
   - Razorpay order creation
   - Payment verification with signature validation
   - Webhook handling
   - Integration with wallet service

8. **websocket/websocket.gateway.ts**
   - Socket.io connection management
   - JWT authentication for WebSocket
   - Event broadcasting (agent status, call events)
   - Room-based messaging

### Frontend (apps/user-mobile/src/):

1. **services/agora/AgoraService.ts** (CRITICAL)
   - Agora SDK initialization
   - Channel join/leave logic
   - Video/audio controls
   - Event listeners (user joined, left, etc.)

2. **screens/main/CallScreen.tsx** (CRITICAL)
   - Video/audio call UI
   - Call controls (mute, camera, end)
   - Timer display with billing countdown
   - Low balance warning overlay
   - Agora service integration

3. **services/socket/SocketService.ts** (CRITICAL)
   - Socket.io client connection
   - Event listeners and emitters
   - Auto-reconnection logic
   - Redux integration for state updates

4. **store/slices/walletSlice.ts** (CRITICAL)
   - Wallet balance state management
   - Transaction history
   - Real-time balance updates from WebSocket
   - Integration with payment flow

5. **services/razorpay/RazorpayService.ts**
   - Razorpay SDK integration
   - Order creation and payment flow
   - Payment success/failure handling
   - Redirect logic

6. **screens/auth/OTPVerificationScreen.tsx**
   - OTP input UI (6 digits)
   - SMS auto-read (Android SMS Retriever)
   - Resend OTP timer
   - Loading states

7. **screens/main/HomeScreen.tsx**
   - Agent list with filtering
   - Pull-to-refresh
   - Infinite scroll pagination
   - Real-time online status updates

---

## Implementation Timeline (10-12 Weeks)

### **Phase 1: Foundation & Infrastructure (Weeks 1-2)**

#### Week 1: Project Setup
**Days 1-2**:
- [x] Initialize monorepo with Turborepo
- [x] Set up Git repository with .gitignore
- [x] Create root package.json with workspaces
- [x] Set up Docker Compose (PostgreSQL, Redis)
- [x] Create .env.example with all required variables

**Days 3-4**:
- [x] Initialize NestJS backend in `packages/api`
- [x] Configure TypeORM with PostgreSQL connection
- [x] Set up Redis client (ioredis)
- [x] Create base module structure (auth, users, agents, etc.)
- [x] Set up global exception filters and interceptors

**Days 5-7**:
- [x] Initialize Expo projects (user-mobile, agent-mobile)
- [x] Set up React Navigation
- [x] Configure Redux Toolkit with persist
- [x] Create Axios client with interceptors
- [x] Set up folder structure (screens, components, services)

#### Week 2: Database & Core Backend
**Days 1-3**:
- [x] Create all TypeORM entities (User, Agent, Wallet, Call, Payment)
- [x] Write database migrations
- [x] Create seed data for test agents
- [x] Add database indexes for performance
- [x] Set up database backup strategy

**Days 4-5**:
- [x] Implement Auth Module:
  - OTP generation and storage
  - Mock SMS service (console.log for testing)
  - JWT strategy with access + refresh tokens
  - Auth guards and decorators

**Days 6-7**:
- [x] Implement Users Module:
  - User CRUD operations
  - Language preference management
  - User profile endpoints
- [x] Implement Wallet Module:
  - Create wallet on user registration
  - Balance operations (credit/debit)
  - Transaction logging

---

### **Phase 2: Authentication & User Onboarding (Week 3)**

**Days 1-2**:
- [x] Build frontend auth screens:
  - SplashScreen with logo
  - OnboardingScreen (3-slide carousel)
  - PhoneLoginScreen with country code
  - OTPVerificationScreen with auto-read

**Days 3-4**:
- [x] Implement LanguageSelectionScreen
- [x] Create auth navigation flow
- [x] Integrate API calls (send OTP, verify OTP)
- [x] Implement token storage (expo-secure-store)
- [x] Set up authenticated vs unauthenticated navigation

**Days 5-7**:
- [x] Implement notification permission request
- [x] Set up FCM for push notifications
- [x] Test complete auth flow end-to-end
- [x] Handle edge cases (expired OTP, invalid phone, etc.)
- [x] Add loading states and error handling

---

### **Phase 3: Agent Management & Presence (Week 4)**

**Days 1-3**:
- [x] Implement Agents Module (backend):
  - Agent CRUD operations
  - Agent filtering by language, availability
  - Online agents endpoint
  - Agent rating system

**Days 4-5**:
- [x] Implement Presence Service:
  - Redis-based online/offline tracking
  - Heartbeat mechanism
  - Auto-timeout logic (60 seconds)
  - Status broadcasting via WebSocket

**Days 6-7**:
- [x] Build frontend HomeScreen:
  - Agent list with cards
  - Online indicator
  - Rating display
  - Pull-to-refresh
  - Infinite scroll pagination
- [x] Integrate real-time presence updates

---

### **Phase 4: WebSocket & Real-time Features (Week 5)**

**Days 1-3**:
- [x] Implement WebSocket Gateway (backend):
  - Socket.io setup with JWT auth
  - Connection/disconnection handlers
  - Event emitters (agent status, call events)
  - Room-based messaging

**Days 4-5**:
- [x] Build SocketService (frontend):
  - Connection management
  - Auto-reconnection
  - Event listeners
  - Redux integration

**Days 6-7**:
- [x] Implement real-time features:
  - Agent status updates (online/busy/offline)
  - Low balance warnings during calls
  - Call notifications
- [x] Test WebSocket stability and reconnection

---

### **Phase 5: Matching & Agent Selection (Week 6)**

**Days 1-3**:
- [x] Implement Matching Service:
  - Load-balanced matching algorithm
  - Language-based filtering
  - Round-robin distribution
  - Queue management

**Days 4-5**:
- [x] Build "Find a Friend" feature:
  - Auto-match endpoint
  - Loading screen with animations
  - Match found screen
  - Fallback for no available agents

**Days 6-7**:
- [x] Build AgentDetailScreen:
  - Full agent profile
  - Bio, languages, rating
  - Video/Audio call buttons
  - First-time user banner (₹1 offer)
- [x] Test matching algorithm under load

---

### **Phase 6: Payment Integration (Week 7)**

**Days 1-3**:
- [x] Set up Razorpay test account
- [x] Implement Payments Module (backend):
  - Order creation endpoint
  - Payment verification with signature
  - Webhook handler
  - Integration with wallet service

**Days 4-5**:
- [x] Build RazorpayService (frontend):
  - SDK integration
  - Order creation flow
  - Payment success/failure handling
- [x] Build AddCreditsModal:
  - Quick amount buttons
  - Custom amount input
  - Payment method selection
  - Success/failure screens

**Days 6-7**:
- [x] Test payment flows:
  - Add credits successfully
  - Handle payment failures
  - Webhook delivery
  - Wallet balance updates
- [x] Implement WalletScreen with transaction history

---

### **Phase 7: Video/Audio Calling - Part 1 (Week 8)**

**Days 1-2**:
- [x] Set up Agora account (free tier)
- [x] Implement Agora Module (backend):
  - Token generation service
  - Channel name generation
  - Token expiration (1 hour)

**Days 3-4**:
- [x] Implement Calls Module (backend):
  - Call initiation endpoint (balance check)
  - First call vs regular call logic
  - Call start endpoint (generate Agora token)
  - Call end endpoint

**Days 5-7**:
- [x] Build AgoraService (frontend):
  - SDK initialization
  - Channel join/leave
  - Video/audio enable/disable
  - Event handlers (user joined, left, etc.)
- [x] Test basic video/audio calling

---

### **Phase 8: Video/Audio Calling - Part 2 (Week 9)**

**Days 1-3**:
- [x] Build CallScreen (frontend):
  - Video call UI (remote + local video)
  - Audio call UI (profile photo + audio visualization)
  - Call controls (mute, camera, speaker, end)
  - Call timer display
  - Connection status indicator

**Days 4-5**:
- [x] Implement call billing logic:
  - First call: ₹1 for 5 minutes
  - Regular calls: ₹10 per 5 minutes
  - Recurring billing with Bull Queue
  - Low balance warning (30 seconds before)
  - Auto-disconnect on insufficient balance

**Days 6-7**:
- [x] Implement post-call flow:
  - Call ended screen
  - Rating system (1-5 stars)
  - Feedback input
  - Call history screen
- [x] Test billing scenarios thoroughly

---

### **Phase 9: Agent Mobile App (Week 10)**

**Days 1-2**:
- [x] Set up agent app structure (apps/agent-mobile)
- [x] Build agent authentication:
  - Admin-provided credentials
  - Login screen
  - Profile setup

**Days 3-4**:
- [x] Build agent dashboard:
  - Online/Offline toggle
  - Availability status (Available/Busy/Break)
  - Today's stats (calls, minutes)
  - Earnings tracker

**Days 5-7**:
- [x] Implement incoming call handling:
  - Push notifications for incoming calls
  - Full-screen incoming call UI
  - Accept/Reject buttons
  - 30-second timeout (auto-reject)
- [x] Build agent call screen
- [x] Test user-to-agent call flow end-to-end

---

### **Phase 10: Testing & Bug Fixes (Week 11)**

**Days 1-2**:
- [x] Backend testing:
  - Unit tests for critical services
  - Integration tests for API endpoints
  - Test payment flows
  - Test call billing logic
  - Load testing for matching algorithm

**Days 3-4**:
- [x] Frontend testing:
  - Test all user flows end-to-end
  - Test on different Android devices
  - Test on different network conditions (4G, WiFi, poor connection)
  - Test payment integration
  - Test call quality

**Days 5-7**:
- [x] Bug fixing:
  - Fix UI/UX issues
  - Fix API errors
  - Optimize performance
  - Handle edge cases
  - Fix WebSocket reconnection issues

---

### **Phase 11: Production Preparation (Week 12)**

**Days 1-3**:
- [x] Infrastructure setup:
  - Set up production database (AWS RDS / DigitalOcean)
  - Set up Redis cluster
  - Set up S3 buckets for images
  - Configure CI/CD pipeline (GitHub Actions)
  - Set up error tracking (Sentry)

**Days 4-5**:
- [x] Switch to production services:
  - Razorpay production keys
  - Agora production configuration
  - Real SMS service (Twilio/MSG91)
  - FCM production setup

**Days 6-7**:
- [x] Deployment:
  - Deploy backend to production (AWS EC2/ECS)
  - Set up load balancer
  - Configure SSL certificates
  - Set up monitoring and alerts
  - Deploy database migrations
  - Seed production data

---

### **Phase 12: App Store Launch (Post Week 12)**

**Days 1-3**:
- [x] App store preparation:
  - Build production APK (Android)
  - Create app store listing
  - Screenshots and promotional images
  - App description and keywords

**Days 4-5**:
- [x] Legal and compliance:
  - Privacy policy
  - Terms of service
  - GDPR compliance (if applicable)
  - Age restrictions

**Days 6-7**:
- [x] Submit to Google Play Store
- [x] Monitor for approval/rejection
- [x] Fix any issues raised by Google
- [x] Launch! 🚀

---

## Key Implementation Details

### 1. First Call Pricing (₹1 for 5 minutes)

**Backend Logic** (`packages/api/src/modules/calls/calls.service.ts`):
```typescript
async initiateCall(userId: string, agentId: string, callType: 'video' | 'audio') {
  const user = await this.usersRepository.findOne({ where: { id: userId } });
  const wallet = await this.walletService.getWallet(userId);

  const isFirstCall = !user.isFirstCallUsed;
  const requiredAmount = isFirstCall ? 1.00 : 10.00;

  // Validate balance
  if (wallet.balance < requiredAmount) {
    throw new InsufficientBalanceException();
  }

  // Deduct upfront charge
  await this.walletService.deduct(userId, requiredAmount, 'call',
    `${isFirstCall ? 'First' : 'Regular'} call charge (5 minutes)`);

  // Mark first call as used
  if (isFirstCall) {
    await this.usersRepository.update(userId, { isFirstCallUsed: true });
  }

  // Create call record
  const call = await this.callsRepository.save({
    userId, agentId, callType, isFirstCall,
    chargedAmount: requiredAmount, status: 'initiated'
  });

  // Schedule recurring billing (only for non-first calls)
  if (!isFirstCall) {
    await this.scheduleBillingJob(call.id);
  }

  return call;
}
```

### 2. Recurring Billing (₹10 per 5 minutes)

**Backend Logic** (`packages/api/src/modules/calls/calls.service.ts`):
```typescript
private async scheduleBillingJob(callId: string) {
  // Bull queue job that runs every 5 minutes
  await this.billingQueue.add('recurring-charge', { callId }, {
    repeat: { every: 300000 }, // 5 minutes in milliseconds
    jobId: `billing-${callId}`
  });
}

async processBillingCycle(callId: string) {
  const call = await this.callsRepository.findOne({ where: { id: callId } });

  if (call.status !== 'active') {
    // Stop billing if call ended
    await this.billingQueue.removeRepeatable('recurring-charge',
      { jobId: `billing-${callId}` });
    return;
  }

  const wallet = await this.walletService.getWallet(call.userId);

  if (wallet.balance < 10.00) {
    // Send low balance warning via WebSocket
    this.websocketGateway.sendToUser(call.userId, 'call:low-balance', {
      remainingTime: 30,
      requiredAmount: 10.00
    });

    // Auto-end call after 30 seconds if no credits added
    setTimeout(() => this.autoEndCall(callId), 30000);
    return;
  }

  // Deduct next 5-minute charge
  await this.walletService.deduct(call.userId, 10.00, 'call',
    'Call charge for next 5 minutes');

  // Update call total charge
  await this.callsRepository.update(callId, {
    chargedAmount: call.chargedAmount + 10.00
  });
}
```

### 3. Agent Matching Algorithm

**Backend Logic** (`packages/api/src/modules/matching/matching.service.ts`):
```typescript
async findAgent(userId: string, preferences: { language?: string, callType: 'video' | 'audio' }) {
  // Step 1: Get online agents from Redis
  const onlineAgentIds = await this.presenceService.getOnlineAgents();

  // Step 2: Filter by availability and call type
  let availableAgents = await this.agentsRepository
    .createQueryBuilder('agent')
    .where('agent.id IN (:...ids)', { ids: onlineAgentIds })
    .andWhere('agent.availability_status = :status', { status: 'available' })
    .andWhere(preferences.callType === 'video'
      ? 'agent.video_call_enabled = true'
      : 'agent.audio_call_enabled = true')
    .getMany();

  // Step 3: Filter by language preference
  if (preferences.language) {
    const languageFiltered = availableAgents.filter(agent =>
      agent.languages.includes(preferences.language));

    // Use language-filtered if available, otherwise all available
    availableAgents = languageFiltered.length > 0 ? languageFiltered : availableAgents;
  }

  // Step 4: Sort by load (fewest active calls) and rating
  const sortedAgents = await this.sortByLoad(availableAgents);

  return sortedAgents[0] || null;
}

private async sortByLoad(agents: Agent[]): Promise<Agent[]> {
  const agentsWithLoad = await Promise.all(agents.map(async (agent) => {
    const activeCallCount = await this.redis.get(`agent:${agent.id}:active_calls`) || 0;
    return { agent, load: Number(activeCallCount) };
  }));

  return agentsWithLoad
    .sort((a, b) => {
      if (a.load !== b.load) return a.load - b.load; // Least busy first
      return b.agent.rating - a.agent.rating; // Higher rating first
    })
    .map(item => item.agent);
}
```

### 4. Real-time Presence with Redis

**Data Structure**:
```redis
# Agent online status (expires in 60 seconds, renewed by heartbeat)
SET agent:online:{agentId} "true" EX 60

# Agent availability
SET agent:availability:{agentId} "available|busy|offline"

# Set of all online agents
SADD agents:online {agentId}

# Active calls count per agent
SET agent:{agentId}:active_calls {count}
```

**Backend Implementation** (`packages/api/src/modules/presence/presence.service.ts`):
```typescript
async setAgentOnline(agentId: string) {
  await this.redis.setex(`agent:online:${agentId}`, 60, 'true');
  await this.redis.sadd('agents:online', agentId);
  await this.redis.set(`agent:availability:${agentId}`, 'available');

  await this.agentsRepository.update(agentId, {
    isOnline: true,
    availabilityStatus: 'available',
    lastOnlineAt: new Date()
  });

  // Broadcast to all connected users
  this.websocketGateway.broadcast('agent:status', {
    agentId, isOnline: true, availabilityStatus: 'available'
  });
}

async heartbeat(agentId: string) {
  // Renew expiration
  await this.redis.expire(`agent:online:${agentId}`, 60);
}
```

---

## Testing Strategy

### Backend Testing:
1. **Unit Tests**:
   - All service methods (auth, wallet, calls, matching)
   - Mocked dependencies
   - Target: 80% code coverage

2. **Integration Tests**:
   - API endpoint testing with Supertest
   - Database operations
   - Redis operations
   - WebSocket events

3. **Load Testing**:
   - Concurrent user matching
   - Multiple simultaneous calls
   - Payment processing under load
   - WebSocket connection limits

### Frontend Testing:
1. **Manual Testing**:
   - Test on 3+ Android devices (different screen sizes)
   - Test on Android versions: 10, 11, 12, 13+
   - Test on different network conditions (4G, WiFi, poor connection)

2. **E2E Testing**:
   - Complete user journey (signup → browse → call → payment)
   - Agent journey (login → go online → receive call → complete call)

3. **Performance Testing**:
   - App launch time
   - Screen navigation speed
   - API response times
   - Call connection time
   - Video/audio quality

---

## Security & Compliance

### Security Measures:
1. **API Security**:
   - Rate limiting (100 requests/minute per IP)
   - Input validation (class-validator)
   - SQL injection prevention (TypeORM parameterized queries)
   - XSS prevention (sanitize inputs)
   - CORS configuration (whitelist origins)

2. **Authentication**:
   - JWT with short expiration (15 minutes access, 30 days refresh)
   - Refresh token rotation
   - Logout token blacklist (Redis)
   - OTP rate limiting (max 3 per 10 minutes)

3. **Payment Security**:
   - Razorpay signature verification
   - HTTPS only
   - No card data stored
   - PCI DSS compliance (via Razorpay)

4. **Data Protection**:
   - Encrypt sensitive data at rest
   - TLS 1.2+ for all communications
   - Secure S3 bucket access
   - Phone number masking in UI

### Compliance:
1. **Privacy**:
   - Privacy policy (required for Play Store)
   - User data deletion on request
   - Minimal data collection
   - No data sharing with third parties

2. **Age Restrictions**:
   - 18+ age requirement
   - Age gate in Play Store listing
   - Terms of service agreement

---

## Monitoring & Analytics

### Backend Monitoring:
1. **Error Tracking**: Sentry for exceptions and errors
2. **Performance**: DataDog/New Relic for API response times
3. **Logs**: Centralized logging (Winston → CloudWatch/ELK)
4. **Alerts**: Critical errors, high response times, database issues

### Frontend Analytics:
1. **User Analytics**: Firebase Analytics / Mixpanel
   - User registration
   - Language selection
   - Agent views
   - Call initiations
   - Payment success/failure
   - Call duration
   - Rating submissions

2. **Performance**:
   - App crash rate
   - ANR (Application Not Responding) rate
   - API response times
   - Call quality metrics (Agora analytics)

### Business Metrics:
1. Daily Active Users (DAU)
2. Call success rate
3. Payment success rate
4. Average call duration
5. Revenue per user
6. Agent utilization rate
7. User retention (Day 1, Day 7, Day 30)

---

## Deployment Strategy

### Development Environment:
- Local Docker Compose (PostgreSQL, Redis)
- Mock third-party services
- Hot reload for fast development

### Staging Environment:
- Heroku / DigitalOcean
- Test mode for Razorpay, Agora
- Separate database
- CI/CD auto-deploy on `develop` branch

### Production Environment:
- AWS (EC2/ECS) or DigitalOcean
- Managed PostgreSQL (AWS RDS / DigitalOcean Managed DB)
- Redis Cluster (AWS ElastiCache / DigitalOcean)
- S3 + CloudFront for assets
- Load balancer (AWS ALB)
- Auto-scaling (2-10 instances)
- Automated backups (daily)
- CI/CD deploy on `main` branch (manual approval)

---

## Post-Launch Roadmap

### Phase 13: Enhancements (Weeks 13-16)
1. In-app chat messaging (text)
2. Favorites/bookmarks for agents
3. Scheduled calls (book for later)
4. Referral program (invite friends, get credits)
5. Promotional codes and discounts

### Phase 14: iOS Launch (Weeks 17-20)
1. Build iOS apps (user + agent)
2. Test on iOS devices
3. App Store submission
4. Launch on iOS

### Phase 15: Advanced Features (Weeks 21+)
1. Video messages (async video)
2. Stories/status updates
3. Gifts and virtual items
4. Leaderboards (top agents)
5. AI-powered matching
6. Multi-language UI (not just language preference)

---

## Success Metrics (First 3 Months)

### User Acquisition:
- Target: 10,000 downloads
- Target: 5,000 active users
- Target: 1,000 paying users

### Engagement:
- Target: 50% Day 1 retention
- Target: 30% Day 7 retention
- Target: 20% Day 30 retention
- Target: Average 3 calls per user per week

### Revenue:
- Target: ₹5,00,000 GMV (Gross Merchandise Value)
- Target: 30% take rate (platform fee)
- Target: ₹1,50,000 net revenue

### Quality:
- Target: 4.0+ rating on Play Store
- Target: <1% crash rate
- Target: 90%+ call success rate
- Target: 95%+ payment success rate

---

## Verification & Testing Plan

### Pre-Deployment Checklist:
- [ ] All database migrations run successfully
- [ ] Seed data created (at least 20 test agents)
- [ ] All API endpoints return correct responses
- [ ] Authentication flow works end-to-end
- [ ] Payment integration tested (test mode)
- [ ] Video/audio calls work on 3+ devices
- [ ] Billing logic tested (first call ₹1, regular ₹10/5min)
- [ ] WebSocket reconnection tested
- [ ] Agent app tested end-to-end
- [ ] Error tracking (Sentry) configured
- [ ] Analytics (Firebase) configured
- [ ] SSL certificates installed
- [ ] Environment variables secured
- [ ] Database backups automated
- [ ] CI/CD pipeline working

### Post-Deployment Testing:
1. Register new user (production)
2. Complete onboarding flow
3. Add credits via Razorpay (real payment)
4. Browse agents
5. Initiate video call (first call at ₹1)
6. Test call quality, controls, timer
7. End call and verify charges
8. Initiate second call (₹10 deducted)
9. Test low balance warning
10. Check transaction history
11. Rate call and submit feedback
12. Test agent app (accept/reject calls)

---

## Risk Mitigation

### Technical Risks:
1. **Agora call quality issues**:
   - Mitigation: Use adaptive bitrate, test on poor networks
   - Fallback: Offer audio-only calls for poor connections

2. **Razorpay payment failures**:
   - Mitigation: Retry logic, clear error messages
   - Fallback: Support for UPI apps directly

3. **High server costs**:
   - Mitigation: Auto-scaling, optimize database queries
   - Fallback: Move to cheaper hosting if needed

4. **Database performance**:
   - Mitigation: Add indexes, use connection pooling
   - Fallback: Read replicas for heavy queries

### Business Risks:
1. **Low user acquisition**:
   - Mitigation: Marketing campaigns, referral program
   - Fallback: Partnerships with influencers

2. **Low agent availability**:
   - Mitigation: Recruit more agents, incentivize online time
   - Fallback: Show "busy" message, allow scheduling

3. **High churn rate**:
   - Mitigation: Improve UX, add engagement features
   - Fallback: Retention campaigns, special offers

### Legal Risks:
1. **Content moderation**:
   - Mitigation: Clear community guidelines, reporting system
   - Fallback: Manual review of flagged calls

2. **Age verification**:
   - Mitigation: 18+ requirement in terms, age gate
   - Fallback: ID verification if issues arise

---

## Conclusion

This implementation plan provides a comprehensive, production-ready roadmap for LonelyApp over 10-12 weeks. The incremental approach ensures each feature is fully tested before moving forward, while the modular architecture allows for easy scaling and future enhancements.

**Key Success Factors**:
1. ✅ Clear, improved requirements with all edge cases covered
2. ✅ Robust architecture with scalability in mind
3. ✅ Critical billing logic (₹1 first call, ₹10/5min recurring)
4. ✅ Real-time presence and matching for great UX
5. ✅ Secure payment integration with Razorpay
6. ✅ High-quality video/audio calls with Agora
7. ✅ Agent-side app for seamless operations
8. ✅ Comprehensive testing and monitoring
9. ✅ Production-ready deployment strategy
10. ✅ Post-launch roadmap for growth

**Next Steps**: Upon approval, we'll start with Phase 1 (Week 1) by initializing the monorepo, setting up Docker Compose, and creating the foundational project structure.
