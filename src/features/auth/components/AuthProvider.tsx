'use client';

import React, { useEffect } from 'react';
import { supabase } from '@/shared/lib/supabase';
import { useAuthStore } from '../store/authStore';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const setSession = useAuthStore((state) => state.setSession);
    const setLoading = useAuthStore((state) => state.setLoading);

    useEffect(() => {
        // Initial session check
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, [setSession, setLoading]);

    return <>{children}</>;
}
