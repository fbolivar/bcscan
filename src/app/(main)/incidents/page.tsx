'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { clsx } from 'clsx';
import { incidentService, Incident } from '@/features/security/services/incidentService';
import { useAuthStore } from '@/features/auth/store/authStore';
import {
    Activity,
    Clock,
    MapPin,
    User,
    AlertCircle,
    MessageSquare,
    ArrowRight,
    Loader2,
    ShieldAlert,
    ShieldCheck,
    Search,
    Filter
} from 'lucide-react';
import { supabase } from '@/shared/lib/supabase';
import { AttackPathGraph } from '@/features/dashboard/components/AttackPathGraph';
import { IncidentDetailsModal } from '@/features/security/components/IncidentDetailsModal';
import { ReportIncidentModal } from '@/features/security/components/ReportIncidentModal';
import { isolateHostAction } from '@/features/security/actions/isolateHostAction';

export default function IncidentsPage() {
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [loading, setLoading] = useState(true);
    const [isolatingId, setIsolatingId] = useState<string | null>(null);
    const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);

    const { organizationId } = useAuthStore();

    useEffect(() => {
        async function fetch() {
            if (!organizationId) return;
            setLoading(true);
            const { data } = await incidentService.getIncidents(organizationId);
            if (data) setIncidents(data);
            setLoading(false);
        }
        fetch();

        // REALTIME SUBSCRIPTION
        const channel = supabase
            .channel('incidents_realtime')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'incidents', filter: `organization_id=eq.${organizationId}` },
                (payload) => {
                    console.log('Realtime update:', payload);
                    if (payload.eventType === 'INSERT') {
                        setIncidents(prev => [payload.new as Incident, ...prev]);
                    } else if (payload.eventType === 'UPDATE') {
                        setIncidents(prev => prev.map(inc => inc.id === payload.new.id ? payload.new as Incident : inc));
                        // Update selected incident if open in modal
                        if (selectedIncident && selectedIncident.id === payload.new.id) {
                            setSelectedIncident(payload.new as Incident);
                        }
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [organizationId, selectedIncident]); // Dependencia added for realtime update inside modal

    const extractTargetFromIncident = (incident: Incident): string | null => {
        // 1. Direct field (Strongest)
        if (incident.target_asset) return incident.target_asset;

        // 2. Try JSON Parse of summary
        if (incident.ai_summary) {
            try {
                // If it looks like JSON
                if (incident.ai_summary.trim().startsWith('{')) {
                    const summary = JSON.parse(incident.ai_summary);
                    const target = summary.target_asset || summary.target_asset_id || summary.ip || summary.hostname || summary.host || summary.source_ip;
                    if (target) return String(target);
                }
            } catch (e) {
                // Not JSON, continue to regex
            }

            // 3. Regex Fallback (Text-based search for IP, UUID or Hostname)
            const ipv4Regex = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/;
            const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
            // Hostname: Uppercase slug style
            const hostnameRegex = /\b([A-Z][A-Z0-9-]{3,})\b/;

            const ipMatch = incident.ai_summary.match(ipv4Regex);
            if (ipMatch) return ipMatch[0];

            const uuidMatch = incident.ai_summary.match(uuidRegex);
            if (uuidMatch) return uuidMatch[0];

            const hostnameMatch = incident.ai_summary.match(hostnameRegex);
            // Filtrar palabras comunes que podrían confundirse con hostnames
            const commonExclusions = ['SCAN', 'RISK', 'INFO', 'SOC', 'SOAR', 'DETECT', 'PERIMETER'];
            if (hostnameMatch && !commonExclusions.includes(hostnameMatch[0])) {
                return hostnameMatch[0];
            }
        }

        return null;
    };

    const handleIsolateHost = async (incidentId: string) => {
        setIsolatingId(incidentId);
        try {
            const incident = incidents.find(i => i.id === incidentId);
            if (!incident) throw new Error('Incidente no encontrado en el estado local.');

            const target = extractTargetFromIncident(incident);

            if (!target) {
                throw new Error('IDENTIFICADOR NO ENCONTRADO: El resumen de este incidente no contiene una IP, Hostname o ID de activo válido para ejecutar el aislamiento automático.');
            }

            const result = await isolateHostAction(incidentId, target, organizationId!);

            if (result.error) throw new Error(result.error);

            // Optimistic update or success feedback
            // (Realtime subscription will handle the data update)
        } catch (err: any) {
            console.error('SOAR Action Failed:', err);
            alert(`Falla en orquestación: ${err.message || JSON.stringify(err)}`);
        } finally {
            setIsolatingId(null);
        }
    };

    const handleReportManualIncident = async (incident: Partial<Incident>) => {
        if (!organizationId) return;
        const { data, error } = await incidentService.createIncident({
            ...incident,
            organization_id: organizationId
        });

        if (error) {
            console.error('Error creating manual incident:', error);
            alert('Error al reportar el incidente. village');
        } else {
            console.log('Manual incident created:', data);
            // Realtime will handle adding to list
        }
    };

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = Math.floor((now.getTime() - date.getTime()) / 1000 / 60);
        if (diff < 1) return 'Recién detectable';
        if (diff < 60) return `${diff}m ago`;
        return `${Math.floor(diff / 60)}h ago`;
    };

    return (
        <div className="p-4 md:p-8 space-y-8 relative">
            <IncidentDetailsModal
                incident={selectedIncident}
                onClose={() => setSelectedIncident(null)}
                onIsolateHost={handleIsolateHost}
                isIsolating={!!isolatingId}
                canIsolate={selectedIncident ? !!extractTargetFromIncident(selectedIncident) : false}
            />

            <ReportIncidentModal
                isOpen={isReportModalOpen}
                onClose={() => setIsReportModalOpen(false)}
                onSubmit={handleReportManualIncident}
            />

            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                        GESTIÓN_DE_INCIDENTES
                    </h1>
                    <p className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest">
                        Protocol de Respuesta SOAR Activo
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Buscar incidentes o activos..."
                            className="w-full bg-slate-900/50 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-sm focus:border-cyan-500/50 transition-colors outline-none font-mono text-slate-200"
                        />
                    </div>
                    <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-slate-300 transition-all flex items-center justify-center gap-2">
                        <Filter className="w-4 h-4" />
                        FILTRAR
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-3 space-y-6">
                    {/* TACTICAL VISUALIZATION - Hidden on mobile for better UX */}
                    <div className="hidden md:block">
                        <GlassCard title="MAPA DE VECTORES DE ATAQUE (LIVE)" glowColor="magenta">
                            <AttackPathGraph />
                        </GlassCard>
                    </div>

                    {/* Incidents Table Container */}
                    <div className="bg-slate-950/50 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-xl group">
                        <div className="overflow-x-auto custom-scrollbar">
                            <table className="w-full border-collapse min-w-[800px]">
                                <thead>
                                    <tr className="border-b border-white/5 bg-white/[0.02]">
                                        <th className="text-left p-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Estado</th>
                                        <th className="text-left p-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Incidente</th>
                                        <th className="text-left p-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Gravedad</th>
                                        <th className="text-left p-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Target Asset</th>
                                        <th className="text-left p-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Detección</th>
                                        <th className="text-right p-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="h-64 text-center">
                                                <Loader2 className="w-8 h-8 text-cyan-500 animate-spin mx-auto" />
                                            </td>
                                        </tr>
                                    ) : incidents.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="h-64 text-center text-slate-500 italic">
                                                SIN INCIDENTES DETECTADOS EN EL PERÍMETRO
                                            </td>
                                        </tr>
                                    ) : (
                                        incidents.map((incident) => (
                                            <tr
                                                key={incident.id}
                                                className="group cursor-pointer border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                                                onClick={() => setSelectedIncident(incident)}
                                            >
                                                <td className="p-4">
                                                    <span className={clsx(
                                                        "text-[9px] uppercase font-bold px-2 py-0.5 rounded",
                                                        incident.status === 'open' ? 'bg-magenta-500 text-white animate-pulse' :
                                                            incident.status === 'in_progress' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' :
                                                                'bg-lime-500/20 text-lime-500'
                                                    )}>
                                                        {incident.status === 'in_progress' ? 'INVESTIGATING' :
                                                            incident.status === 'resolved' ? 'MITIGATED' :
                                                                incident.status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3 mb-1">
                                                        <span className="text-[10px] font-mono text-slate-500 tracking-wider">#{incident.id.slice(0, 8)}</span>
                                                        {incident.remediation_status === 'isolating' && (
                                                            <span className="text-[9px] font-bold text-cyan-400 animate-pulse flex items-center gap-1">
                                                                <Loader2 className="w-3 h-3 animate-spin" /> AISLANDO HOST...
                                                            </span>
                                                        )}
                                                        {incident.remediation_status === 'isolated' && (
                                                            <span className="text-[9px] font-bold text-lime-500 flex items-center gap-1">
                                                                <ShieldCheck className="w-3 h-3" /> HOST AISLADO (SOAR)
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h3 className="text-sm font-bold text-slate-100">{incident.title}</h3>
                                                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{incident.ai_summary}</p>

                                                    {incident.so_logs && incident.so_logs.length > 0 && (
                                                        <div className="mt-3 p-2 bg-black/50 rounded border border-slate-800 font-mono text-[9px] text-cyan-500 space-y-1 opacity-70">
                                                            {incident.so_logs.slice(-1).map((log: any, i: number) => (
                                                                <div key={i}>&gt; {log.message}</div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    <div className={clsx(
                                                        "p-2 rounded border text-center min-w-[80px]",
                                                        incident.severity === 'critical' || incident.severity === 'high' ? "bg-magenta-500/10 border-magenta-500/20 text-magenta-500" : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                                    )}>
                                                        <AlertCircle className="w-4 h-4 mx-auto mb-1" />
                                                        <span className="text-[9px] uppercase font-bold">{incident.severity}</span>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-sm text-slate-300 font-mono">
                                                    {extractTargetFromIncident(incident) || 'N/A'}
                                                </td>
                                                <td className="p-4 text-xs text-slate-400 whitespace-nowrap">
                                                    <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTime(incident.created_at)}</div>
                                                    <div className="flex items-center gap-1 mt-1"><User className="w-3 h-3" /> {incident.assignee_id || 'Sentinel_AI'}</div>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="flex flex-col gap-2">
                                                        <button className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded-lg text-[10px] font-bold text-slate-300 transition-all flex items-center justify-center gap-2 text-center w-full">
                                                            DETALLES <ArrowRight className="w-3 h-3" />
                                                        </button>

                                                        {(incident.status === 'open' || incident.status === 'in_progress') && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleIsolateHost(incident.id);
                                                                }}
                                                                disabled={
                                                                    isolatingId === incident.id ||
                                                                    incident.remediation_status === 'isolating' ||
                                                                    !extractTargetFromIncident(incident)
                                                                }
                                                                className={clsx(
                                                                    "px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-widest flex items-center justify-center gap-2 transition-all w-full",
                                                                    !extractTargetFromIncident(incident)
                                                                        ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5"
                                                                        : "bg-rose-600 hover:bg-rose-500 text-white"
                                                                )}
                                                            >
                                                                {isolatingId === incident.id ? (
                                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                                ) : (
                                                                    <ShieldAlert className="w-3 h-3" />
                                                                )}
                                                                {!extractTargetFromIncident(incident) ? 'S/T' : 'AISLAR'}
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="md:col-span-1 space-y-6">
                    <GlassCard title="MTTD / MTTR" glowColor="cyan">
                        <div className="space-y-4">
                            <div>
                                <div className="text-[10px] text-slate-500 mb-1">MEAN TIME TO DETECT</div>
                                <div className="text-2xl font-bold text-cyan-400">14m 02s</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-slate-500 mb-1">MEAN TIME TO RESPOND</div>
                                <div className="text-2xl font-bold text-magenta-500">1h 24m</div>
                            </div>
                        </div>
                    </GlassCard>

                    <button
                        onClick={() => setIsReportModalOpen(true)}
                        className="w-full p-4 bg-magenta-600/10 border border-magenta-500/30 rounded-xl text-magenta-500 text-xs font-bold tracking-widest hover:bg-magenta-500/20 transition-all"
                    >
                        REPORTAR INCIDENTE MANUAL village
                    </button>
                </div>
            </div>
        </div>
    );
}
