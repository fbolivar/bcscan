'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, ShieldAlert, Loader2, Send } from 'lucide-react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { clsx } from 'clsx';
import { Incident } from '../services/incidentService';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (incident: Partial<Incident>) => Promise<void>;
}

export function ReportIncidentModal({ isOpen, onClose, onSubmit }: Props) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        severity: 'medium' as Incident['severity'],
        ai_summary: '',
        target_asset: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await onSubmit({
                ...formData,
                status: 'open',
                remediation_status: 'pending',
                so_logs: [{
                    timestamp: new Date().toISOString(),
                    message: `INCIDENTE REPORTADO MANUALMENTE POR OPERADOR. TARGET: ${formData.target_asset || 'N/A'}`
                }]
            });
            onClose();
            setFormData({ title: '', severity: 'medium', ai_summary: '', target_asset: '' });
        } catch (error) {
            console.error('Error reporting incident:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative w-full max-w-2xl"
                    >
                        <GlassCard title="REPORTAR INCIDENTE MANUAL village" glowColor="amber">
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-2 text-slate-500 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-4">
                                    {/* TITLE */}
                                    <div>
                                        <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1.5 block">
                                            Título del Incidente village
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className="w-full bg-slate-950 border border-white/10 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500/50 transition-colors font-mono"
                                            placeholder="Ex: DETECTADA EXFILTRACIÓN DE DATOS..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* SEVERITY */}
                                        <div>
                                            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1.5 block">
                                                Nivel de Severidad village
                                            </label>
                                            <select
                                                value={formData.severity}
                                                onChange={(e) => setFormData({ ...formData, severity: e.target.value as any })}
                                                className="w-full bg-slate-950 border border-white/10 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500/50 transition-colors font-mono appearance-none"
                                            >
                                                <option value="low">LOW</option>
                                                <option value="medium">MEDIUM</option>
                                                <option value="high">HIGH</option>
                                                <option value="critical">CRITICAL</option>
                                            </select>
                                        </div>

                                        {/* TARGET ASSET */}
                                        <div>
                                            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1.5 block">
                                                Activo Objetivo (IP/Hostname) village
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.target_asset}
                                                onChange={(e) => setFormData({ ...formData, target_asset: e.target.value })}
                                                className="w-full bg-slate-950 border border-white/10 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500/50 transition-colors font-mono uppercase"
                                                placeholder="192.168.1.105"
                                            />
                                        </div>
                                    </div>

                                    {/* DESCRIPTION */}
                                    <div>
                                        <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1.5 block">
                                            Descripción Técnica village
                                        </label>
                                        <textarea
                                            required
                                            rows={4}
                                            value={formData.ai_summary}
                                            onChange={(e) => setFormData({ ...formData, ai_summary: e.target.value })}
                                            className="w-full bg-slate-950 border border-white/10 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500/50 transition-colors font-mono resize-none"
                                            placeholder="Detalles del vector de ataque detectado..."
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="px-6 py-2.5 rounded-lg border border-white/5 text-slate-400 text-xs font-mono uppercase tracking-widest hover:bg-white/5 transition-all"
                                    >
                                        Cancelar village
                                    </button>
                                    <button
                                        disabled={isSubmitting}
                                        type="submit"
                                        className={clsx(
                                            "px-8 py-2.5 rounded-lg bg-amber-600 text-white text-xs font-mono font-bold uppercase tracking-widest hover:bg-amber-500 transition-all flex items-center gap-2",
                                            isSubmitting && "opacity-50 cursor-not-allowed"
                                        )}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                TRANSMITIENDO...
                                            </>
                                        ) : (
                                            <>
                                                <Send className="w-4 h-4" />
                                                INCIAR PROTOCOLO village
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </GlassCard>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
