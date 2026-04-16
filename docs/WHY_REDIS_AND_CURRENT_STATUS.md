# Why Redis? Current Status & Next Steps

**Date:** April 17, 2026
**Current Status:** Week 2, Day 3 Complete ✅

---

## 🤔 Why Do We Need Redis? (PostgreSQL is for Database)

You're right - **PostgreSQL is your main database**. So why Redis?

### **PostgreSQL vs Redis - Different Jobs:**

| Feature | PostgreSQL | Redis |
|---------|-----------|-------|
| **Type** | Permanent Database | In-Memory Cache |
| **Speed** | Good (milliseconds) | Super Fast (microseconds) |
| **Data Storage** | Disk (permanent) | RAM (temporary) |
| **Use Case** | Store all data forever | Store temporary data |
| **Cost** | 💰💰 (expensive for reads) | 💰 (cheap for reads) |

---

## 🎯 Why LonelyApp Needs Redis - Specific Use Cases:

### **1. Real-Time Agent Presence** ⭐ **MOST IMPORTANT**
**Problem:** How do you know if an agent is online RIGHT NOW?

**Without Redis:**
```sql
-- Check database every second
SELECT status FROM agents WHERE id = 'agent123'
-- This is SLOW and hits database 1000s of times per minute!
```

**With Redis:**
```javascript
// Lightning fast! Stored in RAM
await redis.set('agent:online:agent123', 'true', 'EX', 300) // Expires in 5 min
await redis.get('agent:online:agent123') // Instant check!
```

**Why it matters:**
- User sees "🟢 Available" or "🔴 Offline" instantly
- No database overload
- Auto-expires if agent disconnects

---

### **2. Session Management & JWT Token Storage**
**Problem:** Track logged-in users across multiple devices

**With Redis:**
```javascript
// Store user session
await redis.set('session:user123', JSON.stringify({
  userId: 'user123',
  deviceToken: 'fcm_token_abc',
  lastActive: Date.now()
}), 'EX', 86400) // 24 hours

// Check if logged in (instant!)
const session = await redis.get('session:user123')
```

**Why it matters:**
- Fast login checks
- Logout from all devices
- Prevent duplicate logins

---

### **3. OTP Verification** 📱
**Problem:** Store OTP codes temporarily (10 minutes)

**Without Redis:**
```sql
-- Save to database
INSERT INTO otp_verifications (phone, otp, expires_at)
-- Database gets filled with expired OTPs (cleanup nightmare!)
```

**With Redis:**
```javascript
// Auto-deletes after 10 minutes!
await redis.set('otp:+919876543210', '123456', 'EX', 600)

// Verify
const storedOTP = await redis.get('otp:+919876543210')
if (storedOTP === userInput) { /* Success! */ }
```

**Why it matters:**
- OTPs auto-expire (no manual cleanup)
- Lightning-fast verification
- No database clutter

---

### **4. API Rate Limiting** 🛡️
**Problem:** Prevent spam (e.g., someone requesting 1000 OTPs)

**With Redis:**
```javascript
// Allow max 3 OTP requests per 10 minutes
const count = await redis.incr('ratelimit:otp:+919876543210')
await redis.expire('ratelimit:otp:+919876543210', 600)

if (count > 3) {
  throw new Error('Too many OTP requests. Try again in 10 minutes.')
}
```

**Why it matters:**
- Prevent abuse
- Protect your SMS costs
- Instant rate limit checks

---

### **5. Call Queue Management** 📞
**Problem:** When a user requests a call, match them with an available agent

**With Redis (Bull Queue):**
```javascript
// Add to queue
await callQueue.add('match-agent', {
  userId: 'user123',
  preferences: { language: 'hi', gender: 'female' }
})

// Worker processes queue
await callQueue.process('match-agent', async (job) => {
  const agent = await findAvailableAgent(job.data.preferences)
  await initiateCall(job.data.userId, agent.id)
})
```

**Why it matters:**
- Background job processing
- Retry failed matches
- Don't block API responses

---

### **6. Caching Expensive Queries** 🚀
**Problem:** Agent list doesn't change every second, but users query it constantly

**Without Redis:**
```javascript
// Every request hits database (SLOW!)
const agents = await db.query('SELECT * FROM agents WHERE status = active')
```

**With Redis:**
```javascript
// Cache for 5 minutes
let agents = await redis.get('cache:active-agents')
if (!agents) {
  agents = await db.query('SELECT * FROM agents WHERE status = active')
  await redis.set('cache:active-agents', JSON.stringify(agents), 'EX', 300)
}
```

**Why it matters:**
- 100x faster responses
- Reduce database load
- Save money on database costs

---

### **7. Live Call State** 📡
**Problem:** During a call, track who's connected in real-time

**With Redis:**
```javascript
// User joins call
await redis.hset('call:call123', 'user', 'connected')
await redis.hset('call:call123', 'agent', 'connected')
await redis.hset('call:call123', 'startTime', Date.now())

// Check call status instantly
const callState = await redis.hgetall('call:call123')
// { user: 'connected', agent: 'connected', startTime: '1776366694157' }
```

**Why it matters:**
- Real-time call monitoring
- Instant disconnect detection
- Track call duration

---

## 📊 Summary: PostgreSQL + Redis Working Together

```
USER REQUESTS CALL
     ↓
[API Server]
     ↓
1. Check Redis: Is agent online? ✅ FAST!
     ↓
2. Create Call in PostgreSQL (permanent record)
     ↓
3. Store call state in Redis (temporary, fast access)
     ↓
4. Add to Bull Queue (background processing)
     ↓
5. Agent receives notification via Redis Pub/Sub
     ↓
CALL HAPPENS
     ↓
6. Update call duration in Redis (every second)
     ↓
CALL ENDS
     ↓
7. Save final call details to PostgreSQL
     ↓
8. Delete temporary Redis data
```

**PostgreSQL:** Long-term storage (users, calls, payments, history)
**Redis:** Real-time operations (presence, sessions, queues, cache)

---

## ✅ What We've Actually Completed (Verification)

Let me verify against the original plan...

### **Week 1: Project Setup** ✅ 100% Complete
- ✅ Turborepo monorepo
- ✅ Docker Compose setup
- ✅ NestJS backend infrastructure
- ✅ Redis service with TLS support
- ✅ User mobile app foundation (56% structure)

### **Week 2, Days 1-3: Database Layer** ✅ 100% Complete (Just Finished!)
- ✅ Created 10 database entities:
  1. User
  2. Agent
  3. Wallet
  4. WalletTransaction
  5. Call
  6. CallRating
  7. Payment
  8. OTPVerification
  9. Notification
  10. AdminUser
- ✅ Generated initial migration
- ✅ Ran migration (all tables created in Supabase)
- ✅ Created seed data (3 users, 4 agents, wallets, calls, ratings)
- ✅ Database indexes (auto-created by TypeORM)

**Changes from original plan:**
- 🔄 **Using Supabase** instead of local Docker PostgreSQL (better for development!)
- 🔄 **Using Upstash Redis** instead of local Docker Redis (cloud-based!)

---

## 🎯 What's Next: Backend APIs vs UI

### **Development Order:**

```
CURRENT STATUS
    ↓
Week 2, Days 4-7: Authentication APIs ⏳ NEXT
    ↓
Week 3: Core Backend APIs (Users, Agents, Wallet)
    ↓
Week 4-5: Call & Payment APIs
    ↓
Week 6-8: WebSocket, Agora Integration
    ↓
Week 9-11: Complete Mobile UI & Connect APIs
    ↓
Week 12: Testing & Deployment
```

### **Why Backend First?**

**You're probably thinking:** *"Can't I just build the UI now?"*

**Answer:** You COULD, but it would be useless without APIs!

**Here's why:**

| If You Build UI First | If You Build Backend First |
|----------------------|---------------------------|
| ❌ Can't actually login (no OTP API) | ✅ Can test APIs with Postman/Insomnia |
| ❌ Can't see real agents (no data) | ✅ Can verify data in Supabase |
| ❌ Can't make calls (no Agora integration) | ✅ Can build one feature at a time |
| ❌ Have to rebuild when API changes | ✅ UI just consumes ready APIs |
| ❌ Can't test anything | ✅ Can write automated tests |

**The mobile app structure is already 56% done!** We just need to:
1. Build the backend APIs
2. Connect the existing screens to real APIs
3. Add missing UI components

---

## 📱 Can You Run the App Now?

### **What You CAN Do Right Now:**

#### **1. View Database in Supabase** ✅
- Go to https://supabase.com/dashboard
- See all 10 tables with test data
- Browse users, agents, wallets, calls

#### **2. Test API Server** ✅
```bash
cd "c:\claude work\lonelyapp"
npm run dev
```
- Visit: http://localhost:3000
- Visit: http://localhost:3000/api/docs (Swagger)
- Test health endpoint: http://localhost:3000/api/health

#### **3. Run Mobile App (Basic)** ⚠️ Partially
```bash
cd "c:\claude work\lonelyapp\apps\user-mobile"
npm install
npm start
```
**What works:**
- ✅ App opens
- ✅ Navigation structure
- ✅ Screen layouts

**What DOESN'T work yet:**
- ❌ Login (no OTP API)
- ❌ See real agents (no agent listing API)
- ❌ Make calls (no call API)
- ❌ Add money (no payment API)

---

## 🚀 When Can You Actually Use the App?

### **Milestone 1: Basic Login** (Week 2, Day 7 - 4 days away)
After building Auth APIs:
- ✅ Enter phone number
- ✅ Receive OTP (via MSG91 or mock)
- ✅ Verify OTP
- ✅ Get logged in
- ✅ See your profile

### **Milestone 2: Browse Agents** (Week 3 - 1 week away)
After building Agent APIs:
- ✅ See list of agents
- ✅ Filter by language
- ✅ See agent ratings
- ✅ View agent profiles

### **Milestone 3: Make Calls** (Week 6-8 - 4-6 weeks away)
After building Call + Agora APIs:
- ✅ Initiate video call
- ✅ Connect with agent
- ✅ Talk and see each other
- ✅ End call
- ✅ Get charged automatically

### **Milestone 4: Full App** (Week 12 - 10 weeks away)
Complete working product:
- ✅ Everything works
- ✅ Ready to deploy
- ✅ Ready for users

---

## 📋 Updated Progress Summary

| Week | Task | Status | When You Can Test |
|------|------|--------|-------------------|
| **1** | Project setup | ✅ Complete | Can view code structure |
| **2 (Days 1-3)** | Database setup | ✅ Complete | Can view data in Supabase |
| **2 (Days 4-7)** | Auth APIs | ⏳ **NEXT** | **Can login to app** |
| **3** | Core APIs | ⏳ Pending | Can browse agents |
| **4-5** | Call & Payment | ⏳ Pending | Can add money |
| **6-8** | Video calling | ⏳ Pending | **Can make real calls** |
| **9-11** | Complete UI | ⏳ Pending | **Fully functional app** |
| **12** | Testing & Deploy | ⏳ Pending | **Launch!** |

**Current Progress:** Week 2, Day 3 (10% of total project)

---

## 🎯 Next Steps - Authentication APIs

I'll build these 4 endpoints:

1. **POST /api/v1/auth/send-otp**
   - Input: Phone number
   - Output: OTP sent via SMS
   - Uses: Redis (store OTP), MSG91 (send SMS)

2. **POST /api/v1/auth/verify-otp**
   - Input: Phone + OTP
   - Output: JWT tokens (access + refresh)
   - Uses: Redis (verify OTP), PostgreSQL (create/find user)

3. **POST /api/v1/auth/refresh**
   - Input: Refresh token
   - Output: New access token
   - Uses: JWT verification

4. **GET /api/v1/users/me**
   - Input: JWT token
   - Output: User profile
   - Uses: PostgreSQL (fetch user data)

**After these are built:** You can actually login to the mobile app! 🎉

---

## 📝 Questions Answered:

### Q: Why Redis?
**A:** For real-time features (agent presence, OTP, sessions, caching, queues). PostgreSQL is too slow for these.

### Q: Did we follow the docs correctly?
**A:** YES! Except we used cloud databases (Supabase + Upstash) instead of local Docker, which is BETTER.

### Q: Build UI or backend first?
**A:** Backend first. The UI structure exists but needs APIs to be functional.

### Q: When can I test the app?
**A:**
- **Right now:** View database, test API health
- **After Auth APIs (4 days):** Login to mobile app
- **After all APIs (6-8 weeks):** Fully functional app

---

Ready to build the Authentication APIs? 🚀
