'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { api, DashboardStats, RevenueData } from '@/lib/api';
import {
  Users, UserCheck, Phone, IndianRupee, AlertTriangle,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

function StatCard({
  label, value, sub, icon: Icon, color,
}: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-4`}>
        <Icon size={20} className="text-white" />
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-gray-400">{label}</div>
      {sub && <div className="text-xs text-gray-600 mt-1">{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revenue, setRevenue] = useState<RevenueData | null>(null);
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [loading, setLoading] = useState(true);

  const loadRevenue = (r: '7d' | '30d' | '90d') => {
    setRange(r);
    api.revenue(r).then(setRevenue).catch(console.error);
  };

  useEffect(() => {
    Promise.all([api.stats(), api.revenue('30d')])
      .then(([s, r]) => { setStats(s); setRevenue(r); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n: number) =>
    n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` :
    n >= 1000   ? `₹${(n / 1000).toFixed(1)}K` :
    `₹${n.toFixed(0)}`;

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Platform overview and key metrics</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatCard label="Total Users"   value={stats?.totalUsers ?? 0}        sub={`+${stats?.todayUsers ?? 0} today`}  icon={Users}      color="bg-blue-600" />
              <StatCard label="Active Hosts"  value={stats?.activeHosts ?? 0}       sub={`${stats?.totalHosts ?? 0} total`}   icon={UserCheck}  color="bg-emerald-600" />
              <StatCard label="Total Calls"   value={stats?.totalCalls ?? 0}        sub={`+${stats?.todayCalls ?? 0} today`}  icon={Phone}      color="bg-violet-600" />
              <StatCard label="Revenue"       value={fmt(stats?.totalRevenue ?? 0)} icon={IndianRupee} color="bg-amber-600" />
            </div>

            {(stats?.pendingKyc ?? 0) > 0 && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-5 py-4 flex items-center gap-3 mb-6">
                <AlertTriangle size={18} className="text-amber-400 shrink-0" />
                <span className="text-sm text-amber-300">
                  <strong>{stats!.pendingKyc}</strong> host{stats!.pendingKyc > 1 ? 's' : ''} waiting for KYC review.{' '}
                  <a href="/kyc" className="underline font-semibold">Review now →</a>
                </span>
              </div>
            )}

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-base font-semibold text-white">Revenue Over Time</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {fmt(revenue?.totals.revenue ?? 0)} · {revenue?.totals.calls ?? 0} calls
                  </p>
                </div>
                <div className="flex gap-2">
                  {(['7d', '30d', '90d'] as const).map(r => (
                    <button key={r} onClick={() => loadRevenue(r)}
                      className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        range === r ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                      }`}
                    >{r}</button>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={revenue?.daily ?? []} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} tickLine={false} axisLine={false} tickFormatter={v => `₹${v}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                    labelStyle={{ color: '#9ca3af', fontSize: 12 }}
                    formatter={(v: any) => [`₹${v}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#rev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
