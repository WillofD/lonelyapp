'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { api, Call } from '@/lib/api';
import { Phone, Video, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  ended:     'text-gray-400',
  initiated: 'text-blue-400',
  connected: 'text-emerald-400',
  failed:    'text-red-400',
  missed:    'text-orange-400',
};

function fmtDuration(s: number | null) {
  if (!s) return '—';
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

export default function CallsPage() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = (p = page) => {
    setLoading(true);
    api.calls({ page: String(p), limit: '20' })
      .then(res => {
        setCalls(res.calls ?? []);
        setTotal(res.total);
        setPages(res.pages);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Call Logs</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total calls</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Type</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Host</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Duration</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Charge</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">First Call</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr><td colSpan={7} className="text-center py-16 text-gray-600">Loading…</td></tr>
              ) : calls.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-gray-600">No calls yet</td></tr>
              ) : calls.map(c => (
                <tr key={c.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-5 py-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${c.callType === 'video' ? 'bg-violet-500/20' : 'bg-blue-500/20'}`}>
                      {c.callType === 'video'
                        ? <Video size={14} className="text-violet-400" />
                        : <Phone size={14} className="text-blue-400" />
                      }
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-300">{c.agent?.name ?? c.agentId.slice(0, 8) + '…'}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium ${STATUS_COLORS[c.status] ?? 'text-gray-500'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-400 font-mono text-xs">{fmtDuration(c.durationSeconds)}</td>
                  <td className="px-5 py-4 text-amber-400 font-semibold text-xs">₹{Number(c.totalCharge).toFixed(2)}</td>
                  <td className="px-5 py-4">
                    {c.isFirstCall && <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">First</span>}
                  </td>
                  <td className="px-5 py-4 text-gray-500 text-xs">
                    {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
            <span>{total} calls · Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button onClick={() => { setPage(p => p - 1); load(page - 1); }} disabled={page <= 1}
                className="p-2 rounded-lg bg-gray-900 border border-gray-700 disabled:opacity-40 hover:bg-gray-800">
                <ChevronLeft size={15} />
              </button>
              <button onClick={() => { setPage(p => p + 1); load(page + 1); }} disabled={page >= pages}
                className="p-2 rounded-lg bg-gray-900 border border-gray-700 disabled:opacity-40 hover:bg-gray-800">
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
