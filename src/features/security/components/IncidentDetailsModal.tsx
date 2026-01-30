'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldAlert, AlertCircle, Clock, CheckCircle2, ShieldCheck, Loader2, User, Terminal } from 'lucide-react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { Incident } from '../services/incidentService';
import { clsx } from 'clsx';

interface Props {
    incident: Incident | null;
    onClose: () => void;
    onIsolateHost: (incidentId: string) => void;
    isIsolating: boolean;
    canIsolate?: boolean;
}

export function IncidentDetailsModal({ incident, onClose, onIsolateHost, isIsolating, canIsolate = true }: Props) {
    if (!incident) return null;

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical': return 'text-magenta-500 border-magenta-500/50 shadow-[0_0_15px_rgba(217,70,239,0.3)] bg-magenta-500/10';
            case 'high': return 'text-amber-500 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.3)] bg-amber-500/10';
            case 'medium': return 'text-cyan-500 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)] bg-cyan-500/10';
            default: return 'text-slate-500 border-slate-500/50 bg-slate-500/10';
        }
    };

    const formatTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleString('es-CO', {
            dateStyle: 'medium',
            timeStyle: 'medium'
        });
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/90 backdrop-blur-md"
                />

                <motion.div
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    className="relative w-full max-w-3xl z-10"
                >
                    <GlassCard title={`INCIDENT REPORT: #${incident.id.slice(0, 8).toUpperCase()}`} className="max-h-[85vh] overflow-y-auto custom-scrollbar">
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 text-slate-500 hover:text-cyan-400 transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <div className="space-y-6 mt-4">
                            {/* Header Section */}
                            <div className="flex flex-col md:flex-row gap-6 items-start">
                                <div className={clsx(
                                    "p-6 rounded-2xl border flex items-center justify-center shrink-0",
                                    getSeverityColor(incident.severity)
                                )}>
                                    {incident.severity === 'critical' || incident.severity === 'high' ?
                                        <ShieldAlert className="w-12 h-12" /> :
                                        <AlertCircle className="w-12 h-12" />
                                    }
                                </div>
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className={clsx(
                                            "text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded border",
                                            getSeverityColor(incident.severity).replace('shadow-[0_0_15px_rgba(217,70,239,0.3)]', '')
                                        )}>
                                            {incident.severity} SEVERITY
                                        </span>
                                        <span className={clsx(
                                            "text-[10px] uppercase font-bold px-2 py-0.5 rounded border border-white/10",
                                            incident.status === 'open' ? 'bg-magenta-500/20 text-magenta-500' :
                                                incident.status === 'in_progress' ? 'bg-amber-500/20 text-amber-500' :
                                                    'bg-lime-500/20 text-lime-500'
                                        )}>
                                            STATUS: {incident.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <h2 className="text-2xl font-bold text-white tracking-wide leading-tight">{incident.title}</h2>
                                    <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
                                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Detected: {formatTime(incident.created_at)}</span>
                                        <span className="flex items-center gap-1"><User className="w-3 h-3" /> Assignee: {incident.assignee_id || 'Sentinel AI'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Details & Summary */}
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <h3 className="text-xs font-bold text-cyan-500 uppercase tracking-widest flex items-center gap-2">
                                            <Terminal className="w-3 h-3" /> AI Analysis Summary
                                        </h3>
                                        <p className="text-sm text-slate-300 leading-relaxed font-mono bg-black/30 p-4 rounded-lg border border-slate-800/50">
                                            {incident.ai_summary}
                                        </p>
                                    </div>
                                </div>

                                {/* SOAR Actions & Logs */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-bold text-lime-500 uppercase tracking-widest flex items-center gap-2">
                                        <ShieldCheck className="w-3 h-3" /> SOAR Automation Logs
                                    </h3>
                                    <div className="h-full max-h-[200px] overflow-y-auto bg-slate-950/50 rounded-lg border border-slate-800 p-2 font-mono text-[10px]">
                                        {incident.so_logs && incident.so_logs.length > 0 ? (
                                            <div className="space-y-2">
                                                {incident.so_logs.map((log, i) => (
                                                    <div key={i} className="flex gap-2 text-slate-400">
                                                        <span className="text-slate-600 shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                                        <span className="text-cyan-400">&gt;</span>
                                                        <span>{log.message}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-slate-600 italic p-2">No automation logs recorded.</div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Remediation Status Bar */}
                            <div className="bg-slate-900/50 rounded-xl p-4 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className={clsx(
                                        "w-2 h-2 rounded-full animate-pulse",
                                        incident.remediation_status === 'isolated' ? 'bg-lime-500' :
                                            incident.remediation_status === 'isolating' ? 'bg-cyan-500' : 'bg-slate-500'
                                    )} />
                                    <div className="text-xs">
                                        <span className="text-slate-500 uppercase font-bold block text-[10px]">Remediation Status</span>
                                        <span className="text-slate-200 font-mono font-bold uppercase">
                                            {incident.remediation_status || 'PENDING ACTION'}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-3 w-full md:w-auto">
                                    {(incident.status === 'open' || incident.status === 'in_progress') && (
                                        <button
                                            onClick={() => onIsolateHost(incident.id)}
                                            disabled={isIsolating || incident.remediation_status === 'isolating' || incident.remediation_status === 'isolated' || !canIsolate}
                                            className={clsx(
                                                "flex-1 md:flex-none px-6 py-2.5 rounded-lg text-xs font-bold tracking-widest flex items-center justify-center gap-2 transition-all",
                                                !canIsolate
                                                    ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5"
                                                    : "bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_15px_rgba(225,29,72,0.4)]"
                                            )}
                                        >
                                            {isIsolating ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : incident.remediation_status === 'isolated' ? (
                                                <CheckCircle2 className="w-4 h-4" />
                                            ) : (
                                                <ShieldAlert className="w-4 h-4" />
                                            )}
                                            {incident.remediation_status === 'isolated' ? 'HOST ISOLATED' : !canIsolate ? 'S/V TARGET' : 'ISOLATE HOST'}
                                        </button>
                                    )}
                                    <button
                                        onClick={onClose}
                                        className="hidden md:flex px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors"
                                    >
                                        Cerrar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </GlassCard>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
