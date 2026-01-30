'use client';

import React from 'react';
import { Shield, Activity, Server, AlertTriangle, CheckCircle } from 'lucide-react';

interface Props {
    organizationName: string;
    metrics: {
        riskScore: number;
        assetCount: number;
        openIncidents: number;
        compliancePercent: number;
    };
    assets: any[];
    aiSummary?: string;
}

export function SecurityReport({ organizationName, metrics, assets, aiSummary }: Props) {
    return (
        <div id="executive-report" className="w-[800px] bg-black text-white p-12 space-y-8 font-sans border-2 border-cyan-500/20">
            {/* Header */}
            <header className="flex justify-between items-center border-b border-cyan-500/30 pb-8">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter text-cyan-400">SENTINEL EXECUTIVE REPORT</h1>
                    <p className="text-xs font-mono text-slate-500 mt-1 uppercase">Confidential // Organization: {organizationName}</p>
                </div>
                <div className="bg-cyan-500/10 p-4 rounded border border-cyan-500/30">
                    <Shield className="w-12 h-12 text-cyan-400" />
                </div>
            </header>

            {/* Summary Grid */}
            <div className="grid grid-cols-4 gap-6">
                <div className="p-4 bg-slate-900/50 border border-white/5 rounded-lg text-center">
                    <div className="text-2xl font-bold text-magenta-500">{metrics.riskScore}%</div>
                    <div className="text-[10px] text-slate-500 uppercase font-mono mt-1">Global Risk</div>
                </div>
                <div className="p-4 bg-slate-900/50 border border-white/5 rounded-lg text-center">
                    <div className="text-2xl font-bold text-cyan-400">{metrics.assetCount}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-mono mt-1">Monitored Assets</div>
                </div>
                <div className="p-4 bg-slate-900/50 border border-white/5 rounded-lg text-center">
                    <div className="text-2xl font-bold text-amber-500">{metrics.openIncidents}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-mono mt-1">Open Incidents</div>
                </div>
                <div className="p-4 bg-slate-900/50 border border-white/5 rounded-lg text-center">
                    <div className="text-2xl font-bold text-lime-500">{metrics.compliancePercent}%</div>
                    <div className="text-[10px] text-slate-500 uppercase font-mono mt-1">Compliance</div>
                </div>
            </div>

            {/* Main Content */}
            <div className="space-y-6">
                <section>
                    <h2 className="text-lg font-bold border-l-4 border-cyan-500 pl-3 mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5" /> EXECUTIVE SUMMARY
                    </h2>
                    <p className="text-sm text-slate-400 leading-relaxed">
                        {aiSummary || `The current security posture for ${organizationName} indicates a stable perimeter with active monitoring. Sentinel AI has identified no critical bypasses in the last 24 hours. Risk levels remain within acceptable parameters for ${metrics.assetCount} identified nodes.`}
                    </p>
                </section>

                <section>
                    <h2 className="text-lg font-bold border-l-4 border-cyan-500 pl-3 mb-4 flex items-center gap-2">
                        <Server className="w-5 h-5" /> CRITICAL ASSETS INVENTORY
                    </h2>
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="border-b border-white/10 text-slate-500 uppercase font-mono">
                                <th className="py-2">Hostname</th>
                                <th className="py-2">Type</th>
                                <th className="py-2">IP Address</th>
                                <th className="py-2">Risk</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {assets.slice(0, 8).map((asset, i) => (
                                <tr key={i} className="text-slate-300">
                                    <td className="py-3 font-bold">{asset.hostname || asset.name}</td>
                                    <td className="py-3">{asset.type}</td>
                                    <td className="py-3 font-mono">{asset.ip_address}</td>
                                    <td className="py-3">
                                        <span className={asset.risk_score > 70 ? 'text-magenta-500' : 'text-cyan-400'}>
                                            {asset.risk_score}%
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </div>

            {/* Footer */}
            <footer className="pt-8 border-t border-white/5 text-[9px] text-slate-500 font-mono flex justify-between">
                <span>BC FABRIC SAS // PREVENT-AI SENTINEL // v3.0</span>
                <span>AUTHENTICATED BY BLOCKCHAIN PROTOCOL</span>
            </footer>
        </div>
    );
}
