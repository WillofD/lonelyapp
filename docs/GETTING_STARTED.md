# Getting Started with LonelyApp Development

## 📚 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Running the Backend (NestJS)](#running-the-backend-nestjs)
4. [Running the Mobile App (Expo React Native)](#running-the-mobile-app-expo-react-native)
5. [Testing](#testing)
6. [Development Workflow](#development-workflow)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

1. **Node.js** (v18 or higher)
   ```bash
   # Check version
   node --version
   # Should output: v18.x.x or higher
   ```

2. **npm** (v9 or higher)
   ```bash
   npm --version
   # Should output: 9.x.x or higher
   ```

3. **Docker Desktop** (for PostgreSQL & Redis)
   - Download: https://www.docker.com/products/docker-desktop
   - After installation, make sure Docker is running

4. **Expo CLI** (for mobile development)
   ```bash
   npm install -g expo-cli
   ```

5. **Android Studio** (for Android testing - optional but recommended)
   - Download: https://developer.android.com/studio
   - Install Android SDK and create an emulator

6. **Expo Go App** on your Android phone (for testing on real device)
   - Download from Play Store: https://play.google.com/store/apps/details?id=host.exp.exponent

---

## Installation

### Step 1: Navigate to Project

```bash
cd "c:\claude work\lonelyapp"
```

### Step 2: Install Root Dependencies

```bash
npm install
```

This will install:
- Turbo (monorepo tool)
- TypeScript
- Prettier
- Other dev tools

### Step 3: Install Backend Dependencies

```bash
cd packages/api
npm install
cd ../..
```

This will install:
- NestJS framework
- TypeORM & PostgreSQL driver
- Redis client
- JWT & authentication packages
- And 30+ other packages

**Expected time**: 2-3 minutes

### Step 4: Start Docker Services

```bash
npm run docker:up
```

This will start:
- **PostgreSQL** on `localhost:5432`
- **Redis** on `localhost:6379`
- **pgAdmin** (PostgreSQL GUI) on `localhost:5050`
- **Redis Commander** (Redis GUI) on `localhost:8081`

**Wait for**: All services to be healthy (about 30 seconds)

To check if services are running:
```bash
docker ps
```

You should see 4 containers running.

---

## Running the Backend (NestJS)

### 1. Navigate to Backend

```bash
cd packages/api
```

### 2. Start Development Server

```bash
npm run dev
```

**What happens:**
- NestJS starts in watch mode
- Server runs on `http://localhost:3000`
- Auto-reloads on file changes
- Swagger docs available at `http://localhost:3000/api/docs`

### 3. Test the Backend

**Option A: Use Browser**

Open your browser and visit:

1. **Root endpoint**: http://localhost:3000/api
   ```json
   {
     "name": "LonelyApp API",
     "version": "1.0.0",
     "status": "running"
   }
   ```

2. **Health check**: http://localhost:3000/api/health
   ```json
   {
     "status": "ok",
     "timestamp": "2024-...",
     "uptime": 123.45
   }
   ```

3. **Swagger Docs**: http://localhost:3000/api/docs
   - Interactive API documentation
   - Test endpoints directly from browser

**Option B: Use cURL**

```bash
# Test root endpoint
curl http://localhost:3000/api

# Test health endpoint
curl http://localhost:3000/api/health

# Test version endpoint
curl http://localhost:3000/api/version
```

**Option C: Use Postman**

1. Download Postman: https://www.postman.com/downloads/
2. Create new request
3. GET `http://localhost:3000/api/health`
4. Click "Send"

### 4. View Logs

The terminal will show:
```
🚀 LonelyApp API is running!

📡 Server: http://localhost:3000
📚 API Docs: http://localhost:3000/api/docs
🔌 API Base: http://localhost:3000/api/v1

Environment: development
```

Any errors will appear in the terminal in real-time.

---

## Running the Mobile App (Expo React Native)

### When Mobile App is Ready (Week 3+):

### 1. Navigate to Mobile App

```bash
cd apps/user-mobile
```

### 2. Install Dependencies (first time only)

```bash
npm install
```

### 3. Start Expo Development Server

```bash
npm start
```

**What happens:**
- Expo Dev Tools open in browser
- QR code appears in terminal
- Metro bundler starts

### 4. Run on Android Emulator

**Option A: Use Android Emulator**

1. Start Android Studio
2. Open AVD Manager
3. Start an emulator
4. In terminal, press `a`

**Option B: Use Real Android Phone**

1. Install "Expo Go" app from Play Store
2. Connect phone to same WiFi as computer
3. Open Expo Go app
4. Scan QR code from terminal

### 5. View Changes in Real-Time

1. Edit any `.tsx` file in `apps/user-mobile/src`
2. Save the file
3. App automatically reloads on phone/emulator
4. See changes instantly!

---

## Testing

### Backend Testing

#### 1. Unit Tests

```bash
cd packages/api
npm run test
```

#### 2. Test with Coverage

```bash
npm run test:cov
```

#### 3. Watch Mode (auto-run tests on file changes)

```bash
npm run test:watch
```

#### 4. E2E Tests

```bash
npm run test:e2e
```

### Manual Testing Workflow

#### Testing a New API Endpoint:

**Example: Testing User Registration**

1. **Start backend**:
   ```bash
   cd packages/api
   npm run dev
   ```

2. **Open Swagger**: http://localhost:3000/api/docs

3. **Find endpoint**: `POST /api/v1/auth/send-otp`

4. **Click "Try it out"**

5. **Enter test data**:
   ```json
   {
     "phoneNumber": "9876543210",
     "countryCode": "+91"
   }
   ```

6. **Click "Execute"**

7. **View response**:
   ```json
   {
     "success": true,
     "message": "OTP sent successfully",
     "expiresIn": 600
   }
   ```

8. **Check terminal**: See OTP logged (in test mode)

9. **Check database**:
   - Open pgAdmin: http://localhost:5050
   - View `otp_verifications` table

---

## Development Workflow

### Typical Development Day:

**Morning Setup (5 minutes):**

```bash
# 1. Start Docker services
cd "c:\claude work\lonelyapp"
npm run docker:up

# 2. Start backend
cd packages/api
npm run dev
```

Keep this terminal open! ☕

**During Development:**

1. **Make changes** to any `.ts` file
2. **Save file** (Ctrl+S)
3. **Backend auto-reloads** (watch mode)
4. **Test immediately** in browser/Postman
5. **See results in terminal**

**Example: Adding a New Endpoint**

Let's add a test endpoint right now!

1. Open `packages/api/src/app.controller.ts`
2. Add this method:
   ```typescript
   @Get('test')
   getTest() {
     return { message: 'Test endpoint working!', timestamp: new Date() };
   }
   ```
3. Save file
4. Wait 2 seconds (auto-reload)
5. Open: http://localhost:3000/api/test
6. See result!

**End of Day (1 minute):**

```bash
# Stop Docker services to free resources
npm run docker:down
```

---

## Troubleshooting

### Docker Issues

**Problem**: Docker services won't start

**Solution 1**: Make sure Docker Desktop is running
```bash
# Check Docker status
docker --version
docker ps
```

**Solution 2**: Stop conflicting services
```bash
# Stop all containers
docker stop $(docker ps -aq)

# Remove all containers
docker rm $(docker ps -aq)

# Start fresh
npm run docker:up
```

**Solution 3**: Check ports are free
```bash
# Windows command to check if port 5432 is in use
netstat -ano | findstr :5432

# If in use, kill the process or change port in docker-compose.yml
```

### Backend Issues

**Problem**: Backend won't start

**Solution 1**: Check dependencies are installed
```bash
cd packages/api
npm install
```

**Solution 2**: Check environment variables
```bash
# Make sure .env file exists
ls .env

# If not, create from template
cp .env.example .env
```

**Solution 3**: Check PostgreSQL connection
```bash
# Test PostgreSQL connection
docker exec -it lonelyapp_postgres psql -U lonelyapp -d lonelyapp_dev

# If connected, you'll see:
# lonelyapp_dev=#

# Exit with: \q
```

**Problem**: Module not found errors

**Solution**: Clean install
```bash
# Remove node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Install fresh
npm install
```

### Port Already in Use

**Problem**: `Error: Port 3000 already in use`

**Solution 1**: Kill process on port 3000
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change port in .env
API_PORT=3001
```

---

## Quick Reference Commands

### Daily Development

```bash
# Start everything
npm run docker:up          # Start Docker services
cd packages/api && npm run dev  # Start backend

# Stop everything
npm run docker:down        # Stop Docker services
```

### Testing

```bash
# Backend
cd packages/api
npm run test              # Run tests
npm run test:watch        # Watch mode
npm run test:cov          # With coverage

# Lint & Format
npm run lint              # Check for errors
npm run format            # Format code
```

### Database

```bash
# Create migration
npm run migration:create -- AddUsersTable

# Run migrations
npm run migration:run

# Revert migration
npm run migration:revert
```

### Docker

```bash
# Start services
npm run docker:up

# Stop services
npm run docker:down

# View logs
npm run docker:logs

# Restart a service
docker restart lonelyapp_postgres
```

---

## What's Next?

Now that you understand the workflow, we'll continue building:

1. **Week 1, Days 3-4**:
   - Create database entities
   - Set up TypeORM migrations
   - You'll see tables created in PostgreSQL!

2. **Week 1, Days 5-7**:
   - Initialize Expo mobile apps
   - You'll see the app running on your phone!

3. **Week 2**:
   - Build authentication
   - You'll test login with OTP!

**At each step, you'll:**
- See the code I write
- Run it immediately
- Test the results
- Understand what's happening

---

## Tips for Learning While Developing

### 1. Keep These Open:

- **Terminal 1**: Backend server (`npm run dev`)
- **Browser Tab 1**: Swagger docs (http://localhost:3000/api/docs)
- **Browser Tab 2**: pgAdmin (http://localhost:5050)
- **Browser Tab 3**: Redis Commander (http://localhost:8081)

### 2. After Each Change:

- ✅ Check terminal for errors
- ✅ Test in Swagger/Postman
- ✅ View data in database
- ✅ Check Redis for cached data

### 3. Ask Questions:

If you see something you don't understand:
- "What does this decorator do?"
- "Why are we using TypeORM?"
- "How does JWT work?"

I'll explain while coding!

---

**Ready to continue? I'll start building the database entities next and you'll see them appear in PostgreSQL!** 🚀
