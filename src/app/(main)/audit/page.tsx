'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { auditService, AuditLog } from '@/features/security/services/auditService';
import { useAuthStore } from '@/features/auth/store/authStore';
import { reportService } from '@/features/security/services/reportService';
import {
    FileText,
    History,
    Download,
    Search,
    CheckCircle,
    Eye,
    ShieldCheck,
    Loader2
} from 'lucide-react';
import { clsx } from 'clsx';

export default function AuditPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const { organizationId } = useAuthStore();

    const handleGenerateReport = async () => {
        setIsGenerating(true);
        try {
            await reportService.generateExecutiveReport('audit-report-area', 'AUDIT-SENTINEL-LOGS.pdf');
        } catch (error) {
            console.error('Report error:', error);
        } finally {
            setIsGenerating(false);
        }
    };

    useEffect(() => {
        async function fetch() {
            if (!organizationId) return;
            setLoading(true);
            const { data } = await auditService.getLogs(organizationId);
            if (data) setLogs(data);
            setLoading(false);
        }
        fetch();
    }, [organizationId]);

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = Math.floor((now.getTime() - date.getTime()) / 1000 / 60);
        if (diff < 1) return 'Just now';
        if (diff < 60) return `${diff}m ago`;
        return `${Math.floor(diff / 60)}h ago`;
    };

    return (
        <div className="p-8 space-y-8" id="audit-report-area">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tighter text-cyan-400">TRAZABILIDAD Y AUDITORÍA</h1>
                    <p className="text-xs font-mono text-slate-500 uppercase">Logs de Sistema / Registros Inmutables / Cumplimiento</p>
                </div>
                <button
                    onClick={handleGenerateReport}
                    disabled={isGenerating}
                    className="bg-lime-500/10 border border-lime-500/30 px-6 py-2.5 rounded-lg text-lime-400 text-xs font-bold font-mono hover:bg-lime-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    {isGenerating ? 'GENERANDO...' : 'GENERAR REPORTE PDF (CISA/NIST)'}
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1 space-y-6">
                    <GlassCard title="ESTADÍSTICAS DE AUDITORÍA" glowColor="cyan">
                        <div className="space-y-4 py-2">
                            <div className="flex justify-between items-center bg-slate-900/50 p-3 rounded-lg border border-white/5">
                                <div className="text-[10px] text-slate-500 font-mono">ACCIONES HOY</div>
                                <div className="text-xl font-bold text-slate-100">{logs.length}</div>
                            </div>
                            <div className="flex justify-between items-center bg-slate-900/50 p-3 rounded-lg border border-white/5">
                                <div className="text-[10px] text-slate-500 font-mono">ALERTAS AUDITORÍA</div>
                                <div className="text-xl font-bold text-amber-500">0</div>
                            </div>
                            <div className="flex justify-between items-center bg-slate-900/50 p-3 rounded-lg border border-white/5">
                                <div className="text-[10px] text-slate-500 font-mono">INTEGRIDAD DB</div>
                                <div className="flex items-center gap-2 text-lime-500 text-sm font-bold">
                                    <ShieldCheck className="w-4 h-4" /> 100%
                                </div>
                            </div>
                        </div>
                    </GlassCard>
                </div>

                <div className="md:col-span-3">
                    <GlassCard title="REGISTROS DE ACTIVIDAD RECIENTE">
                        <div className="space-y-2 mt-4 min-h-[400px]">
                            {loading ? (
                                <div className="h-64 flex items-center justify-center">
                                    <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
                                </div>
                            ) : logs.length === 0 ? (
                                <div className="h-64 flex items-center justify-center font-mono text-slate-500 italic">
                                    NO HAY REGISTROS EN EL ARCHIVO MAESTRO
                                </div>
                            ) : (
                                logs.map((log) => (
                                    <div key={log.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-slate-900/30 border border-white/5 rounded-xl hover:bg-white/[0.03] transition-colors group">
                                        <div className="flex gap-4 items-start">
                                            <div className="p-2.5 rounded bg-slate-800 border border-cyan-500/20 text-cyan-500">
                                                <History className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-bold text-slate-200">{log.action}</span>
                                                    <span className="text-[10px] font-mono text-slate-500">USR: {log.user_id?.slice(0, 8) || 'SYSTEM'}</span>
                                                </div>
                                                <p className="text-[11px] text-slate-400 mt-0.5">
                                                    {log.details_jsonb?.hostname ? `Asset: ${log.details_jsonb.hostname}` : 'System operation executed.'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 mt-3 md:mt-0">
                                            <span className="text-[10px] font-mono text-slate-500">{formatTime(log.timestamp)}</span>
                                            <button className="opacity-0 group-hover:opacity-100 p-1.5 bg-white/5 hover:bg-white/10 rounded transition-all">
                                                <Eye className="w-3.5 h-3.5 text-slate-400" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
}
