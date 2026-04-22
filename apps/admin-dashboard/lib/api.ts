const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('admin_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  // API wraps responses in { data: ... }
  return (data?.data ?? data) as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; admin: { id: string; email: string; name: string; role: string } }>(
      '/admin/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }
    ),

  stats: () => request<DashboardStats>('/admin/dashboard/stats'),

  pendingKyc: () => request<Agent[]>('/admin/kyc/pending'),
  reviewKyc: (agentId: string, action: 'approved' | 'rejected', reason?: string) =>
    request('/admin/kyc/' + agentId + '/review', { method: 'PATCH', body: JSON.stringify({ action, reason }) }),

  hosts: (params?: Record<string, string>) =>
    request<PagedResult<Agent>>('/admin/hosts?' + new URLSearchParams(params as any).toString()),
  getHost: (id: string) => request<Agent>('/admin/hosts/' + id),
  updateHostStatus: (id: string, status: string, reason?: string) =>
    request('/admin/hosts/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status, reason }) }),

  users: (params?: Record<string, string>) =>
    request<PagedResult<User>>('/admin/users?' + new URLSearchParams(params as any).toString()),
  getUser: (id: string) => request<User>('/admin/users/' + id),
  updateUserStatus: (id: string, status: string, reason?: string) =>
    request('/admin/users/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status, reason }) }),

  calls: (params?: Record<string, string>) =>
    request<PagedResult<Call>>('/admin/calls?' + new URLSearchParams(params as any).toString()),

  transactions: (params?: Record<string, string>) =>
    request<PagedResult<Transaction>>('/admin/transactions?' + new URLSearchParams(params as any).toString()),

  revenue: (range: '7d' | '30d' | '90d') =>
    request<RevenueData>('/admin/analytics/revenue?range=' + range),
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalUsers: number;
  totalHosts: number;
  totalCalls: number;
  pendingKyc: number;
  activeHosts: number;
  totalRevenue: number;
  todayUsers: number;
  todayCalls: number;
}

export interface Agent {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  gender: string;
  languages: string[];
  rating: number;
  kycStatus: string;
  approvalStatus: string;
  trainingCompleted: boolean;
  profileImage: string | null;
  kycIdDocUrl: string | null;
  kycSelfieUrl: string | null;
  dateOfBirth: string | null;
  upiId: string | null;
  totalCalls: number;
  totalMinutes: number;
  createdAt: string;
}

export interface User {
  id: string;
  phone: string;
  name: string | null;
  email: string | null;
  role: string;
  isActive: boolean;
  isFirstCall: boolean;
  language: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface Call {
  id: string;
  userId: string;
  agentId: string;
  callType: string;
  status: string;
  durationSeconds: number | null;
  totalCharge: number;
  isFirstCall: boolean;
  createdAt: string;
  agent?: { name: string };
}

export interface Transaction {
  id: string;
  walletId: string;
  type: string;
  amount: number;
  description: string;
  createdAt: string;
}

export interface PagedResult<T> {
  total: number;
  page: number;
  limit: number;
  pages: number;
  hosts?: T[];
  users?: T[];
  calls?: T[];
  transactions?: T[];
}

export interface RevenueData {
  range: string;
  daily: { date: string; calls: number; revenue: number }[];
  totals: { calls: number; revenue: number; avgDurationSeconds: number };
}
