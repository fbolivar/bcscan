'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Server, Monitor, Cloud, Cpu,
    ShieldAlert, Globe, Activity, Tag,
    Calendar, Terminal, HardDrive
} from 'lucide-react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { Asset } from '../services/assetService';
import { clsx } from 'clsx';

interface Props {
    asset: Asset | null;
    onClose: () => void;
}

export function AssetDetailsModal({ asset, onClose }: Props) {
    if (!asset) return null;

    const getIcon = (type: string) => {
        switch (type) {
            case 'server': return <Server className="w-6 h-6" />;
            case 'endpoint': return <Monitor className="w-6 h-6" />;
            case 'cloud_resource': return <Cloud className="w-6 h-6" />;
            default: return <Cpu className="w-6 h-6" />;
        }
    };

    const getRiskColor = (score: number) => {
        if (score > 75) return 'text-magenta-500 border-magenta-500/50 shadow-[0_0_15px_rgba(217,70,239,0.3)]';
        if (score > 40) return 'text-amber-500 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
        return 'text-lime-500 border-lime-500/50 shadow-[0_0_15px_rgba(132,204,22,0.3)]';
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString('es-ES', {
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
                    <GlassCard title="DETALLES DE ACTIVO // CLASSIFIED" className="max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 text-slate-500 hover:text-cyan-400 transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <div className="space-y-8 mt-4">
                            {/* Header Info */}
                            <div className="flex items-start gap-6 border-b border-slate-800 pb-6">
                                <div className={clsx(
                                    "p-4 rounded-xl border bg-black/50",
                                    asset.risk_score > 75 ? "border-magenta-500 text-magenta-500" : "border-cyan-500 text-cyan-500"
                                )}>
                                    {getIcon(asset.type)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h2 className="text-2xl font-bold text-white tracking-wide">{asset.hostname}</h2>
                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-slate-400 border border-slate-700">
                                            {asset.type}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
                                        <span className="flex items-center gap-1">
                                            <Globe className="w-3 h-3" /> {asset.ip_address}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Activity className="w-3 h-3" /> ID: {asset.id.slice(0, 8)}...
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-[10px] uppercase text-slate-500 font-bold tracking-widest mb-1">Nivel de Riesgo</div>
                                    <div className={clsx(
                                        "text-3xl font-black font-mono tracking-tighter",
                                        getRiskColor(asset.risk_score).split(' ')[0]
                                    )}>
                                        {asset.risk_score} / 100
                                    </div>
                                </div>
                            </div>

                            {/* Main Specs Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-black/40 border border-slate-800 rounded-lg p-4 space-y-3">
                                    <div className="flex items-center gap-2 text-cyan-500 text-xs font-bold uppercase tracking-widest">
                                        <HardDrive className="w-4 h-4" /> Hardware & OS
                                    </div>
                                    <div className="space-y-2 text-sm font-mono">
                                        <div className="flex justify-between border-b border-slate-800/50 pb-1">
                                            <span className="text-slate-500">Sistema Operativo</span>
                                            <span className="text-slate-200">{asset.os_version || 'Desconocido'}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-800/50 pb-1">
                                            <span className="text-slate-500">Dirección MAC</span>
                                            <span className="text-slate-200">{asset.mac_address || 'N/A'}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-black/40 border border-slate-800 rounded-lg p-4 space-y-3">
                                    <div className="flex items-center gap-2 text-cyan-500 text-xs font-bold uppercase tracking-widest">
                                        <Calendar className="w-4 h-4" /> Tiempos
                                    </div>
                                    <div className="space-y-2 text-sm font-mono">
                                        <div className="flex justify-between border-b border-slate-800/50 pb-1">
                                            <span className="text-slate-500">Visto por última vez</span>
                                            <span className="text-slate-200">{formatDate(asset.last_seen)}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-800/50 pb-1">
                                            <span className="text-slate-500">Creado el</span>
                                            <span className="text-slate-200">{formatDate(asset.created_at)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Shodan Intelligence Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Network & Ports */}
                                <div className="bg-black/40 border border-slate-800 rounded-lg p-4 space-y-4">
                                    <div className="flex items-center gap-2 text-cyan-500 text-xs font-bold uppercase tracking-widest border-b border-slate-800 pb-2">
                                        <Activity className="w-4 h-4" /> Network Intelligence
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <div className="text-[10px] uppercase text-slate-500 font-bold mb-2">Open Ports</div>
                                            <div className="flex flex-wrap gap-2">
                                                {asset.metadata_jsonb.ports && asset.metadata_jsonb.ports.length > 0 ? (
                                                    asset.metadata_jsonb.ports.map((port: number) => (
                                                        <span key={port} className={clsx(
                                                            "px-2 py-1 rounded text-xs font-mono border",
                                                            [80, 443, 8080].includes(port) ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400" :
                                                                [22, 3389, 21].includes(port) ? "bg-red-500/10 border-red-500/30 text-red-400" :
                                                                    "bg-slate-800 border-slate-700 text-slate-300"
                                                        )}>
                                                            {port}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-xs text-slate-600 italic">No open ports detected</span>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <div className="text-[10px] uppercase text-slate-500 font-bold mb-2">Services</div>
                                            <div className="space-y-1">
                                                {asset.metadata_jsonb.services && asset.metadata_jsonb.services.length > 0 ? (
                                                    asset.metadata_jsonb.services.map((service: string, i: number) => (
                                                        <div key={i} className="text-xs font-mono text-slate-300 bg-slate-900/50 px-2 py-1 rounded border border-slate-800/50 truncate">
                                                            {service}
                                                        </div>
                                                    ))
                                                ) : (
                                                    <span className="text-xs text-slate-600 italic">No services detected</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Tags & Vulns */}
                                <div className="bg-black/40 border border-slate-800 rounded-lg p-4 space-y-4">
                                    <div className="flex items-center gap-2 text-magenta-500 text-xs font-bold uppercase tracking-widest border-b border-slate-800 pb-2">
                                        <Tag className="w-4 h-4" /> Tags & Context
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <div className="text-[10px] uppercase text-slate-500 font-bold mb-2">Shodan Tags</div>
                                            <div className="flex flex-wrap gap-2">
                                                {asset.metadata_jsonb.shodan_tags && asset.metadata_jsonb.shodan_tags.length > 0 ? (
                                                    asset.metadata_jsonb.shodan_tags.map((tag: string) => (
                                                        <span key={tag} className="px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                                                            {tag}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-xs text-slate-600 italic">No tags available</span>
                                                )}
                                            </div>
                                        </div>

                                        {asset.metadata_jsonb.vulns && asset.metadata_jsonb.vulns.length > 0 && (
                                            <div>
                                                <div className="text-[10px] uppercase text-slate-500 font-bold mb-2 flex items-center gap-2">
                                                    <ShieldAlert className="w-3 h-3 text-red-500" /> Potential CVEs
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {asset.metadata_jsonb.vulns.map((vuln: string) => (
                                                        <span key={vuln} className="px-2 py-1 rounded text-[10px] font-mono font-bold bg-red-950/30 border border-red-900/50 text-red-500 hover:bg-red-900/30 cursor-help transition-colors">
                                                            {vuln}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Raw Metadata Toggle (Just in case) */}
                            <details className="group">
                                <summary className="flex items-center gap-2 text-[10px] uppercase text-slate-600 hover:text-slate-400 cursor-pointer transition-colors select-none">
                                    <Terminal className="w-3 h-3" /> Show Raw Metadata
                                </summary>
                                <div className="mt-2 bg-black border border-slate-800 rounded-lg p-4 font-mono text-xs text-green-500 overflow-x-auto">
                                    <pre>{JSON.stringify(asset.metadata_jsonb, null, 2)}</pre>
                                </div>
                            </details>

                            {/* Actions Footer */}
                            <div className="flex justify-end pt-4 border-t border-slate-800/50">
                                <button
                                    onClick={onClose}
                                    className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold uppercase tracking-widest transition-colors"
                                >
                                    Cerrar Vista
                                </button>
                            </div>
                        </div>
                    </GlassCard>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
