'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/shared/components/Sidebar';
import { useAuthStore } from '@/features/auth/store/authStore';
import { profileService } from '@/features/auth/services/profileService';
import { Loader2 } from 'lucide-react';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { session, loading, setOrganizationId, organizationId } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !session) {
      router.push('/login');
      return;
    }

    if (session && !organizationId) {
      const fetchProfile = async () => {
        const { data } = await profileService.getProfile(session.user.id);
        if (data) {
          setOrganizationId(data.organization_id);
        }
      };
      fetchProfile();
    }
  }, [session, loading, router, organizationId, setOrganizationId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
        <p className="text-xs font-mono text-slate-500 animate-pulse uppercase tracking-[0.2em]">Sincronizando Protocolos de Seguridad...</p>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="flex min-h-screen bg-black">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-2 lg:p-6 bg-black overflow-x-hidden w-full transition-all duration-300">
        <div className="max-w-[1600px] mx-auto w-full pt-16 lg:pt-0">
          {children}
        </div>
      </main>
    </div>
  );
}

