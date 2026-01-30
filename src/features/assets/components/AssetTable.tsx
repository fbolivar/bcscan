'use client';

import React from 'react';
import { Asset } from '../services/assetService';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import {
    Server,
    Monitor,
    Cloud,
    Cpu,
    ShieldAlert,
    ExternalLink,
    ChevronRight
} from 'lucide-react';
import { clsx } from 'clsx';

interface AssetTableProps {
    assets: Asset[];
    onSelectAsset?: (asset: Asset) => void;
    onRiskAssessment?: (asset: Asset) => void;
    onScan?: (asset: Asset) => void;
}

export function AssetTable({ assets, onSelectAsset, onRiskAssessment, onScan }: AssetTableProps) {
    const getIcon = (type: string) => {
        switch (type) {
            case 'server': return <Server className="w-4 h-4" />;
            case 'endpoint': return <Monitor className="w-4 h-4" />;
            case 'cloud_resource': return <Cloud className="w-4 h-4" />;
            default: return <Cpu className="w-4 h-4" />;
        }
    };

    const getRiskColor = (score: number) => {
        if (score > 75) return 'text-magenta-500';
        if (score > 40) return 'text-amber-500';
        return 'text-lime-500';
    };

    return (
        <div className="w-full overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-separate border-spacing-y-2">
                <thead className="text-[10px] uppercase font-mono text-slate-500 tracking-widest">
                    <tr>
                        <th className="px-4 py-2">Estado</th>
                        <th className="px-4 py-2">Identificador / Host</th>
                        <th className="px-4 py-2">Dirección IP</th>
                        <th className="px-4 py-2">Sistema Operativo</th>
                        <th className="px-4 py-2 text-right">Riesgo</th>
                        <th className="px-4 py-2 text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody className="text-sm font-mono">
                    {assets.map((asset) => (
                        <tr
                            key={asset.id}
                            className="group bg-slate-900/30 hover:bg-cyan-500/5 border border-white/5 transition-all"
                        >
                            {/* ... existing columns ... */}
                            <td className="px-4 py-3 first:rounded-l-lg cursor-pointer" onClick={() => onSelectAsset?.(asset)}>
                                <div className="flex items-center gap-2">
                                    <div className={clsx(
                                        "w-2 h-2 rounded-full",
                                        asset.risk_score > 80 ? "bg-magenta-500 shadow-[0_0_8px_#d946ef]" : "bg-lime-500 shadow-[0_0_8px_#84cc16]"
                                    )} />
                                </div>
                            </td>
                            <td className="px-4 py-3 cursor-pointer" onClick={() => onSelectAsset?.(asset)}>
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded bg-slate-800/50 text-cyan-400">
                                        {getIcon(asset.type)}
                                    </div>
                                    <div>
                                        <div className="font-bold text-slate-200">{asset.hostname}</div>
                                        <div className="text-[10px] text-slate-500">{asset.id.slice(0, 8)}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-4 py-3 text-slate-400 cursor-pointer" onClick={() => onSelectAsset?.(asset)}>
                                {asset.ip_address}
                            </td>
                            <td className="px-4 py-3 cursor-pointer" onClick={() => onSelectAsset?.(asset)}>
                                <span className="px-2 py-0.5 rounded border border-slate-800 text-[10px] bg-slate-900 font-mono">
                                    {asset.os_version}
                                </span>
                            </td>
                            <td className="px-4 py-3 text-right cursor-pointer" onClick={() => onSelectAsset?.(asset)}>
                                <span className={clsx("font-bold", getRiskColor(asset.risk_score))}>
                                    {asset.risk_score}
                                </span>
                            </td>
                            <td className="px-4 py-3 last:rounded-r-lg text-right">
                                <div className="flex justify-end gap-2">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onScan?.(asset); }}
                                        className="px-2 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-500 rounded text-[10px] hover:bg-cyan-500 hover:text-white transition-all font-bold"
                                    >
                                        SCAN
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onRiskAssessment?.(asset); }}
                                        className="px-2 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded text-[10px] hover:bg-amber-500 hover:text-white transition-all font-bold"
                                    >
                                        $$ FAIR
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
