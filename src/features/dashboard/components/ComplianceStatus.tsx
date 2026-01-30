'use client';

import React from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const mockStandards = [
    { name: 'NIST CSF v2.0', progress: 78, status: 'in_progress' },
    { name: 'ISO 27001:2022', progress: 45, status: 'warning' },
    { name: 'SOC2 Type II', progress: 100, status: 'compliant' },
];

export function ComplianceStatus() {
    return (
        <GlassCard title="ESTADO DE CUMPLIMIENTO (COMPLIANCE)" glowColor="lime">
            <div className="space-y-4 mt-2">
                {mockStandards.map((std) => (
                    <div key={std.name} className="space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="text-slate-300">{std.name}</span>
                            <span className={std.progress === 100 ? "text-lime-500" : "text-amber-500"}>
                                {std.progress}%
                            </span>
                        </div>
                        <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-1000 ${std.progress === 100 ? 'bg-lime-500' : 'bg-amber-500/50'}`}
                                style={{ width: `${std.progress}%` }}
                            />
                        </div>
                    </div>
                ))}
                <div className="pt-2 border-t border-white/5 mt-4">
                    <button className="w-full py-1.5 text-[10px] uppercase tracking-widest bg-lime-500/10 border border-lime-500/20 text-lime-500 hover:bg-lime-500/20 transition-all rounded">
                        DESCARGAR REPORTE AUDITORÍA
                    </button>
                </div>
            </div>
        </GlassCard>
    );
}
