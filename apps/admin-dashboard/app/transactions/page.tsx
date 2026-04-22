'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { api, Transaction } from '@/lib/api';
import { ArrowUpRight, ArrowDownLeft, ChevronLeft, ChevronRight } from 'lucide-react';

const TYPE_MAP: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  deposit:     { label: 'Deposit',     color: 'text-emerald-400', icon: ArrowDownLeft },
  call_charge: { label: 'Call charge', color: 'text-red-400',     icon: ArrowUpRight },
  earning:     { label: 'Earning',     color: 'text-emerald-400', icon: ArrowDownLeft },
  withdrawal:  { label: 'Withdrawal',  color: 'text-orange-400',  icon: ArrowUpRight },
  refund:      { label: 'Refund',      color: 'text-blue-400',    icon: ArrowDownLeft },
};

export default function TransactionsPage() {
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = (p = page) => {
    setLoading(true);
    api.transactions({ page: String(p), limit: '25' })
      .then(res => {
        setTxns(res.transactions ?? []);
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
          <h1 className="text-2xl font-bold text-white">Transactions</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total transactions</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Type</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Description</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Amount</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr><td colSpan={4} className="text-center py-16 text-gray-600">Loading…</td></tr>
              ) : txns.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-16 text-gray-600">No transactions yet</td></tr>
              ) : txns.map(t => {
                const meta = TYPE_MAP[t.type] ?? { label: t.type, color: 'text-gray-400', icon: ArrowUpRight };
                const Icon = meta.icon;
                const isCredit = t.type === 'deposit' || t.type === 'earning' || t.type === 'refund';
                return (
                  <tr key={t.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isCredit ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                          <Icon size={14} className={meta.color} />
                        </div>
                        <span className={`text-xs font-semibold ${meta.color}`}>{meta.label}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-400 text-xs max-w-xs truncate">{t.description}</td>
                    <td className="px-5 py-4">
                      <span className={`font-semibold text-sm ${isCredit ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isCredit ? '+' : '-'}₹{Math.abs(Number(t.amount)).toFixed(2)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs">
                      {new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
            <span>{total} transactions · Page {page} of {pages}</span>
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
