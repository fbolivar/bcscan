'use client';

import React from 'react';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const mockStandards = [
    { name: 'NIST CSF v2.0', progress: 78, status: 'in_progress' },
    { name: 'ISO 27001:2022', progress: 45, status: 'warning' },
    { name: 'SOC2 Type II', progress: 100, status: 'compliant' },
];

export function ComplianceStatus() {
    return (
        <div className="space-y-4 h-full overflow-y-auto pr-1 custom-scrollbar">
            {mockStandards.map((std) => (
                <div key={std.name} className="space-y-1">
                    <div className="flex justify-between items-center text-[11px] font-mono font-bold">
                        <span className="text-white">{std.name}</span>
                        <span className={std.progress === 100 ? "text-lime-400" : "text-amber-400"}>
                            {std.progress}%
                        </span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden shadow-inner">
                        <div
                            className={`h-full transition-all duration-1000 ${std.progress === 100 ? 'bg-lime-500 shadow-[0_0_10px_rgba(132,204,22,0.5)]' : 'bg-amber-500'}`}
                            style={{ width: `${std.progress}%` }}
                        />
                    </div>
                </div>
            ))}
            <div className="pt-2 border-t border-white/5 mt-4">
                <button className="w-full py-2 text-[10px] font-black uppercase tracking-[0.2em] bg-lime-500/20 border border-lime-500/40 text-white hover:bg-lime-500/30 transition-all rounded shadow-[0_0_15px_rgba(132,204,22,0.1)]">
                    DESCARGAR REPORTE AUDITORÍA
                </button>
            </div>
        </div>
    );
}
