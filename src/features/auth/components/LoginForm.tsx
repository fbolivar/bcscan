'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, Loader2, ArrowRight, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/authStore';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';

export function LoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const setSession = useAuthStore((state) => state.setSession);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const { data, error } = await authService.signIn(email, password);
            if (error) throw error;

            setSession(data.session);
            router.push('/');
        } catch (err: any) {
            setError(err.message || 'Error de autenticación');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
            >
                <GlassCard title="ACCESO A SENTINEL_OS" glowColor="cyan">
                    <form onSubmit={handleSubmit} className="p-2 space-y-6">
                        <div className="text-center mb-8">
                            <div className="inline-block p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 mb-4">
                                <Shield className="w-12 h-12 text-cyan-400" />
                            </div>
                            <h2 className="text-xl font-bold tracking-widest text-slate-100 italic">AUTENTICACIÓN REQUERIDA</h2>
                            <p className="text-[10px] font-mono text-slate-500 mt-1 uppercase">Protocolo de Capa 7 Activo</p>
                        </div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="p-3 bg-magenta-500/10 border border-magenta-500/20 rounded-lg flex items-center gap-3"
                            >
                                <Zap className="w-4 h-4 text-magenta-500" />
                                <span className="text-[11px] font-mono text-magenta-400 uppercase">{error}</span>
                            </motion.div>
                        )}

                        <div className="space-y-4">
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="email"
                                    placeholder="USUARIO_ID @ DOMAIN"
                                    className="w-full bg-black/50 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 transition-all font-mono"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="password"
                                    placeholder="PASSPHRASE_SECURE"
                                    className="w-full bg-black/50 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 transition-all font-mono"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full group relative overflow-hidden bg-cyan-600 hover:bg-cyan-500 text-black py-4 rounded-lg font-bold text-sm tracking-widest uppercase transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
                            <div className="flex items-center justify-center gap-3">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>DECODIFICANDO...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>DESBLOQUEAR TERMINAL</span>
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </div>
                        </button>

                        <div className="text-center pt-4">
                            <button
                                type="button"
                                onClick={() => router.push('/signup')}
                                className="text-[10px] font-mono text-slate-500 hover:text-cyan-400 uppercase transition-colors"
                            >
                                No registrado? Solicitar acceso a Sentinel
                            </button>
                        </div>
                    </form>
                </GlassCard>
            </motion.div>

            {/* Matrix Particles Effect background? No, let's keep it clean but techy */}
            <div className="mt-8 flex justify-center gap-6 opacity-30 grayscale contrast-125">
                <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
                <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse [animation-delay:0.4s]" />
            </div>
        </div>
    );
}
