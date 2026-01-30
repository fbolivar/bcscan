'use client';

import React from 'react';
import { Shield, Globe, Zap, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const mockThreats = [
    { id: 1, source: 'AlienVault OTX', indicator: '185.220.101.144', type: 'IP/Tor Node', confidence: 98 },
    { id: 2, source: 'CrowdStrike', indicator: 'evil-fin-domain.xyz', type: 'Domain/Phishing', confidence: 85 },
    { id: 3, source: 'FBI-Flash', indicator: 'SHA256: e3b0c442...', type: 'File/Ransomware', confidence: 100 },
];

export function ThreatIntelFeed() {
    return (
        <div className="space-y-4 h-full overflow-y-auto pr-1 custom-scrollbar">
            {mockThreats.map((threat) => (
                <motion.div
                    key={threat.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-2 rounded bg-amber-500/5 border border-amber-500/10"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-1.5 bg-amber-500/20 rounded border border-amber-500/30">
                            <AlertCircle className="w-4 h-4 text-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                        </div>
                        <div>
                            <div className="text-xs font-black text-white">{threat.indicator}</div>
                            <div className="text-[10px] text-slate-300 font-bold">{threat.source} // {threat.type}</div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-[10px] font-mono font-black text-amber-400">{threat.confidence}%_CONF.</div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
