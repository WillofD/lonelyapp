'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { api, RevenueData } from '@/lib/api';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { IndianRupee, Phone, Clock } from 'lucide-react';

export default function AnalyticsPage() {
  const [data, setData] = useState<RevenueData | null>(null);
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [loading, setLoading] = useState(true);

  const load = (r: '7d' | '30d' | '90d') => {
    setRange(r);
    setLoading(true);
    api.revenue(r).then(setData).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load('30d'); }, []);

  const fmt = (n: number) =>
    n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` :
    n >= 1000   ? `₹${(n / 1000).toFixed(1)}K` : `₹${n.toFixed(0)}`;

  const fmtDur = (s: number) => {
    const m = Math.floor(s / 60);
    return m > 0 ? `${m}m ${Math.round(s % 60)}s` : `${Math.round(s)}s`;
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Analytics</h1>
            <p className="text-gray-500 text-sm mt-1">Revenue and call trends</p>
          </div>
          <div className="flex gap-2">
            {(['7d', '30d', '90d'] as const).map(r => (
              <button key={r} onClick={() => load(r)}
                className={`text-xs px-4 py-2 rounded-xl font-semibold transition-colors ${
                  range === r ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >{r}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                <div className="w-10 h-10 bg-amber-600 rounded-xl flex items-center justify-center mb-3">
                  <IndianRupee size={18} className="text-white" />
                </div>
                <div className="text-2xl font-bold text-white">{fmt(data?.totals.revenue ?? 0)}</div>
                <div className="text-sm text-gray-400 mt-1">Total Revenue</div>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center mb-3">
                  <Phone size={18} className="text-white" />
                </div>
                <div className="text-2xl font-bold text-white">{data?.totals.calls ?? 0}</div>
                <div className="text-sm text-gray-400 mt-1">Total Calls</div>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center mb-3">
                  <Clock size={18} className="text-white" />
                </div>
                <div className="text-2xl font-bold text-white">{fmtDur(data?.totals.avgDurationSeconds ?? 0)}</div>
                <div className="text-sm text-gray-400 mt-1">Avg Call Duration</div>
              </div>
            </div>

            {/* Revenue chart */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-5">
              <h2 className="text-base font-semibold text-white mb-6">Revenue Over Time</h2>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={data?.daily ?? []} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rev2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} tickLine={false} axisLine={false} tickFormatter={v => `₹${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                    labelStyle={{ color: '#9ca3af', fontSize: 12 }}
                    formatter={(v: any) => [`₹${v}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#rev2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Calls chart */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-base font-semibold text-white mb-6">Calls Per Day</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data?.daily ?? []} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                    labelStyle={{ color: '#9ca3af', fontSize: 12 }}
                    formatter={(v: any) => [v, 'Calls']} />
                  <Bar dataKey="calls" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
