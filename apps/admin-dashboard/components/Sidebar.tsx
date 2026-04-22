'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import {
  LayoutDashboard, ShieldCheck, Users, UserCheck,
  Phone, CreditCard, BarChart2, LogOut,
} from 'lucide-react';

const nav = [
  { href: '/',             label: 'Dashboard',     icon: LayoutDashboard },
  { href: '/kyc',          label: 'KYC Review',    icon: ShieldCheck,  badge: true },
  { href: '/hosts',        label: 'Hosts',         icon: UserCheck },
  { href: '/users',        label: 'Users',         icon: Users },
  { href: '/calls',        label: 'Call Logs',     icon: Phone },
  { href: '/transactions', label: 'Transactions',  icon: CreditCard },
  { href: '/analytics',   label: 'Analytics',     icon: BarChart2 },
];

export default function Sidebar({ pendingKyc = 0 }: { pendingKyc?: number }) {
  const pathname = usePathname();
  const { admin, logout } = useAuth();

  return (
    <aside className="w-60 min-h-screen bg-gray-900 flex flex-col border-r border-gray-800">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-800">
        <span className="text-xl font-bold text-white tracking-tight">LonelyApp</span>
        <span className="ml-2 text-xs text-gray-500 font-medium">Admin</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <Icon size={18} />
              <span className="flex-1">{label}</span>
              {badge && pendingKyc > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                  {pendingKyc}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-gray-800">
        <div className="text-xs text-gray-500 mb-1">{admin?.name}</div>
        <div className="text-xs text-gray-600 mb-3">{admin?.email}</div>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition-colors"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
