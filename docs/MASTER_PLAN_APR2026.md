# LonelyApp — Master Business & Technical Plan (April 2026)

## Context

This plan synthesizes everything built so far with the strategic direction in `review_latest_plan.md`. The goal is a single source of truth covering business model, product roadmap, technical architecture, and immediate build priorities. The platform is a **two-sided real-time companionship marketplace** — not a social app. Revenue comes from coin-based call consumption; supply quality and leakage prevention are the moat.

---

## 1. Business Model (Canonical)

### Coin Economy
| Pack | Price | Coins |
|------|-------|-------|
| Starter | ₹49 | 50 |
| Popular | ₹99 | 110 |
| Value | ₹199 | 250 |
| Premium | ₹499 | 700 |

| Call Type | Burn Rate |
|-----------|-----------|
| Video Call | 10 coins/min |
| Audio Call | 6 coins/min |

### Revenue Split
| Stage | Host | Platform |
|-------|------|----------|
| First month promo | 70% | 30% |
| Steady state | 55% | 45% |
| Elite performers | 60%+ | 40%- |

### Payout Rules
- 3-day cycle after first verification hold
- Minimum withdrawal: ₹500
- Fraud reserve held for 7 days
- UPI-first payouts

### Financial Milestones
- **Stage 1**: ₹1L/month gross → ~200 active users × ₹500 ARPPU
- **Stage 2**: ₹10L/month → 1,000 users, 40+ hosts, optimized retention
- **Stage 3**: ₹1Cr/month → 10k users × ₹1k/month avg spend

---

## 2. Market Strategy

### Launch: Bangalore-First
- Phase 1: 10-20 hosts, 100 users — manual ops, learn behavior
- Phase 2: 40 hosts, 500 users — optimize retention + payouts
- Phase 3: 100 hosts, 1000+ users — ads + referrals

### Target User Segments
- Tech workers living alone, PG students, night shift workers
- Migrants in Bangalore, language-based companionship seekers

### Host Target Profiles
- College students (21+), homemakers, freelancers
- Regional language speakers, part-time income seekers

### Acquisition
- Users: Instagram reels, referral rewards (₹20 credits after first recharge), local influencers
- Hosts: Meta ads, women job groups, Telegram communities, campus ambassadors

### Host Funnel
`Ad → Landing Page → Apply → KYC → Training → Approval → First Shift → Activation`

---

## 3. Current Build Status (as of April 21, 2026)

### ✅ Fully Built
- User OTP authentication (phone → OTP → JWT)
- Mobile app navigation (Auth flow + Main bottom tabs)
- Agent/host listing with filters (language, status, gender, rating)
- Agent detail screen with real-time status (Socket.io)
- Audio/Video call via Agora SDK
- Active call screen (mute, camera toggle, timer, auto-billing)
- Post-call rating screen
- Call history with quick redial
- Wallet balance display
- Language selection/settings (user-side)
- Redux state management with persistence
- Secure JWT token storage + auto-refresh
- Real-time WebSocket: agent status, call rejection, low balance events
- Backend NestJS API — all core modules
- PostgreSQL schema — 10 entities fully defined
- Bull + Redis job queue for billing every 5 minutes
- Seed data (agents, wallets, test users)

### 🔄 Partially Built
- Wallet recharge (UI skeleton exists, Razorpay backend exists — not wired)
- Agent auto-fallback/rerouting (logic written, untested)
- User profile editing

### ❌ Not Yet Built (Blocking MVP)
1. **Host Registration & KYC flow** (supply side onboarding)
2. **Host Dashboard** (go online, accept/reject calls, earnings view)
3. **Host Wallet + Payout pages** (withdraw, UPI management, history)
4. **Availability Scheduler** (host sets available hours)
5. **Admin Approval Panel** (KYC review, host/user management, ban)
6. **Wallet Recharge completion** (Razorpay UI + webhook confirmation)
7. **Favorites system** (save hosts, notify when online)
8. **Referral engine** (code generation, credit attribution)
9. **Report / Block / Safety tools** (during-call report button, moderation queue)
10. **Anti-leakage chat detection** (keyword blocking in any text fields)
11. **Analytics event tracking** (D1/D7/D30 retention, CAC, ARPPU)
12. **Push notifications** (call requests, low balance, host online)

---

## 4. Technical Architecture (Canonical)

### Stack
| Layer | Technology |
|-------|-----------|
| User Mobile | React Native 0.81.5 + Expo 54 |
| Admin Dashboard | Next.js (admin-dashboard app) |
| Backend API | NestJS 10 (TypeScript) |
| Database | PostgreSQL via Supabase (TypeORM) |
| Cache / Queue | Redis + Bull (Upstash) |
| Real-time | Socket.io (NestJS Gateway, /ws namespace) |
| Video/Audio | Agora SDK (RTC tokens per call) |
| Payments | Razorpay (orders, webhooks, UPI) |
| SMS OTP | Twilio |
| Storage | AWS S3 (KYC docs, profile photos) |
| State (mobile) | Redux Toolkit + redux-persist |

### Monorepo Layout
```
lonelyapp/
├── apps/
│   ├── user-mobile/       ← React Native (Expo) — SINGLE APP (users + hosts)
│   └── admin-dashboard/   ← Next.js — admin panel
└── packages/
    ├── api/               ← NestJS backend
    └── shared/            ← shared types/utils
```

> **Architecture Decision: Single App, Role-Based Navigation**
> Users and hosts share one app. After OTP login, a role picker ("I want to chat" / "I want to earn") sets `role: 'user' | 'host'` in Redux. `RootNavigator` routes to `MainNavigator` (user tabs) or `HostNavigator` (host tabs) based on role. This is the Airbnb/Uber model — reduces maintenance, eliminates host acquisition friction, shares all auth/wallet/socket code.
>
> `apps/agent-mobile/` is **deprecated** — all host screens move into `apps/user-mobile/`.

### Key Backend Modules (packages/api/src/modules/)
| Module | Status | Notes |
|--------|--------|-------|
| auth | ✅ Complete | OTP, JWT, refresh |
| users | ✅ Complete | profile, language |
| agents | ✅ Complete | list, filter, presence |
| calls | ✅ Complete | initiate, end, rate, history, billing queue |
| wallet | ✅ Complete | balance, transaction ledger |
| payments | 🔄 Partial | Razorpay order creation — no webhook handler |
| agora | ✅ Complete | token generation |
| websocket | ✅ Complete | /ws gateway, JWT auth, rooms |
| matching | ✅ Complete | smart matching (language, rating, availability) |
| presence | ✅ Complete | online/offline tracking |
| notifications | ❌ Not wired | entity exists, service stubbed |
| admin | ❌ Not built | approval queue, ban, analytics |

### Real-Time Call Flow
```
User taps Call → POST /calls/initiate
  → Check agent availability (presence service)
  → Validate wallet balance
  → Create Call entity (status: ringing)
  → Generate Agora token
  → Emit socket event to agent room
  → Start Bull billing job (every 5 min)
Agent accepts → PATCH /calls/{id}/status
  → Update call status: connected
  → Both join Agora channel
During call → Bull job fires every 5 min
  → Deduct coins from user wallet
  → If balance < 1 min remaining → emit call:low-balance socket
User/agent ends → POST /calls/{id}/end
  → Calculate final charge
  → Update wallet ledger (user debit + agent credit)
  → Stop Bull job
  → Emit call:ended socket
  → Trigger rating screen
```

### Database Entities (PostgreSQL)
`users, agents, calls, wallets, wallet_transactions, payments, call_ratings, otp_verifications, admin_users, notifications`

---

## 5. Immediate Build Plan (Prioritized)

### Sprint 1 — Complete the Money Loop (Critical Path)
**Goal**: User can pay, host can earn and withdraw.

1. **Wallet Recharge UI** (`apps/user-mobile`)
   - Coin pack selection grid (₹49/₹99/₹199/₹499)
   - Razorpay checkout sheet integration
   - Webhook confirmation → wallet credit
   - Files: `WalletScreen.tsx`, `payments.api.ts`, `packages/api/src/modules/payments/`

2. **Razorpay Webhook Handler** (`packages/api`)
   - `POST /payments/webhook` — verify signature, credit wallet on `payment.captured`
   - File: `payments.controller.ts`, `payments.service.ts`

### Sprint 2 — Host Supply Side
**Goal**: Hosts can register, get verified, go online, earn.

3. **Host Registration Wizard** (`apps/user-mobile/src/screens/host/`)
   - Role picker screen after OTP: "I want to chat" / "I want to earn" → sets Redux role
   - Step 1: Name, DOB (18+ check), gender, languages spoken
   - Step 2: Bio, skills/interest tags, availability schedule
   - Step 3: Photo upload (profile pic + verification selfie)
   - Step 4: Government ID upload (Aadhaar/PAN)
   - Step 5: Bank/UPI details, terms acceptance
   - Backend: `PATCH /agents/me/profile`, `POST /agents/me/kyc`
   - Files: `HostRegistrationScreen.tsx` (multi-step wizard), `HostPendingApprovalScreen.tsx`

4. **Host Training Modules** (`apps/user-mobile/src/screens/host/`)
   - 5 mandatory screens between registration and dashboard unlock:
     1. Communication quality & tone
     2. Boundaries & safety (what to do if user gets inappropriate)
     3. How to earn more (ratings, repeat users, online hours)
     4. Handling abusive users (use report/end call)
     5. No off-platform contact (why it matters, consequences)
   - Each module has a short read + "I understand" acknowledgement
   - Completion stored as `host.trainingCompleted: boolean` in agent entity
   - File: `HostTrainingScreen.tsx` (configurable per module index)

5. **KYC Upload System** (`packages/api`)
   - S3 presigned URL for ID document + selfie upload
   - Admin KYC review queue endpoint
   - File: `packages/api/src/modules/agents/kyc.service.ts`

6. **Host Dashboard** (`apps/user-mobile/src/screens/host/`)
   - New `HostNavigator` with tabs: Dashboard / Calls / Wallet / Profile
   - `RootNavigator` routes here when `role === 'host'` and `status !== 'pending'`
   - Go Online/Offline toggle → `PATCH /agents/me/status`, updates Redis presence
   - Incoming call request overlay (accept/reject within 15s, auto-reject on timeout)
   - Today's earnings + active call counter
   - Files: `HostDashboardScreen.tsx`, `HostIncomingCallScreen.tsx`, `HostNavigator.tsx`

7. **Host Wallet + Payout Pages** (`apps/user-mobile/src/screens/host/`)
   - Available balance, pending balance, total earned
   - Withdraw request form (min ₹500, UPI ID input)
   - Payout history list with status (pending/paid/rejected)
   - Estimated next payout date
   - Files: `HostWalletScreen.tsx`, `HostPayoutScreen.tsx`

8. **Availability Scheduler** (`apps/user-mobile/src/screens/host/`)
   - Day-of-week × time slot grid selector
   - Stored in agent profile, consumed by matching service for smart routing
   - File: `HostAvailabilityScreen.tsx`

### Sprint 3 — Admin & Safety
**Goal**: Platform can moderate and operate safely.

9. **Admin Panel** (`apps/admin-dashboard`)
   - KYC review queue: approve/reject with reason
   - User/agent management: search, ban, view profile
   - Call logs metadata table
   - Transactions dashboard
   - Revenue analytics charts (daily GMV, host earnings)
   - Fraud alerts feed

10. **Report / Block System** (`apps/user-mobile` + API)
    - Report button during active call
    - Block user from agent side
    - Moderation queue in admin panel
    - Files: `CallScreen.tsx` (add report button), `reports.module.ts`

### Sprint 4 — Retention & Growth
**Goal**: Users come back, invite friends, hosts earn more.

11. **Favorites System**
    - Save favorite hosts, see them first on Home
    - Push notification when favorite host goes online
    - Files: `HomeScreen.tsx`, `AgentDetailScreen.tsx`, `user.api.ts`

12. **Referral Engine**
    - Generate unique referral code per user
    - `POST /referrals/apply` — credit ₹20 after referee's first recharge
    - Display in ProfileScreen
    - Files: `referrals.module.ts`, `ProfileScreen.tsx`

13. **Push Notifications**
    - Expo push tokens stored at login
    - Triggers: incoming call request, low balance warning, favorite host online, payout processed
    - Files: `notifications.service.ts`, `App.tsx` (token registration)

14. **Anti-Leakage Keyword Filter**
    - Middleware on any user-submitted text fields (bio, review, chat if added)
    - Block: phone patterns, `@handle`, `wa.me`, `t.me`, `dm me`, `direct call`
    - Files: `common/pipes/leakage-filter.pipe.ts`

15. **Analytics Event Tracking**
    - Log events: `app_open`, `call_initiated`, `call_completed`, `recharge_completed`, `referral_applied`
    - Use simple event table in PostgreSQL initially
    - Files: `analytics.module.ts`

---

## 6. Host Performance Score (Matching Priority)

Compute score for matching algorithm:
- Response time (lower = better): weight 25%
- Acceptance rate: weight 20%
- Average rating: weight 25%
- Repeat user rate: weight 15%
- Online hours/week: weight 15%

Score determines ranking in Browse feed and matching priority. Bonus tier for top 10% → gets traffic boost + higher payout %.

---

## 7. Matching Logic (Existing Service Enhancement)

Current `matching.service.ts` has basic implementation. Enhance with:
1. Filter: online + language match (hard filter)
2. Score-sort: host performance score descending
3. Affinity boost: if user called this host before → +10 points
4. New host boost: if host has < 10 calls → +5 points (controlled traffic)
5. Target: match within 20 seconds; auto-fallback to next if agent rejects

---

## 8. Trust & Safety Rules

| Rule | Enforcement |
|------|-------------|
| No nudity | Future AI frame detection |
| No off-platform contact | Keyword filter + payout hold |
| Age 18+ users, 21+ hosts | OTP + KYC DOB check |
| No harassment | Report button → admin queue |
| No recording threats | Host training + T&C |
| No minors | KYC mandatory for hosts |

---

## 9. What NOT to Build (Scope Control)

- ❌ Livestream rooms
- ❌ AI avatars / synthetic hosts
- ❌ Social feed
- ❌ Gifting economy (beyond basic coins)
- ❌ Messaging/chat (until call retention is strong)
- ❌ Category explosion (keep 1 product type: companionship calls)

---

## 10. Key Metrics to Instrument First

| Metric | How |
|--------|-----|
| D1/D7/D30 retention | Analytics events + user.lastActiveAt |
| Recharge conversion % | Payment funnel events |
| ARPPU | wallet_transactions aggregate |
| Calls per user/week | calls table aggregate |
| Host avg earnings/day | wallet_transactions for agents |
| Avg match time | calls.createdAt → calls.connectedAt delta |
| Leakage reports | reports table count |

---

## 11. Critical Files Reference

| Area | File Path |
|------|-----------|
| Root navigator (role routing) | `apps/user-mobile/src/navigation/RootNavigator.tsx` |
| Host navigator (new) | `apps/user-mobile/src/navigation/HostNavigator.tsx` |
| User navigation | `apps/user-mobile/src/navigation/MainNavigator.tsx` |
| Agent slice | `apps/user-mobile/src/store/slices/agentSlice.ts` |
| Socket service | `apps/user-mobile/src/services/socket/SocketService.ts` |
| API client | `apps/user-mobile/src/services/api/client.ts` |
| Calls service (backend) | `packages/api/src/modules/calls/calls.service.ts` |
| Billing processor | `packages/api/src/modules/calls/billing.processor.ts` |
| WebSocket gateway | `packages/api/src/modules/websocket/websocket.gateway.ts` |
| Matching service | `packages/api/src/modules/matching/matching.service.ts` |
| Payments service | `packages/api/src/modules/payments/payments.service.ts` |
| Seed data | `packages/api/src/database/seeds/initial-seed.ts` |
| DB entities | `packages/api/src/modules/*/` (one entity per module) |

---

## 12. Verification Checklist (End-to-End Test)

1. **Auth**: New phone → OTP → logged in, JWT stored
2. **Browse**: Home shows agents, filter by language works, status reflects socket updates
3. **Call**: Tap audio call → agent accepts → timer runs → coins deduct every 5 min → low balance warning
4. **End call**: Rating screen appears, wallet shows updated balance
5. **Recharge**: Wallet screen → select pack → Razorpay sheet → complete → coins credited
6. **Host flow**: OTP → "I want to earn" → Registration wizard → Training modules (5) → Pending approval screen → Admin approves → Host Dashboard unlocks → go online → receive call request → accept → earn coins → withdraw
7. **Admin**: Login → see KYC queue → approve host → host appears in app
8. **Referral**: User shares code → friend signs up and recharges → both get credits
9. **Safety**: Report during call → appears in admin moderation queue

---

## 13. Strategic Principles (Non-Negotiable)

> "Do not optimize for installs. Optimize for: paying repeat users, happy earning hosts, low leakage, fast match times, safe platform trust."

- The platform is a **marketplace operations company** first, software second
- Every feature must serve one of: retention, supply quality, leakage prevention, or match speed
- Coin economy buffers price resistance — protect it
- Host earnings drive supply — fast payouts are a retention tool, not a nice-to-have
