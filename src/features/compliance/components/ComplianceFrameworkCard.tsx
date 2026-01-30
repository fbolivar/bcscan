import React from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { ComplianceStatus } from '../types';
import { FRAMEWORKS } from '../data/frameworks';
import { CheckCircle, AlertTriangle, XCircle, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

interface Props {
    status: ComplianceStatus;
    onClick?: () => void;
}

export function ComplianceFrameworkCard({ status, onClick }: Props) {
    const fw = FRAMEWORKS.find(f => f.id === status.framework_id);
    if (!fw) return null;

    return (
        <GlassCard
            className="cursor-pointer hover:bg-white/5 transition-colors group"
            glowColor={status.score >= 100 ? 'lime' : status.score > 70 ? 'amber' : 'magenta'}
            onClick={onClick}
        >
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-xl font-bold text-white">{fw.name}</h3>
                    <p className="text-xs text-slate-500 max-w-[200px] line-clamp-2">{fw.description}</p>
                </div>
                <div className="text-right">
                    <div className={clsx(
                        "text-3xl font-bold font-mono",
                        status.score >= 100 ? "text-lime-400" :
                            status.score > 70 ? "text-amber-400" : "text-magenta-500"
                    )}>
                        {status.score}%
                    </div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-slate-900 rounded-full mb-4 overflow-hidden border border-white/5">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${status.score}%` }}
                    className={clsx(
                        "h-full shadow-[0_0_10px]",
                        status.score >= 100 ? "bg-lime-500 shadow-lime-500" :
                            status.score > 70 ? "bg-amber-500 shadow-amber-500" : "bg-magenta-500 shadow-magenta-500"
                    )}
                />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="flex items-center gap-2 text-lime-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>{status.passing_controls} PASSING</span>
                </div>
                <div className="flex items-center gap-2 text-magenta-500">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{status.failing_controls} FAILING</span>
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-500 uppercase tracking-widest group-hover:text-cyan-400 transition-colors">
                <span>View Controls</span>
                <ChevronRight className="w-4 h-4" />
            </div>
        </GlassCard>
    );
}
