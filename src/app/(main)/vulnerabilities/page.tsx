'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { AssetTable } from '@/features/assets/components/AssetTable';
import { Vulnerability, vulnerabilityService } from '@/features/security/services/vulnerabilityService';
import { useAuthStore } from '@/features/auth/store/authStore';
import {
    ShieldAlert,
    AlertTriangle,
    CheckCircle,
    ExternalLink,
    Bug,
    Filter,
    BarChart2,
    Loader2,
    Terminal,
    Flame
} from 'lucide-react';
import { clsx } from 'clsx';
import { RemediationPanel } from '@/features/security/components/RemediationPanel';
import { VulnerabilityDetailsModal } from '@/features/security/components/VulnerabilityDetailsModal';

export default function VulnerabilitiesPage() {
    const [selectedVuln, setSelectedVuln] = useState<any | null>(null);
    const [viewingVuln, setViewingVuln] = useState<any | null>(null);
    const [vulnerabilities, setVulnerabilities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { organizationId } = useAuthStore();

    useEffect(() => {
        const fetchVulns = async () => {
            if (!organizationId) return;
            setLoading(true);
            const { data, error } = await vulnerabilityService.getOrgVulnerabilities(organizationId);
            if (!error && data) {
                setVulnerabilities(data);
            }
            setLoading(false);
        };
        fetchVulns();
    }, [organizationId]);

    // Sort vulnerabilities: KEV first, then by severity
    const sortedVulnerabilities = [...vulnerabilities].sort((a, b) => {
        // KEV items always on top
        if (a.is_kev && !b.is_kev) return -1;
        if (!a.is_kev && b.is_kev) return 1;

        // Then by severity
        const severityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
        return (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4);
    });

    return (
        <div className="p-8 space-y-8 relative">
            {/* Modal for Details (Read Only) */}
            <VulnerabilityDetailsModal
                vulnerability={viewingVuln}
                onClose={() => setViewingVuln(null)}
                onGenerateFix={() => {
                    setViewingVuln(null);
                    setSelectedVuln(viewingVuln);
                }}
            />

            {/* Modal for Remediation (Action) */}
            {selectedVuln && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedVuln(null)}>
                    <div className="w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                        <GlassCard title={`REMEDIATION ENGINE: ${selectedVuln.cve_id || 'UNKNOWN'}`} onClose={() => setSelectedVuln(null)}>
                            <RemediationPanel vulnerability={selectedVuln} onClose={() => setSelectedVuln(null)} />
                        </GlassCard>
                    </div>
                </div>
            )}

            <header className="flex justify-between items-end">
                {/* ... existing header ... */}
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* ... existing charts & filters ... */}
                <GlassCard title="DISTRIBUCIÓN POR SEVERIDAD" glowColor="magenta">
                    <div className="h-40 flex items-end gap-2 px-4 pb-2">
                        <div className="flex-1 bg-magenta-500/20 h-[90%] rounded-t border-t border-magenta-500/50 flex items-center justify-center text-[10px] text-magenta-500 font-bold">CRI</div>
                        <div className="flex-1 bg-amber-500/20 h-[60%] rounded-t border-t border-amber-500/50 flex items-center justify-center text-[10px] text-amber-500 font-bold">HIG</div>
                        <div className="flex-1 bg-cyan-500/20 h-[40%] rounded-t border-t border-cyan-500/50 flex items-center justify-center text-[10px] text-cyan-500 font-bold">MED</div>
                        <div className="flex-1 bg-slate-500/20 h-[15%] rounded-t border-t border-slate-500/50 flex items-center justify-center text-[10px] text-slate-500 font-bold">LOW</div>
                    </div>
                </GlassCard>

                <GlassCard className="md:col-span-2" title="FILTROS DE PRIORIZACIÓN">
                    <div className="grid grid-cols-2 gap-4 h-full content-center">
                        <button className="p-3 bg-white/5 border border-white/5 rounded-lg flex items-center gap-3 hover:bg-white/10 transition-all">
                            <ShieldAlert className="w-5 h-5 text-magenta-500" />
                            <div className="text-left">
                                <div className="text-xs font-bold text-slate-200 uppercase">Altas / Críticas</div>
                                <div className="text-[10px] text-slate-500 font-mono">Filtrar por riesgo máximo</div>
                            </div>
                        </button>
                        <button className="p-3 bg-white/5 border border-white/5 rounded-lg flex items-center gap-3 hover:bg-white/10 transition-all">
                            <Bug className="w-5 h-5 text-cyan-400" />
                            <div className="text-left">
                                <div className="text-xs font-bold text-slate-200 uppercase">Detección Reciente</div>
                                <div className="text-[10px] text-slate-500 font-mono">Últimas 24 horas</div>
                            </div>
                        </button>
                    </div>
                </GlassCard>

                <div className="md:col-span-3">
                    <GlassCard>
                        {loading ? (
                            <div className="h-64 flex flex-col items-center justify-center gap-4 text-magenta-500">
                                <Loader2 className="w-8 h-8 animate-spin" />
                                <p className="text-xs font-mono animate-pulse uppercase">Sincronizando con base de datos global de vulnerabilidades...</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {sortedVulnerabilities.map((vuln) => (
                                    <div
                                        key={vuln.id}
                                        onClick={() => setViewingVuln(vuln)}
                                        className="group flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-slate-900/40 border border-white/5 rounded-xl hover:border-magenta-500/30 hover:bg-magenta-500/[0.02] transition-all cursor-pointer"
                                    >
                                        <div className="flex items-start gap-4 flex-1">
                                            <div className={clsx(
                                                "p-3 rounded-lg border",
                                                vuln.severity === 'critical' ? "bg-magenta-500/10 border-magenta-500/20 text-magenta-500" :
                                                    vuln.severity === 'high' ? "bg-amber-500/10 border-amber-500/20 text-amber-500" :
                                                        "bg-slate-800/50 border-white/5 text-slate-400"
                                            )}>
                                                {vuln.severity === 'critical' ? <ShieldAlert className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-mono text-slate-500">{vuln.cve_id}</span>
                                                    <span className={clsx(
                                                        "text-[9px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded",
                                                        vuln.severity === 'critical' ? 'bg-magenta-500/20 text-magenta-500' : 'bg-slate-500/20 text-slate-500'
                                                    )}>
                                                        {vuln.severity}
                                                    </span>
                                                    {vuln.is_kev && (
                                                        <span className="text-[9px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse flex items-center gap-1">
                                                            <Flame className="w-3 h-3" />
                                                            EXPLOITED IN WILD
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="text-sm font-bold text-slate-200 mt-1">{vuln.title}</h3>
                                                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{vuln.description}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6 mt-4 md:mt-0">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedVuln(vuln);
                                                }}
                                                className="px-3 py-1.5 rounded bg-magenta-500/10 border border-magenta-500/20 text-magenta-400 hover:bg-magenta-500 hover:text-white transition-all text-xs font-bold flex items-center gap-2"
                                            >
                                                <Terminal className="w-3 h-3" />
                                                Generate Fix
                                            </button>
                                            <button className="p-2 rounded bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">
                                                <ExternalLink className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </GlassCard>
                </div>
            </div>
        </div>
    );
}

