# LonelyApp — Build Status & Work Log

> Last updated: April 22, 2026  
> Reference this file at the start of every chat to know exactly what is built and what is next.

---

## Stack (Quick Reference)

| Layer | Tech |
|-------|------|
| User Mobile | React Native 0.81.5 + Expo 54 |
| Backend | NestJS 10 (TypeScript) |
| Database | PostgreSQL via Supabase (TypeORM) |
| Cache/Queue | Redis + Bull (Upstash) |
| Real-time | Socket.io (/ws namespace, JWT auth) |
| Video/Audio | Agora SDK |
| Payments | Razorpay (orders + webhook) |
| SMS OTP | Twilio |
| State (mobile) | Redux Toolkit + redux-persist |

## Monorepo Layout

```
lonelyapp/
├── apps/
│   ├── user-mobile/       ← Single app for users AND hosts (role-based)
│   └── admin-dashboard/   ← Next.js admin panel (NOT YET BUILT)
└── packages/
    ├── api/               ← NestJS backend
    └── shared/            ← shared types/utils
```

---

## What Is Fully Built (Before April 22 Session)

### Backend — `packages/api/src/modules/`

| Module | File | Status | Notes |
|--------|------|--------|-------|
| auth | auth.controller, auth.service, otp.service | ✅ Complete | OTP → JWT → refresh flow |
| users | users.controller, users.service, user.entity | ✅ Complete | profile, language |
| agents | agents.controller, agents.service, agent.entity | ✅ Complete + Extended | listing, filter, presence + host self-mgmt (April 22) |
| calls | calls.controller, calls.service, call.entity, billing.processor | ✅ Complete | initiate, end, rate, history, Bull billing |
| wallet | wallet.controller, wallet.service, wallet.entity, wallet-transaction.entity | ✅ Complete | balance, transaction ledger, addMoney |
| payments | payments.controller, payments.service, payment.entity | ✅ Complete + Webhook added | Razorpay order + verify + webhook (April 22) |
| agora | agora.service | ✅ Complete | RTC token generation |
| matching | matching.controller, matching.service | ✅ Complete | smart matching (language, rating, availability) |
| presence | presence.controller, presence.service | ✅ Complete | online/offline tracking via Redis |
| websocket | websocket.gateway | ✅ Complete | /ws gateway, JWT auth, rooms |
| notifications | notification.entity | ❌ Stubbed | entity exists, service NOT wired |
| admin | — | ❌ Not built | approval queue, ban, analytics |

### Database Entities (all defined, TypeORM sync)
`users, agents, calls, wallets, wallet_transactions, payments, call_ratings, otp_verifications, admin_users, notifications`

### Mobile — `apps/user-mobile/`

#### Navigation (before April 22)
- `AuthNavigator` — Splash → Onboarding → PhoneLogin → OTPVerification → LanguageSelection
- `MainNavigator` — Bottom tabs: Home (Discover), Calls, Wallet, Profile
- `RootNavigator` — Auth vs Main based on `isAuthenticated`

#### Screens (before April 22)

| Screen | Path | Status |
|--------|------|--------|
| SplashScreen | screens/auth/ | ✅ |
| OnboardingScreen | screens/auth/ | ✅ |
| PhoneLoginScreen | screens/auth/ | ✅ |
| OTPVerificationScreen | screens/auth/ | ✅ |
| LanguageSelectionScreen | screens/auth/ | ✅ (modified April 22) |
| HomeScreen | screens/main/ | ✅ — agent grid, language filter, socket status |
| AgentDetailScreen | screens/main/ | ✅ — real-time status, call buttons |
| CallScreen | screens/main/ | ✅ — Agora RTC, mute/camera, timer, auto-billing |
| PostCallRatingScreen | screens/main/ | ✅ — stars, review, tags |
| CallHistoryScreen | screens/main/ | ✅ — last 50 calls, redial |
| WalletScreen | screens/main/ | ✅ — balance, transactions, AddCreditsModal |
| ProfileScreen | screens/main/ | ✅ — user profile, logout |
| LanguageSettingsScreen | screens/main/ | ✅ |

#### Services (before April 22)
| File | Status |
|------|--------|
| services/api/client.ts | ✅ Axios + JWT interceptor + 401 refresh |
| services/api/auth.api.ts | ✅ sendOTP, verifyOTP, refreshToken, logout |
| services/api/wallet.api.ts | ✅ getBalance, getTransactions, createOrder, verifyPayment, devAddCredits |
| services/api/calls.api.ts | ✅ initiateCall, endCall, rateCall, getHistory |
| services/api/agents.api.ts | ✅ listAgents, getAvailableAgents, getAgent, findMatch |
| services/api/user.api.ts | ✅ updateLanguage, updateProfile |
| services/socket/SocketService.ts | ✅ (extended April 22) |

#### Redux (before April 22)
| Slice | Persisted | State |
|-------|-----------|-------|
| authSlice | ✅ | isAuthenticated, tokens, userId, phoneNumber |
| userSlice | ✅ | currentUser (id, phone, name, language, isFirstCall) |
| agentSlice | ❌ | agents[], selectedAgent, statusOverrides |
| walletSlice | ❌ | balance, transactions |
| callSlice | ❌ | active call data |

#### Components (before April 22)
- `AddCreditsModal` — Razorpay checkout sheet, preset amounts, custom amount ✅
- `LogoMark` ✅
- `AIPortrait` ✅

---

## Work Done in April 22 Chat Session

### Backend Changes

#### `packages/api/src/modules/agents/agent.entity.ts`
Added new fields for host self-registration:
- `userId: string | null` — links agent to user account (unique)
- `kycStatus: KycStatus` enum — `not_submitted | pending | approved | rejected`
- `approvalStatus: ApprovalStatus` enum — `pending | approved | rejected | suspended`
- `trainingCompleted: boolean` — true after 5 training modules completed
- `upiId, bankAccountName, bankAccountNumber, bankIfsc` — payout details
- `availabilitySchedule: Record<string, string[]>` — day → slot[] JSON
- `kycIdDocUrl, kycSelfieUrl` — document upload URLs
- `dateOfBirth: Date`, `interestTags: string[]`

#### `packages/api/src/modules/users/user.entity.ts`
Added:
- `role: 'user' | 'host'` (default: 'user')
- `agentId: string | null` — link to agent record when role = host

#### `packages/api/src/modules/agents/agents.service.ts`
New host self-management methods:
- `registerHost(userId, phone, dto)` — creates agent record linked to user
- `getMyProfile(userId)` — get agent by userId (shared helper)
- `updateMyProfile(userId, dto)` — update any profile fields
- `submitKyc(userId, dto)` — set KYC docs, set kycStatus = PENDING
- `completeTraining(userId)` — set trainingCompleted = true
- `setOnlineStatus(userId, online)` — ACTIVE/OFFLINE (only if approvalStatus = APPROVED)
- `getHostEarnings(userId)` — returns totalEarned, availableBalance, pendingBalance, totalCalls, totalMinutes

#### `packages/api/src/modules/agents/agents.controller.ts`
New endpoints — **all `me/*` routes placed BEFORE `:id` to prevent Express route conflict**:
- `POST /agents/register` — host self-registration
- `GET /agents/me/profile` — get own host profile
- `PATCH /agents/me/profile` — update profile
- `POST /agents/me/kyc` — submit KYC docs
- `POST /agents/me/training-complete` — mark training done
- `PATCH /agents/me/status` — go online/offline `{ online: boolean }`
- `GET /agents/me/earnings` — earnings summary

#### `packages/api/src/modules/payments/payments.service.ts`
Added `handleWebhook(rawBody, signature)`:
- Verifies HMAC-SHA256 signature using `RAZORPAY_WEBHOOK_SECRET` env var
- On `payment.captured` event: finds payment record, credits wallet via `walletService.addMoney`
- Idempotent — skips if payment already CAPTURED

#### `packages/api/src/modules/payments/payments.controller.ts`
Added `POST /payments/webhook` — public route (no JWT), calls `handleWebhook`

---

### Mobile Changes

#### `apps/user-mobile/src/constants/theme.ts`
Added to COLORS:
- `teal: '#43C6AC'` — host brand color
- `tealDark: '#2A9B85'`

#### `apps/user-mobile/src/store/slices/userSlice.ts`
Added to User interface:
- `role: 'user' | 'host'`
- `agentId?: string | null`

#### `apps/user-mobile/src/store/slices/hostSlice.ts` *(new)*
Host Redux state:
- `profile: HostProfile | null` — full host profile (persisted)
- `isOnline: boolean`
- `incomingCall: {...} | null` — incoming call data from socket
- Actions: `setHostProfile, updateHostProfile, setHostOnline, setIncomingCall, clearIncomingCall, clearHost`

#### `apps/user-mobile/src/store/index.ts`
- Added `hostReducer`
- Added `'host'` to persist whitelist

#### `apps/user-mobile/src/services/api/host.api.ts` *(new)*
API calls for host side:
- `register(dto)` → `POST /agents/register`
- `getProfile()` → `GET /agents/me/profile`
- `updateProfile(dto)` → `PATCH /agents/me/profile`
- `submitKyc(dto)` → `POST /agents/me/kyc`
- `completeTraining()` → `POST /agents/me/training-complete`
- `setOnlineStatus(online)` → `PATCH /agents/me/status`
- `getEarnings()` → `GET /agents/me/earnings`

#### `apps/user-mobile/src/services/socket/SocketService.ts`
Added host-side socket support:
- `onIncomingCall(handler)` — listens to `call:incoming` event
- `acceptCall(callId)` — emits `call:accept`
- `rejectCall(callId)` — emits `call:reject`
- `incomingCallHandlers[]` array, cleared on `disconnect()`

#### `apps/user-mobile/src/screens/auth/LanguageSelectionScreen.tsx`
- Changed to single-select (not multi)
- No longer dispatches `setCredentials` directly
- Navigates to new `RolePickerScreen` passing all auth params + selected language
- Exported `LANGUAGES` and `LANGUAGE_LABELS` constants

#### `apps/user-mobile/src/navigation/AuthNavigator.tsx`
- Added `RolePicker` to `AuthStackParamList`
- Added `RolePickerScreen` import and `<Stack.Screen>`

#### `apps/user-mobile/src/screens/auth/RolePickerScreen.tsx` *(new)*
- Two large cards: "I want to chat" (pink) / "I want to earn" (teal)
- On selection: dispatches `setCredentials`, `setUser` (with role), stores tokens in SecureStore
- This dispatch triggers `RootNavigator` to switch from Auth to Main or Host

#### `apps/user-mobile/src/navigation/RootNavigator.tsx`
- Reads `state.user.currentUser?.role`
- `role === 'host'` → renders `HostNavigator`
- `role === 'user'` or undefined → renders `MainNavigator` + modal screens

#### `apps/user-mobile/src/navigation/HostNavigator.tsx` *(new)*
- Stack navigator wrapping tab navigator
- **Initial route logic** (computed from Redux `host` state):
  - No profile → `HostRegistration`
  - Profile but `trainingCompleted = false` → `HostTraining`
  - Profile but `approvalStatus !== 'approved'` → `HostPendingApproval`
  - Approved → `HostTabs`
- **HostTabs** (bottom tabs, teal theme):
  - Dashboard → `HostDashboardScreen`
  - Calls → `CallHistoryScreen` (reused from user side)
  - Wallet → `HostWalletScreen`
  - Profile → `HostProfileScreen`

#### Host Screens Created (`apps/user-mobile/src/screens/host/`)

| Screen | File | What It Does |
|--------|------|--------------|
| HostRegistrationScreen | HostRegistrationScreen.tsx | 5-step wizard: Basic Info → Profile → Documents → Payout → Terms. Calls register + submitKyc + getProfile on submit. |
| HostTrainingScreen | HostTrainingScreen.tsx | 5 mandatory training modules (configurable via `moduleIndex` param). Acknowledge checkbox per module. Last module calls completeTraining(). |
| HostPendingApprovalScreen | HostPendingApprovalScreen.tsx | Shows KYC review steps, polls `getProfile` every 30s, redirects to HostTabs on approval. |
| HostDashboardScreen | HostDashboardScreen.tsx | Go Online/Offline toggle, earnings stats, rating card, tips. Modal overlay for incoming calls with 15s countdown (auto-reject). |
| HostWalletScreen | HostWalletScreen.tsx | Earnings card (available/pending/total), withdraw modal (min ₹500, UPI), transaction list. |
| HostAvailabilityScreen | HostAvailabilityScreen.tsx | Day × slot grid (Mon–Sun × Morning/Afternoon/Evening/Night), saves to `availabilitySchedule`. |
| HostProfileScreen | HostProfileScreen.tsx | KYC status badge, rating, links to Availability screen, logout (clears all Redux + SecureStore). |

---

## File Map — Critical Paths

| Purpose | File |
|---------|------|
| Role-based root routing | `apps/user-mobile/src/navigation/RootNavigator.tsx` |
| Host navigator + initial route logic | `apps/user-mobile/src/navigation/HostNavigator.tsx` |
| User navigator | `apps/user-mobile/src/navigation/MainNavigator.tsx` |
| Auth flow navigator | `apps/user-mobile/src/navigation/AuthNavigator.tsx` |
| Role picker (after language selection) | `apps/user-mobile/src/screens/auth/RolePickerScreen.tsx` |
| Host Redux state | `apps/user-mobile/src/store/slices/hostSlice.ts` |
| Host API calls | `apps/user-mobile/src/services/api/host.api.ts` |
| Socket (user + host events) | `apps/user-mobile/src/services/socket/SocketService.ts` |
| Backend: host endpoints | `packages/api/src/modules/agents/agents.controller.ts` |
| Backend: host business logic | `packages/api/src/modules/agents/agents.service.ts` |
| Backend: Razorpay webhook | `packages/api/src/modules/payments/payments.service.ts` |
| Backend: billing loop | `packages/api/src/modules/calls/billing.processor.ts` |
| Backend: WebSocket gateway | `packages/api/src/modules/websocket/websocket.gateway.ts` |
| Theme / colors | `apps/user-mobile/src/constants/theme.ts` |
| Redux store + persist config | `apps/user-mobile/src/store/index.ts` |

---

## Environment Variables Required

### Backend (`packages/api/.env`)
```
DATABASE_URL=
REDIS_URL=
JWT_SECRET=
JWT_REFRESH_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
AGORA_APP_ID=
AGORA_APP_CERTIFICATE=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
FIRST_CALL_RATE=1.00
REGULAR_CALL_RATE=10.00
NODE_ENV=development
```

### Mobile (`apps/user-mobile/.env`)
```
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
```

---

---

## Work Done in April 22 Chat Session (Admin Panel)

### Backend — `packages/api/src/modules/admin/`

New admin module (`AdminModule`) — registered in `app.module.ts`:

| File | What it does |
|------|-------------|
| `admin.module.ts` | Module with TypeORM repos: AdminUser, Agent, User, Call, WalletTransaction |
| `admin.service.ts` | All admin business logic |
| `admin.controller.ts` | All admin HTTP endpoints |
| `guards/admin-jwt.guard.ts` | Checks JWT has `type: 'admin'` — separate from user JWT |
| `dto/admin.dto.ts` | DTOs: AdminLoginDto, KycReviewDto, UpdateHostStatusDto, UpdateUserStatusDto |

#### Admin Endpoints (`/admin/...`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/admin/auth/login` | Public | Email+password → 8h admin JWT |
| GET | `/admin/dashboard/stats` | AdminJWT | Overview stats |
| GET | `/admin/kyc/pending` | AdminJWT | All hosts with kycStatus=pending |
| PATCH | `/admin/kyc/:agentId/review` | AdminJWT | `{ action, reason? }` — approve/reject |
| GET | `/admin/hosts` | AdminJWT | Paginated host list, search+status filter |
| GET | `/admin/hosts/:id` | AdminJWT | Single host detail |
| PATCH | `/admin/hosts/:id/status` | AdminJWT | Suspend/activate host |
| GET | `/admin/users` | AdminJWT | Paginated user list, search+status filter |
| GET | `/admin/users/:id` | AdminJWT | Single user detail |
| PATCH | `/admin/users/:id/status` | AdminJWT | Ban/unban user |
| GET | `/admin/calls` | AdminJWT | Paginated call logs |
| GET | `/admin/transactions` | AdminJWT | Paginated transaction list |
| GET | `/admin/analytics/revenue` | AdminJWT | Daily revenue + totals, range: 7d/30d/90d |

### Admin Dashboard — `apps/admin-dashboard/` (Next.js 14 App Router)

| Page | Route | Description |
|------|-------|-------------|
| Login | `/login` | Email+password form → stores JWT in localStorage |
| Dashboard | `/` | Stats cards + revenue area chart + KYC alert badge |
| KYC Review | `/kyc` | Cards per pending host, expand for docs, approve/reject with reason |
| Hosts | `/hosts` | Table with search, status filter, suspend/reinstate actions |
| Users | `/users` | Table with search, ban/unban actions |
| Call Logs | `/calls` | Paginated call log table |
| Transactions | `/transactions` | Paginated transaction table |
| Analytics | `/analytics` | Revenue area chart + calls bar chart, 7d/30d/90d toggle |

Supporting files:
- `lib/api.ts` — typed API client (fetch + auth header)
- `lib/auth.tsx` — AuthProvider context, login/logout, redirect guard
- `components/Sidebar.tsx` — nav with KYC badge counter
- `components/AdminLayout.tsx` — wraps all protected pages

**To start admin dashboard:** `cd apps/admin-dashboard && npm run dev` → http://localhost:3001

**First login:** Seed an admin user in DB manually:
```sql
INSERT INTO admin_users (id, email, password_hash, name, role, is_active, created_at, updated_at)
VALUES (gen_random_uuid(), 'admin@lonelyapp.in', '<bcrypt_hash>', 'Admin', 'super_admin', true, NOW(), NOW());
```

---

## What Is NOT Yet Built (Next Tasks)

### Sprint 3 — Admin Panel ✅ COMPLETE
- [x] KYC review queue — approve/reject hosts
- [x] User/agent management: search, ban/unban, view profile
- [x] Call logs metadata table
- [x] Transactions dashboard
- [x] Revenue analytics charts

### Sprint 3 — Safety
- [ ] Report button during active call (`CallScreen.tsx` + `reports.module.ts`)
- [ ] Block user from host side
- [ ] Moderation queue in admin panel

### Sprint 4 — Retention & Growth
- [ ] Favorites system — save favorite hosts, home screen prioritization
- [ ] Referral engine — unique code, ₹20 credit after first recharge
- [ ] Push notifications — Expo push tokens, triggers: incoming call, low balance, payout
- [ ] Anti-leakage keyword filter — pipe/middleware on text inputs

### Sprint 4 — Host Enhancements
- [ ] Host call history screen (currently reuses user CallHistoryScreen — needs host-specific view)
- [ ] Host payout request backend endpoint (`POST /agents/me/payout-request`) — currently stubbed in HostWalletScreen with setTimeout
- [ ] Profile photo upload (currently URL text input — needs camera/gallery)
- [ ] KYC document upload (currently URL text input — needs AWS S3 presigned upload)

### Known Gaps / Tech Debt
- [ ] `notifications` module — entity exists, service not wired, no push token storage
- [ ] `admin` module — not built at all
- [ ] Host wallet transactions — `HostWalletScreen` currently calls `/wallet/transactions` (user wallet), should call agent wallet endpoint
- [ ] WebSocket `call:incoming` event — gateway needs to emit this when a call is initiated by a user to a host (currently gateway may not emit this event)
- [ ] `RAZORPAY_WEBHOOK_SECRET` env var needs to be set in production
- [ ] Coin economy — plan defines coins (50 for ₹49, etc.) but current implementation uses rupees directly. Not a blocker for MVP.

---

## Coin Economy Reference (from Master Plan)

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

| Stage | Host % | Platform % |
|-------|--------|------------|
| First month promo | 70% | 30% |
| Steady state | 55% | 45% |
| Elite (top 10%) | 60%+ | 40%- |

*Current implementation uses ₹ directly (₹1 first call, ₹10/5min). Coin skin can be added later as a display layer.*
