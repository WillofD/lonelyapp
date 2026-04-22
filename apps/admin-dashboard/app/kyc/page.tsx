'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { api, Agent } from '@/lib/api';
import {
  ShieldCheck, ShieldX, ExternalLink, User,
  Phone, Calendar, CreditCard, RefreshCw,
} from 'lucide-react';

function Badge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending:  'bg-amber-500/20 text-amber-400 border-amber-500/30',
    approved: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    not_submitted: 'bg-gray-500/20 text-gray-400 border-gray-600',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${map[status] ?? map.not_submitted}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

function HostCard({
  agent, onReview,
}: {
  agent: Agent;
  onReview: (id: string, action: 'approved' | 'rejected', reason?: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async (action: 'approved' | 'rejected') => {
    if (action === 'rejected' && !reason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }
    setLoading(true);
    await onReview(agent.id, action, reason || undefined);
    setLoading(false);
  };

  const age = agent.dateOfBirth
    ? Math.floor((Date.now() - new Date(agent.dateOfBirth).getTime()) / (365.25 * 24 * 3600 * 1000))
    : null;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
      {/* Header row */}
      <div className="p-5 flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gray-800 flex items-center justify-center shrink-0">
          {agent.profileImage
            ? <img src={agent.profileImage} className="w-full h-full object-cover rounded-xl" alt="" />
            : <User size={22} className="text-gray-500" />
          }
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-white">{agent.name}</span>
            <Badge status={agent.kycStatus} />
            {agent.trainingCompleted
              ? <span className="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full">Training ✓</span>
              : <span className="text-xs bg-gray-700 text-gray-500 px-2 py-0.5 rounded-full">Training pending</span>
            }
          </div>
          <div className="flex items-center gap-4 mt-1.5 text-sm text-gray-500">
            <span className="flex items-center gap-1"><Phone size={12} />{agent.phone}</span>
            {age && <span className="flex items-center gap-1"><Calendar size={12} />{age} yrs</span>}
            <span>{agent.gender}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {agent.languages?.map(l => (
              <span key={l} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-md">{l}</span>
            ))}
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-indigo-400 hover:text-indigo-300 shrink-0 transition-colors"
        >
          {expanded ? 'Less' : 'Details'}
        </button>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-gray-800 px-5 py-4 space-y-4">
          {/* Documents */}
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Documents</div>
            <div className="grid grid-cols-2 gap-3">
              <DocLink label="Government ID" url={agent.kycIdDocUrl} />
              <DocLink label="Verification Selfie" url={agent.kycSelfieUrl} />
            </div>
          </div>

          {/* Payout info */}
          {agent.upiId && (
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Payout</div>
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <CreditCard size={14} className="text-gray-500" />
                UPI: <span className="font-mono text-gray-200">{agent.upiId}</span>
              </div>
            </div>
          )}

          {/* Submitted */}
          <div className="text-xs text-gray-600">
            Submitted: {new Date(agent.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        </div>
      )}

      {/* Action row */}
      <div className="border-t border-gray-800 px-5 py-4">
        <input
          type="text"
          placeholder="Rejection reason (required if rejecting)…"
          value={reason}
          onChange={e => setReason(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 mb-3"
        />
        <div className="flex gap-3">
          <button
            onClick={() => handle('approved')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
          >
            <ShieldCheck size={16} /> Approve
          </button>
          <button
            onClick={() => handle('rejected')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 bg-red-600/80 hover:bg-red-600 disabled:opacity-50 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
          >
            <ShieldX size={16} /> Reject
          </button>
        </div>
      </div>
    </div>
  );
}

function DocLink({ label, url }: { label: string; url: string | null }) {
  if (!url) {
    return (
      <div className="bg-gray-800 rounded-xl p-3 flex items-center gap-2 opacity-40">
        <ExternalLink size={14} className="text-gray-500" />
        <span className="text-sm text-gray-500">{label} — not uploaded</span>
      </div>
    );
  }
  return (
    <a
      href={url} target="_blank" rel="noopener noreferrer"
      className="bg-gray-800 hover:bg-gray-700 rounded-xl p-3 flex items-center gap-2 transition-colors group"
    >
      <ExternalLink size={14} className="text-indigo-400 shrink-0" />
      <span className="text-sm text-gray-300 group-hover:text-white truncate">{label}</span>
    </a>
  );
}

export default function KycPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.pendingKyc()
      .then(setAgents)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleReview = async (id: string, action: 'approved' | 'rejected', reason?: string) => {
    setReviewing(id);
    try {
      await api.reviewKyc(id, action, reason);
      setAgents(prev => prev.filter(a => a.id !== id));
    } catch (err: any) {
      alert(err.message);
    } finally {
      setReviewing(null);
    }
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">KYC Review</h1>
            <p className="text-gray-500 text-sm mt-1">
              {loading ? 'Loading…' : `${agents.length} host${agents.length !== 1 ? 's' : ''} pending review`}
            </p>
          </div>
          <button
            onClick={load}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm px-4 py-2 rounded-xl transition-colors"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : agents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <ShieldCheck size={48} className="text-emerald-500 mb-4" />
            <div className="text-white font-semibold text-lg">All clear!</div>
            <div className="text-gray-500 text-sm mt-1">No pending KYC reviews at this time.</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {agents.map(agent => (
              <HostCard key={agent.id} agent={agent} onReview={handleReview} />
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
