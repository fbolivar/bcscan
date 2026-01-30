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
    ShieldCheck
} from 'lucide-react';
import { supabase } from '@/shared/lib/supabase';
import { AttackPathGraph } from '@/features/dashboard/components/AttackPathGraph';

export default function IncidentsPage() {
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [loading, setLoading] = useState(true);
    const [isolatingId, setIsolatingId] = useState<string | null>(null);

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
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [organizationId]);

    const handleIsolateHost = async (incidentId: string) => {
        setIsolatingId(incidentId);
        try {
            const { error } = await supabase.functions.invoke('sentinel-soar', {
                body: {
                    incidentId,
                    action: 'ISOLATE_HOST',
                    targetIp: '10.0.5.20' // In real app, get from incident.target_asset
                }
            });
            if (error) throw error;
        } catch (err: any) {
            console.error('SOAR Action Failed:', err);
            alert(`Falla en orquestación: ${err.message || JSON.stringify(err)}`);
        } finally {
            setIsolatingId(null);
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
        <div className="p-8 space-y-8">
            <header>
                <h1 className="text-3xl font-bold tracking-tighter text-amber-500">RESPUESTA A INCIDENTES</h1>
                <p className="text-xs font-mono text-slate-500 uppercase">Centro de Operaciones de Seguridad (SOC) / Triage en tiempo real</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-3 space-y-6">
                    {/* TACTICAL VISUALIZATION */}
                    <GlassCard title="MAPA DE VECTORES DE ATAQUE (LIVE)" glowColor="magenta">
                        <AttackPathGraph />
                    </GlassCard>

                    {loading ? (
                        <div className="h-64 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
                        </div>
                    ) : incidents.length === 0 ? (
                        <div className="h-64 flex items-center justify-center border border-white/5 bg-slate-900/20 rounded-xl font-mono text-slate-500 italic">
                            SIN INCIDENTES DETECTADOS EN EL PERÍMETRO
                        </div>
                    ) : (
                        incidents.map((incident) => (
                            <div key={incident.id} className="relative group">
                                {/* Dynamic Glow Background based on severity */}
                                <div className={clsx(
                                    "absolute -inset-[1px] rounded-xl blur-[2px] opacity-20 group-hover:opacity-40 transition-opacity",
                                    incident.severity === 'critical' || incident.severity === 'high' ? 'bg-magenta-500' : 'bg-amber-500'
                                )} />

                                <div className="relative bg-slate-950 border border-white/5 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                    <div className="flex gap-4 items-start flex-1">
                                        <div className={clsx(
                                            "p-3 rounded border",
                                            incident.severity === 'critical' || incident.severity === 'high' ? "bg-magenta-500/10 border-magenta-500/20 text-magenta-500" : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                        )}>
                                            <AlertCircle className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className="text-[10px] font-mono text-slate-500 tracking-wider">#{incident.id.slice(0, 8)}</span>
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
                                            <h3 className="text-lg font-bold text-slate-100">{incident.title}</h3>
                                            <p className="text-xs text-slate-400 mt-1 line-clamp-1">{incident.ai_summary}</p>

                                            {/* SOAR LOGS */}
                                            {incident.so_logs && incident.so_logs.length > 0 && (
                                                <div className="mt-3 p-2 bg-black/50 rounded border border-slate-800 font-mono text-[9px] text-cyan-500 space-y-1">
                                                    {incident.so_logs.slice(-2).map((log: any, i: number) => (
                                                        <div key={i}>&gt; {log.message}</div>
                                                    ))}
                                                </div>
                                            )}

                                            <div className="flex items-center gap-4 mt-2 text-[10px] font-mono text-slate-400">
                                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTime(incident.created_at)}</span>
                                                <span className="flex items-center gap-1"><User className="w-3 h-3" /> {incident.assignee_id || 'Sentinel_AI'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        <button className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded-lg text-xs font-bold text-slate-300 transition-all flex items-center gap-2">
                                            VER DETALLES <ArrowRight className="w-3 h-3" />
                                        </button>

                                        {/* PANIC BUTTON */}
                                        {(incident.status === 'open' || incident.status === 'in_progress') && (
                                            <button
                                                onClick={() => handleIsolateHost(incident.id)}
                                                disabled={isolatingId === incident.id || incident.remediation_status === 'isolating'}
                                                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold tracking-widest flex items-center gap-2 shadow-[0_0_15px_rgba(225,29,72,0.4)] disabled:opacity-50"
                                            >
                                                {isolatingId === incident.id ? (
                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                ) : (
                                                    <ShieldAlert className="w-3 h-3" />
                                                )}
                                                AISLAR HOST
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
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

                    <button className="w-full p-4 bg-magenta-600/10 border border-magenta-500/30 rounded-xl text-magenta-500 text-xs font-bold tracking-widest hover:bg-magenta-500/20 transition-all">
                        REPORTAR INCIDENTE MANUAL
                    </button>
                </div>
            </div>
        </div>
    );
}
