# LonelyApp - Running & Testing Guide

This guide will help you run and test both the backend API and mobile app.

---

## Prerequisites

Before you start, ensure you have the following installed:

### Required Software
1. **Node.js** (v18 or higher)
   - Check: `node --version`
   - Download: https://nodejs.org/

2. **npm** (comes with Node.js)
   - Check: `npm --version`

3. **Docker Desktop** (for PostgreSQL and Redis)
   - Check: `docker --version`
   - Download: https://www.docker.com/products/docker-desktop

4. **Git** (for version control)
   - Check: `git --version`

### Optional (for mobile development)
- **Android Studio** (for Android development)
- **Xcode** (for iOS development - macOS only)
- **Expo Go app** (on your phone for testing)

---

## Step 1: Install Dependencies

Run this from the project root:

```bash
# Navigate to project root
cd c:\claude work\lonelyapp

# Install root dependencies
npm install

# Install backend dependencies
cd packages/api
npm install

# Install mobile app dependencies
cd ../../apps/user-mobile
npm install

# Return to root
cd ../..
```

---

## Step 2: Start Backend Services

### 2.1 Start Docker Services (PostgreSQL + Redis)

```bash
# From project root
npm run docker:up

# This starts:
# - PostgreSQL on port 5432
# - Redis on port 6379
# - pgAdmin on port 5050 (optional GUI)
# - Redis Commander on port 8081 (optional GUI)
```

**Verify Docker is running:**
```bash
docker ps
```

You should see 4 containers running:
- lonelyapp_postgres
- lonelyapp_redis
- lonelyapp_pgadmin
- lonelyapp_redis_commander

### 2.2 Start Backend API

Open a **new terminal** and run:

```bash
cd packages/api
npm run dev
```

**Expected output:**
```
🚀 LonelyApp API is running!

📡 Server: http://localhost:3000
📚 API Docs: http://localhost:3000/api/docs
🔌 API Base: http://localhost:3000/api/v1

Environment: development
```

**Test the API:**
1. Open browser: http://localhost:3000
2. You should see API info
3. Open Swagger docs: http://localhost:3000/api/docs

---

## Step 3: Run Mobile App

Open a **new terminal** and run:

```bash
cd apps/user-mobile
npm start
```

This will start the **Expo development server**.

**You'll see options:**
```
› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web

› Press r │ reload app
› Press m │ toggle menu
```

### Option A: Test on Physical Device (Recommended for Beginners)

1. **Install Expo Go app** on your phone:
   - Android: [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)

2. **Scan QR code**:
   - Android: Use Expo Go app to scan
   - iOS: Use Camera app to scan, then open in Expo Go

3. **App should load** on your phone

### Option B: Test on Android Emulator

1. **Install Android Studio** if not already installed
2. **Create an Android Virtual Device (AVD)**
3. **Start emulator** from Android Studio
4. In Expo terminal, press `a` to open on Android

### Option C: Test on iOS Simulator (macOS only)

1. **Install Xcode** from App Store
2. **Install iOS Simulator**: `xcode-select --install`
3. In Expo terminal, press `i` to open on iOS

### Option D: Test on Web (Quick testing)

In Expo terminal, press `w` to open in web browser.

**Note:** Some features (camera, notifications) won't work on web.

---

## Step 4: Test the Mobile App Flow

### Test Authentication Flow

1. **Splash Screen** (2 seconds)
   - Should show "LonelyApp" logo

2. **Onboarding Screen**
   - Should show welcome message
   - Click "Get Started"

3. **Phone Login Screen**
   - Enter 10-digit phone number (e.g., `9876543210`)
   - Click "Send OTP"

4. **OTP Verification Screen**
   - Enter any 6-digit code (e.g., `123456`)
   - Click "Verify"

5. **Language Selection Screen**
   - Select one or more languages
   - Click "Continue"

6. **Main App**
   - Should navigate to Home screen
   - Bottom tabs: Home, Wallet, Profile

### Test Navigation

1. **Home Tab**: Shows placeholder message
2. **Wallet Tab**: Shows balance (₹0.00)
3. **Profile Tab**: Shows phone number and languages

### Test Logout

1. Go to **Profile** tab
2. Click **"Logout"** button
3. Should return to **Splash Screen**

---

## Step 5: Verify Everything Works

### Backend Checklist

- [ ] Docker containers are running (`docker ps`)
- [ ] API responds at http://localhost:3000
- [ ] Swagger docs load at http://localhost:3000/api/docs
- [ ] No errors in terminal logs
- [ ] Redis connection successful (check logs)
- [ ] PostgreSQL connection successful (check logs)

### Mobile App Checklist

- [ ] Expo dev server starts without errors
- [ ] App loads on device/emulator
- [ ] Navigation works (can navigate between screens)
- [ ] Redux state persists (refresh app, still logged in)
- [ ] Logout works (clears state)
- [ ] No red error screens

---

## Troubleshooting

### Docker Issues

**Problem:** `docker: command not found`
```bash
# Solution: Install Docker Desktop
# Windows: https://docs.docker.com/desktop/install/windows-install/
# Mac: https://docs.docker.com/desktop/install/mac-install/
```

**Problem:** Port already in use (5432 or 6379)
```bash
# Check what's using the port
netstat -ano | findstr :5432

# Stop Docker services
npm run docker:down

# Start again
npm run docker:up
```

**Problem:** Docker containers won't start
```bash
# Remove old containers and volumes
npm run docker:down
docker system prune -a --volumes

# Start fresh
npm run docker:up
```

### Backend Issues

**Problem:** `Cannot find module '@nestjs/...'`
```bash
# Delete node_modules and reinstall
cd packages/api
rm -rf node_modules package-lock.json
npm install
```

**Problem:** TypeORM connection error
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check .env file exists
ls packages/api/.env

# Verify database credentials in .env match docker-compose.yml
```

**Problem:** Redis connection error
```bash
# Check if Redis is running
docker ps | grep redis

# Test Redis connection
docker exec -it lonelyapp_redis redis-cli ping
# Should return: PONG
```

### Mobile App Issues

**Problem:** Expo won't start
```bash
# Clear Expo cache
cd apps/user-mobile
npx expo start -c

# Or clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**Problem:** Metro bundler errors
```bash
# Clear Metro cache
npx expo start -c

# Or manually clear
rm -rf .expo
rm -rf node_modules/.cache
```

**Problem:** "Cannot connect to Metro"
```bash
# Make sure dev server is running in terminal
# Check firewall isn't blocking port 19000-19006

# Try different connection type:
# 1. Tunnel mode (slower but works through firewalls)
npx expo start --tunnel

# 2. LAN mode (faster, requires same network)
npx expo start --lan
```

**Problem:** App crashes on startup
```bash
# Check terminal for error logs
# Common issues:
# 1. Missing dependencies - run: npm install
# 2. TypeScript errors - run: npm run type-check
# 3. Syntax errors - check terminal output
```

**Problem:** Redux persist not working
```bash
# Clear app data:
# 1. Close app completely
# 2. Shake device → "Reload"
# 3. Or: npx expo start -c
```

---

## Development Tools

### Database Management

**pgAdmin** (PostgreSQL GUI):
- URL: http://localhost:5050
- Email: `admin@lonelyapp.local`
- Password: `admin`

**Add Server:**
1. Right-click "Servers" → "Create" → "Server"
2. Name: `LonelyApp`
3. Connection tab:
   - Host: `postgres` (or `localhost`)
   - Port: `5432`
   - Database: `lonelyapp_dev`
   - Username: `lonelyapp`
   - Password: `lonelyapp_dev_password`

**Redis Commander** (Redis GUI):
- URL: http://localhost:8081

### API Testing

**Using Swagger UI:**
1. Open http://localhost:3000/api/docs
2. Click on any endpoint
3. Click "Try it out"
4. Fill in parameters
5. Click "Execute"

**Using curl:**
```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Test version endpoint
curl http://localhost:3000/api/version
```

**Using Postman/Insomnia:**
- Import API: http://localhost:3000/api/docs-json

---

## Testing Checklist

### Manual Testing

#### Backend API
- [ ] Health check: `GET /api/health`
- [ ] Version check: `GET /api/version`
- [ ] Root endpoint: `GET /api`
- [ ] Swagger docs load
- [ ] Logs show requests in terminal

#### Mobile App
- [ ] Splash screen displays
- [ ] Onboarding screen displays
- [ ] Phone input accepts numbers
- [ ] OTP screen receives phone number
- [ ] Language selection works
- [ ] Main app loads after auth
- [ ] Bottom tabs work
- [ ] Wallet shows balance
- [ ] Profile shows user info
- [ ] Logout works

### Integration Testing (when backend is ready)
- [ ] Send OTP API call works
- [ ] Verify OTP API call works
- [ ] Token storage works
- [ ] Auto token refresh works
- [ ] Authenticated requests work
- [ ] Logout clears tokens

---

## Quick Commands Reference

### Start Everything
```bash
# Terminal 1: Start Docker
npm run docker:up

# Terminal 2: Start Backend
cd packages/api && npm run dev

# Terminal 3: Start Mobile App
cd apps/user-mobile && npm start
```

### Stop Everything
```bash
# Stop Docker
npm run docker:down

# Stop backend: Ctrl+C in terminal
# Stop mobile app: Ctrl+C in terminal
```

### View Logs
```bash
# Docker logs
docker logs lonelyapp_postgres
docker logs lonelyapp_redis

# Backend logs: visible in terminal

# Mobile app logs: visible in terminal
```

---

## Next Steps

Once you've verified everything is working:

1. ✅ Backend API is running
2. ✅ Mobile app is running
3. ✅ Can test authentication flow
4. ✅ Can navigate between screens

You're ready to continue with **Week 2** development:
- Create database entities
- Implement authentication endpoints
- Connect mobile app to real API

---

## Need Help?

Common issues and solutions are in the Troubleshooting section above.

For specific errors:
1. Check terminal logs
2. Search error message online
3. Check Expo documentation: https://docs.expo.dev/
4. Check NestJS documentation: https://docs.nestjs.com/

---

**Happy Coding! 🚀**
