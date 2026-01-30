'use client';

import Link from 'next/link';
import { clsx } from 'clsx';
import { Server, AlertTriangle } from 'lucide-react';

interface Props {
    assets: {
        id: string;
        hostname: string;
        ip_address: string;
        risk_score: number;
    }[];
}

export function TopAssetsList({ assets }: Props) {
    if (!assets || assets.length === 0) {
        return (
            <div className="w-full h-full flex items-center justify-center text-slate-500">
                No vulnerable assets found
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
            {assets.map((asset) => (
                <div
                    key={asset.id}
                    className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-800 hover:border-cyan-500/30 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-800 rounded-md text-cyan-400">
                            <Server className="w-4 h-4" />
                        </div>
                        <div>
                            <div className="text-sm font-medium text-slate-200">
                                {asset.hostname || 'Unknown Host'}
                            </div>
                            <div className="text-xs text-slate-500 font-mono">
                                {asset.ip_address}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end">
                            <span className={clsx(
                                "text-sm font-bold",
                                asset.risk_score >= 80 ? "text-rose-500" :
                                    asset.risk_score >= 50 ? "text-orange-500" :
                                        "text-yellow-500"
                            )}>
                                {asset.risk_score}
                            </span>
                            <span className="text-[10px] text-slate-500">RISK SCORE</span>
                        </div>

                        {asset.risk_score >= 90 && (
                            <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
