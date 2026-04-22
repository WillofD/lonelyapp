'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { api, Agent } from '@/lib/api';
import { Search, UserCheck, UserX, Star, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  approved:  'bg-emerald-500/20 text-emerald-400',
  pending:   'bg-amber-500/20 text-amber-400',
  rejected:  'bg-red-500/20 text-red-400',
  suspended: 'bg-orange-500/20 text-orange-400',
};
const KYC_COLORS: Record<string, string> = {
  approved:      'text-emerald-400',
  pending:       'text-amber-400',
  rejected:      'text-red-400',
  not_submitted: 'text-gray-500',
};

export default function HostsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  const load = (p = page, s = search, st = status) => {
    setLoading(true);
    const params: Record<string, string> = { page: String(p), limit: '15' };
    if (s) params.search = s;
    if (st) params.status = st;
    api.hosts(params)
      .then(res => {
        setAgents(res.hosts ?? []);
        setTotal(res.total);
        setPages(res.pages);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    load(1, search, status);
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    setActionId(id);
    try {
      await api.updateHostStatus(id, newStatus);
      load(page, search, status);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Hosts</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total hosts</p>
        </div>

        {/* Filters */}
        <form onSubmit={handleSearch} className="flex gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search by name or phone…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={status}
            onChange={e => { setStatus(e.target.value); setPage(1); load(1, search, e.target.value); }}
            className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors">
            Search
          </button>
        </form>

        {/* Table */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Host</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">KYC</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Rating</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Calls</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Joined</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr><td colSpan={7} className="text-center py-16 text-gray-600">Loading…</td></tr>
              ) : agents.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-gray-600">No hosts found</td></tr>
              ) : agents.map(a => (
                <tr key={a.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="font-medium text-white">{a.name}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{a.phone}</div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium ${KYC_COLORS[a.kycStatus] ?? 'text-gray-500'}`}>
                      {a.kycStatus.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[a.approvalStatus] ?? 'bg-gray-700 text-gray-400'}`}>
                      {a.approvalStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                      <Star size={12} fill="currentColor" />{Number(a.rating).toFixed(1)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-400">{a.totalCalls}</td>
                  <td className="px-5 py-4 text-gray-500 text-xs">
                    {new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      {a.approvalStatus === 'approved' ? (
                        <button onClick={() => handleStatusUpdate(a.id, 'suspended')} disabled={actionId === a.id}
                          className="flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300 transition-colors disabled:opacity-40">
                          <UserX size={13} /> Suspend
                        </button>
                      ) : a.approvalStatus === 'suspended' ? (
                        <button onClick={() => handleStatusUpdate(a.id, 'active')} disabled={actionId === a.id}
                          className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors disabled:opacity-40">
                          <UserCheck size={13} /> Reinstate
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
            <span>{total} hosts · Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button onClick={() => { setPage(p => p - 1); load(page - 1, search, status); }} disabled={page <= 1}
                className="p-2 rounded-lg bg-gray-900 border border-gray-700 disabled:opacity-40 hover:bg-gray-800">
                <ChevronLeft size={15} />
              </button>
              <button onClick={() => { setPage(p => p + 1); load(page + 1, search, status); }} disabled={page >= pages}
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
