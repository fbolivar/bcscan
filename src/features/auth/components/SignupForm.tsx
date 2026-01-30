'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, Loader2, UserPlus, ShieldAlert, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { authService } from '../services/authService';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';

export function SignupForm() {
    const router = useRouter();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const { error } = await authService.signUp(email, password, fullName);
            if (error) throw error;
            setIsSuccess(true);
            setTimeout(() => router.push('/login'), 3000);
        } catch (err: any) {
            setError(err.message || 'Error en el registro');
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="w-full max-w-md text-center space-y-6">
                <GlassCard title="VERIFICACIÓN ENVIADA" glowColor="lime">
                    <div className="py-8 space-y-4">
                        <div className="inline-block p-4 rounded-full bg-lime-500/10 border border-lime-500/20">
                            <Zap className="w-12 h-12 text-lime-400" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-100">ACCESO PRE-APROBADO</h2>
                        <p className="text-[11px] font-mono text-slate-400 px-8">
                            Hemos enviado un enlace de verificación a tu correo. Por favor, confirma tu identidad para activar tu perfil de Sentinel.
                        </p>
                        <p className="text-[9px] font-mono text-lime-500 animate-pulse mt-4">REDIRECCIONANDO AL TERMINAL DE ACCESO...</p>
                    </div>
                </GlassCard>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md">
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
            >
                <GlassCard title="REGISTRO DE AGENTE R7" glowColor="magenta">
                    <form onSubmit={handleSubmit} className="p-2 space-y-6">
                        <div className="text-center mb-6">
                            <h2 className="text-xl font-bold tracking-widest text-slate-100 italic">SOLICITAR ACCESO</h2>
                            <p className="text-[10px] font-mono text-slate-500 mt-1 uppercase">Nueva Alta de Personal de Ciberseguridad</p>
                        </div>

                        {error && (
                            <div className="p-3 bg-magenta-500/10 border border-magenta-500/20 rounded-lg flex items-center gap-3">
                                <ShieldAlert className="w-4 h-4 text-magenta-500" />
                                <span className="text-[11px] font-mono text-magenta-400 uppercase">{error}</span>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="NOMBRE COMPLETO"
                                    className="w-full bg-black/50 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-magenta-500/50 transition-all font-mono"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="email"
                                    placeholder="EMAIL_PROFESIONAL"
                                    className="w-full bg-black/50 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-magenta-500/50 transition-all font-mono"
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
                                    className="w-full bg-black/50 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-magenta-500/50 transition-all font-mono"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full group relative overflow-hidden bg-magenta-600 hover:bg-magenta-500 text-black py-4 rounded-lg font-bold text-sm tracking-widest uppercase transition-all shadow-[0_0_20px_rgba(217,70,239,0.3)]"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
                            <div className="flex items-center justify-center gap-3">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>ENVIANDO SOLICITUD...</span>
                                    </>
                                ) : (
                                    <>
                                        <UserPlus className="w-5 h-5" />
                                        <span>ENROLAR AGENTE</span>
                                    </>
                                )}
                            </div>
                        </button>

                        <div className="text-center pt-4">
                            <button
                                type="button"
                                onClick={() => router.push('/login')}
                                className="text-[10px] font-mono text-slate-500 hover:text-magenta-400 uppercase transition-colors"
                            >
                                Ya tienes credenciales? Iniciar Sesión
                            </button>
                        </div>
                    </form>
                </GlassCard>
            </motion.div>
        </div>
    );
}
