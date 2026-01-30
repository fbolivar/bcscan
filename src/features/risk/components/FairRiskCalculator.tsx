'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { fairService } from '@/features/risk/services/fairService';
import { DollarSign, TrendingUp, AlertTriangle, Calculator } from 'lucide-react';
import { motion } from 'framer-motion';

export function FairRiskCalculator({ assetId, initialData }: { assetId?: string, initialData?: any }) {
    const [params, setParams] = useState({
        frequency: 0.5,
        minLoss: 5000,
        maxLoss: 50000
    });
    const [ale, setAle] = useState<number>(0);

    const calculate = () => {
        const result = fairService.calculateALE({
            organization_id: 'demo', // context handled in service usually
            asset_id: assetId || 'demo',
            loss_event_frequency: params.frequency,
            loss_magnitude_min: params.minLoss,
            loss_magnitude_max: params.maxLoss,
            confidence_level: 0.8
        });
        setAle(result);
        // Save to DB via service...
    };

    return (
        <GlassCard title="FINANCIAL RISK MODEL (FAIR)" glowColor="amber">
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500">Loss Freq (Per Year)</label>
                        <input
                            type="number"
                            step="0.1"
                            value={params.frequency}
                            onChange={e => setParams({ ...params, frequency: parseFloat(e.target.value) })}
                            className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-white text-xs font-mono focus:border-amber-500/50 outline-none"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500">Min Loss ($)</label>
                        <input
                            type="number"
                            value={params.minLoss}
                            onChange={e => setParams({ ...params, minLoss: parseFloat(e.target.value) })}
                            className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-white text-xs font-mono focus:border-amber-500/50 outline-none"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500">Max Loss ($)</label>
                        <input
                            type="number"
                            value={params.maxLoss}
                            onChange={e => setParams({ ...params, maxLoss: parseFloat(e.target.value) })}
                            className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-white text-xs font-mono focus:border-amber-500/50 outline-none"
                        />
                    </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                    <button
                        onClick={calculate}
                        className="px-4 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-white rounded-lg text-xs font-bold transition-all flex items-center gap-2"
                    >
                        <Calculator className="w-4 h-4" />
                        CALCULATE ALE
                    </button>

                    <div className="text-right">
                        <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">Annual Loss Expectancy</div>
                        <motion.div
                            key={ale}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-2xl font-bold text-white flex items-center justify-end font-mono"
                        >
                            <span className="text-amber-500 mr-1">$</span>
                            {ale.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </motion.div>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
}
