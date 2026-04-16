# 🚀 LonelyApp API - Quick Reference

**Last Updated:** April 17, 2026
**Base URL:** `http://localhost:3000/api/v1`
**API Docs:** `http://localhost:3000/api/docs`

---

## 🔐 Authentication

### Send OTP
```http
POST /api/v1/auth/send-otp
Content-Type: application/json

{
  "phone": "+919876543210"
}
```

### Verify OTP & Login
```http
POST /api/v1/auth/verify-otp
Content-Type: application/json

{
  "phone": "+919876543210",
  "otp": "123456"
}
```
**Returns:** `accessToken` and `refreshToken`

### Refresh Access Token
```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token"
}
```

---

## 👤 User Profile

### Get Current User
```http
GET /api/v1/users/me
Authorization: Bearer <access_token>
```

### Update Profile
```http
PATCH /api/v1/users/me
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Your Name",
  "email": "email@example.com",
  "language": "en"
}
```

---

## 👥 Agents

### List All Agents
```http
GET /api/v1/agents?page=1&limit=10
Authorization: Bearer <access_token>
```

**Query Params:**
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 10, max: 100)
- `status` - Filter by: active, inactive, busy, offline
- `gender` - Filter by: male, female, other
- `language` - Filter by language code (e.g., en, hi)
- `minRating` - Minimum rating (0-5)
- `specialty` - Filter by specialty
- `sortBy` - Sort by: rating, totalCalls, createdAt
- `sortOrder` - ASC or DESC

**Examples:**
```bash
# Active English-speaking agents with rating >= 4.5
GET /api/v1/agents?status=active&language=en&minRating=4.5

# Female agents sorted by total calls
GET /api/v1/agents?gender=female&sortBy=totalCalls&sortOrder=DESC
```

### Get Available Agents
```http
GET /api/v1/agents/available
Authorization: Bearer <access_token>
```
Returns only agents with `status=active`

### Get Agent by ID
```http
GET /api/v1/agents/:id
Authorization: Bearer <access_token>
```

---

## 💰 Wallet

### Get Wallet Balance
```http
GET /api/v1/wallet
Authorization: Bearer <access_token>
```

**Returns:**
- Current balance
- Total deposits, withdrawals, spending, earnings
- Wallet status

### Get Transaction History
```http
GET /api/v1/wallet/transactions?page=1&limit=10
Authorization: Bearer <access_token>
```

**Query Params:**
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 10, max: 100)
- `type` - Filter by: deposit, withdrawal, call_charge, call_earning, refund, bonus
- `status` - Filter by: pending, completed, failed, cancelled
- `fromDate` - Start date (YYYY-MM-DD)
- `toDate` - End date (YYYY-MM-DD)
- `sortOrder` - ASC or DESC (default: DESC)

**Examples:**
```bash
# All deposits
GET /api/v1/wallet/transactions?type=deposit&status=completed

# Transactions in April 2026
GET /api/v1/wallet/transactions?fromDate=2026-04-01&toDate=2026-04-30

# Call expenses
GET /api/v1/wallet/transactions?type=call_charge
```

---

## 📋 Response Format

All endpoints return responses in this format:

### Success Response
```json
{
  "statusCode": 200,
  "timestamp": "2026-04-17T00:00:00.000Z",
  "data": {
    // Response data here
  }
}
```

### Error Response
```json
{
  "statusCode": 400,
  "timestamp": "2026-04-17T00:00:00.000Z",
  "path": "/api/v1/endpoint",
  "method": "GET",
  "message": "Error message here"
}
```

---

## 🔑 Authentication Headers

Most endpoints require JWT authentication:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Token Lifetimes
- **Access Token:** 15 minutes
- **Refresh Token:** 30 days

---

## 🧪 Testing with cURL

### Full Authentication Flow
```bash
# 1. Send OTP
curl -X POST http://localhost:3000/api/v1/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543210"}'

# 2. Verify OTP (copy OTP from response above)
curl -X POST http://localhost:3000/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543210", "otp": "123456"}'

# 3. Use access token for protected endpoints
TOKEN="your_access_token_here"

# Get profile
curl -X GET http://localhost:3000/api/v1/users/me \
  -H "Authorization: Bearer $TOKEN"

# List agents
curl -X GET http://localhost:3000/api/v1/agents \
  -H "Authorization: Bearer $TOKEN"

# Get wallet balance
curl -X GET http://localhost:3000/api/v1/wallet \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📊 Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (missing or invalid token) |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## 🎯 Available Filters

### Agents
- Status: `active`, `inactive`, `busy`, `offline`
- Gender: `male`, `female`, `other`
- Language: `en`, `hi`, `ta`, `te`, `pa`, etc.
- Rating: 0.0 - 5.0
- Specialty: `mental-health`, `relationships`, `counseling`, etc.

### Transactions
- Type: `deposit`, `withdrawal`, `call_charge`, `call_earning`, `refund`, `bonus`
- Status: `pending`, `completed`, `failed`, `cancelled`
- Date Range: Any valid date in YYYY-MM-DD format

---

## 🔄 Pagination

All list endpoints support pagination:

```
?page=1&limit=10
```

Response includes:
```json
{
  "data": [...],
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10
}
```

---

## 🛠️ Development Mode Features

- **OTP in Response:** OTP is returned in send-otp response (dev only)
- **Mock SMS:** No actual SMS sent in development
- **Detailed Logs:** Request/response logging enabled
- **Swagger UI:** Interactive API docs at `/api/docs`

---

## 📱 Endpoints Summary

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/auth/send-otp` | POST | ❌ | Send OTP to phone |
| `/auth/verify-otp` | POST | ❌ | Verify OTP & login |
| `/auth/refresh` | POST | ❌ | Refresh access token |
| `/users/me` | GET | ✅ | Get current user |
| `/users/me` | PATCH | ✅ | Update profile |
| `/agents` | GET | ✅ | List all agents |
| `/agents/available` | GET | ✅ | List active agents |
| `/agents/:id` | GET | ✅ | Get agent details |
| `/wallet` | GET | ✅ | Get wallet balance |
| `/wallet/transactions` | GET | ✅ | Transaction history |

**Total:** 10 endpoints (5 public + 5 protected)

---

**For detailed documentation, see:**
- [AUTH_APIS_COMPLETE.md](./AUTH_APIS_COMPLETE.md)
- [AGENT_APIS_COMPLETE.md](./AGENT_APIS_COMPLETE.md)
- [WALLET_APIS_COMPLETE.md](./WALLET_APIS_COMPLETE.md)
