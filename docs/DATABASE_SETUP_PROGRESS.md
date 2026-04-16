# Database Setup Progress

**Date:** April 17, 2026
**Status:** Database Entities Created ✅ | Migrations Pending ⏳

---

## 📋 What We've Done So Far

### 1. **Environment Configuration** ✅
- Created `.env` file with Supabase PostgreSQL and Upstash Redis credentials
- Updated connection settings to support TLS (required for cloud databases)
- Configured Bull Queue for background jobs

### 2. **Database Connection** ✅
- Successfully connected to Supabase PostgreSQL database
- Successfully connected to Upstash Redis with TLS
- Server running on `http://localhost:3000`
- All health checks passing

### 3. **Created 10 Database Entities** ✅

We created TypeScript entity files that define the structure of your database tables:

| Entity | File Location | Purpose |
|--------|--------------|---------|
| **User** | `src/modules/users/user.entity.ts` | Stores user account information (phone, name, language, etc.) |
| **Agent** | `src/modules/agents/agent.entity.ts` | Stores agent profiles (name, bio, rating, status, etc.) |
| **Wallet** | `src/modules/wallet/wallet.entity.ts` | Manages user/agent wallet balances |
| **WalletTransaction** | `src/modules/wallet/wallet-transaction.entity.ts` | Audit trail for all wallet operations |
| **Call** | `src/modules/calls/call.entity.ts` | Stores call records (duration, charges, Agora details) |
| **CallRating** | `src/modules/calls/call-rating.entity.ts` | User ratings and reviews for calls |
| **Payment** | `src/modules/payments/payment.entity.ts` | Razorpay payment records and status |
| **OTPVerification** | `src/modules/auth/otp-verification.entity.ts` | Temporary OTP storage for authentication |
| **Notification** | `src/modules/notifications/notification.entity.ts` | Push notifications sent to users |
| **AdminUser** | `src/modules/users/admin-user.entity.ts` | Admin dashboard user accounts |

---

## 🔍 What Are Database Entities?

**Entities** are TypeScript classes that represent database tables. Each entity:
- Defines the table structure (columns, data types, constraints)
- Defines relationships between tables (User has one Wallet, User has many Calls)
- Uses **decorators** like `@Entity()`, `@Column()`, `@PrimaryGeneratedColumn()` to map to SQL

**Example from User Entity:**
```typescript
@Entity('users')  // Creates a table named "users"
export class User {
  @PrimaryGeneratedColumn('uuid')  // Auto-generated UUID primary key
  id: string;

  @Column({ unique: true, length: 15 })  // Phone column, unique, max 15 chars
  phone: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  name: string | null;

  // ... more columns
}
```

---

## 📊 Database Schema Overview

### **Users Table**
- Stores user accounts
- Fields: id, phone, name, email, profileImage, language, isFirstCall, isActive, deviceToken
- Relationships: Has one Wallet, has many Calls, has many Ratings

### **Agents Table**
- Stores agent profiles
- Fields: id, phone, name, email, bio, gender, age, status, rating, totalCalls, languages, specialties
- Relationships: Has one Wallet, has many Calls

### **Wallets Table**
- Stores wallet balances
- Fields: id, userId/agentId, balance, totalDeposits, totalSpent, totalEarned
- Relationships: Belongs to User OR Agent, has many Transactions

### **WalletTransactions Table**
- Audit trail for money movement
- Fields: id, walletId, type (deposit/withdrawal/call_charge), amount, balanceBefore, balanceAfter
- Tracks every rupee that goes in or out

### **Calls Table**
- Records all video/audio calls
- Fields: id, userId, agentId, callType, status, agoraChannelName, duration, totalCharge, isFirstCall
- Tracks billing: ₹1 for first 5min, ₹10 per 5min after

### **CallRatings Table**
- User feedback on calls
- Fields: id, callId, rating (1-5 stars), review, tags
- Helps improve agent matching

### **Payments Table**
- Razorpay payment records
- Fields: id, userId, razorpayOrderId, amount, status, method
- Tracks recharge transactions

### **OTPVerifications Table**
- Temporary OTP storage
- Fields: id, phone, otp, status, attemptCount, expiresAt
- Auto-cleaned after verification/expiry

### **Notifications Table**
- Push notification history
- Fields: id, userId, type, title, body, status, readAt
- Tracks FCM messages sent to users

### **AdminUsers Table**
- Admin dashboard accounts
- Fields: id, email, passwordHash, name, role, permissions
- For managing the platform

---

## 🔄 What Are Migrations?

**Migrations** are SQL scripts that create/modify database tables.

### Why Use Migrations?
1. **Version Control for Database** - Track changes over time
2. **Reproducibility** - Same schema on dev, staging, production
3. **Safety** - Can rollback if something goes wrong
4. **Team Collaboration** - Everyone has the same database structure

### What Will Happen When We Run Migration?
When we run the migration command, TypeORM will:
1. **Compare** our entities with the current Supabase database (currently empty)
2. **Generate SQL** to create all 10 tables with proper columns and relationships
3. **Create a migration file** (e.g., `1713312000000-InitialSchema.ts`)
4. **Run the migration** to execute the SQL against Supabase

### Will Tables Appear in Supabase UI?
**YES!** ✅ After running the migration:
1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Select your project
3. Click **"Table Editor"** in the left sidebar
4. You'll see all 10 tables:
   - users
   - agents
   - wallets
   - wallet_transactions
   - calls
   - call_ratings
   - payments
   - otp_verifications
   - notifications
   - admin_users

---

## 📝 Migration Command Breakdown

```bash
npm run typeorm -- migration:generate src/database/migrations/InitialSchema -d src/database/data-source.ts
```

**What this does:**
- `npm run typeorm` - Runs TypeORM CLI
- `migration:generate` - Auto-generates migration by comparing entities vs current DB
- `src/database/migrations/InitialSchema` - Name and location for the migration file
- `-d src/database/data-source.ts` - Data source config (has Supabase credentials)

**After generation, we'll run:**
```bash
npm run migration:run
```
This executes the SQL to create tables in Supabase.

---

## 🎯 Next Steps

1. **Generate Migration** ✅ (Ready to run)
   - Creates SQL script for all 10 tables

2. **Run Migration** ⏳ (Next)
   - Executes SQL against Supabase
   - Creates tables visible in Supabase UI

3. **Create Seed Data** ⏳ (After migration)
   - Add sample users, agents, wallet balances
   - For testing the app

4. **Build Authentication APIs** ⏳
   - POST /api/v1/auth/send-otp
   - POST /api/v1/auth/verify-otp
   - JWT token generation

---

## 🔐 Security Note

The migration will create tables, but:
- ✅ No data is added yet (except by seeds)
- ✅ Tables are empty and ready for your app to use
- ✅ Supabase has built-in backups
- ✅ Migrations are reversible with `migration:revert`

---

## 📸 What You'll See in Supabase After Migration

In the Supabase Table Editor, you'll see:

### users table:
| id (uuid) | phone | name | email | language | isFirstCall | createdAt |
|-----------|-------|------|-------|----------|-------------|-----------|
| (empty)   |       |      |       |          |             |           |

### agents table:
| id (uuid) | phone | name | bio | rating | status | totalCalls |
|-----------|-------|------|-----|--------|--------|------------|
| (empty)   |       |      |     |        |        |            |

### wallets table:
| id (uuid) | userId | balance | totalDeposits | totalSpent |
|-----------|--------|---------|---------------|------------|
| (empty)   |        |         |               |            |

...and 7 more tables, all empty and ready!

---

## ✅ Current Status Summary

| Step | Status | Description |
|------|--------|-------------|
| Install Node.js 64-bit | ✅ Complete | v24.13.1 |
| Setup Supabase | ✅ Complete | PostgreSQL connected |
| Setup Upstash | ✅ Complete | Redis connected with TLS |
| Configure .env | ✅ Complete | All credentials set |
| Create Entities | ✅ Complete | 10 entities created |
| Generate Migration | ⏳ Ready | Waiting for your approval |
| Run Migration | ⏳ Pending | Will create tables in Supabase |
| Create Seed Data | ⏳ Pending | Sample data for testing |
| Build Auth APIs | ⏳ Pending | OTP & JWT endpoints |

---

## 🚀 Ready to Proceed?

Once you approve, I'll run the migration command which will:
1. Generate a migration file with SQL
2. Execute it against your Supabase database
3. Create all 10 tables
4. You'll be able to see them in Supabase UI immediately

**No data will be deleted or modified** - we're starting with an empty database!

---

**Questions?** Feel free to ask before we proceed! 🎯
