'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/features/auth/services/authService';
import { useAuthStore } from '@/features/auth/store/authStore';

export default function LogoutPage() {
    const router = useRouter();
    const { signOut } = useAuthStore();

    useEffect(() => {
        const performLogout = async () => {
            await authService.signOut();
            signOut();
            router.push('/login');
        };
        performLogout();
    }, [router, signOut]);

    return (
        <div className="min-h-screen bg-black flex items-center justify-center text-slate-400 font-mono">
            Cerrando sesión...
        </div>
    );
}
