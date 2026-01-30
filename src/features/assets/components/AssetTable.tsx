'use client';

import React, { useState } from 'react';
import { Asset } from '../services/assetService';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import {
    Server,
    Monitor,
    Cloud,
    Cpu,
    ShieldAlert,
    ExternalLink,
    ChevronRight,
    Loader2
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAuthStore } from '@/features/auth/store/authStore';

// Quick Scan Button Component - calls /api/scan directly
function QuickScanButton({ asset }: { asset: Asset }) {
    const [scanning, setScanning] = useState(false);
    const [result, setResult] = useState<'success' | 'error' | null>(null);
    const { organizationId } = useAuthStore();

    const handleQuickScan = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!organizationId) return;

        setScanning(true);
        setResult(null);

        try {
            const response = await fetch('/api/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ assetId: asset.id, organizationId })
            });

            const data = await response.json();
            setResult(data.success ? 'success' : 'error');

            // Auto-reset after 3 seconds
            setTimeout(() => setResult(null), 3000);
        } catch {
            setResult('error');
            setTimeout(() => setResult(null), 3000);
        } finally {
            setScanning(false);
        }
    };

    return (
        <button
            onClick={handleQuickScan}
            disabled={scanning}
            className={clsx(
                "px-2 py-1 rounded text-[10px] transition-all font-bold flex items-center gap-1",
                scanning && "bg-cyan-500/30 text-cyan-300 cursor-wait",
                result === 'success' && "bg-lime-500/20 text-lime-400 border border-lime-500/30",
                result === 'error' && "bg-red-500/20 text-red-400 border border-red-500/30",
                !scanning && !result && "bg-cyan-500/10 border border-cyan-500/20 text-cyan-500 hover:bg-cyan-500 hover:text-white"
            )}
        >
            {scanning && <Loader2 className="w-3 h-3 animate-spin" />}
            {scanning ? 'SCANNING...' : result === 'success' ? '✓ DONE' : result === 'error' ? '✗ ERROR' : 'SCAN'}
        </button>
    );
}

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
                                    <QuickScanButton asset={asset} />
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
