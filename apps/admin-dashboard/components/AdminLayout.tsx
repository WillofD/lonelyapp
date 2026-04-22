'use client';
import { useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Sidebar from './Sidebar';
import { api } from '@/lib/api';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { admin } = useAuth();
  const router = useRouter();
  const [pendingKyc, setPendingKyc] = useState(0);

  useEffect(() => {
    if (!admin) { router.replace('/login'); return; }
    api.pendingKyc().then(list => setPendingKyc(list.length)).catch(() => {});
  }, [admin]);

  if (!admin) return null;

  return (
    <div className="flex min-h-screen bg-gray-950 text-gray-100">
      <Sidebar pendingKyc={pendingKyc} />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
