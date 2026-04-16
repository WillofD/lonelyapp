# 🚀 QUICKSTART - Run LonelyApp in 5 Minutes

## 📍 All Planning & Documentation

Your complete planning and guides are stored in:

```
c:\claude work\lonelyapp\docs\
├── IMPLEMENTATION_PLAN.md  ← Full 10-12 week plan
├── GETTING_STARTED.md      ← Detailed development guide
└── ARCHITECTURE.md         ← System architecture

Original plan: C:\Users\Divya\.claude\plans\buzzing-percolating-curry.md
```

---

## ⚡ Run the App RIGHT NOW

### Step 1: Install Dependencies (2 minutes)

```bash
# Open terminal in: c:\claude work\lonelyapp

# Install root dependencies
npm install

# Install backend dependencies
cd packages/api
npm install
cd ../..
```

### Step 2: Start Docker Services (1 minute)

```bash
# Start PostgreSQL & Redis
npm run docker:up

# Wait for "healthy" status (30 seconds)
```

### Step 3: Start Backend Server (30 seconds)

```bash
cd packages/api
npm run dev
```

**You'll see:**
```
🚀 LonelyApp API is running!

📡 Server: http://localhost:3000
📚 API Docs: http://localhost:3000/api/docs
🔌 API Base: http://localhost:3000/api/v1

Environment: development
```

### Step 4: Test It! (1 minute)

**Open in browser:**

1. **API Root**: http://localhost:3000/api
   ```json
   {
     "name": "LonelyApp API",
     "version": "1.0.0",
     "status": "running"
   }
   ```

2. **Health Check**: http://localhost:3000/api/health
   ```json
   {
     "status": "ok",
     "timestamp": "2024-...",
     "uptime": 12.34
   }
   ```

3. **Swagger Docs**: http://localhost:3000/api/docs
   - Full API documentation
   - Test endpoints interactively

4. **pgAdmin** (Database GUI): http://localhost:5050
   - Email: `admin@lonelyapp.local`
   - Password: `admin`

5. **Redis Commander**: http://localhost:8081
   - View Redis data visually

---

## 🎯 What We Have Right Now

✅ **Backend Server (NestJS)**
- Health check endpoints
- Swagger documentation
- PostgreSQL connection ready
- Redis connection ready
- JWT authentication setup (ready to use)

❌ **Not Yet Built (Coming Soon)**
- Database tables (Week 1, Days 3-4)
- Mobile apps (Week 1, Days 5-7)
- Authentication endpoints (Week 2)
- Calling features (Week 8-9)

---

## 📱 Mobile Apps (When Ready)

### User Mobile App
```bash
cd apps/user-mobile
npm start

# Then:
# - Press 'a' for Android emulator
# - Or scan QR code with Expo Go app
```

### Agent Mobile App
```bash
cd apps/agent-mobile
npm start
```

**Status**: Will be initialized in Week 1, Days 5-7

---

## 🧪 Testing as We Build

### Every time I add a feature, you'll:

1. **See the code** I write (with explanations)
2. **Run it immediately**
3. **Test the results** (browser/Postman/Swagger)
4. **View the data** (pgAdmin for database, Redis Commander for cache)

### Example: When I add user registration

**I'll write:**
```typescript
// packages/api/src/modules/auth/auth.controller.ts
@Post('send-otp')
async sendOtp(@Body() dto: SendOtpDto) {
  return this.authService.sendOtp(dto);
}
```

**You'll test:**
1. Open Swagger: http://localhost:3000/api/docs
2. Find `POST /auth/send-otp`
3. Click "Try it out"
4. Enter: `{ "phoneNumber": "9876543210", "countryCode": "+91" }`
5. Click "Execute"
6. See OTP in terminal (test mode)
7. Check database in pgAdmin for OTP record

**You'll learn:**
- How NestJS controllers work
- How DTOs validate input
- How services handle business logic
- How data is stored in PostgreSQL

---

## 🔄 Development Workflow

### Daily Routine:

**Morning (5 min):**
```bash
# Terminal 1: Start Docker
cd "c:\claude work\lonelyapp"
npm run docker:up

# Terminal 2: Start backend
cd packages/api
npm run dev
```

**During Development:**
- I write code
- You save files (or I commit)
- Backend auto-reloads (2 seconds)
- You test immediately
- See results in real-time!

**Evening (1 min):**
```bash
# Stop Docker to free resources
npm run docker:down
```

---

## 📊 What You Can See Right Now

### 1. Running Services

```bash
# Check Docker containers
docker ps

# Should see:
# - lonelyapp_postgres (port 5432)
# - lonelyapp_redis (port 6379)
# - lonelyapp_pgadmin (port 5050)
# - lonelyapp_redis_commander (port 8081)
```

### 2. Database (pgAdmin)

1. Open: http://localhost:5050
2. Login: `admin@lonelyapp.local` / `admin`
3. Add server:
   - Name: `LonelyApp Dev`
   - Host: `lonelyapp_postgres`
   - Port: `5432`
   - Database: `lonelyapp_dev`
   - Username: `lonelyapp`
   - Password: `lonelyapp_dev_password`
4. Explore database (currently empty, we'll add tables next!)

### 3. Redis (Redis Commander)

1. Open: http://localhost:8081
2. See Redis data in real-time
3. Currently empty, will fill up with:
   - Agent presence data
   - Session tokens
   - Queue jobs

### 4. API Logs (Terminal)

Watch your terminal where `npm run dev` is running:
- See all HTTP requests
- See database queries (if enabled)
- See errors in real-time
- See custom logs

---

## 🎓 Learning While Building

### As I code, I'll explain:

**Week 1-2 (Database & Auth):**
- How PostgreSQL tables are created
- How TypeORM migrations work
- How JWT authentication works
- How OTP verification works
- How to hash passwords with bcrypt

**Week 3-4 (Agents & Presence):**
- How Redis stores real-time data
- How WebSocket connections work
- How to track online/offline status
- How to broadcast events to all users

**Week 5-7 (Matching & Payments):**
- How matching algorithms work
- How Razorpay integration works
- How to verify payment signatures
- How wallet transactions work

**Week 8-10 (Video Calling):**
- How Agora RTC works
- How to generate video call tokens
- How to handle call billing
- How WebRTC works behind the scenes

### Ask Anytime!

Questions like:
- "Why are we using Redis here?"
- "How does this decorator work?"
- "What's the difference between PUT and PATCH?"
- "Why TypeORM instead of Prisma?"

I'll explain concepts as we go! 📚

---

## 🎬 Ready to Continue?

Now that you understand how to run and test everything, I'll continue with:

**Next: Week 1, Days 3-4**
1. Create database entities (User, Agent, Wallet, Call, Payment)
2. Write migrations
3. Seed test data
4. **You'll see tables appear in pgAdmin!**

Then I'll teach you:
- How entities map to database tables
- How migrations version control your database
- How to seed test data
- How to query data with TypeORM

**Say "continue" and I'll start building the database layer!** 🚀

---

## 📝 Quick Commands Reference

```bash
# Start everything
npm run docker:up
cd packages/api && npm run dev

# Stop Docker
npm run docker:down

# View Docker logs
npm run docker:logs

# Test API
curl http://localhost:3000/api/health

# Run tests (when we have them)
cd packages/api && npm run test

# Format code
npm run format

# Lint code
npm run lint
```
