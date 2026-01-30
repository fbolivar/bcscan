import { create } from 'zustand';
import { User, Session } from '@supabase/supabase-js';

interface AuthState {
    user: User | null;
    session: Session | null;
    organizationId: string | null;
    loading: boolean;
    setUser: (user: User | null) => void;
    setSession: (session: Session | null) => void;
    setOrganizationId: (id: string | null) => void;
    setLoading: (loading: boolean) => void;
    signOut: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    session: null,
    organizationId: null,
    loading: true,
    setUser: (user) => set({ user }),
    setSession: (session) => set({ session, user: session?.user ?? null }),
    setOrganizationId: (organizationId) => set({ organizationId }),
    setLoading: (loading) => set({ loading }),
    signOut: () => set({ user: null, session: null, organizationId: null }),
}));
